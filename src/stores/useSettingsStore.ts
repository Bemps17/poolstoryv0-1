import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { DisciplineKey, ThemeKey } from '../config/constants';

interface SettingsState {
  discipline: DisciplineKey;
  theme: ThemeKey;
  isTV: boolean;
  is3D: boolean;
  showGuides: boolean;
  soundEnabled: boolean;
  hapticEnabled: boolean;
  
  setDiscipline: (discipline: DisciplineKey) => void;
  setTheme: (theme: ThemeKey) => void;
  toggleTV: () => void;
  toggle3D: () => void;
  toggleGuides: () => void;
  toggleSound: () => void;
  toggleHaptic: () => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      discipline: 'ultimatePool',
      theme: 'standard',
      isTV: false,
      is3D: false,
      showGuides: true,
      soundEnabled: true,
      hapticEnabled: true,

      setDiscipline: (discipline) => set({ discipline }),
      setTheme: (theme) => set({ theme }),
      toggleTV: () => set((state) => ({ isTV: !state.isTV })),
      toggle3D: () => set((state) => ({ is3D: !state.is3D })),
      toggleGuides: () => set((state) => ({ showGuides: !state.showGuides })),
      toggleSound: () => set((state) => ({ soundEnabled: !state.soundEnabled })),
      toggleHaptic: () => set((state) => ({ hapticEnabled: !state.hapticEnabled })),
    }),
    {
      name: 'poolstory-settings',
    }
  )
);
