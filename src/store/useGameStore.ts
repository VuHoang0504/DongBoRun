import { create } from 'zustand';
import { BASE_SPEED, MAX_SPEED, LaneIndex } from '../utils/constants';
import { soundManager } from '../utils/soundEffects';

export type GameState = 'MENU' | 'PLAYING' | 'PAUSED' | 'GAMEOVER';
export type PowerUpType = 'NONE' | 'SHIELD' | 'MAGNET' | 'NITRO';

interface GameStoreState {
  // State
  gameState: GameState;
  score: number;
  highScore: number;
  coins: number;
  distance: number;
  speed: number;
  currentLane: LaneIndex;
  isJumping: boolean;
  isSliding: boolean;
  activePowerUp: PowerUpType;
  powerUpTimeLeft: number;

  // Actions
  startGame: () => void;
  pauseGame: () => void;
  resumeGame: () => void;
  gameOver: () => void;
  resetGame: () => void;
  addCoin: (amount?: number) => void;
  updateDistance: (deltaSeconds: number) => void;
  setLane: (laneIndex: LaneIndex) => void;
  moveLeft: () => void;
  moveRight: () => void;
  setJumping: (jumping: boolean) => void;
  setSliding: (sliding: boolean) => void;
  activatePowerUp: (powerUp: PowerUpType, duration: number) => void;
  updatePowerUpTimer: (deltaSeconds: number) => void;
}

const LOCAL_STORAGE_KEY = 'dong_bo_rush_highscore';

const getInitialHighScore = (): number => {
  try {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
    return saved ? parseInt(saved, 10) : 0;
  } catch {
    return 0;
  }
};

export const useGameStore = create<GameStoreState>((set, get) => ({
  // Initial State
  gameState: 'MENU',
  score: 0,
  highScore: getInitialHighScore(),
  coins: 0,
  distance: 0,
  speed: BASE_SPEED,
  currentLane: 1, // Center lane
  isJumping: false,
  isSliding: false,
  activePowerUp: 'NONE',
  powerUpTimeLeft: 0,

  // Actions
  startGame: () => {
    soundManager.startBGM();
    set({
      gameState: 'PLAYING',
      score: 0,
      coins: 0,
      distance: 0,
      speed: BASE_SPEED,
      currentLane: 1,
      isJumping: false,
      isSliding: false,
      activePowerUp: 'NONE',
      powerUpTimeLeft: 0,
    });
  },

  pauseGame: () => {
    if (get().gameState === 'PLAYING') {
      soundManager.stopBGM();
      set({ gameState: 'PAUSED' });
    }
  },

  resumeGame: () => {
    if (get().gameState === 'PAUSED') {
      soundManager.startBGM();
      set({ gameState: 'PLAYING' });
    }
  },

  gameOver: () => {
    soundManager.stopBGM();
    soundManager.playGameOverSound();
    const { score, highScore } = get();
    const newHighScore = Math.max(score, highScore);
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, newHighScore.toString());
    } catch (e) {
      console.warn('Could not save high score to localStorage:', e);
    }

    set({
      gameState: 'GAMEOVER',
      highScore: newHighScore,
    });
  },

  resetGame: () => {
    soundManager.stopBGM();
    set({
      gameState: 'MENU',
      score: 0,
      coins: 0,
      distance: 0,
      speed: BASE_SPEED,
      currentLane: 1,
      isJumping: false,
      isSliding: false,
      activePowerUp: 'NONE',
      powerUpTimeLeft: 0,
    });
  },

  addCoin: (amount = 1) => {
    soundManager.playCoinSound();
    set((state) => {
      const newCoins = state.coins + amount;
      const coinBonusScore = amount * 50;
      return {
        coins: newCoins,
        score: state.score + coinBonusScore,
      };
    });
  },

  updateDistance: (deltaSeconds) => {
    const state = get();
    if (state.gameState !== 'PLAYING') return;

    // Dynamic Speed Scaling Formula
    const newSpeed = Math.min(
      MAX_SPEED,
      BASE_SPEED + 0.5 * (state.distance / 100) + 0.8 * (state.coins / 10)
    );

    const traveled = newSpeed * deltaSeconds;
    const newDistance = state.distance + traveled;
    const newScore = state.score + Math.floor(traveled * 2);

    set({
      speed: newSpeed,
      distance: newDistance,
      score: newScore,
    });
  },

  setLane: (laneIndex) => {
    if (laneIndex >= 0 && laneIndex <= 2) {
      set({ currentLane: laneIndex });
    }
  },

  moveLeft: () => {
    const { currentLane } = get();
    if (currentLane > 0) {
      set({ currentLane: (currentLane - 1) as LaneIndex });
    }
  },

  moveRight: () => {
    const { currentLane } = get();
    if (currentLane < 2) {
      set({ currentLane: (currentLane + 1) as LaneIndex });
    }
  },

  setJumping: (isJumping) => {
    if (isJumping) soundManager.playJumpSound();
    set({ isJumping });
  },

  setSliding: (isSliding) => {
    if (isSliding) soundManager.playSlideSound();
    set({ isSliding });
  },

  activatePowerUp: (powerUp, duration) => {
    if (powerUp !== 'NONE') soundManager.playPowerUpSound();
    set({
      activePowerUp: powerUp,
      powerUpTimeLeft: duration,
    });
  },

  updatePowerUpTimer: (deltaSeconds) => {
    const { activePowerUp, powerUpTimeLeft } = get();
    if (activePowerUp === 'NONE' || powerUpTimeLeft <= 0) return;

    const nextTime = Math.max(0, powerUpTimeLeft - deltaSeconds);
    if (nextTime === 0) {
      set({ activePowerUp: 'NONE', powerUpTimeLeft: 0 });
    } else {
      set({ powerUpTimeLeft: nextTime });
    }
  },
}));
