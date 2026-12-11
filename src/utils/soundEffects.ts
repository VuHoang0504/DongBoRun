/**
 * Web Audio sound effects + folk music for Đồng Bò Rush.
 * 100% procedural synthesis – no audio files to download.
 *
 * Routing:  sfxBus ─┐
 *                   ├─ master ── destination
 *         musicBus ─┘
 */
import { FolkMusic, MusicTrack } from '../audio/FolkMusic';

const MUTE_KEY = 'dong_bo_rush_muted';

class SoundEffectsManager {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private sfxBus: GainNode | null = null;
  private musicBus: GainNode | null = null;
  private music: FolkMusic | null = null;
  private isMuted: boolean = (() => {
    try {
      return localStorage.getItem(MUTE_KEY) === '1';
    } catch {
      return false;
    }
  })();
  private musicVolume = 0.7;
  private sfxVolume = 0.8;
  private wantedTrack: MusicTrack | null = null;
  private mood = 0;

  private getContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.isMuted ? 0 : 1;
      this.master.connect(this.ctx.destination);
      this.sfxBus = this.ctx.createGain();
      this.sfxBus.gain.value = this.sfxVolume;
      this.sfxBus.connect(this.master);
      this.musicBus = this.ctx.createGain();
      this.musicBus.gain.value = this.musicVolume * 0.6;
      this.musicBus.connect(this.master);
      this.music = new FolkMusic(this.ctx, this.musicBus);
      this.music.setMood(this.mood);
    }
    if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
    return this.ctx;
  }

  /** Call from a user gesture so browsers allow audio */
  public unlock() {
    this.getContext();
    if (this.wantedTrack && !this.isMuted && !this.music?.playing) this.playMusic(this.wantedTrack);
  }

  /* ------------------------------------------------------------------ settings */

  public toggleMute(): boolean {
    this.setMuted(!this.isMuted);
    return this.isMuted;
  }

  public setMuted(muted: boolean) {
    this.isMuted = muted;
    try {
      localStorage.setItem(MUTE_KEY, muted ? '1' : '0');
    } catch {
      /* ignore */
    }
    const ctx = this.getContext();
    if (ctx && this.master) this.master.gain.setTargetAtTime(muted ? 0 : 1, ctx.currentTime, 0.05);
    if (muted) this.music?.stop(0.2);
    else if (this.wantedTrack) this.playMusic(this.wantedTrack);
  }

  public getIsMuted(): boolean {
    return this.isMuted;
  }

  public setVolumes(music: number, sfx: number) {
    this.musicVolume = music;
    this.sfxVolume = sfx;
    if (this.ctx && this.musicBus && this.sfxBus) {
      this.musicBus.gain.setTargetAtTime(music * 0.6, this.ctx.currentTime, 0.05);
      this.sfxBus.gain.setTargetAtTime(sfx, this.ctx.currentTime, 0.05);
    }
  }

  /* ------------------------------------------------------------------ music */

  public playMusic(track: MusicTrack) {
    this.wantedTrack = track;
    if (this.isMuted) return;
    // Only start once the context exists (after a user gesture)
    if (!this.ctx) return;
    this.getContext();
    this.music?.play(track);
    this.music?.duck(false);
  }

  public stopMusic() {
    this.wantedTrack = null;
    this.music?.stop();
  }

  public duckMusic(on: boolean) {
    this.music?.duck(on);
  }

  public setMusicMood(index: number) {
    this.mood = index;
    this.music?.setMood(index);
  }

  /** Back-compat helpers */
  public startBGM() {
    this.playMusic('run');
  }
  public stopBGM() {
    this.stopMusic();
  }

  /* ------------------------------------------------------------------ sfx helpers */

  private tone(
    type: OscillatorType,
    from: number,
    to: number,
    start: number,
    dur: number,
    vol: number,
    glide: 'exp' | 'step' = 'exp'
  ) {
    const ctx = this.getContext();
    if (!ctx || !this.sfxBus || this.isMuted) return;
    const t = ctx.currentTime + start;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(from, t);
    if (glide === 'exp') osc.frequency.exponentialRampToValueAtTime(to, t + dur * 0.8);
    else osc.frequency.setValueAtTime(to, t + dur * 0.35);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(vol, t + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(gain);
    gain.connect(this.sfxBus);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  /* ------------------------------------------------------------------ sfx */

  /** "Ting!" – two bell partials like a small brass coin */
  public playCoinSound() {
    this.tone('sine', 1318.5, 1318.5, 0, 0.22, 0.13, 'step');
    this.tone('sine', 1975.5, 2637, 0, 0.18, 0.06, 'step');
  }

  /** "Hụp!" whoosh upwards */
  public playJumpSound() {
    this.tone('sine', 260, 720, 0, 0.22, 0.18);
    this.tone('triangle', 520, 1100, 0.02, 0.15, 0.05);
  }

  public playSlideSound() {
    this.tone('triangle', 420, 140, 0, 0.28, 0.14);
  }

  /** Rising đàn tranh glissando in the pentatonic scale */
  public playPowerUpSound() {
    [587.3, 659.3, 784, 880, 1174.7].forEach((f, i) => this.tone('triangle', f, f, i * 0.055, 0.3, 0.13, 'step'));
  }

  public playMissionSound() {
    [784, 988, 1174.7, 1568].forEach((f, i) => this.tone('sine', f, f, i * 0.08, 0.35, 0.12, 'step'));
  }

  /** Shield breaking: crunchy leaf burst */
  public playShieldBreakSound() {
    this.tone('square', 600, 180, 0, 0.18, 0.06);
    this.tone('triangle', 300, 90, 0.02, 0.25, 0.12);
  }

  /** A sad "úm bòooo" moo slide + descending notes */
  public playGameOverSound() {
    this.tone('sawtooth', 220, 110, 0, 0.7, 0.09);
    [440, 392, 329.6, 293.7].forEach((f, i) => this.tone('triangle', f, f * 0.97, 0.15 + i * 0.14, 0.4, 0.12));
  }

  /** Short wooden 'tock' (mõ) for UI buttons and the countdown */
  public playClickSound() {
    this.tone('sine', 950, 820, 0, 0.07, 0.16);
  }

  public playCountdownGo() {
    this.tone('triangle', 1174.7, 1174.7, 0, 0.35, 0.16, 'step');
    this.tone('sine', 587.3, 587.3, 0, 0.35, 0.1, 'step');
  }
}

export const soundManager = new SoundEffectsManager();
