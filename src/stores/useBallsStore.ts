import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Ball } from '../types';
import type { BallColor } from '../config/constants';

interface BallsState {
  balls: Ball[];
  history: Ball[][];
  historyIndex: number;
  
  addBall: (type: BallColor, x: number, y: number) => void;
  updateBall: (id: string, x: number, y: number) => void;
  removeBall: (id: string) => void;
  setBalls: (balls: Ball[]) => void;
  clearBalls: () => void;
  duplicateBall: (id: string, offsetX?: number, offsetY?: number) => void;
  undo: () => void;
  redo: () => void;
  canUndo: () => boolean;
  canRedo: () => boolean;
  saveToHistory: () => void;
}

const generateId = () => Math.random().toString(36).substr(2, 9);

export const useBallsStore = create<BallsState>()(
  persist(
    (set, get) => ({
      balls: [],
      history: [[]],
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

      duplicateBall: (id, offsetX = 0.05, offsetY = 0.05) => {
        const ball = get().balls.find(b => b.id === id);
        if (ball) {
          // Constrain the new position within playing field
          const newX = Math.max(0.02, Math.min(0.98, ball.x + offsetX));
          const newY = Math.max(0.02, Math.min(0.98, ball.y + offsetY));
          
          const newBall: Ball = { 
            id: generateId(), 
            type: ball.type, 
            x: newX, 
            y: newY,
            number: ball.number,
            row: ball.row,
            col: ball.col
          };
          set((state) => ({ balls: [...state.balls, newBall] }));
          get().saveToHistory();
        }
      },

      saveToHistory: () => {
        set((state) => {
          const newHistory = state.history.slice(0, state.historyIndex + 1);
          newHistory.push([...state.balls]);
          return {
            history: newHistory.slice(-50), // Keep last 50 states
            historyIndex: Math.min(newHistory.length - 1, 49),
          };
        });
      },

      undo: () => {
        set((state) => {
          if (state.historyIndex > 0) {
            const newIndex = state.historyIndex - 1;
            return {
              historyIndex: newIndex,
              balls: [...state.history[newIndex]],
            };
          }
          return state;
        });
      },

      redo: () => {
        set((state) => {
          if (state.historyIndex < state.history.length - 1) {
            const newIndex = state.historyIndex + 1;
            return {
              historyIndex: newIndex,
              balls: [...state.history[newIndex]],
            };
          }
          return state;
        });
      },

      canUndo: () => get().historyIndex > 0,
      
      canRedo: () => get().historyIndex < get().history.length - 1,
    }),
    {
      name: 'poolstory-balls',
      partialize: (state) => ({ balls: state.balls }),
    }
  )
);
