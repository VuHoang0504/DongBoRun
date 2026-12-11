/**
 * Procedural Vietnamese folk-style music (no audio files).
 *
 * Instruments are synthesised with Web Audio:
 *  - đàn bầu: pure sine with the characteristic upward pitch bend and vibrato
 *  - sáo trúc: breathy bamboo flute (sine + filtered noise, delayed vibrato)
 *  - đàn tranh: bright zither plucks for arpeggios
 *  - trống cơm / trống: drums, mõ (woodblock) and phách (bamboo clappers)
 *
 * A look-ahead scheduler places notes on a 16th-note grid, so timing stays tight
 * even when the game's frame rate is capped.
 */

export type MusicTrack = 'menu' | 'run';

interface Mood {
  bpm: number;
  root: number; // Hz of scale degree 0
  scale: number[]; // semitone offsets, 5-note pentatonic
  drums: number; // 0..1 drum density
  arp: number; // 0..1 đàn tranh arpeggio density
  lead: 'bau' | 'sao';
  counter: 'bau' | 'sao' | null;
}

// Ngũ cung Bắc (Hò Xự Xang Xê Cống) and Nam/Oán flavours
const BAC = [0, 2, 5, 7, 9];
const OAN = [0, 3, 5, 7, 10];

const MOODS: Record<'menu' | 'day' | 'sunset' | 'night', Mood> = {
  menu: { bpm: 84, root: 293.66, scale: BAC, drums: 0.15, arp: 0.6, lead: 'sao', counter: 'bau' },
  day: { bpm: 132, root: 293.66, scale: BAC, drums: 1, arp: 1, lead: 'bau', counter: 'sao' },
  sunset: { bpm: 126, root: 277.18, scale: OAN, drums: 0.85, arp: 0.8, lead: 'bau', counter: 'sao' },
  night: { bpm: 112, root: 261.63, scale: BAC, drums: 0.45, arp: 0.6, lead: 'sao', counter: 'bau' },
};

/** Two-bar melodic motifs: [step(0..31), scale degree, length in steps]. Original material. */
const MOTIFS: [number, number, number][][] = [
  [[0, 4, 3], [3, 5, 1], [4, 7, 4], [8, 6, 2], [10, 5, 2], [12, 4, 4], [16, 2, 2], [18, 4, 2], [20, 5, 4], [24, 4, 2], [26, 2, 2], [28, 0, 4]],
  [[0, 5, 2], [2, 7, 2], [4, 8, 6], [10, 7, 2], [12, 5, 4], [16, 4, 3], [19, 5, 1], [20, 4, 2], [22, 2, 2], [24, 1, 4], [28, 0, 4]],
  [[0, 2, 2], [2, 4, 2], [4, 5, 2], [6, 7, 2], [8, 5, 4], [12, 4, 4], [16, 5, 2], [18, 4, 2], [20, 2, 4], [24, 4, 2], [26, 2, 2], [28, 0, 4]],
  [[0, 7, 6], [6, 5, 2], [8, 4, 4], [12, 5, 4], [16, 7, 2], [18, 8, 2], [20, 9, 4], [24, 7, 4], [28, 5, 4]],
  [[0, 0, 2], [2, 2, 2], [4, 4, 4], [8, 2, 2], [10, 4, 2], [12, 5, 4], [16, 4, 2], [18, 5, 2], [20, 7, 6], [26, 5, 2], [28, 4, 4]],
  [[0, 5, 4], [4, 4, 2], [6, 2, 2], [8, 4, 8], [16, 5, 2], [18, 7, 2], [20, 5, 2], [22, 4, 2], [24, 2, 8]],
];

/** Bass roots per bar (scale degrees), 4-bar cycle */
const BASS_CYCLE = [0, 3, 4, 0, 0, 2, 3, 4];

export class FolkMusic {
  private ctx: AudioContext;
  private out: GainNode;
  private reverbSend: GainNode;
  private noise: AudioBuffer;
  private timer: number | null = null;
  private nextTime = 0;
  private step = 0;
  private bar = 0;
  private track: MusicTrack = 'menu';
  private mood: Mood = MOODS.menu;
  private moodIndex = 0;
  private motif = MOTIFS[0];
  private counterMotif = MOTIFS[2];

  constructor(ctx: AudioContext, destination: AudioNode) {
    this.ctx = ctx;
    this.out = ctx.createGain();
    this.out.gain.value = 0;
    this.out.connect(destination);

    // Small room/hall reverb from a generated impulse response
    const convolver = ctx.createConvolver();
    convolver.buffer = this.makeImpulse(2.2);
    this.reverbSend = ctx.createGain();
    this.reverbSend.gain.value = 0.28;
    this.reverbSend.connect(convolver);
    convolver.connect(this.out);

    this.noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const data = this.noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  }

  get playing() {
    return this.timer !== null;
  }

  get currentTrack() {
    return this.track;
  }

  play(track: MusicTrack) {
    if (this.playing && this.track === track) return;
    this.track = track;
    this.applyMood();
    if (!this.playing) {
      this.step = 0;
      this.bar = 0;
      this.nextTime = this.ctx.currentTime + 0.08;
      this.timer = window.setInterval(() => this.schedule(), 25);
    }
    this.fadeTo(1, 0.6);
  }

  stop(fade = 0.5) {
    if (!this.playing) return;
    this.fadeTo(0, fade);
    const id = this.timer;
    this.timer = null;
    window.setTimeout(() => {
      if (id !== null) window.clearInterval(id);
    }, fade * 1000 + 50);
  }

  /** Lower the music while a menu is open over the game */
  duck(on: boolean) {
    if (this.playing) this.fadeTo(on ? 0.35 : 1, 0.3);
  }

  /** 0 = morning, 1 = sunset, 2 = night */
  setMood(index: number) {
    this.moodIndex = index;
    this.applyMood();
  }

  private applyMood() {
    this.mood = this.track === 'menu' ? MOODS.menu : [MOODS.day, MOODS.sunset, MOODS.night][this.moodIndex % 3];
  }

  private fadeTo(value: number, seconds: number) {
    const g = this.out.gain;
    const now = this.ctx.currentTime;
    g.cancelScheduledValues(now);
    g.setValueAtTime(g.value, now);
    g.linearRampToValueAtTime(value, now + seconds);
  }

  private makeImpulse(seconds: number) {
    const len = Math.floor(this.ctx.sampleRate * seconds);
    const buf = this.ctx.createBuffer(2, len, this.ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = buf.getChannelData(ch);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
    }
    return buf;
  }

  private freq(degree: number, octave = 0) {
    const s = this.mood.scale;
    const oct = Math.floor(degree / s.length);
    const idx = ((degree % s.length) + s.length) % s.length;
    return this.mood.root * Math.pow(2, (s[idx] + 12 * (oct + octave)) / 12);
  }

  /* ------------------------------------------------------------------ scheduler */

  private schedule() {
    if (this.timer === null) return;
    // If the tab was hidden for a while, skip ahead instead of bursting notes
    if (this.nextTime < this.ctx.currentTime - 0.2) this.nextTime = this.ctx.currentTime + 0.05;
    while (this.nextTime < this.ctx.currentTime + 0.12) {
      this.playStep(this.step, this.nextTime);
      this.nextTime += 60 / this.mood.bpm / 4;
      this.step++;
      if (this.step === 16) {
        this.step = 0;
        this.bar++;
      }
    }
  }

  private playStep(step: number, t: number) {
    const m = this.mood;
    const phraseStep = (this.bar % 2) * 16 + step;
    const rnd = Math.random;

    // New motif at the start of each 2-bar phrase
    if (phraseStep === 0) {
      this.motif = MOTIFS[Math.floor(rnd() * MOTIFS.length)];
      this.counterMotif = MOTIFS[Math.floor(rnd() * MOTIFS.length)];
    }

    // ---- Percussion
    if (m.drums > 0.3) {
      if (step === 0 || step === 8 || (step === 10 && rnd() < 0.5 * m.drums)) this.kick(t, 0.9);
      if (step === 4 || step === 12) this.tromCom(t, 0.55 * m.drums);
      if (step % 2 === 1 && rnd() < 0.7 * m.drums) this.mo(t, step % 4 === 3 ? 0.35 : 0.2, step % 8 === 7 ? 1.5 : 1);
      if ((step === 14 || step === 15) && this.bar % 2 === 1) this.phach(t, 0.25);
    } else if (step === 0 && this.bar % 2 === 0) {
      this.tromCom(t, 0.25);
    } else if (step === 8 && m.drums > 0) {
      this.mo(t, 0.15, 1);
    }

    // ---- Bass on the beat
    const bassDeg = BASS_CYCLE[this.bar % BASS_CYCLE.length];
    if (step === 0 || (m.drums > 0.5 && (step === 6 || step === 8 || step === 11))) {
      this.bass(t, this.freq(step === 8 ? bassDeg + 2 : bassDeg, -2), step === 0 ? 0.5 : 0.32);
    }

    // ---- Đàn tranh arpeggio (16ths for running, 8ths for menu)
    const arpEvery = m.drums > 0.5 ? 1 : 2;
    if (step % arpEvery === 0 && rnd() < m.arp) {
      const pattern = [0, 2, 4, 5, 4, 2, 1, 2];
      const deg = bassDeg + pattern[(step / arpEvery) % pattern.length];
      this.tranh(t, this.freq(deg, 0), 0.13);
    }

    // ---- Lead melody
    const beat = 60 / m.bpm / 4;
    for (const [s, deg, len] of this.motif) {
      if (s !== phraseStep) continue;
      const f = this.freq(deg, 0);
      if (m.lead === 'bau') this.danBau(t, f, len * beat, 0.32);
      else this.sao(t, f * 2, len * beat, 0.2);
    }

    // ---- Counter melody every other phrase
    if (m.counter && this.bar % 4 >= 2) {
      for (const [s, deg, len] of this.counterMotif) {
        if (s !== phraseStep || len < 4) continue;
        const f = this.freq(deg - 2, 0);
        if (m.counter === 'sao') this.sao(t, f * 2, len * beat, 0.11);
        else this.danBau(t, f, len * beat, 0.16);
      }
    }
  }

  /* ------------------------------------------------------------------ instruments */

  private voice(gain: number, t: number, attack: number, decay: number, reverb = 0.5) {
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay);
    g.connect(this.out);
    if (reverb > 0) {
      const send = this.ctx.createGain();
      send.gain.value = reverb;
      g.connect(send);
      send.connect(this.reverbSend);
    }
    return g;
  }

  /** Đàn bầu: sine that slides up into the note, sustains with vibrato and bends at the end */
  private danBau(t: number, f: number, dur: number, vol: number) {
    const total = Math.max(0.25, dur * 1.1);
    const g = this.voice(vol, t, 0.04, total, 0.7);
    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 2200;
    lp.connect(g);

    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(f * Math.pow(2, -2 / 12), t);
    osc.frequency.exponentialRampToValueAtTime(f, t + 0.09);
    if (dur > 0.4) {
      osc.frequency.setValueAtTime(f, t + dur * 0.75);
      osc.frequency.exponentialRampToValueAtTime(f * Math.pow(2, 1 / 12), t + dur);
    }
    // the characteristic second harmonic of the monochord
    const h = this.ctx.createOscillator();
    h.type = 'sine';
    h.frequency.setValueAtTime(f * 2 * Math.pow(2, -2 / 12), t);
    h.frequency.exponentialRampToValueAtTime(f * 2, t + 0.09);
    const hg = this.ctx.createGain();
    hg.gain.value = 0.25;
    h.connect(hg);
    hg.connect(lp);

    const lfo = this.ctx.createOscillator();
    lfo.frequency.value = 5.5;
    const lfoGain = this.ctx.createGain();
    lfoGain.gain.setValueAtTime(0, t);
    lfoGain.gain.linearRampToValueAtTime(f * 0.012, t + 0.25);
    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);
    lfoGain.connect(h.frequency);

    osc.connect(lp);
    [osc, h, lfo].forEach((o) => {
      o.start(t);
      o.stop(t + total + 0.1);
    });
  }

  /** Sáo trúc: breathy bamboo flute */
  private sao(t: number, f: number, dur: number, vol: number) {
    const total = Math.max(0.2, dur);
    const g = this.voice(vol, t, 0.07, total, 0.8);
    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = f;
    const tri = this.ctx.createOscillator();
    tri.type = 'triangle';
    tri.frequency.value = f;
    const triG = this.ctx.createGain();
    triG.gain.value = 0.18;
    tri.connect(triG);
    triG.connect(g);
    osc.connect(g);

    const lfo = this.ctx.createOscillator();
    lfo.frequency.value = 5;
    const lfoGain = this.ctx.createGain();
    lfoGain.gain.setValueAtTime(0, t);
    lfoGain.gain.linearRampToValueAtTime(f * 0.008, t + Math.min(0.4, total * 0.6));
    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);
    lfoGain.connect(tri.frequency);

    // breath
    const n = this.ctx.createBufferSource();
    n.buffer = this.noise;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = f * 1.5;
    bp.Q.value = 2;
    const ng = this.ctx.createGain();
    ng.gain.setValueAtTime(0.0001, t);
    ng.gain.exponentialRampToValueAtTime(vol * 0.5, t + 0.03);
    ng.gain.exponentialRampToValueAtTime(vol * 0.12, t + 0.15);
    ng.gain.exponentialRampToValueAtTime(0.0001, t + total);
    n.connect(bp);
    bp.connect(ng);
    ng.connect(this.out);

    [osc, tri, lfo, n].forEach((o) => {
      o.start(t);
      o.stop(t + total + 0.15);
    });
  }

  /** Đàn tranh: bright plucked zither */
  private tranh(t: number, f: number, vol: number) {
    const g = this.voice(vol, t, 0.004, 0.55, 0.5);
    const osc = this.ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(f * 1.01, t);
    osc.frequency.exponentialRampToValueAtTime(f, t + 0.05);
    const h = this.ctx.createOscillator();
    h.type = 'sine';
    h.frequency.value = f * 3;
    const hg = this.ctx.createGain();
    hg.gain.setValueAtTime(0.35, t);
    hg.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
    h.connect(hg);
    hg.connect(g);
    osc.connect(g);
    [osc, h].forEach((o) => {
      o.start(t);
      o.stop(t + 0.6);
    });
  }

  private bass(t: number, f: number, vol: number) {
    const g = this.voice(vol, t, 0.01, 0.35, 0);
    const osc = this.ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.value = f;
    osc.connect(g);
    osc.start(t);
    osc.stop(t + 0.4);
  }

  private kick(t: number, vol: number) {
    const g = this.voice(vol, t, 0.002, 0.22, 0);
    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(130, t);
    osc.frequency.exponentialRampToValueAtTime(42, t + 0.16);
    osc.connect(g);
    osc.start(t);
    osc.stop(t + 0.25);
  }

  /** Trống cơm: tuned hand drum with a skin slap */
  private tromCom(t: number, vol: number) {
    const g = this.voice(vol, t, 0.002, 0.18, 0.3);
    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(240, t);
    osc.frequency.exponentialRampToValueAtTime(165, t + 0.08);
    osc.connect(g);
    osc.start(t);
    osc.stop(t + 0.2);
    this.noiseHit(t, vol * 0.5, 'bandpass', 1800, 0.06);
  }

  /** Mõ: hollow wooden block */
  private mo(t: number, vol: number, pitch: number) {
    const g = this.voice(vol, t, 0.001, 0.07, 0.2);
    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(880 * pitch, t);
    osc.frequency.exponentialRampToValueAtTime(820 * pitch, t + 0.05);
    osc.connect(g);
    osc.start(t);
    osc.stop(t + 0.09);
  }

  /** Phách: bamboo clappers */
  private phach(t: number, vol: number) {
    this.noiseHit(t, vol, 'highpass', 3500, 0.04);
  }

  private noiseHit(t: number, vol: number, type: BiquadFilterType, freq: number, decay: number) {
    const n = this.ctx.createBufferSource();
    n.buffer = this.noise;
    const f = this.ctx.createBiquadFilter();
    f.type = type;
    f.frequency.value = freq;
    const g = this.voice(vol, t, 0.001, decay, 0.2);
    n.connect(f);
    f.connect(g);
    n.start(t, Math.random() * 0.5);
    n.stop(t + decay + 0.05);
  }
}
