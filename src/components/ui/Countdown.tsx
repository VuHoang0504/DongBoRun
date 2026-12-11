import React, { useEffect } from 'react';
import { useGameStore } from '../../store/useGameStore';
import { soundManager } from '../../utils/soundEffects';

/** 3-2-1 before a run starts, resumes, or continues after a revive. */
export const Countdown: React.FC = () => {
  const countdown = useGameStore((s) => s.countdown);
  const tick = useGameStore((s) => s.tickCountdown);

  useEffect(() => {
    soundManager.playClickSound();
    const id = window.setTimeout(tick, 700);
    return () => window.clearTimeout(id);
  }, [countdown, tick]);

  return (
    <div className="absolute inset-0 z-30 flex items-center justify-center pointer-events-none">
      <div key={countdown} className="font-display title-outline text-[9rem] leading-none animate-count-pop">
        {countdown}
      </div>
    </div>
  );
};
