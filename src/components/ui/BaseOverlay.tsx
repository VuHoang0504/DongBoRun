import React from 'react';
import { useGameStore } from '../../store/useGameStore';
import { DongSonEmblem } from './DongSonEmblem';
import { HUD } from './HUD';
import { PauseModal } from './PauseModal';
import { GameOverModal } from './GameOverModal';
import { soundManager } from '../../utils/soundEffects';
import { Play, Trophy, Flame, Volume2, VolumeX, ArrowLeft, ArrowRight, ArrowUp, ArrowDown, Sparkles, Zap } from 'lucide-react';

export const BaseOverlay: React.FC = () => {
  const { gameState, highScore, startGame } = useGameStore();
  const [muted, setMuted] = React.useState(soundManager.getIsMuted());

  const handleToggleMute = () => {
    const isNowMuted = soundManager.toggleMute();
    setMuted(isNowMuted);
  };

  return (
    <>
      {/* 1. Ultra-Premium Redesigned Start Menu Screen */}
      {gameState === 'MENU' && (
        <div className="absolute inset-0 pointer-events-none z-10 flex flex-col justify-between p-4 md:p-6 font-sans overflow-hidden">
          {/* Ambient Background Glows */}
          <div className="absolute -top-32 -left-32 w-96 h-96 bg-amber-500/15 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-32 -right-32 w-96 h-96 bg-emerald-500/15 rounded-full blur-3xl pointer-events-none" />

          {/* Top Bar Header */}
          <div className="w-full flex justify-between items-start pointer-events-auto">
            {/* High Score Card */}
            <div className="dong-bo-card px-4 py-2.5 rounded-2xl flex items-center gap-3 border border-amber-400/40 shadow-lg">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 to-yellow-400 flex items-center justify-center text-slate-950 shadow-md">
                <Trophy className="w-5 h-5 fill-slate-950" />
              </div>
              <div>
                <div className="text-[10px] uppercase tracking-widest text-amber-300 font-bold">KỶ LỤC CAO NHẤT</div>
                <div className="text-xl font-black text-white">{highScore.toLocaleString()} điểm</div>
              </div>
            </div>

            {/* Audio Toggle Button */}
            <button
              onClick={handleToggleMute}
              className="dong-bo-card p-3 rounded-2xl text-white hover:bg-slate-800 transition-all active:scale-95 cursor-pointer border border-slate-700/60 shadow-lg"
            >
              {muted ? <VolumeX className="w-5 h-5 text-red-400" /> : <Volume2 className="w-5 h-5 text-emerald-400" />}
            </button>
          </div>

          {/* Main Hero Card Container */}
          <div className="pointer-events-auto self-center my-auto text-center max-w-lg w-full px-4">
            <div className="dong-bo-card p-6 md:p-9 rounded-3xl backdrop-blur-2xl bg-slate-950/85 border border-amber-400/50 shadow-[0_0_60px_rgba(250,204,21,0.25)] relative overflow-hidden">
              {/* Rotating Dong Son Bronze Drum Motif */}
              <div className="flex justify-center mb-4 relative">
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <div className="w-28 h-28 bg-amber-500/20 rounded-full blur-xl animate-pulse-slow" />
                </div>
                <DongSonEmblem className="w-24 h-24 text-amber-400 drop-shadow-[0_0_15px_rgba(250,204,21,0.6)]" />
              </div>

              {/* Character & Game Badges */}
              <div className="flex flex-wrap justify-center gap-2 mb-3">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-950/80 border border-emerald-500/40 text-emerald-400 text-xs font-bold shadow-sm">
                  <Flame className="w-3.5 h-3.5 fill-emerald-400" /> 3D Endless Runner Làng Quê
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-950/80 border border-red-500/40 text-red-400 text-xs font-bold shadow-sm">
                  <Sparkles className="w-3.5 h-3.5 fill-red-400" /> Model 3D: Spiderman
                </span>
              </div>

              {/* Title */}
              <h1 className="text-4xl md:text-5xl font-black tracking-tight mb-2 uppercase gold-gradient-text drop-shadow-[0_4px_10px_rgba(0,0,0,0.8)]">
                Đồng Bò Rush
              </h1>
              <p className="text-sm text-slate-300 mb-6 font-medium leading-relaxed">
                Cùng <strong className="text-amber-300 font-bold">Spiderman Tèo</strong> càn quét đống rơm, né bò tót, cúi trượt cổng làng & gom rương tiền vàng!
              </p>

              {/* Hero Action Button */}
              <button
                onClick={startGame}
                className="w-full py-4 px-8 rounded-2xl bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-black text-2xl shadow-[0_10px_25px_rgba(234,179,8,0.4)] flex items-center justify-center gap-3 transform hover:-translate-y-1 active:translate-y-0.5 transition-all cursor-pointer group"
              >
                <Play className="w-7 h-7 fill-slate-950 group-hover:scale-110 transition-transform" />
                <span>CHẠY NGAY</span>
                <Zap className="w-6 h-6 fill-slate-950 text-slate-950" />
              </button>

              {/* Controls Key Grid */}
              <div className="mt-6 pt-4 border-t border-slate-800 flex flex-wrap justify-center items-center gap-3 text-slate-400 text-xs">
                <span className="bg-slate-900/90 px-2.5 py-1 rounded-lg border border-slate-700/80 flex items-center gap-1 text-slate-200">
                  <ArrowLeft className="w-3.5 h-3.5 text-amber-400" /><ArrowRight className="w-3.5 h-3.5 text-amber-400" /> A / D / Trái Phải
                </span>
                <span className="bg-slate-900/90 px-2.5 py-1 rounded-lg border border-slate-700/80 flex items-center gap-1 text-slate-200">
                  <ArrowUp className="w-3.5 h-3.5 text-emerald-400" /> Space / W / Nhảy
                </span>
                <span className="bg-slate-900/90 px-2.5 py-1 rounded-lg border border-slate-700/80 flex items-center gap-1 text-slate-200">
                  <ArrowDown className="w-3.5 h-3.5 text-sky-400" /> S / Trượt
                </span>
              </div>
            </div>
          </div>

          {/* Footer Branding */}
          <div className="w-full text-center text-xs text-slate-500 font-semibold tracking-wide">
            Đồng Bò Rush • React Three Fiber • Spiderman GLTF Edition
          </div>
        </div>
      )}

      {/* 2. In-Game HUD Overlay */}
      {gameState === 'PLAYING' && <HUD />}

      {/* 3. Pause Modal */}
      {gameState === 'PAUSED' && <PauseModal />}

      {/* 4. Game Over Modal */}
      {gameState === 'GAMEOVER' && <GameOverModal />}
    </>
  );
};
