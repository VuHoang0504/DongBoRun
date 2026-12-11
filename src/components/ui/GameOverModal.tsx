import React from 'react';
import { RotateCcw, Home, Sparkles, HeartPulse, Trophy } from 'lucide-react';
import { useGameStore, reviveCost } from '../../store/useGameStore';
import { useProgressStore } from '../../store/useProgressStore';
import { getCharacter } from '../../data/characters';
import { MISSION_POOL, missionLabel } from '../../data/missions';
import { CoinIcon, click, formatNumber } from './common';

export const GameOverModal: React.FC = () => {
  const score = useGameStore((s) => s.score);
  const coins = useGameStore((s) => s.coins);
  const distance = useGameStore((s) => s.distance);
  const revivesUsed = useGameStore((s) => s.revivesUsed);
  const isNewHighScore = useGameStore((s) => s.isNewHighScore);
  const missionsDone = useGameStore((s) => s.missionsDoneThisRun);
  const startGame = useGameStore((s) => s.startGame);
  const openMenu = useGameStore((s) => s.openMenu);
  const revive = useGameStore((s) => s.revive);
  const highScore = useProgressStore((s) => s.highScore);
  const totalCoins = useProgressStore((s) => s.totalCoins);
  const character = getCharacter(useProgressStore((s) => s.selectedCharacter));

  const cost = reviveCost(revivesUsed);
  const canRevive = totalCoins >= cost;

  // Let the crash camera play for a moment before the card slides in
  const [visible, setVisible] = React.useState(false);
  React.useEffect(() => {
    const id = window.setTimeout(() => setVisible(true), 650);
    return () => window.clearTimeout(id);
  }, []);
  if (!visible) return null;

  return (
    <div className="fixed inset-0 z-30 flex items-end md:items-center justify-center p-4 bg-black/30 animate-fade-in pointer-events-auto">
      <div className="paper-card p-5 md:p-6 max-w-md w-full animate-pop-in">
        {isNewHighScore && (
          <div className="mx-auto w-fit flex items-center gap-1.5 rounded-full bg-amber-400 border-2 border-amber-800 px-3 py-0.5 text-xs font-black text-amber-950 mb-2 animate-bounce">
            <Sparkles className="w-4 h-4" /> KỶ LỤC MỚI!
          </div>
        )}
        <h2 className="font-display title-outline text-4xl md:text-5xl text-center">Ối! Vấp rồi!</h2>
        <p className="text-center text-sm text-amber-950/75 mt-1 mb-4">{character.name} va phải chướng ngại vật giữa đường làng.</p>

        <div className="grid grid-cols-3 gap-2 mb-3">
          <Stat label="Điểm" value={formatNumber(score)} />
          <Stat label="Xu" value={<span className="flex items-center justify-center gap-1"><CoinIcon className="w-4 h-4" />{coins}</span>} />
          <Stat label="Quãng đường" value={`${Math.floor(distance)}m`} />
        </div>

        <div className="flex items-center justify-between rounded-xl bg-amber-900/10 px-3 py-2 text-sm font-bold mb-3">
          <span className="flex items-center gap-1.5">
            <Trophy className="w-4 h-4 text-amber-600" /> Kỷ lục
          </span>
          <span>{formatNumber(highScore)}</span>
        </div>

        {missionsDone.length > 0 && (
          <div className="rounded-xl bg-green-700/10 border border-green-800/30 px-3 py-2 mb-3 text-xs font-bold text-green-900">
            {missionsDone.map((id) => {
              const tpl = MISSION_POOL.find((t) => t.id === id);
              return tpl ? <div key={id}>✓ {missionLabel(tpl)}</div> : null;
            })}
            <div className="font-semibold text-green-800/80 mt-0.5">Vào mục Nhiệm vụ ở trang chủ để nhận thưởng.</div>
          </div>
        )}

        <div className="flex flex-col gap-2.5">
          <button
            onClick={() => {
              click();
              revive();
            }}
            disabled={!canRevive}
            className="btn btn-green w-full py-3 text-lg"
          >
            <HeartPulse className="w-5 h-5" /> Hồi sinh · <CoinIcon className="w-4 h-4" /> {formatNumber(cost)}
          </button>
          {!canRevive && <div className="text-[11px] text-center font-semibold text-amber-900/70 -mt-1">Bạn đang có {formatNumber(totalCoins)} xu</div>}
          <button
            onClick={() => {
              click();
              startGame();
            }}
            className="btn btn-primary w-full py-3 text-xl font-display"
          >
            <RotateCcw className="w-5 h-5" /> Chạy lại
          </button>
          <button
            onClick={() => {
              click();
              openMenu();
            }}
            className="btn btn-paper w-full py-2.5 text-sm"
          >
            <Home className="w-4 h-4" /> Về trang chủ
          </button>
        </div>
      </div>
    </div>
  );
};

const Stat: React.FC<{ label: string; value: React.ReactNode }> = ({ label, value }) => (
  <div className="rounded-xl bg-white/70 border-2 border-amber-800/30 p-2 text-center">
    <div className="text-[10px] font-bold uppercase text-amber-800">{label}</div>
    <div className="font-display text-xl font-extrabold">{value}</div>
  </div>
);
