import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { soundManager } from '../utils/soundEffects';

/** 0 = no cap (follow the screen's refresh rate) */
export type FpsCap = 30 | 60 | 0;
export type Quality = 'high' | 'low';

interface SettingsState {
  fpsCap: FpsCap;
  quality: Quality;
  showFps: boolean;
  musicVolume: number;
  sfxVolume: number;
  setFpsCap: (fps: FpsCap) => void;
  setQuality: (q: Quality) => void;
  setShowFps: (show: boolean) => void;
  setMusicVolume: (v: number) => void;
  setSfxVolume: (v: number) => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set, get) => ({
      fpsCap: 60,
      quality: 'high',
      showFps: false,
      musicVolume: 0.7,
      sfxVolume: 0.8,
      setFpsCap: (fpsCap) => set({ fpsCap }),
      setQuality: (quality) => set({ quality }),
      setShowFps: (showFps) => set({ showFps }),
      setMusicVolume: (musicVolume) => {
        set({ musicVolume });
        soundManager.setVolumes(musicVolume, get().sfxVolume);
      },
      setSfxVolume: (sfxVolume) => {
        set({ sfxVolume });
        soundManager.setVolumes(get().musicVolume, sfxVolume);
      },
    }),
    {
      name: 'dong_bo_rush_settings',
      version: 1,
      onRehydrateStorage: () => (state) => {
        if (state) soundManager.setVolumes(state.musicVolume, state.sfxVolume);
      },
    }
  )
);

// Apply persisted volumes immediately (localStorage hydration is synchronous)
{
  const s = useSettingsStore.getState();
  soundManager.setVolumes(s.musicVolume, s.sfxVolume);
}
