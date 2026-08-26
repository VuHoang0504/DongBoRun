import React from 'react';
import { useGameStore } from '../../store/useGameStore';
import { soundManager } from '../../utils/soundEffects';
import { Pause, Volume2, VolumeX, ArrowLeft, ArrowRight, ArrowUp, ArrowDown, Shield, Magnet, Zap } from 'lucide-react';
import { POWERUP_SHIELD_DURATION, POWERUP_MAGNET_DURATION, POWERUP_NITRO_DURATION } from '../../utils/constants';

export const HUD: React.FC = () => {
  const {
    score,
    highScore,
    coins,
    distance,
    speed,
    activePowerUp,
    powerUpTimeLeft,
    pauseGame,
    moveLeft,
    moveRight,
    setJumping,
    setSliding,
    isJumping,
    isSliding,
  } = useGameStore();

  const [muted, setMuted] = React.useState(soundManager.getIsMuted());

  const handleToggleMute = () => {
    const isNowMuted = soundManager.toggleMute();
    setMuted(isNowMuted);
  };

  // Max duration for current active powerup
  const getMaxPowerUpDuration = () => {
    if (activePowerUp === 'SHIELD') return POWERUP_SHIELD_DURATION;
    if (activePowerUp === 'MAGNET') return POWERUP_MAGNET_DURATION;
    if (activePowerUp === 'NITRO') return POWERUP_NITRO_DURATION;
    return 1;
  };

  const powerUpProgress = (powerUpTimeLeft / getMaxPowerUpDuration()) * 100;

  return (
    <div className="absolute inset-0 pointer-events-none z-20 flex flex-col justify-between p-4 md:p-6 font-sans">
      {/* Top Bar Stats */}
      <div className="w-full flex justify-between items-start pointer-events-auto gap-3">
        {/* Left Side: Score & HighScore */}
        <div className="dong-bo-card px-4 py-2.5 rounded-2xl flex items-center gap-4">
          <div>
            <div className="text-[10px] uppercase tracking-wider text-amber-400 font-bold">ĐIỂM SỐ</div>
            <div className="text-xl md:text-2xl font-black text-white">{score.toLocaleString()}</div>
          </div>
          <div className="h-8 w-px bg-slate-700" />
          <div>
            <div className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">KỶ LỤC</div>
            <div className="text-sm font-bold text-amber-300">{highScore.toLocaleString()}</div>
          </div>
        </div>

        {/* Right Side: Coins, Distance, Audio & Pause */}
        <div className="flex items-center gap-2 md:gap-3">
          <div className="dong-bo-card px-3.5 py-2 rounded-2xl flex items-center gap-2">
            <span className="text-xl">🪙</span>
            <span className="text-lg font-bold text-yellow-400">{coins}</span>
          </div>
          <div className="dong-bo-card px-3.5 py-2 rounded-2xl flex items-center gap-2">
            <span className="text-xl">🏃</span>
            <span className="text-lg font-bold text-emerald-400">{Math.floor(distance)}m</span>
          </div>
          <button
            onClick={handleToggleMute}
            className="dong-bo-card p-2.5 rounded-2xl text-white hover:bg-slate-700 transition-transform active:scale-95 cursor-pointer"
          >
            {muted ? <VolumeX className="w-5 h-5 text-red-400" /> : <Volume2 className="w-5 h-5 text-emerald-400" />}
          </button>
          <button
            onClick={pauseGame}
            className="dong-bo-card p-2.5 rounded-2xl text-white hover:bg-slate-700 transition-transform active:scale-95 cursor-pointer"
          >
            <Pause className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Active Power-up Timer Bar */}
      {activePowerUp !== 'NONE' && (
        <div className="pointer-events-auto self-center max-w-sm w-full dong-bo-card p-3 rounded-2xl border border-amber-400/50 shadow-xl my-2">
          <div className="flex items-center justify-between text-xs font-bold mb-1.5">
            <span className="flex items-center gap-1.5 text-white">
              {activePowerUp === 'SHIELD' && <Shield className="w-4 h-4 text-emerald-400" />}
              {activePowerUp === 'MAGNET' && <Magnet className="w-4 h-4 text-sky-400" />}
              {activePowerUp === 'NITRO' && <Zap className="w-4 h-4 text-orange-400" />}
              {activePowerUp === 'SHIELD' && 'BÁNH CHƯƠNG KHIÊN'}
              {activePowerUp === 'MAGNET' && 'NÓN LÁ HÚT COIN'}
              {activePowerUp === 'NITRO' && 'CÀ PHÊ NITRO BOOST'}
            </span>
            <span className="text-amber-300 font-mono">{powerUpTimeLeft.toFixed(1)}s</span>
          </div>
          <div className="w-full h-2.5 bg-slate-800 rounded-full overflow-hidden border border-slate-700">
            <div
              className={`h-full transition-all duration-100 rounded-full ${
                activePowerUp === 'SHIELD'
                  ? 'bg-emerald-500'
                  : activePowerUp === 'MAGNET'
                  ? 'bg-sky-500'
                  : 'bg-orange-500'
              }`}
              style={{ width: `${Math.max(0, powerUpProgress)}%` }}
            />
          </div>
        </div>
      )}

      {/* Bottom Mobile Onscreen Virtual Touch Controls */}
      <div className="w-full flex justify-between items-end pointer-events-auto md:hidden pb-2">
        {/* Left / Right Lane Switches */}
        <div className="flex gap-2">
          <button
            onClick={moveLeft}
            className="dong-bo-card w-14 h-14 rounded-2xl flex items-center justify-center text-white active:scale-90 transition-transform bg-slate-800/90 border-amber-400/40"
          >
            <ArrowLeft className="w-7 h-7 text-amber-300" />
          </button>
          <button
            onClick={moveRight}
            className="dong-bo-card w-14 h-14 rounded-2xl flex items-center justify-center text-white active:scale-90 transition-transform bg-slate-800/90 border-amber-400/40"
          >
            <ArrowRight className="w-7 h-7 text-amber-300" />
          </button>
        </div>

        {/* Jump / Slide Actions */}
        <div className="flex gap-2">
          <button
            onClick={() => !isJumping && !isSliding && setSliding(true)}
            className="dong-bo-card w-14 h-14 rounded-2xl flex items-center justify-center text-white active:scale-90 transition-transform bg-slate-800/90 border-amber-400/40"
          >
            <ArrowDown className="w-7 h-7 text-sky-400" />
          </button>
          <button
            onClick={() => !isJumping && !isSliding && setJumping(true)}
            className="dong-bo-card w-14 h-14 rounded-2xl flex items-center justify-center text-white active:scale-90 transition-transform bg-emerald-700/90 border-emerald-400/40"
          >
            <ArrowUp className="w-7 h-7 text-white" />
          </button>
        </div>
      </div>
    </div>
  );
};
