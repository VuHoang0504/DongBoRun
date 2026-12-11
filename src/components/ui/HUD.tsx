import React from 'react';
import { Pause, ArrowLeft, ArrowRight, ArrowUp, ArrowDown } from 'lucide-react';
import { useGameStore } from '../../store/useGameStore';
import { useProgressStore } from '../../store/useProgressStore';
import { CoinIcon, MuteButton, POWER_INFO, formatNumber } from './common';

const ScoreBlock: React.FC = () => {
  const score = useGameStore((s) => s.score);
  const distance = useGameStore((s) => s.distance);
  const multiplier = useGameStore((s) => s.multiplier);
  const highScore = useProgressStore((s) => s.highScore);
  return (
    <div className="paper-chip px-3.5 py-2 flex items-center gap-3">
      <div>
        <div className="text-[10px] font-bold uppercase tracking-wider text-amber-800">Điểm</div>
        <div className="font-display text-2xl md:text-3xl font-extrabold leading-none tabular-nums">{formatNumber(score)}</div>
        <div className="text-[10px] font-semibold text-amber-900/70">Kỷ lục {formatNumber(Math.max(highScore, score))}</div>
      </div>
      <div className="flex flex-col items-center gap-1">
        <span className="rounded-lg bg-red-700 text-yellow-100 font-display font-extrabold text-lg px-2 leading-tight">x{multiplier}</span>
        <span className="text-xs font-extrabold text-green-800 tabular-nums">{Math.floor(distance)}m</span>
      </div>
    </div>
  );
};

const CoinBlock: React.FC = () => {
  const coins = useGameStore((s) => s.coins);
  const toNext = 20 - (coins % 20);
  return (
    <div className="paper-chip px-3 py-1.5 flex items-center gap-2">
      <CoinIcon className="w-6 h-6" />
      <div className="leading-none">
        <div className="font-display text-2xl font-extrabold tabular-nums">{coins}</div>
        <div className="text-[9px] font-bold text-amber-800">x+1 sau {toNext} xu</div>
      </div>
    </div>
  );
};

const PowerUpBar: React.FC = () => {
  const active = useGameStore((s) => s.activePowerUp);
  const left = useGameStore((s) => s.powerUpTimeLeft);
  const total = useGameStore((s) => s.powerUpDuration);
  if (active === 'NONE') return null;
  const info = POWER_INFO[active];
  return (
    <div className="paper-chip self-center w-full max-w-xs px-3 py-2 animate-pop-in">
      <div className="flex items-center justify-between text-sm font-extrabold mb-1">
        <span className="flex items-center gap-1.5" style={{ color: info.color }}>
          <info.Icon className="w-4 h-4" /> {info.item}
        </span>
        <span className="tabular-nums">{left.toFixed(1)}s</span>
      </div>
      <div className="h-2.5 rounded-full bg-amber-900/15 overflow-hidden">
        <div className="h-full rounded-full" style={{ width: `${Math.max(0, (left / total) * 100)}%`, background: info.color }} />
      </div>
    </div>
  );
};

export const Toasts: React.FC = () => {
  const toasts = useGameStore((s) => s.toasts);
  return (
    <div className="absolute top-24 md:top-6 left-1/2 -translate-x-1/2 z-30 flex flex-col items-center gap-2 pointer-events-none w-[90%] max-w-md">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`animate-slide-down rounded-2xl px-4 py-2 text-center font-extrabold shadow-lg border-2 ${
            t.kind === 'mission'
              ? 'bg-green-700 text-green-50 border-green-950 text-sm'
              : t.kind === 'biome'
              ? 'bg-amber-50/95 text-amber-900 border-amber-800 font-display text-xl'
              : 'bg-red-700 text-yellow-100 border-red-950 font-display text-lg'
          }`}
        >
          {t.text}
        </div>
      ))}
    </div>
  );
};

const TouchButton: React.FC<{ onPress: () => void; children: React.ReactNode; label: string; tone?: string }> = ({ onPress, children, label, tone = 'btn-paper' }) => (
  <button
    onPointerDown={(e) => {
      e.preventDefault();
      onPress();
    }}
    className={`btn ${tone} w-14 h-14`}
    aria-label={label}
  >
    {children}
  </button>
);

export const HUD: React.FC = () => {
  const pauseGame = useGameStore((s) => s.pauseGame);
  const act = (fn: (s: ReturnType<typeof useGameStore.getState>) => void) => () => fn(useGameStore.getState());

  return (
    <div className="absolute inset-0 pointer-events-none z-20 flex flex-col justify-between p-3 md:p-5">
      <div className="flex justify-between items-start gap-2">
        <ScoreBlock />
        <div className="flex items-start gap-2 pointer-events-auto">
          <CoinBlock />
          <MuteButton />
          <button onClick={pauseGame} className="btn btn-paper w-11 h-11" aria-label="Tạm dừng">
            <Pause className="w-5 h-5 fill-current" />
          </button>
        </div>
      </div>

      <div className="flex flex-col gap-3">
        <PowerUpBar />
        {/* On-screen buttons for touch devices */}
        <div className="flex justify-between items-end pointer-events-auto md:hidden">
          <div className="flex gap-2">
            <TouchButton label="Sang trái" onPress={act((s) => s.moveLeft())}>
              <ArrowLeft className="w-7 h-7" />
            </TouchButton>
            <TouchButton label="Sang phải" onPress={act((s) => s.moveRight())}>
              <ArrowRight className="w-7 h-7" />
            </TouchButton>
          </div>
          <div className="flex gap-2">
            <TouchButton label="Trượt" onPress={act((s) => s.setSliding(true))}>
              <ArrowDown className="w-7 h-7" />
            </TouchButton>
            <TouchButton label="Nhảy" tone="btn-green" onPress={act((s) => s.setJumping(true))}>
              <ArrowUp className="w-7 h-7" />
            </TouchButton>
          </div>
        </div>
      </div>
    </div>
  );
};
