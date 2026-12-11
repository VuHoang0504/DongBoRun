import React from 'react';
import { X, Settings, Gauge, Music, Volume2, Sparkles } from 'lucide-react';
import { useSettingsStore, FpsCap, Quality } from '../../store/useSettingsStore';
import { soundManager } from '../../utils/soundEffects';
import { fpsStats } from '../3d/PerformanceControls';
import { click } from './common';

const Segmented = <T extends string | number>({
  value,
  options,
  onChange,
}: {
  value: T;
  options: { value: T; label: string; hint?: string }[];
  onChange: (v: T) => void;
}) => (
  <div className="grid gap-1.5 rounded-2xl bg-amber-900/10 p-1.5" style={{ gridTemplateColumns: `repeat(${options.length}, 1fr)` }}>
    {options.map((o) => (
      <button
        key={String(o.value)}
        onClick={() => {
          click();
          onChange(o.value);
        }}
        className={`rounded-xl px-2 py-2 text-sm font-extrabold transition-colors ${
          o.value === value ? 'bg-red-700 text-yellow-50 shadow-[0_3px_0_#7f1d1d]' : 'text-amber-950 hover:bg-white/60'
        }`}
      >
        {o.label}
        {o.hint && <div className={`text-[10px] font-semibold ${o.value === value ? 'text-yellow-100/80' : 'text-amber-900/60'}`}>{o.hint}</div>}
      </button>
    ))}
  </div>
);

const Slider: React.FC<{ value: number; onChange: (v: number) => void; label: string }> = ({ value, onChange, label }) => (
  <input
    type="range"
    min={0}
    max={100}
    value={Math.round(value * 100)}
    onChange={(e) => onChange(Number(e.target.value) / 100)}
    aria-label={label}
    className="w-full accent-red-700 cursor-pointer"
  />
);

export const SettingsPanel: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const s = useSettingsStore();
  const [muted, setMuted] = React.useState(soundManager.getIsMuted());

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-fade-in pointer-events-auto" onClick={onClose}>
      <div className="paper-card w-full max-w-md p-5 animate-pop-in max-h-[92vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display text-2xl font-extrabold flex items-center gap-2 text-red-800">
            <Settings className="w-6 h-6" /> Cài đặt
          </h2>
          <button onClick={onClose} className="btn btn-paper w-9 h-9" aria-label="Đóng">
            <X className="w-4 h-4" />
          </button>
        </div>

        <section className="mb-4">
          <div className="flex items-center gap-2 font-extrabold mb-1.5">
            <Gauge className="w-4 h-4 text-amber-700" /> Tốc độ khung hình
          </div>
          <Segmented<FpsCap>
            value={s.fpsCap}
            onChange={s.setFpsCap}
            options={[
              { value: 30, label: '30 FPS', hint: 'Tiết kiệm pin' },
              { value: 60, label: '60 FPS', hint: 'Mượt mà' },
              { value: 0, label: 'Tối đa', hint: 'Theo màn hình' },
            ]}
          />
          <label className="mt-2 flex items-center gap-2 text-sm font-semibold cursor-pointer">
            <input type="checkbox" checked={s.showFps} onChange={(e) => s.setShowFps(e.target.checked)} className="w-4 h-4 accent-red-700" />
            Hiện bộ đếm FPS khi chơi
          </label>
        </section>

        <section className="mb-4">
          <div className="flex items-center gap-2 font-extrabold mb-1.5">
            <Sparkles className="w-4 h-4 text-amber-700" /> Chất lượng đồ họa
          </div>
          <Segmented<Quality>
            value={s.quality}
            onChange={s.setQuality}
            options={[
              { value: 'high', label: 'Đẹp', hint: 'Bóng đổ, nét cao' },
              { value: 'low', label: 'Nhẹ', hint: 'Cho máy yếu' },
            ]}
          />
        </section>

        <section className="mb-1">
          <div className="flex items-center justify-between font-extrabold mb-1">
            <span className="flex items-center gap-2">
              <Music className="w-4 h-4 text-amber-700" /> Nhạc nền
            </span>
            <span className="text-sm tabular-nums">{Math.round(s.musicVolume * 100)}%</span>
          </div>
          <Slider value={s.musicVolume} onChange={s.setMusicVolume} label="Âm lượng nhạc nền" />
          <div className="flex items-center justify-between font-extrabold mb-1 mt-2">
            <span className="flex items-center gap-2">
              <Volume2 className="w-4 h-4 text-amber-700" /> Hiệu ứng
            </span>
            <span className="text-sm tabular-nums">{Math.round(s.sfxVolume * 100)}%</span>
          </div>
          <Slider
            value={s.sfxVolume}
            onChange={(v) => {
              s.setSfxVolume(v);
              soundManager.playCoinSound();
            }}
            label="Âm lượng hiệu ứng"
          />
          <label className="mt-3 flex items-center gap-2 text-sm font-semibold cursor-pointer">
            <input
              type="checkbox"
              checked={muted}
              onChange={(e) => {
                soundManager.setMuted(e.target.checked);
                setMuted(e.target.checked);
              }}
              className="w-4 h-4 accent-red-700"
            />
            Tắt toàn bộ âm thanh
          </label>
        </section>
        <p className="mt-3 text-[11px] text-amber-900/70">
          Nhạc được tổng hợp trực tiếp theo ngũ cung: đàn bầu, sáo trúc, đàn tranh, trống cơm, mõ và phách — giai điệu đổi theo ban mai, hoàng hôn và đêm trăng.
        </p>
      </div>
    </div>
  );
};

/** Small FPS badge shown during play when enabled in the settings. */
export const FpsBadge: React.FC = () => {
  const show = useSettingsStore((s) => s.showFps);
  const cap = useSettingsStore((s) => s.fpsCap);
  const [fps, setFps] = React.useState(0);
  React.useEffect(() => {
    if (!show) return;
    const id = window.setInterval(() => setFps(fpsStats.fps), 500);
    return () => window.clearInterval(id);
  }, [show]);
  if (!show) return null;
  return (
    <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-30 pointer-events-none rounded-lg bg-black/60 px-2 py-0.5 font-mono text-xs font-bold text-lime-300">
      {fps} FPS {cap ? `(giới hạn ${cap})` : ''}
    </div>
  );
};
