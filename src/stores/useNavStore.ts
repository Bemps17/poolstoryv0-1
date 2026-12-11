import { create } from 'zustand';

/**
 * Tabs (with the tab bar): train = lessons and drills, quick = the free table (home), sim = the simulator.
 * Secondary screens (no tab bar): table = the full editor (drawing, all balls), library = saved positions, settings.
 */
export type Screen = 'quick' | 'train' | 'sim' | 'table' | 'library' | 'settings';
export type TabScreen = 'train' | 'quick' | 'sim';
export const TAB_SCREENS: TabScreen[] = ['train', 'quick', 'sim'];
export const isTab = (s: Screen): s is TabScreen => (TAB_SCREENS as Screen[]).includes(s);

export type TrainTab = 'learn' | 'exercises';

/** Which screen is shown. The app always starts on the free table. */
interface NavState {
  screen: Screen;
  /** Screen shown before the current one (settings go back there). */
  previous: Screen;
  /** Part shown in the « Tutos & exos » tab. */
  trainTab: TrainTab;
  go: (screen: Screen) => void;
  setTrainTab: (tab: TrainTab) => void;
}

export const useNavStore = create<NavState>()((set) => ({
  screen: 'quick',
  previous: 'quick',
  trainTab: 'learn',
  go: (screen) => set((s) => (s.screen === screen ? s : { screen, previous: s.screen })),
  setTrainTab: (trainTab) => set({ trainTab }),
}));
