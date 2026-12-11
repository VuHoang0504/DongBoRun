import React, { useState } from 'react';
import { Play, Users, Store, ScrollText, Trophy, Keyboard, Settings } from 'lucide-react';
import { useGameStore } from '../../store/useGameStore';
import { useProgressStore } from '../../store/useProgressStore';
import { getCharacter } from '../../data/characters';
import { DongSonEmblem } from './DongSonEmblem';
import { MissionsPanel } from './MissionsPanel';
import { SettingsPanel } from './SettingsPanel';
import { MuteButton, WalletChip, click, formatNumber } from './common';

export const MainMenu: React.FC = () => {
  const startGame = useGameStore((s) => s.startGame);
  const openCharacterSelect = useGameStore((s) => s.openCharacterSelect);
  const openShop = useGameStore((s) => s.openShop);
  const highScore = useProgressStore((s) => s.highScore);
  const selected = useProgressStore((s) => s.selectedCharacter);
  const missions = useProgressStore((s) => s.missions);
  const ensureMissions = useProgressStore((s) => s.ensureMissions);
  const [showMissions, setShowMissions] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const character = getCharacter(selected);
  const claimable = missions.filter((m) => m.done && !m.claimed).length;

  React.useEffect(() => ensureMissions(), [ensureMissions]);

  return (
    <div className="absolute inset-0 z-10 pointer-events-none flex flex-col p-4 md:p-6">
      {/* Top bar */}
      <div className="flex justify-between items-start pointer-events-auto animate-slide-down">
        <div className="paper-chip px-3 py-1.5 flex items-center gap-2">
          <Trophy className="w-5 h-5 text-amber-600" />
          <div className="leading-tight">
            <div className="text-[10px] font-bold uppercase tracking-wider text-amber-800">Kỷ lục</div>
            <div className="font-extrabold">{formatNumber(highScore)}</div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <WalletChip />
          <MuteButton />
          <button
            onClick={() => {
              click();
              setShowSettings(true);
            }}
            className="btn btn-paper w-11 h-11"
            aria-label="Cài đặt"
          >
            <Settings className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Menu card: left on wide screens (character shows on the right), bottom on phones */}
      <div className="flex-1 flex items-end md:items-center">
        <div className="pointer-events-auto paper-card w-full md:w-[420px] p-5 md:p-7 animate-pop-in relative overflow-hidden">
          <DongSonEmblem className="absolute -right-10 -top-10 w-44 h-44 opacity-15 text-amber-700" />
          <div className="relative">
            <div className="text-xs font-bold uppercase tracking-[0.2em] text-green-800">Endless runner làng quê</div>
            <h1 className="font-display title-outline text-5xl md:text-6xl leading-[0.95] my-2">
              Đồng Bò
              <br />
              Rush!
            </h1>
            <p className="text-sm text-amber-950/80 mb-4">
              Cùng <b style={{ color: character.accent }}>{character.name}</b> chạy qua cánh đồng, né trâu bò, nhảy đống rơm, cúi qua cổng làng và gom thật nhiều xu!
            </p>

            <button
              onClick={() => {
                click();
                startGame();
              }}
              className="btn btn-primary w-full py-3.5 text-2xl font-display"
            >
              <Play className="w-7 h-7 fill-current" /> CHẠY NGAY
            </button>

            <div className="grid grid-cols-3 gap-2 mt-3">
              <button
                onClick={() => {
                  click();
                  openCharacterSelect();
                }}
                className="btn btn-green py-2.5 flex-col gap-0.5 text-sm"
              >
                <Users className="w-5 h-5" /> Nhân vật
              </button>
              <button
                onClick={() => {
                  click();
                  openShop();
                }}
                className="btn btn-gold py-2.5 flex-col gap-0.5 text-sm"
              >
                <Store className="w-5 h-5" /> Cửa hàng
              </button>
              <button
                onClick={() => {
                  click();
                  setShowMissions(true);
                }}
                className="btn btn-paper py-2.5 flex-col gap-0.5 text-sm relative"
              >
                <ScrollText className="w-5 h-5" /> Nhiệm vụ
                {claimable > 0 && (
                  <span className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-red-600 text-white text-xs font-black flex items-center justify-center border-2 border-white animate-bounce">
                    {claimable}
                  </span>
                )}
              </button>
            </div>

            <div className="hidden md:flex items-center gap-2 mt-4 text-[11px] font-semibold text-amber-900/75">
              <Keyboard className="w-4 h-4" />
              <span>A/D hoặc ←/→ đổi làn · W/Space nhảy · S/↓ trượt · Esc tạm dừng</span>
            </div>
            <div className="md:hidden mt-3 text-[11px] font-semibold text-amber-900/75 text-center">Vuốt trái/phải đổi làn · vuốt lên nhảy · vuốt xuống trượt</div>
          </div>
        </div>
      </div>

      {showMissions && <MissionsPanel onClose={() => setShowMissions(false)} />}
      {showSettings && <SettingsPanel onClose={() => setShowSettings(false)} />}
    </div>
  );
};
