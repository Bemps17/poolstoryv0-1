import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface PracticeResult {
  success: number;
  fail: number;
  /** Last attempt, ms since epoch. */
  last: number;
}

/** Exercise in progress on the table, and the tally of attempts per exercise. */
interface PracticeState {
  activeId: string | null;
  results: Record<string, PracticeResult>;
  setActive: (id: string | null) => void;
  record: (id: string, ok: boolean) => void;
  reset: (id: string) => void;
}

export const usePracticeStore = create<PracticeState>()(
  persist(
    (set) => ({
      activeId: null,
      results: {},
      setActive: (activeId) => set({ activeId }),
      record: (id, ok) =>
        set((s) => {
          const r = s.results[id] ?? { success: 0, fail: 0, last: 0 };
          return {
            results: {
              ...s.results,
              [id]: { success: r.success + (ok ? 1 : 0), fail: r.fail + (ok ? 0 : 1), last: Date.now() },
            },
          };
        }),
      reset: (id) =>
        set((s) => {
          const results = { ...s.results };
          delete results[id];
          return { results };
        }),
    }),
    { name: 'poolstory-practice', version: 1 }
  )
);
