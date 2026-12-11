import { create } from 'zustand';
import {
  BASE_SPEED,
  MAX_SPEED,
  NITRO_MIN_SPEED,
  LaneIndex,
  BIOME_LENGTH,
  COIN_SCORE,
  COINS_PER_MULTIPLIER,
  POWERUP_BASE_DURATION,
  POWERUP_LEVEL_BONUS,
  REVIVE_BASE_COST,
  REVIVE_IMMUNITY,
} from '../utils/constants';
import { soundManager } from '../utils/soundEffects';
import { useProgressStore } from './useProgressStore';
import { getCharacter, CharacterId } from '../data/characters';
import { MISSION_POOL, MissionStat, missionLabel } from '../data/missions';
import { playerRuntime, resetPlayerRuntime } from '../game/playerRuntime';

export type GameState = 'MENU' | 'CHARACTER_SELECT' | 'SHOP' | 'COUNTDOWN' | 'PLAYING' | 'PAUSED' | 'GAMEOVER';
export type PowerUpType = 'NONE' | 'SHIELD' | 'MAGNET' | 'NITRO';

export interface Toast {
  id: number;
  text: string;
  kind: 'mission' | 'biome' | 'info';
}

interface RunStats {
  jumps: number;
  slides: number;
  powerUps: number;
}

interface GameStoreState {
  gameState: GameState;
  previewCharacter: CharacterId;
  score: number;
  coins: number;
  coinPoints: number;
  distance: number;
  distancePoints: number;
  speed: number;
  multiplier: number;
  currentLane: LaneIndex;
  isJumping: boolean;
  isSliding: boolean;
  activePowerUp: PowerUpType;
  powerUpTimeLeft: number;
  powerUpDuration: number;
  countdown: number;
  runId: number;
  reviveToken: number;
  revivesUsed: number;
  coinsBanked: number;
  biomeIndex: number;
  isNewHighScore: boolean;
  runStats: RunStats;
  missionsDoneThisRun: string[];
  toasts: Toast[];

  openMenu: () => void;
  openCharacterSelect: () => void;
  openShop: () => void;
  setPreviewCharacter: (id: CharacterId) => void;
  startGame: () => void;
  tickCountdown: () => void;
  pauseGame: () => void;
  resumeGame: () => void;
  gameOver: () => void;
  revive: () => boolean;
  addCoin: (amount?: number) => void;
  advance: (traveledMeters: number) => void;
  moveLeft: () => void;
  moveRight: () => void;
  setJumping: (jumping: boolean) => void;
  setSliding: (sliding: boolean) => void;
  activatePowerUp: (powerUp: PowerUpType) => void;
  consumeShieldHit: () => void;
  updatePowerUpTimer: (deltaSeconds: number) => void;
  pushToast: (text: string, kind?: Toast['kind']) => void;
  dismissToast: (id: number) => void;
}

let toastSeq = 1;
let lastDistanceRecorded = 0;

export const reviveCost = (revivesUsed: number) => REVIVE_BASE_COST * 2 ** revivesUsed;

export const getEffectiveSpeed = (s: Pick<GameStoreState, 'speed' | 'activePowerUp'>) =>
  s.activePowerUp === 'NITRO' ? Math.max(s.speed, NITRO_MIN_SPEED) : s.speed;

export const BIOME_NAMES = ['Ban mai trên đồng lúa', 'Hoàng hôn làng quê', 'Đêm trăng đom đóm'];

const freshRun = () => ({
  score: 0,
  coins: 0,
  coinPoints: 0,
  distance: 0,
  distancePoints: 0,
  speed: BASE_SPEED,
  multiplier: 1,
  currentLane: 1 as LaneIndex,
  isJumping: false,
  isSliding: false,
  activePowerUp: 'NONE' as PowerUpType,
  powerUpTimeLeft: 0,
  powerUpDuration: 1,
  revivesUsed: 0,
  coinsBanked: 0,
  biomeIndex: 0,
  isNewHighScore: false,
  runStats: { jumps: 0, slides: 0, powerUps: 0 },
  missionsDoneThisRun: [] as string[],
  toasts: [] as Toast[],
});

export const useGameStore = create<GameStoreState>((set, get) => {
  /** Feeds a stat into the daily missions and toasts any mission that completes. */
  const recordMission = (stat: MissionStat, amount: number, runValue: number) => {
    const done = useProgressStore.getState().recordMission(stat, amount, runValue);
    if (done.length === 0) return;
    soundManager.playMissionSound();
    done.forEach((id) => {
      const tpl = MISSION_POOL.find((t) => t.id === id);
      if (tpl) get().pushToast(`Hoàn thành nhiệm vụ: ${missionLabel(tpl)} (+${tpl.reward} xu)`, 'mission');
    });
    set((s) => ({ missionsDoneThisRun: [...s.missionsDoneThisRun, ...done] }));
  };

  const bankCoins = () => {
    const { coins, coinsBanked } = get();
    useProgressStore.getState().addCoins(coins - coinsBanked);
    set({ coinsBanked: coins });
  };

  return {
    gameState: 'MENU',
    previewCharacter: useProgressStore.getState().selectedCharacter,
    countdown: 0,
    runId: 0,
    reviveToken: 0,
    ...freshRun(),

    openMenu: () => {
      // Leaving a finished run: make sure coins are banked
      if (get().gameState === 'PAUSED') bankCoins();
      set({ gameState: 'MENU', ...freshRun(), runId: get().runId + 1 });
      resetPlayerRuntime();
    },

    openCharacterSelect: () =>
      set({ gameState: 'CHARACTER_SELECT', previewCharacter: useProgressStore.getState().selectedCharacter }),

    openShop: () => set({ gameState: 'SHOP' }),

    setPreviewCharacter: (id) => set({ previewCharacter: id }),

    startGame: () => {
      const progress = useProgressStore.getState();
      progress.ensureMissions();
      if (get().gameState === 'PAUSED') bankCoins();
      resetPlayerRuntime();
      lastDistanceRecorded = 0;
      set({
        ...freshRun(),
        gameState: 'COUNTDOWN',
        countdown: 3,
        runId: get().runId + 1,
        previewCharacter: progress.selectedCharacter,
      });
      recordMission('runs', 1, 1);
    },

    tickCountdown: () => {
      const { countdown, gameState } = get();
      if (gameState !== 'COUNTDOWN') return;
      if (countdown <= 1) {
        soundManager.playCountdownGo();
        set({ gameState: 'PLAYING', countdown: 0 });
      } else {
        set({ countdown: countdown - 1 });
      }
    },

    pauseGame: () => {
      const { gameState } = get();
      if (gameState === 'PLAYING' || gameState === 'COUNTDOWN') {
        set({ gameState: 'PAUSED' });
      }
    },

    resumeGame: () => {
      if (get().gameState === 'PAUSED') set({ gameState: 'COUNTDOWN', countdown: 3 });
    },

    gameOver: () => {
      if (get().gameState !== 'PLAYING') return;
      soundManager.playGameOverSound();
      playerRuntime.crashShake = 0.45;
      bankCoins();
      const isNew = useProgressStore.getState().submitScore(get().score);
      set((s) => ({ gameState: 'GAMEOVER', isNewHighScore: s.isNewHighScore || isNew, isJumping: false, isSliding: false }));
    },

    revive: () => {
      const { gameState, revivesUsed, reviveToken } = get();
      if (gameState !== 'GAMEOVER') return false;
      if (!useProgressStore.getState().spendCoins(reviveCost(revivesUsed))) return false;
      playerRuntime.immunity = REVIVE_IMMUNITY + 3 * 0.7; // covers the countdown too
      playerRuntime.shieldHits = 0;
      set({
        gameState: 'COUNTDOWN',
        countdown: 3,
        revivesUsed: revivesUsed + 1,
        reviveToken: reviveToken + 1,
        activePowerUp: 'NONE',
        powerUpTimeLeft: 0,
        isJumping: false,
        isSliding: false,
      });
      return true;
    },

    addCoin: (amount = 1) => {
      soundManager.playCoinSound();
      const bonus = getCharacter(useProgressStore.getState().selectedCharacter).perk.coinBonus ?? 0;
      const s = get();
      const coins = s.coins + amount;
      const coinPoints = s.coinPoints + amount * (COIN_SCORE + bonus);
      const multiplier = 1 + Math.floor(coins / COINS_PER_MULTIPLIER);
      if (multiplier > s.multiplier) get().pushToast(`Hệ số nhân x${multiplier}!`, 'info');
      set({ coins, coinPoints, multiplier, score: Math.floor(s.distancePoints) + coinPoints });
      recordMission('coins', amount, coins);
    },

    advance: (traveled) => {
      const s = get();
      if (s.gameState !== 'PLAYING') return;
      const distance = s.distance + traveled;
      const distancePoints = s.distancePoints + traveled * s.multiplier;
      const speed = Math.min(MAX_SPEED, BASE_SPEED + 0.5 * (distance / 100) + 0.8 * (s.coins / 10));
      const biomeIndex = Math.floor(distance / BIOME_LENGTH) % BIOME_NAMES.length;
      if (biomeIndex !== s.biomeIndex) get().pushToast(BIOME_NAMES[biomeIndex], 'biome');
      set({ distance, distancePoints, speed, biomeIndex, score: Math.floor(distancePoints) + s.coinPoints });

      if (distance - lastDistanceRecorded >= 25) {
        const step = Math.floor(distance - lastDistanceRecorded);
        lastDistanceRecorded += step;
        recordMission('distance', step, Math.floor(distance));
      }
    },

    moveLeft: () => {
      const { currentLane, gameState } = get();
      if (gameState === 'PLAYING' && currentLane > 0) set({ currentLane: (currentLane - 1) as LaneIndex });
    },

    moveRight: () => {
      const { currentLane, gameState } = get();
      if (gameState === 'PLAYING' && currentLane < 2) set({ currentLane: (currentLane + 1) as LaneIndex });
    },

    setJumping: (isJumping) => {
      const s = get();
      if (isJumping) {
        if (s.gameState !== 'PLAYING' || s.isJumping) return;
        soundManager.playJumpSound();
        const jumps = s.runStats.jumps + 1;
        // Jumping cancels a slide
        set({ isJumping: true, isSliding: false, runStats: { ...s.runStats, jumps } });
        recordMission('jumps', 1, jumps);
      } else {
        set({ isJumping: false });
      }
    },

    setSliding: (isSliding) => {
      const s = get();
      if (isSliding) {
        if (s.gameState !== 'PLAYING' || s.isSliding) return;
        soundManager.playSlideSound();
        const slides = s.runStats.slides + 1;
        // Sliding mid-air slams the player back down
        set({ isSliding: true, isJumping: false, runStats: { ...s.runStats, slides } });
        recordMission('slides', 1, slides);
      } else {
        set({ isSliding: false });
      }
    },

    activatePowerUp: (powerUp) => {
      if (powerUp === 'NONE') {
        set({ activePowerUp: 'NONE', powerUpTimeLeft: 0 });
        return;
      }
      soundManager.playPowerUpSound();
      const progress = useProgressStore.getState();
      const perk = getCharacter(progress.selectedCharacter).perk;
      let duration = POWERUP_BASE_DURATION[powerUp] + POWERUP_LEVEL_BONUS[powerUp] * progress.upgrades[powerUp];
      if (powerUp === 'MAGNET') duration += perk.magnetBonus ?? 0;
      if (powerUp === 'NITRO') duration += perk.nitroBonus ?? 0;
      playerRuntime.shieldHits = powerUp === 'SHIELD' ? perk.shieldHits ?? 1 : 0;

      const powerUps = get().runStats.powerUps + 1;
      set((s) => ({
        activePowerUp: powerUp,
        powerUpTimeLeft: duration,
        powerUpDuration: duration,
        runStats: { ...s.runStats, powerUps },
      }));
      recordMission('powerUps', 1, powerUps);
    },

    consumeShieldHit: () => {
      soundManager.playShieldBreakSound();
      playerRuntime.shieldHits -= 1;
      playerRuntime.crashShake = 0.25;
      if (playerRuntime.shieldHits <= 0) set({ activePowerUp: 'NONE', powerUpTimeLeft: 0 });
    },

    updatePowerUpTimer: (deltaSeconds) => {
      const { activePowerUp, powerUpTimeLeft } = get();
      if (activePowerUp === 'NONE') return;
      const nextTime = Math.max(0, powerUpTimeLeft - deltaSeconds);
      if (nextTime === 0) {
        playerRuntime.shieldHits = 0;
        // Short grace period so a nitro ending inside an obstacle is not an instant loss
        if (activePowerUp === 'NITRO') playerRuntime.immunity = Math.max(playerRuntime.immunity, 0.6);
        set({ activePowerUp: 'NONE', powerUpTimeLeft: 0 });
      } else {
        set({ powerUpTimeLeft: nextTime });
      }
    },

    pushToast: (text, kind = 'info') => {
      const id = toastSeq++;
      set((s) => ({ toasts: [...s.toasts.slice(-2), { id, text, kind }] }));
      window.setTimeout(() => get().dismissToast(id), 2800);
    },

    dismissToast: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
  };
});
