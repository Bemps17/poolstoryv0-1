import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type ErrorSource = 'error' | 'promise' | 'react' | 'console';

export interface ErrorEntry {
  id: string;
  /** Last time it happened, ms since epoch. */
  at: number;
  source: ErrorSource;
  message: string;
  stack?: string;
  /** App version and screen when it happened. */
  version: string;
  screen: string;
  /** Identical consecutive errors are grouped. */
  count: number;
}

const MAX_ENTRIES = 100;

interface ErrorLogState {
  entries: ErrorEntry[];
  add: (e: Omit<ErrorEntry, 'id' | 'at' | 'count'>) => void;
  clear: () => void;
}

/** Errors seen on this phone, newest first. Stays on the phone unless the user shares it. */
export const useErrorLogStore = create<ErrorLogState>()(
  persist(
    (set) => ({
      entries: [],
      add: (e) =>
        set((s) => {
          const [last, ...rest] = s.entries;
          if (last && last.message === e.message && last.source === e.source) {
            return { entries: [{ ...last, at: Date.now(), count: last.count + 1 }, ...rest] };
          }
          const entry: ErrorEntry = { ...e, id: Math.random().toString(36).slice(2, 10), at: Date.now(), count: 1 };
          return { entries: [entry, ...s.entries].slice(0, MAX_ENTRIES) };
        }),
      clear: () => set({ entries: [] }),
    }),
    { name: 'poolstory-errors', version: 1 }
  )
);

/** Plain-text report, to share by message or email. */
export function formatErrorReport(entries: ErrorEntry[], header: string): string {
  const lines = [header, `${entries.length} erreur(s)`, ''];
  for (const e of entries) {
    lines.push(
      `[${new Date(e.at).toLocaleString('fr-FR')}] ${e.source} · v${e.version} · écran ${e.screen}${e.count > 1 ? ` · ×${e.count}` : ''}`,
      e.message
    );
    if (e.stack) lines.push(e.stack.split('\n').slice(0, 8).join('\n'));
    lines.push('');
  }
  return lines.join('\n');
}
