import { useEffect, useRef } from 'react';
import { useGameStore } from '../store/useGameStore';

const GAME_KEYS = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space', 'KeyA', 'KeyD', 'KeyW', 'KeyS'];

/** Keyboard + swipe controls. Listeners are attached once and read the store on demand. */
export const useControls = () => {
  const touchStartRef = useRef<{ x: number; y: number; t: number } | null>(null);

  useEffect(() => {
    const act = (action: 'left' | 'right' | 'jump' | 'slide') => {
      const s = useGameStore.getState();
      if (s.gameState !== 'PLAYING') return;
      if (action === 'left') s.moveLeft();
      else if (action === 'right') s.moveRight();
      else if (action === 'jump') s.setJumping(true);
      else s.setSliding(true);
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      const s = useGameStore.getState();
      if (GAME_KEYS.includes(e.code)) e.preventDefault();

      if (e.code === 'Escape' || e.code === 'KeyP') {
        if (s.gameState === 'PLAYING' || s.gameState === 'COUNTDOWN') s.pauseGame();
        else if (s.gameState === 'PAUSED') s.resumeGame();
        return;
      }
      if ((e.code === 'Space' || e.code === 'Enter') && (s.gameState === 'MENU' || s.gameState === 'GAMEOVER')) {
        if (e.repeat) return;
        s.startGame();
        return;
      }
      if (e.repeat) return;

      switch (e.code) {
        case 'ArrowLeft':
        case 'KeyA':
          act('left');
          break;
        case 'ArrowRight':
        case 'KeyD':
          act('right');
          break;
        case 'ArrowUp':
        case 'KeyW':
        case 'Space':
          act('jump');
          break;
        case 'ArrowDown':
        case 'KeyS':
          act('slide');
          break;
      }
    };

    const handleTouchStart = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        touchStartRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY, t: performance.now() };
      }
    };

    const handleTouchMove = (e: TouchEvent) => {
      // Trigger as soon as the swipe is long enough, for snappier controls
      const start = touchStartRef.current;
      if (!start || e.touches.length === 0) return;
      const dx = e.touches[0].clientX - start.x;
      const dy = e.touches[0].clientY - start.y;
      const min = 28;
      if (Math.abs(dx) < min && Math.abs(dy) < min) return;
      if (Math.abs(dx) > Math.abs(dy)) act(dx > 0 ? 'right' : 'left');
      else act(dy < 0 ? 'jump' : 'slide');
      touchStartRef.current = null;
    };

    const handleTouchEnd = () => {
      touchStartRef.current = null;
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: true });
    window.addEventListener('touchend', handleTouchEnd);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleTouchEnd);
    };
  }, []);
};
