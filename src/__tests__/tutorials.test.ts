import { describe, it, expect } from 'vitest';
import { TUTORIALS } from '../data/tutorials';
import { EXERCISES } from '../data/exercises';

// Ultimate Pool table: 1830 × 910 mm, balls 50.8 mm
const L = 1830;
const W = 910;
const R = 50.8 / 2;

const diagrams = TUTORIALS.flatMap((t) => t.sections.filter((s) => s.diagram).map((s) => [`${t.id} › ${s.title}`, s.diagram!] as const));

describe('tutorials', () => {
  it('have unique ids and link to existing exercises', () => {
    const ids = TUTORIALS.map((t) => t.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const t of TUTORIALS) {
      for (const id of t.exerciseIds) expect(EXERCISES.some((e) => e.id === id), `${t.id} → ${id}`).toBe(true);
    }
  });

  it.each(diagrams)('%s: balls on the cloth, not overlapping, one cue ball', (_name, d) => {
    for (const b of d.balls) {
      expect(b.x * L).toBeGreaterThanOrEqual(R - 0.5);
      expect(b.x * L).toBeLessThanOrEqual(L - R + 0.5);
      expect(b.y * W).toBeGreaterThanOrEqual(R - 0.5);
      expect(b.y * W).toBeLessThanOrEqual(W - R + 0.5);
    }
    for (let i = 0; i < d.balls.length; i++) {
      for (let j = i + 1; j < d.balls.length; j++) {
        const a = d.balls[i];
        const b = d.balls[j];
        expect(Math.hypot((a.x - b.x) * L, (a.y - b.y) * W)).toBeGreaterThanOrEqual(2 * R - 0.5);
      }
    }
    expect(d.balls.filter((b) => b.type === 'white')).toHaveLength(1);
  });

  it('keep striking points inside the cue ball', () => {
    for (const t of TUTORIALS) {
      for (const s of t.sections) {
        for (const p of s.cueTip ?? []) expect(Math.hypot(p.x, p.y)).toBeLessThanOrEqual(0.6);
      }
    }
  });

  it('stun shot leaves at 90° of the object ball, rolling cue ball at about 30°', () => {
    const physics = TUTORIALS.find((t) => t.id === 'physique')!;
    const d = physics.sections.find((s) => s.title.includes('90°'))!.diagram!;
    const vec = (i: number) => {
      const a = d.annotations[i] as { from: { x: number; y: number }; to: { x: number; y: number } };
      return { x: (a.to.x - a.from.x) * L, y: (a.to.y - a.from.y) * W };
    };
    const angle = (u: { x: number; y: number }, v: { x: number; y: number }) =>
      (Math.acos((u.x * v.x + u.y * v.y) / (Math.hypot(u.x, u.y) * Math.hypot(v.x, v.y))) * 180) / Math.PI;
    // annotations: 0 cue path, 1 ghost, 2 object ball path, 3 stun path, 4 rolling path
    expect(angle(vec(2), vec(3))).toBeCloseTo(90, 0);
    expect(angle(vec(0), vec(4))).toBeCloseTo(30, 0);
  });
});
