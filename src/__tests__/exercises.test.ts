import { describe, it, expect } from 'vitest';
import { EXERCISES } from '../data/exercises';

// Ultimate Pool table: 1830 × 910 mm, balls 50.8 mm
const L = 1830;
const W = 910;
const R = 50.8 / 2;

describe('built-in exercises', () => {
  it('have unique ids', () => {
    const ids = EXERCISES.map((e) => e.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it.each(EXERCISES.map((e) => [e.id, e] as const))('%s: balls on the cloth, not overlapping', (_id, e) => {
    for (const b of e.balls) {
      expect(b.x * L).toBeGreaterThanOrEqual(R - 0.5);
      expect(b.x * L).toBeLessThanOrEqual(L - R + 0.5);
      expect(b.y * W).toBeGreaterThanOrEqual(R - 0.5);
      expect(b.y * W).toBeLessThanOrEqual(W - R + 0.5);
    }
    for (let i = 0; i < e.balls.length; i++) {
      for (let j = i + 1; j < e.balls.length; j++) {
        const a = e.balls[i];
        const b = e.balls[j];
        const d = Math.hypot((a.x - b.x) * L, (a.y - b.y) * W);
        expect(d, `${a.type} and ${b.type}`).toBeGreaterThanOrEqual(2 * R - 0.5);
      }
    }
    expect(e.balls.filter((b) => b.type === 'white')).toHaveLength(1);
  });
});
