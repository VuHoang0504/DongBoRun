import { useEffect } from 'react';
import { useGameStore } from '../store/useGameStore';
import { soundManager } from '../utils/soundEffects';

/**
 * Chooses the music for the current screen:
 *  menus → calm sáo/đàn tranh theme, running → upbeat đàn bầu + trống,
 *  pause → ducked, game over → silence (the crash sting plays instead).
 * The running theme follows the scenery stage (morning / sunset / night).
 */
export const useMusicDirector = () => {
  const gameState = useGameStore((s) => s.gameState);
  const biomeIndex = useGameStore((s) => s.biomeIndex);

  useEffect(() => {
    switch (gameState) {
      case 'MENU':
      case 'CHARACTER_SELECT':
      case 'SHOP':
        soundManager.playMusic('menu');
        break;
      case 'COUNTDOWN':
      case 'PLAYING':
        soundManager.playMusic('run');
        break;
      case 'PAUSED':
        soundManager.duckMusic(true);
        break;
      case 'GAMEOVER':
        soundManager.stopMusic();
        break;
    }
  }, [gameState]);

  useEffect(() => {
    soundManager.setMusicMood(biomeIndex);
  }, [biomeIndex]);

  // Browsers only allow audio after a user gesture
  useEffect(() => {
    const unlock = () => soundManager.unlock();
    window.addEventListener('pointerdown', unlock);
    window.addEventListener('keydown', unlock);
    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
  }, []);
};
