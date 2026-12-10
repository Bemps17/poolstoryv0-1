import { create } from 'zustand';
import type { Annotation, AnnotationTool, TablePoint } from '../types';

export type EditorMode = 'balls' | 'draw';
export type DrawTool = AnnotationTool | 'eraser';

export const ANNOTATION_COLORS = [
  { value: '#FFFFFF', label: 'Blanc' },
  { value: '#FFB547', label: 'Ambre' },
  { value: '#6FC3FF', label: 'Bleu' },
  { value: '#FF6B9A', label: 'Rose' },
] as const;

/** Transient UI state of the table editor (not persisted). */
interface EditorState {
  mode: EditorMode;
  tool: DrawTool;
  color: string;
  /** Annotation being drawn, shown live and committed on pointer up. */
  draft: Annotation | null;
  /** Where a text annotation will go, while its text is being typed. */
  pendingText: TablePoint | null;

  setMode: (mode: EditorMode) => void;
  setTool: (tool: DrawTool) => void;
  setColor: (color: string) => void;
  setDraft: (draft: Annotation | null) => void;
  setPendingText: (at: TablePoint | null) => void;
}

export const useEditorStore = create<EditorState>()((set) => ({
  mode: 'balls',
  tool: 'arrow',
  color: ANNOTATION_COLORS[0].value,
  draft: null,
  pendingText: null,

  setMode: (mode) => set({ mode, draft: null }),
  setTool: (tool) => set({ tool, draft: null }),
  setColor: (color) => set({ color }),
  setDraft: (draft) => set({ draft }),
  setPendingText: (pendingText) => set({ pendingText }),
}));
