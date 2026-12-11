import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Annotation, Ball, Board } from '../types';
import type { BallColor } from '../config/constants';
import { legacyPortraitToTable } from '../utils/coords';

/**
 * The board being edited: balls and annotations, with a shared undo/redo history.
 * Coordinates are in the table frame (see utils/coords.ts).
 */
interface BallsState extends Board {
  history: Board[];
  historyIndex: number;

  addBall: (type: BallColor, x: number, y: number) => void;
  /** Moves a ball without recording history (call saveToHistory at the end of a drag). */
  updateBall: (id: string, x: number, y: number) => void;
  removeBall: (id: string) => void;
  setBalls: (balls: Ball[]) => void;
  clearBalls: () => void;

  addAnnotation: (annotation: Annotation) => void;
  removeAnnotation: (id: string) => void;
  clearAnnotations: () => void;

  /** Replaces the whole board and starts a fresh history (opening a position). */
  loadBoard: (board: Board) => void;

  undo: () => void;
  redo: () => void;
  canUndo: () => boolean;
  canRedo: () => boolean;
  saveToHistory: () => void;
}

export const generateId = () => Math.random().toString(36).slice(2, 11);

const MAX_HISTORY = 50;
const snapshot = (s: Board): Board => ({
  balls: [...s.balls],
  annotations: [...s.annotations],
});

/**
 * A board store. The quick table uses `useBallsStore`; the simulator has its own board
 * (`useSimBallsStore`), so a simulated game never touches the position being debriefed.
 */
export function createBallsStore(name: string) {
  return create<BallsState>()(
    persist(
      (set, get) => ({
        balls: [],
        annotations: [],
        history: [{ balls: [], annotations: [] }],
        historyIndex: 0,

        addBall: (type, x, y) => {
          const newBall: Ball = { id: generateId(), type, x, y };
          set((state) => ({ balls: [...state.balls, newBall] }));
          get().saveToHistory();
        },

        updateBall: (id, x, y) => {
          set((state) => ({
            balls: state.balls.map((b) => (b.id === id ? { ...b, x, y } : b)),
          }));
        },

        removeBall: (id) => {
          set((state) => ({ balls: state.balls.filter((b) => b.id !== id) }));
          get().saveToHistory();
        },

        setBalls: (balls) => {
          set({ balls });
          get().saveToHistory();
        },

        clearBalls: () => {
          set({ balls: [] });
          get().saveToHistory();
        },

        addAnnotation: (annotation) => {
          set((state) => ({ annotations: [...state.annotations, annotation] }));
          get().saveToHistory();
        },

        removeAnnotation: (id) => {
          set((state) => ({
            annotations: state.annotations.filter((a) => a.id !== id),
          }));
          get().saveToHistory();
        },

        clearAnnotations: () => {
          set({ annotations: [] });
          get().saveToHistory();
        },

        loadBoard: (board) => {
          const fresh = snapshot(board);
          set({ ...fresh, history: [snapshot(fresh)], historyIndex: 0 });
        },

        saveToHistory: () => {
          set((state) => {
            const newHistory = state.history.slice(0, state.historyIndex + 1);
            newHistory.push(snapshot(state));
            const trimmed = newHistory.slice(-MAX_HISTORY);
            return { history: trimmed, historyIndex: trimmed.length - 1 };
          });
        },

        undo: () => {
          set((state) => {
            if (state.historyIndex === 0) return state;
            const newIndex = state.historyIndex - 1;
            return {
              historyIndex: newIndex,
              ...snapshot(state.history[newIndex]),
            };
          });
        },

        redo: () => {
          set((state) => {
            if (state.historyIndex >= state.history.length - 1) return state;
            const newIndex = state.historyIndex + 1;
            return {
              historyIndex: newIndex,
              ...snapshot(state.history[newIndex]),
            };
          });
        },

        canUndo: () => get().historyIndex > 0,
        canRedo: () => get().historyIndex < get().history.length - 1,
      }),
      {
        name,
        version: 1,
        partialize: (state) => ({
          balls: state.balls,
          annotations: state.annotations,
        }),
        // v0 stored screen-relative coordinates (mostly from portrait phones) and no annotations
        migrate: (persisted, version) => {
          const old = (persisted ?? {}) as Partial<Board>;
          if (version === 0) {
            return {
              balls: (old.balls ?? []).map((b) => ({
                ...b,
                ...legacyPortraitToTable(b),
              })),
              annotations: [],
            };
          }
          return { balls: old.balls ?? [], annotations: old.annotations ?? [] };
        },
        // The history is not persisted: start it from the restored board
        onRehydrateStorage: () => (state) => {
          if (state)
            state.loadBoard({
              balls: state.balls,
              annotations: state.annotations ?? [],
            });
        },
      },
    ),
  );
}

export type BallsStore = ReturnType<typeof createBallsStore>;

/** The quick table (and the editor): the position being debriefed. */
export const useBallsStore = createBallsStore('poolstory-balls');

/** The simulator's board: a game played shot after shot with the virtual cue ball. */
export const useSimBallsStore = createBallsStore('poolstory-sim-board');
