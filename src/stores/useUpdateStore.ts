import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { checkForUpdate, type AvailableUpdate } from '../services/updater';

type Status = 'idle' | 'checking' | 'available' | 'up-to-date' | 'error';

interface UpdateState {
  status: Status;
  update: AvailableUpdate | null;
  error: string | null;
  /** Last check, ms since epoch (persisted: automatic checks at most once a day). */
  lastCheck: number;
  /** Build whose « Nouveautés » the user has seen (persisted). */
  lastSeenBuild: number;
  check: () => Promise<void>;
  setLastSeenBuild: (build: number) => void;
}

export const useUpdateStore = create<UpdateState>()(
  persist(
    (set, get) => ({
      status: 'idle',
      update: null,
      error: null,
      lastCheck: 0,
      lastSeenBuild: 0,
      check: async () => {
        if (get().status === 'checking') return;
        set({ status: 'checking', error: null });
        try {
          const { update } = await checkForUpdate();
          set({ status: update ? 'available' : 'up-to-date', update, lastCheck: Date.now() });
        } catch (e) {
          set({ status: 'error', error: e instanceof Error ? e.message : String(e) });
        }
      },
      setLastSeenBuild: (lastSeenBuild) => set({ lastSeenBuild }),
    }),
    {
      name: 'poolstory-updates',
      version: 1,
      partialize: (s) => ({ lastCheck: s.lastCheck, lastSeenBuild: s.lastSeenBuild }),
    }
  )
);
