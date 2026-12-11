import { create } from 'zustand';

/** quick = the table in full screen (home); table = the full editor (drawing, all balls). */
export type Screen = 'quick' | 'library' | 'table';
export type LibraryTab = 'positions' | 'debriefs' | 'exercises';

/** Which screen is shown. The app always starts on the quick table. */
interface NavState {
  screen: Screen;
  tab: LibraryTab;
  go: (screen: Screen) => void;
  setTab: (tab: LibraryTab) => void;
}

export const useNavStore = create<NavState>()((set) => ({
  screen: 'quick',
  tab: 'positions',
  go: (screen) => set({ screen }),
  setTab: (tab) => set({ tab }),
}));
