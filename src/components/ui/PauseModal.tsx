import React from 'react';
import { Play, Home, RotateCcw, Settings } from 'lucide-react';
import { useGameStore } from '../../store/useGameStore';
import { MissionList } from './MissionsPanel';
import { MuteButton, click } from './common';
import { SettingsPanel } from './SettingsPanel';

export const PauseModal: React.FC = () => {
  const resumeGame = useGameStore((s) => s.resumeGame);
  const openMenu = useGameStore((s) => s.openMenu);
  const startGame = useGameStore((s) => s.startGame);
  const [showSettings, setShowSettings] = React.useState(false);

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center p-4 bg-black/35 backdrop-blur-sm animate-fade-in pointer-events-auto">
      <div className="paper-card p-5 md:p-6 max-w-sm w-full animate-pop-in">
        <div className="flex items-center justify-between">
          <h2 className="font-display title-outline text-4xl">Tạm dừng</h2>
          <div className="flex gap-2">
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
        <p className="text-sm text-amber-950/75 mt-1 mb-3">Nghỉ chân uống ngụm nước chè đã nào…</p>
        <div className="max-h-56 overflow-y-auto pr-1 mb-4">
          <MissionList compact />
        </div>
        <div className="flex flex-col gap-2.5">
          <button
            onClick={() => {
              click();
              resumeGame();
            }}
            className="btn btn-primary w-full py-3 text-xl font-display"
          >
            <Play className="w-5 h-5 fill-current" /> Chạy tiếp
          </button>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              onClick={() => {
                click();
                startGame();
              }}
              className="btn btn-paper py-2.5 text-sm"
            >
              <RotateCcw className="w-4 h-4" /> Chơi lại
            </button>
            <button
              onClick={() => {
                click();
                openMenu();
              }}
              className="btn btn-paper py-2.5 text-sm"
            >
              <Home className="w-4 h-4" /> Trang chủ
            </button>
          </div>
        </div>
      </div>
      {showSettings && <SettingsPanel onClose={() => setShowSettings(false)} />}
    </div>
  );
};
