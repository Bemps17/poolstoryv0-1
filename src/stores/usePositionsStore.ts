import { create } from 'zustand';
import { useReplayStore, type ShotVariant } from './useReplayStore';
import { persist } from 'zustand/middleware';
import type { Board, SavedPosition } from '../types';
import { useBallsStore, generateId } from './useBallsStore';
import { useSettingsStore } from './useSettingsStore';
import { useNavStore } from './useNavStore';
import { useEditorStore } from './useEditorStore';
import { usePracticeStore } from './usePracticeStore';

/**
 * Library of saved positions. The board being edited lives in useBallsStore;
 * `currentId` says which saved position it belongs to (null = not saved yet).
 */
interface PositionsState {
  positions: SavedPosition[];
  currentId: string | null;

  /** Saves the current board as a new position and makes it current. */
  createFromBoard: (name: string, note: string) => string;
  /** Writes the current board into the current position. */
  saveCurrent: () => void;
  update: (id: string, patch: Partial<Pick<SavedPosition, 'name' | 'note'>>) => void;
  duplicate: (id: string) => void;
  remove: (id: string) => void;

  /** Opens a saved position on the table. */
  open: (id: string) => void;
  /** Starts an empty, unsaved position on the table. */
  startNew: () => void;
  /** Loads an exercise layout (balls and drawings) on the table as an unsaved position. */
  openExercise: (exerciseId: string, board: Board) => void;
  /** Puts a board (a lesson diagram) on the quick table, outside any saved position or exercise. */
  openBoard: (board: Board, shots?: ShotVariant[]) => void;
}

const boardOf = (): Board => {
  const { balls, annotations } = useBallsStore.getState();
  return { balls: [...balls], annotations: [...annotations] };
};

/** Puts a board on the quick table. Any exercise in progress ends (openExercise sets a new one). */
const showTable = (board: Board) => {
  usePracticeStore.getState().setActive(null);
  useBallsStore.getState().loadBoard(board);
  useEditorStore.getState().setMode('balls');
  useNavStore.getState().go('quick');
};

export const usePositionsStore = create<PositionsState>()(
  persist(
    (set, get) => ({
      positions: [],
      currentId: null,

      createFromBoard: (name, note) => {
        const now = Date.now();
        const position: SavedPosition = {
          id: generateId(),
          name: name.trim() || 'Position sans titre',
          note: note.trim(),
          discipline: useSettingsStore.getState().discipline,
          ...boardOf(),
          createdAt: now,
          updatedAt: now,
        };
        set((s) => ({ positions: [position, ...s.positions], currentId: position.id }));
        return position.id;
      },

      saveCurrent: () => {
        const { currentId } = get();
        if (!currentId) return;
        const board = boardOf();
        set((s) => ({
          positions: s.positions.map((p) => (p.id === currentId ? { ...p, ...board, updatedAt: Date.now() } : p)),
        }));
      },

      update: (id, patch) => {
        set((s) => ({
          positions: s.positions.map((p) =>
            p.id === id
              ? {
                  ...p,
                  ...patch,
                  name: patch.name !== undefined ? patch.name.trim() || p.name : p.name,
                  updatedAt: Date.now(),
                }
              : p
          ),
        }));
      },

      duplicate: (id) => {
        const source = get().positions.find((p) => p.id === id);
        if (!source) return;
        const now = Date.now();
        const copy: SavedPosition = {
          ...source,
          id: generateId(),
          name: `${source.name} (copie)`,
          createdAt: now,
          updatedAt: now,
        };
        set((s) => ({ positions: [copy, ...s.positions] }));
      },

      remove: (id) => {
        set((s) => ({
          positions: s.positions.filter((p) => p.id !== id),
          currentId: s.currentId === id ? null : s.currentId,
        }));
      },

      open: (id) => {
        const position = get().positions.find((p) => p.id === id);
        if (!position) return;
        set({ currentId: id });
        showTable({ balls: position.balls, annotations: position.annotations });
      },

      startNew: () => {
        set({ currentId: null });
        showTable({ balls: [], annotations: [] });
      },

      openBoard: (board, shots) => {
        set({ currentId: null });
        showTable({ balls: board.balls.map((b) => ({ ...b })), annotations: board.annotations.map((a) => ({ ...a })) });
        if (shots?.length) useReplayStore.getState().prepare(useBallsStore.getState().balls, shots);
      },

      openExercise: (exerciseId, board) => {
        set({ currentId: null });
        showTable({ balls: board.balls.map((b) => ({ ...b })), annotations: board.annotations.map((a) => ({ ...a })) });
        usePracticeStore.getState().setActive(exerciseId);
      },
    }),
    {
      name: 'poolstory-positions',
      version: 1,
      partialize: (s) => ({ positions: s.positions, currentId: s.currentId }),
    }
  )
);

/** True when the board differs from the saved position (or is not saved and not empty). */
export function useIsDirty(): boolean {
  const balls = useBallsStore((s) => s.balls);
  const annotations = useBallsStore((s) => s.annotations);
  const current = usePositionsStore((s) => s.positions.find((p) => p.id === s.currentId));
  if (!current) return balls.length > 0 || annotations.length > 0;
  return (
    JSON.stringify(balls) !== JSON.stringify(current.balls) ||
    JSON.stringify(annotations) !== JSON.stringify(current.annotations)
  );
}
