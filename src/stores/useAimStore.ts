import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Ball, TablePoint } from '../types';
import type { ShotRecord, TableStrike } from '../physics';
import { DISCIPLINES } from '../config/constants';

/** Largest striking offset, as a fraction of the cue ball radius: beyond it the tip slips (miscue). */
export const MAX_TIP_OFFSET = 0.7;
export const MAX_ELEVATION = 45;

const U = DISCIPLINES.ultimatePool;

/**
 * The virtual cue ball: aim on the quick table, then play the shot with the physics engine.
 * The stroke settings (force, striking point, elevation) are kept between sessions;
 * the aim and the predicted shot are not.
 */
interface AimState {
  active: boolean;
  /** Point of the table the cue ball is sent towards (table frame, 0–1). */
  aim: TablePoint | null;
  force: number;
  /** Striking point: -1 (left) to 1 (right), -1 (bottom) to 1 (top), within MAX_TIP_OFFSET of the centre. */
  side: number;
  height: number;
  /** Cue elevation, degrees. */
  elevation: number;
  /** Predicted shot for the current aim and settings. */
  preview: ShotRecord | null;
  /** Controls folded down to one row, to see more of the table. */
  collapsed: boolean;
  setCollapsed: (collapsed: boolean) => void;
  /** Predicted paths while aiming and trails during a replay. */
  showLines: boolean;
  toggleLines: () => void;

  start: (balls: Ball[]) => void;
  stop: () => void;
  setAim: (aim: TablePoint) => void;
  /** Turns the aim around the cue ball by a small angle (degrees, positive = towards the player's right). */
  nudge: (cue: TablePoint, degrees: number) => void;
  setForce: (force: number) => void;
  setTip: (side: number, height: number) => void;
  setElevation: (elevation: number) => void;
  setPreview: (preview: ShotRecord | null) => void;
}

/** Keeps a striking point inside the allowed disc. */
export function clampTip(side: number, height: number): { side: number; height: number } {
  const r = Math.hypot(side, height);
  if (r <= MAX_TIP_OFFSET) return { side, height };
  const k = MAX_TIP_OFFSET / r;
  return { side: side * k, height: height * k };
}

/** First aim when the virtual cue ball starts: the nearest object ball, or straight up the table. */
export function defaultAim(balls: Ball[]): TablePoint | null {
  const cue = balls.find((b) => b.type === 'white');
  if (!cue) return null;
  const dist = (b: Ball) => Math.hypot((b.x - cue.x) * U.tableWidth, (b.y - cue.y) * U.tableHeight);
  const target = balls.filter((b) => b.type !== 'white').sort((a, b) => dist(a) - dist(b))[0];
  if (target) return { x: target.x, y: target.y };
  return { x: cue.x < 0.5 ? cue.x + 0.4 : cue.x - 0.4, y: cue.y };
}

/** Rotates `aim` around `cue` by `degrees`, keeping its distance, in true millimetres. */
export function rotateAim(cue: TablePoint, aim: TablePoint, degrees: number): TablePoint {
  const dx = (aim.x - cue.x) * U.tableWidth;
  const dy = (aim.y - cue.y) * U.tableHeight;
  const r = (degrees * Math.PI) / 180;
  const nx = dx * Math.cos(r) - dy * Math.sin(r);
  const ny = dx * Math.sin(r) + dy * Math.cos(r);
  return { x: cue.x + nx / U.tableWidth, y: cue.y + ny / U.tableHeight };
}

/** The stroke described by the current settings, or null without an aim. */
export function strikeOf(s: Pick<AimState, 'aim' | 'force' | 'side' | 'height' | 'elevation'>): TableStrike | null {
  if (!s.aim) return null;
  return { aim: s.aim, force: s.force, side: s.side, height: s.height, elevation: s.elevation };
}

export const useAimStore = create<AimState>()(
  persist(
    (set, get) => ({
      active: false,
      aim: null,
      force: 5,
      side: 0,
      height: 0,
      elevation: 5,
      preview: null,
      collapsed: false,
      showLines: true,

      start: (balls) => set({ active: true, aim: get().aim ?? defaultAim(balls), preview: null }),
      stop: () => set({ active: false, aim: null, preview: null }),
      setAim: (aim) => set({ aim }),
      nudge: (cue, degrees) => {
        const { aim } = get();
        if (aim) set({ aim: rotateAim(cue, aim, degrees) });
      },
      setForce: (force) => set({ force: Math.min(10, Math.max(1, Math.round(force))) }),
      setTip: (side, height) => set(clampTip(side, height)),
      setElevation: (elevation) => set({ elevation: Math.min(MAX_ELEVATION, Math.max(0, Math.round(elevation))) }),
      setPreview: (preview) => set({ preview }),
      setCollapsed: (collapsed) => set({ collapsed }),
      toggleLines: () => set({ showLines: !get().showLines }),
    }),
    {
      name: 'poolstory-aim',
      version: 1,
      partialize: (s) => ({ force: s.force, side: s.side, height: s.height, elevation: s.elevation, collapsed: s.collapsed, showLines: s.showLines }),
    },
  ),
);
