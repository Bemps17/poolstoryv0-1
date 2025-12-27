import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { DisciplineKey, ThemeKey } from '../config/constants';

interface SettingsState {
  discipline: DisciplineKey;
  theme: ThemeKey;
  autoTheme: boolean;
  isTV: boolean;
  is3D: boolean;
  showGuides: boolean;
  soundEnabled: boolean;
  hapticEnabled: boolean;
  snapToGrid: boolean;
  guideMode: 'grid' | 'trajectory' | 'ghost' | 'angles' | 'system' | 'measure';
  
  setDiscipline: (discipline: DisciplineKey) => void;
  setTheme: (theme: ThemeKey) => void;
  toggleAutoTheme: () => void;
  toggleTV: () => void;
  toggle3D: () => void;
  toggleGuides: () => void;
  toggleSound: () => void;
  toggleHaptic: () => void;
  toggleSnapToGrid: () => void;
  setGuideMode: (mode: 'grid' | 'trajectory' | 'ghost' | 'angles' | 'system' | 'measure') => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      discipline: 'ultimatePool',
      theme: 'standard',
      autoTheme: false,
      isTV: false,
      is3D: false,
      showGuides: true,
      soundEnabled: true,
      hapticEnabled: true,
      snapToGrid: false,
      guideMode: 'grid',

      setDiscipline: (discipline) => set({ discipline }),
      setTheme: (theme) => set({ theme, autoTheme: false }),
      toggleAutoTheme: () => set((state) => ({ autoTheme: !state.autoTheme })),
      toggleTV: () => set((state) => ({ isTV: !state.isTV })),
      toggle3D: () => set((state) => ({ is3D: !state.is3D })),
      toggleGuides: () => set((state) => ({ showGuides: !state.showGuides })),
      toggleSound: () => set((state) => ({ soundEnabled: !state.soundEnabled })),
      toggleHaptic: () => set((state) => ({ hapticEnabled: !state.hapticEnabled })),
      toggleSnapToGrid: () => set((state) => ({ snapToGrid: !state.snapToGrid })),
      setGuideMode: (mode) => set({ guideMode: mode }),
    }),
    {
      name: 'poolstory-settings',
      onRehydrateStorage: () => (state) => {
        // Force Ultimate Pool as default discipline on first load
        if (state && !state.discipline) {
          state.discipline = 'ultimatePool';
        }
      },
    }
  )
);
