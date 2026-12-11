import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { CHARACTERS, CharacterId } from '../data/characters';
import { MISSION_POOL, MissionStat, pickMissionsForDay, todayKey } from '../data/missions';
import { POWERUP_MAX_LEVEL, POWERUP_UPGRADE_COSTS } from '../utils/constants';

export type UpgradeType = 'SHIELD' | 'MAGNET' | 'NITRO';

export interface MissionProgress {
  id: string;
  progress: number;
  done: boolean;
  claimed: boolean;
}

interface ProgressState {
  totalCoins: number;
  highScore: number;
  selectedCharacter: CharacterId;
  unlocked: CharacterId[];
  upgrades: Record<UpgradeType, number>;
  missionDate: string;
  missions: MissionProgress[];

  addCoins: (amount: number) => void;
  spendCoins: (amount: number) => boolean;
  unlockCharacter: (id: CharacterId) => boolean;
  selectCharacter: (id: CharacterId) => void;
  buyUpgrade: (type: UpgradeType) => boolean;
  submitScore: (score: number) => boolean;
  ensureMissions: () => void;
  /** Records progress for a stat. Returns ids of missions that just got completed. */
  recordMission: (stat: MissionStat, amount: number, runValue: number) => string[];
  claimMission: (id: string) => void;
}

const LEGACY_HIGHSCORE_KEY = 'dong_bo_rush_highscore';

const legacyHighScore = (): number => {
  try {
    const saved = localStorage.getItem(LEGACY_HIGHSCORE_KEY);
    return saved ? parseInt(saved, 10) || 0 : 0;
  } catch {
    return 0;
  }
};

const freshMissions = (date: string): MissionProgress[] =>
  pickMissionsForDay(date).map((id) => ({ id, progress: 0, done: false, claimed: false }));

export const upgradeCost = (level: number): number | null =>
  level >= POWERUP_MAX_LEVEL ? null : POWERUP_UPGRADE_COSTS[level];

export const useProgressStore = create<ProgressState>()(
  persist(
    (set, get) => ({
      totalCoins: 0,
      highScore: legacyHighScore(),
      selectedCharacter: 'teo',
      unlocked: ['teo'],
      upgrades: { SHIELD: 0, MAGNET: 0, NITRO: 0 },
      missionDate: todayKey(),
      missions: freshMissions(todayKey()),

      addCoins: (amount) => {
        if (amount <= 0) return;
        set((s) => ({ totalCoins: s.totalCoins + amount }));
      },

      spendCoins: (amount) => {
        if (get().totalCoins < amount) return false;
        set((s) => ({ totalCoins: s.totalCoins - amount }));
        return true;
      },

      unlockCharacter: (id) => {
        const { unlocked, totalCoins } = get();
        if (unlocked.includes(id)) return true;
        const def = CHARACTERS.find((c) => c.id === id);
        if (!def || totalCoins < def.price) return false;
        set({ totalCoins: totalCoins - def.price, unlocked: [...unlocked, id], selectedCharacter: id });
        return true;
      },

      selectCharacter: (id) => {
        if (get().unlocked.includes(id)) set({ selectedCharacter: id });
      },

      buyUpgrade: (type) => {
        const { upgrades, totalCoins } = get();
        const cost = upgradeCost(upgrades[type]);
        if (cost === null || totalCoins < cost) return false;
        set({ totalCoins: totalCoins - cost, upgrades: { ...upgrades, [type]: upgrades[type] + 1 } });
        return true;
      },

      submitScore: (score) => {
        if (score <= get().highScore) return false;
        set({ highScore: score });
        return true;
      },

      ensureMissions: () => {
        const today = todayKey();
        if (get().missionDate !== today) {
          set({ missionDate: today, missions: freshMissions(today) });
        }
      },

      recordMission: (stat, amount, runValue) => {
        const { missions } = get();
        const completed: string[] = [];
        let changed = false;
        const next = missions.map((m) => {
          if (m.done) return m;
          const tpl = MISSION_POOL.find((t) => t.id === m.id);
          if (!tpl || tpl.stat !== stat) return m;
          const progress = tpl.scope === 'TOTAL' ? m.progress + amount : Math.max(m.progress, runValue);
          const done = progress >= tpl.target;
          if (done) completed.push(m.id);
          changed = true;
          return { ...m, progress: Math.min(progress, tpl.target), done };
        });
        if (changed) set({ missions: next });
        return completed;
      },

      claimMission: (id) => {
        const { missions, totalCoins } = get();
        const m = missions.find((x) => x.id === id);
        const tpl = MISSION_POOL.find((t) => t.id === id);
        if (!m || !tpl || !m.done || m.claimed) return;
        set({
          totalCoins: totalCoins + tpl.reward,
          missions: missions.map((x) => (x.id === id ? { ...x, claimed: true } : x)),
        });
      },
    }),
    {
      name: 'dong_bo_rush_progress',
      version: 1,
      partialize: (s) => ({
        totalCoins: s.totalCoins,
        highScore: s.highScore,
        selectedCharacter: s.selectedCharacter,
        unlocked: s.unlocked,
        upgrades: s.upgrades,
        missionDate: s.missionDate,
        missions: s.missions,
      }),
    }
  )
);
