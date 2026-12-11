import React from 'react';
import { ArrowLeft, ArrowUpCircle } from 'lucide-react';
import { useGameStore } from '../../store/useGameStore';
import { useProgressStore, upgradeCost, UpgradeType } from '../../store/useProgressStore';
import { POWERUP_BASE_DURATION, POWERUP_LEVEL_BONUS, POWERUP_MAX_LEVEL } from '../../utils/constants';
import { CoinIcon, POWER_INFO, WalletChip, click, formatNumber } from './common';
import { soundManager } from '../../utils/soundEffects';

const TYPES: UpgradeType[] = ['SHIELD', 'MAGNET', 'NITRO'];

export const ShopPanel: React.FC = () => {
  const openMenu = useGameStore((s) => s.openMenu);
  const upgrades = useProgressStore((s) => s.upgrades);
  const totalCoins = useProgressStore((s) => s.totalCoins);
  const buyUpgrade = useProgressStore((s) => s.buyUpgrade);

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
        <WalletChip />
      </div>

      <div className="flex-1 flex items-end md:items-center">
        <div className="pointer-events-auto paper-card w-full md:w-[460px] p-5 animate-pop-in">
          <h2 className="font-display text-3xl font-extrabold text-red-800">Chợ phiên nâng cấp</h2>
          <p className="text-sm text-amber-950/75 mb-3">Dùng xu tích lũy để vật phẩm có hiệu lực lâu hơn.</p>
          <div className="flex flex-col gap-3">
            {TYPES.map((t) => {
              const info = POWER_INFO[t];
              const level = upgrades[t];
              const cost = upgradeCost(level);
              const duration = POWERUP_BASE_DURATION[t] + POWERUP_LEVEL_BONUS[t] * level;
              return (
                <div key={t} className="rounded-2xl border-2 border-amber-800/40 bg-white/60 p-3 flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl flex items-center justify-center text-white shrink-0" style={{ background: info.color }}>
                    <info.Icon className="w-7 h-7" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-extrabold leading-tight">
                      {info.item} <span className="text-xs font-semibold text-amber-800">· {info.name}</span>
                    </div>
                    <div className="text-xs text-amber-950/70">
                      {info.desc} · <b>{duration.toFixed(1)}s</b>
                    </div>
                    <div className="flex gap-1 mt-1.5">
                      {Array.from({ length: POWERUP_MAX_LEVEL }).map((_, i) => (
                        <span key={i} className="h-2 flex-1 rounded-full" style={{ background: i < level ? info.color : 'rgba(120,53,15,0.18)' }} />
                      ))}
                    </div>
                  </div>
                  {cost === null ? (
                    <span className="text-sm font-extrabold text-green-700 shrink-0">TỐI ĐA</span>
                  ) : (
                    <button
                      onClick={() => {
                        if (buyUpgrade(t)) soundManager.playPowerUpSound();
                      }}
                      disabled={totalCoins < cost}
                      className="btn btn-gold px-3 py-2 text-sm shrink-0 flex-col gap-0"
                    >
                      <span className="flex items-center gap-1">
                        <ArrowUpCircle className="w-4 h-4" /> Nâng
                      </span>
                      <span className="flex items-center gap-1">
                        <CoinIcon className="w-3.5 h-3.5" /> {formatNumber(cost)}
                      </span>
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
