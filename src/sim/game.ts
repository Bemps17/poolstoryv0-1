import type { Ball } from '../types';
import type { ShotRecord } from '../physics';
import { STRIDE } from '../physics';
import { rack } from '../data/exercises';
import { generateId } from '../stores/useBallsStore';
import { findFreeSpot, START_SPOT } from '../utils/placement';

export interface ShotOutcome {
  /** Balls left on the table, where they stopped. */
  balls: Ball[];
  /** Balls that went in, in the order they dropped. */
  pocketed: Ball['type'][];
  /** The cue ball went in: it is put back in the D, to be placed by hand. */
  cuePocketed: boolean;
}

/** The table after a simulated shot: every ball where it stopped, pocketed balls out, cue ball back in the D. */
export function applyShot(balls: Ball[], record: ShotRecord): ShotOutcome {
  const last = record.frames[record.frames.length - 1];
  const order = record.events.filter((e) => e.kind === 'pocket').map((e) => e.ball);
  const left: Ball[] = [];
  let cuePocketed = false;
  record.balls.forEach((rb, i) => {
    const original = balls.find((b) => b.id === rb.id);
    if (!original) return;
    if (last[i * STRIDE + 6] >= 0.5) {
      if (rb.type === 'white') cuePocketed = true;
      return;
    }
    const x = last[i * STRIDE];
    const y = last[i * STRIDE + 1];
    // A ball that didn't move keeps its exact place (recordings are stored in 32-bit floats)
    const moved = Math.abs(x - original.x) > 1e-6 || Math.abs(y - original.y) > 1e-6;
    left.push(moved ? { ...original, x, y } : original);
  });
  // Balls the recording doesn't know about stay put
  for (const b of balls) if (!record.balls.some((rb) => rb.id === b.id)) left.push(b);
  if (cuePocketed) {
    const cue = balls.find((b) => b.type === 'white')!;
    const spot = findFreeSpot(left, START_SPOT.white);
    left.push({ ...cue, x: spot.x, y: spot.y });
  }
  const pocketed = order.map((id) => balls.find((b) => b.id === id)?.type).filter((t): t is Ball['type'] => !!t);
  return { balls: left, pocketed, cuePocketed };
}

/** A new game: the official rack and the cue ball in the D. */
export function newRack(): Ball[] {
  return [{ id: generateId(), type: 'white', x: START_SPOT.white.x, y: 0.47 }, ...rack().map((b) => ({ ...b, id: generateId() }))];
}
