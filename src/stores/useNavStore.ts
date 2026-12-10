import { create } from 'zustand';

export type Screen = 'library' | 'table';
export type LibraryTab = 'positions' | 'debriefs' | 'exercises';

/** Which screen is shown. The app always starts on the library. */
interface NavState {
  screen: Screen;
  tab: LibraryTab;
  go: (screen: Screen) => void;
  setTab: (tab: LibraryTab) => void;
}

export const useNavStore = create<NavState>()((set) => ({
  screen: 'library',
  tab: 'positions',
  go: (screen) => set({ screen }),
  setTab: (tab) => set({ tab }),
}));
