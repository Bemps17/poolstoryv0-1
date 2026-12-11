import { create } from 'zustand';

/**
 * quick = the table in full screen (home); table = the full editor (drawing, all balls);
 * library = saved positions; exercises; learn = lessons; settings.
 */
export type Screen = 'quick' | 'table' | 'library' | 'exercises' | 'learn' | 'settings';

/** Which screen is shown. The app always starts on the quick table. */
interface NavState {
  screen: Screen;
  /** Screen shown before the current one (settings go back there). */
  previous: Screen;
  go: (screen: Screen) => void;
}

export const useNavStore = create<NavState>()((set) => ({
  screen: 'quick',
  previous: 'quick',
  go: (screen) => set((s) => (s.screen === screen ? s : { screen, previous: s.screen })),
}));
