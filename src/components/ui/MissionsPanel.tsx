import React from 'react';
import { X, CheckCircle2, ScrollText } from 'lucide-react';
import { useProgressStore } from '../../store/useProgressStore';
import { MISSION_POOL, missionLabel } from '../../data/missions';
import { CoinIcon, click, formatNumber } from './common';

export const MissionList: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const missions = useProgressStore((s) => s.missions);
  const claimMission = useProgressStore((s) => s.claimMission);

  return (
    <div className="flex flex-col gap-2.5">
      {missions.map((m) => {
        const tpl = MISSION_POOL.find((t) => t.id === m.id);
        if (!tpl) return null;
        const pct = Math.min(100, (m.progress / tpl.target) * 100);
        return (
          <div key={m.id} className={`rounded-2xl border-2 ${m.done ? 'border-green-700 bg-green-50' : 'border-amber-800/40 bg-white/60'} p-2.5`}>
            <div className="flex items-center justify-between gap-2">
              <div className="text-sm font-bold leading-tight">
                {missionLabel(tpl)}
                <span className="ml-1.5 text-[11px] font-semibold text-amber-800/80">{tpl.scope === 'RUN' ? '· 1 lượt' : '· cả ngày'}</span>
              </div>
              {m.claimed ? (
                <span className="flex items-center gap-1 text-xs font-extrabold text-green-700 shrink-0">
                  <CheckCircle2 className="w-4 h-4" /> Đã nhận
                </span>
              ) : m.done && !compact ? (
                <button
                  onClick={() => {
                    click();
                    claimMission(m.id);
                  }}
                  className="btn btn-gold px-3 py-1 text-sm shrink-0"
                >
                  Nhận <CoinIcon className="w-4 h-4" /> {tpl.reward}
                </button>
              ) : (
                <span className="flex items-center gap-1 text-xs font-extrabold text-amber-800 shrink-0">
                  <CoinIcon className="w-3.5 h-3.5" /> {tpl.reward}
                </span>
              )}
            </div>
            <div className="mt-1.5 h-2.5 rounded-full bg-amber-900/15 overflow-hidden">
              <div className={`h-full rounded-full ${m.done ? 'bg-green-600' : 'bamboo-bar'}`} style={{ width: `${pct}%` }} />
            </div>
            <div className="mt-0.5 text-[11px] font-semibold text-amber-900/70 text-right">
              {formatNumber(m.progress)} / {formatNumber(tpl.target)}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export const MissionsPanel: React.FC<{ onClose: () => void }> = ({ onClose }) => (
  <div className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-fade-in pointer-events-auto" onClick={onClose}>
    <div className="paper-card w-full max-w-md p-5 animate-pop-in" onClick={(e) => e.stopPropagation()}>
      <div className="flex items-center justify-between mb-3">
        <h2 className="font-display text-2xl font-extrabold flex items-center gap-2 text-red-800">
          <ScrollText className="w-6 h-6" /> Nhiệm vụ hôm nay
        </h2>
        <button onClick={onClose} className="btn btn-paper w-9 h-9" aria-label="Đóng">
          <X className="w-4 h-4" />
        </button>
      </div>
      <p className="text-xs text-amber-900/80 mb-3">Nhiệm vụ đổi mới mỗi ngày. Hoàn thành để nhận xu thưởng!</p>
      <MissionList />
    </div>
  </div>
);
