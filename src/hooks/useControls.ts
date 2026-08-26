import { useEffect, useRef } from 'react';
import { useGameStore } from '../store/useGameStore';

export const useControls = () => {
  const { gameState, moveLeft, moveRight, setJumping, setSliding, isJumping, isSliding } = useGameStore();

  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    if (gameState !== 'PLAYING') return;

    const handleKeyDown = (e: KeyboardEvent) => {
      // Prevent default scrolling for arrow keys & space
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space', 'KeyA', 'KeyD', 'KeyW', 'KeyS'].includes(e.code)) {
        e.preventDefault();
      }

      switch (e.code) {
        case 'ArrowLeft':
        case 'KeyA':
          moveLeft();
          break;
        case 'ArrowRight':
        case 'KeyD':
          moveRight();
          break;
        case 'ArrowUp':
        case 'KeyW':
        case 'Space':
          if (!useGameStore.getState().isJumping && !useGameStore.getState().isSliding) {
            setJumping(true);
          }
          break;
        case 'ArrowDown':
        case 'KeyS':
          if (!useGameStore.getState().isSliding && !useGameStore.getState().isJumping) {
            setSliding(true);
          }
          break;
      }
    };

    const handleTouchStart = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        touchStartRef.current = {
          x: e.touches[0].clientX,
          y: e.touches[0].clientY,
        };
      }
    };

    const handleTouchEnd = (e: TouchEvent) => {
      if (!touchStartRef.current || e.changedTouches.length === 0) return;

      const touchEnd = {
        x: e.changedTouches[0].clientX,
        y: e.changedTouches[0].clientY,
      };

      const deltaX = touchEnd.x - touchStartRef.current.x;
      const deltaY = touchEnd.y - touchStartRef.current.y;
      const minSwipeDistance = 30;

      if (Math.abs(deltaX) > Math.abs(deltaY)) {
        // Horizontal Swipe
        if (Math.abs(deltaX) > minSwipeDistance) {
          if (deltaX > 0) {
            moveRight();
          } else {
            moveLeft();
          }
        }
      } else {
        // Vertical Swipe
        if (Math.abs(deltaY) > minSwipeDistance) {
          if (deltaY < 0) {
            // Swipe Up -> Jump
            if (!useGameStore.getState().isJumping && !useGameStore.getState().isSliding) {
              setJumping(true);
            }
          } else {
            // Swipe Down -> Slide
            if (!useGameStore.getState().isSliding && !useGameStore.getState().isJumping) {
              setSliding(true);
            }
          }
        }
      }

      touchStartRef.current = null;
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('touchstart', handleTouchStart, { passive: false });
    window.addEventListener('touchend', handleTouchEnd);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchend', handleTouchEnd);
    };
  }, [gameState, moveLeft, moveRight, setJumping, setSliding]);
};
