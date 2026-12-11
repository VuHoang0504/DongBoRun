import React from 'react';
import { ArrowLeft, ChevronLeft, ChevronRight, Lock, Check, Sparkles, Play } from 'lucide-react';
import { useGameStore } from '../../store/useGameStore';
import { useProgressStore } from '../../store/useProgressStore';
import { CHARACTERS } from '../../data/characters';
import { CoinIcon, WalletChip, click, formatNumber } from './common';
import { soundManager } from '../../utils/soundEffects';

export const CharacterSelect: React.FC = () => {
  const previewId = useGameStore((s) => s.previewCharacter);
  const setPreview = useGameStore((s) => s.setPreviewCharacter);
  const openMenu = useGameStore((s) => s.openMenu);
  const startGame = useGameStore((s) => s.startGame);
  const unlocked = useProgressStore((s) => s.unlocked);
  const selected = useProgressStore((s) => s.selectedCharacter);
  const totalCoins = useProgressStore((s) => s.totalCoins);
  const unlockCharacter = useProgressStore((s) => s.unlockCharacter);
  const selectCharacter = useProgressStore((s) => s.selectCharacter);

  const index = Math.max(0, CHARACTERS.findIndex((c) => c.id === previewId));
  const c = CHARACTERS[index];
  const isUnlocked = unlocked.includes(c.id);
  const isSelected = selected === c.id;
  const canAfford = totalCoins >= c.price;

  const go = (dir: 1 | -1) => {
    click();
    setPreview(CHARACTERS[(index + dir + CHARACTERS.length) % CHARACTERS.length].id);
  };

  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') go(-1);
      if (e.code === 'ArrowRight' || e.code === 'KeyD') go(1);
      if (e.code === 'Escape') openMenu();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  return (
    <div className="absolute inset-0 z-10 pointer-events-none flex flex-col p-4 md:p-6">
      <div className="flex justify-between items-start pointer-events-auto animate-slide-down">
        <button
          onClick={() => {
            click();
            openMenu();
          }}
          className="btn btn-paper px-4 py-2"
        >
          <ArrowLeft className="w-5 h-5" /> Quay lại
        </button>
        <h2 className="hidden md:block font-display title-outline text-4xl">Chọn nhân vật</h2>
        <WalletChip />
      </div>

      {/* Side arrows around the 3D model */}
      <div className="flex-1 flex items-center justify-between pointer-events-none">
        <button onClick={() => go(-1)} className="btn btn-paper w-14 h-14 pointer-events-auto" aria-label="Nhân vật trước">
          <ChevronLeft className="w-8 h-8" />
        </button>
        <button onClick={() => go(1)} className="btn btn-paper w-14 h-14 pointer-events-auto" aria-label="Nhân vật sau">
          <ChevronRight className="w-8 h-8" />
        </button>
      </div>

      <div className="pointer-events-auto self-center w-full max-w-xl animate-pop-in">
        {/* Roster chips */}
        <div className="flex justify-center gap-2 mb-3">
          {CHARACTERS.map((ch) => {
            const owned = unlocked.includes(ch.id);
            return (
              <button
                key={ch.id}
                onClick={() => {
                  click();
                  setPreview(ch.id);
                }}
                className={`relative w-16 h-14 rounded-2xl border-[3px] flex items-center justify-center font-display text-base leading-none font-extrabold transition-transform ${
                  ch.id === c.id ? 'scale-110 border-amber-900 shadow-lg' : 'border-amber-900/40 opacity-85'
                }`}
                style={{ background: `linear-gradient(180deg, ${ch.shirt}, ${ch.shirtTrim})`, color: '#fff' }}
                aria-label={ch.name}
              >
                <span className="text-outline">{ch.name}</span>
                {!owned && (
                  <span className="absolute -bottom-1.5 -right-1.5 bg-amber-900 text-white rounded-full p-1">
                    <Lock className="w-3 h-3" />
                  </span>
                )}
                {selected === ch.id && (
                  <span className="absolute -top-1.5 -right-1.5 bg-green-600 text-white rounded-full p-0.5 border-2 border-white">
                    <Check className="w-3 h-3" />
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className="paper-card p-4 md:p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="text-xs font-bold uppercase tracking-widest" style={{ color: c.accent }}>
                {c.title}
              </div>
              <div className="font-display text-3xl font-extrabold leading-none mt-0.5">{c.name}</div>
            </div>
            {!isUnlocked && (
              <div className="flex items-center gap-1.5 rounded-xl bg-amber-900/10 px-2.5 py-1 font-extrabold">
                <CoinIcon className="w-4 h-4" /> {formatNumber(c.price)}
              </div>
            )}
          </div>
          <p className="text-sm text-amber-950/80 mt-1.5">{c.description}</p>
          <div className="mt-2 flex items-center gap-2 rounded-xl bg-green-700/10 border border-green-800/30 px-3 py-1.5 text-sm font-bold text-green-900">
            <Sparkles className="w-4 h-4 shrink-0" /> {c.perk.label}
          </div>

          <div className="mt-3 flex gap-2">
            {isUnlocked ? (
              <>
                <button
                  onClick={() => {
                    click();
                    selectCharacter(c.id);
                  }}
                  disabled={isSelected}
                  className="btn btn-green flex-1 py-3 text-lg"
                >
                  {isSelected ? (
                    <>
                      <Check className="w-5 h-5" /> Đang dùng
                    </>
                  ) : (
                    'Chọn nhân vật này'
                  )}
                </button>
                <button
                  onClick={() => {
                    click();
                    selectCharacter(c.id);
                    startGame();
                  }}
                  className="btn btn-primary px-5 py-3 text-lg"
                >
                  <Play className="w-5 h-5 fill-current" /> Chạy
                </button>
              </>
            ) : (
              <button
                onClick={() => {
                  if (unlockCharacter(c.id)) soundManager.playPowerUpSound();
                }}
                disabled={!canAfford}
                className="btn btn-gold flex-1 py-3 text-lg"
              >
                <Lock className="w-5 h-5" /> Mở khóa · <CoinIcon className="w-5 h-5" /> {formatNumber(c.price)}
              </button>
            )}
          </div>
          {!isUnlocked && !canAfford && (
            <div className="mt-2 text-xs font-semibold text-red-800 text-center">
              Còn thiếu {formatNumber(c.price - totalCoins)} xu — chạy thêm vài vòng nhé!
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
