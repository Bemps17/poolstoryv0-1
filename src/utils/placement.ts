import type { Pt } from './coords';

const MIN_GAP = 0.07;

const isFree = (p: Pt, balls: Pt[]) => balls.every((b) => Math.hypot(b.x - p.x, b.y - p.y) >= MIN_GAP);

/** Nearest free spot to `from` (table frame), so new balls don't stack. */
export function findFreeSpot(balls: Pt[], from: Pt = { x: 0.5, y: 0.5 }): Pt {
  for (let ring = 0; ring < 10; ring++) {
    const step = ring === 0 ? 1 : ring * 8;
    for (let i = 0; i < step; i++) {
      const angle = (i / step) * Math.PI * 2;
      const p = { x: from.x + Math.cos(angle) * ring * 0.06, y: from.y + Math.sin(angle) * ring * 0.06 };
      if (p.x < 0.04 || p.x > 0.96 || p.y < 0.06 || p.y > 0.94) continue;
      if (isFree(p, balls)) return p;
    }
  }
  return from;
}

/** Where each ball lands when added from the quick bar (table frame). */
export const START_SPOT: Record<string, Pt> = {
  white: { x: 0.18, y: 0.5 },
  red: { x: 0.55, y: 0.38 },
  yellow: { x: 0.55, y: 0.62 },
  black: { x: 0.68, y: 0.5 },
};
