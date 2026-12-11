import { describe, it, expect } from 'vitest';
import type { Ball } from '../types';
import { simulateShot, STRIDE, type ShotRecord } from '../physics/simulate';
import { paramsFor } from '../physics/params';
import { speedForForce, squirtAngle, type Strike } from '../physics/strike';

const P = paramsFor();
/** Textbook case: cue ball the same size and weight as the object balls. */
const EQUAL = { ...P, cueBallRadius: P.ballRadius, cueBallMass: P.ballMass };
const L = P.length;
const W = P.width;

/** Physics frame (metres, Y up the screen) ↔ table frame. */
const ball = (id: string, type: Ball['type'], X: number, Y: number): Ball => ({ id, type, x: X / L, y: 1 - Y / W });
const pos = (r: ShotRecord, f: number, i: number) => {
  const fr = r.frames[Math.min(f, r.frames.length - 1)];
  return { X: fr[i * STRIDE] * L, Y: (1 - fr[i * STRIDE + 1]) * W };
};
const vel = (r: ShotRecord, f: number, i: number) => {
  const a = pos(r, f - 1, i);
  const b = pos(r, f + 1, i);
  return { x: ((b.X - a.X) * r.fps) / 2, y: ((b.Y - a.Y) * r.fps) / 2 };
};
const speed = (v: { x: number; y: number }) => Math.hypot(v.x, v.y);
const deg = (v: { x: number; y: number }) => (Math.atan2(v.y, v.x) * 180) / Math.PI;
const angleBetween = (a: { x: number; y: number }, b: { x: number; y: number }) => {
  let d = Math.abs(deg(a) - deg(b)) % 360;
  if (d > 180) d = 360 - d;
  return d;
};
const frameOf = (r: ShotRecord, t: number) => Math.round(t * r.fps);
const strike = (s: Partial<Strike>): Strike => ({ angle: 0, force: 4, side: 0, height: 0, elevation: 0, ...s });

describe('single ball', () => {
  it('a centre hit slides, then rolls at 5/7 of its starting speed', () => {
    const r = simulateShot([ball('c', 'white', 0.3, W / 2)], strike({ force: 5 }));
    const roll = r.events.find((e) => e.kind === 'roll');
    expect(roll).toBeDefined();
    const v0 = speed(vel(r, 1, 0));
    const v1 = speed(vel(r, frameOf(r, roll!.t) + 3, 0));
    expect(v0).toBeCloseTo(speedForForce(5), 1);
    expect(v1 / v0).toBeGreaterThan(0.68);
    expect(v1 / v0).toBeLessThan(0.73);
  });

  it('is deterministic', () => {
    const balls = [ball('c', 'white', 0.4, 0.3), ball('r', 'red', 1.2, 0.5)];
    const a = simulateShot(balls, strike({ angle: 0.3, force: 6, side: 0.3, height: 0.2 }));
    const b = simulateShot(balls, strike({ angle: 0.3, force: 6, side: 0.3, height: 0.2 }));
    expect(a.frames.length).toBe(b.frames.length);
    expect(Array.from(a.frames[a.frames.length - 1])).toEqual(Array.from(b.frames[b.frames.length - 1]));
  });

  it('squirt: right side sends the ball left of the cue line', () => {
    const r = simulateShot([ball('c', 'white', 0.3, W / 2)], strike({ side: 0.5 }));
    const a = deg(vel(r, 2, 0));
    expect(a).toBeGreaterThan(0.5);
    expect(a).toBeCloseTo((squirtAngle(0.5, P.endMassRatio) * 180) / Math.PI, 0);
  });

  it('swerve: with an elevated cue, right side curves the ball back to the right', () => {
    const r = simulateShot([ball('c', 'white', 0.3, W / 2)], strike({ side: 0.5, elevation: 20, force: 3 }));
    const start = deg(vel(r, 2, 0));
    const later = deg(vel(r, frameOf(r, 0.5), 0));
    expect(later).toBeLessThan(start - 1);
  });
});

describe('ball on ball', () => {
  /** Object ball 0.5 m in front of the cue ball, cut angle `cut` (degrees, to the left). */
  function cutShot(cut: number, s: Partial<Strike>, params = EQUAL) {
    const obj = { X: 1.0, Y: W / 2 };
    const reach = params.ballRadius + params.cueBallRadius;
    const a = (cut * Math.PI) / 180;
    const ghost = { X: obj.X - reach * Math.cos(-a), Y: obj.Y - reach * Math.sin(-a) };
    const cue = { X: ghost.X - 0.5, Y: ghost.Y };
    const balls = [ball('c', 'white', cue.X, cue.Y), ball('o', 'red', obj.X, obj.Y)];
    return simulateShot(balls, strike({ angle: 0, ...s }), { params });
  }

  it('straight stop shot: the cue ball stops where the object ball was', () => {
    const r = cutShot(0, { force: 5, height: -0.15 });
    const hit = r.events.find((e) => e.kind === 'ball')!;
    const at = pos(r, frameOf(r, hit.t), 0);
    const later = pos(r, frameOf(r, hit.t + 0.5), 0);
    // Restitution 0.95: the cue ball keeps a crawl, less than a ball's width
    expect(Math.abs(later.X - at.X)).toBeLessThan(2 * P.ballRadius);
  });

  it('Ultimate Pool: the lighter cue ball comes back a little on a stun shot', () => {
    const r = cutShot(0, { force: 5, height: -0.15 }, P);
    const hit = r.events.find((e) => e.kind === 'ball')!;
    const v = vel(r, frameOf(r, hit.t) + 2, 0);
    expect(v.x).toBeLessThan(0);
    expect(v.x).toBeGreaterThan(-0.3);
  });

  it('follow goes forward, draw comes back', () => {
    const follow = cutShot(0, { force: 5, height: 0.5 });
    const draw = cutShot(0, { force: 5, height: -0.6 });
    const hitF = follow.events.find((e) => e.kind === 'ball')!;
    const hitD = draw.events.find((e) => e.kind === 'ball')!;
    expect(pos(follow, frameOf(follow, hitF.t + 0.4), 0).X - pos(follow, frameOf(follow, hitF.t), 0).X).toBeGreaterThan(0.1);
    expect(pos(draw, frameOf(draw, hitD.t + 0.4), 0).X - pos(draw, frameOf(draw, hitD.t), 0).X).toBeLessThan(-0.1);
  });

  it('90° rule: just after a stun hit, the balls part at a right angle', () => {
    const r = cutShot(30, { force: 6, height: -0.2 });
    const hit = r.events.find((e) => e.kind === 'ball')!;
    const f = frameOf(r, hit.t) + 2;
    // 90° for perfectly elastic balls; restitution 0.95 and throw take a few degrees off
    expect(angleBetween(vel(r, f, 0), vel(r, f, 1))).toBeGreaterThan(84);
    expect(angleBetween(vel(r, f, 0), vel(r, f, 1))).toBeLessThan(94);
  });

  it('object ball goes along the line of centres, thrown a little on a slow cut', () => {
    const r = cutShot(30, { force: 3, height: 0.4 });
    const hit = r.events.find((e) => e.kind === 'ball')!;
    const a = deg(vel(r, frameOf(r, hit.t) + 3, 1));
    // Line of centres points 30° to the right (-30°); throw makes it a little less cut
    expect(a).toBeLessThan(-26);
    expect(a).toBeGreaterThan(-30.5);
  });

  it('30° rule: a rolling cue ball on a half-ball hit ends up about 30° off its line', () => {
    const r = cutShot(30, { force: 3, height: 0.4 });
    const hit = r.events.find((e) => e.kind === 'ball')!;
    const roll = r.events.find((e) => e.kind === 'roll' && e.ball === 'c' && e.t > hit.t)!;
    expect(roll).toBeDefined();
    const a = deg(vel(r, frameOf(r, roll.t) + 4, 0));
    expect(a).toBeGreaterThan(24);
    expect(a).toBeLessThan(36);
  });

  it('pots a straight ball into the corner pocket', () => {
    const corner = { X: L, Y: W };
    const dir = { x: corner.X - 1.2, y: corner.Y - 0.5 };
    const n = Math.hypot(dir.x, dir.y);
    const obj = { X: 1.2, Y: 0.5 };
    const reach = P.ballRadius + P.cueBallRadius;
    const cue = { X: obj.X - (dir.x / n) * (reach + 0.4), Y: obj.Y - (dir.y / n) * (reach + 0.4) };
    const r = simulateShot([ball('c', 'white', cue.X, cue.Y), ball('o', 'red', obj.X, obj.Y)], strike({ angle: Math.atan2(dir.y, dir.x), force: 4, height: -0.3 }));
    expect(r.events.some((e) => e.kind === 'pocket' && e.ball === 'o')).toBe(true);
    expect(r.events.some((e) => e.kind === 'pocket' && e.ball === 'c')).toBe(false);
  });
});

describe('cushions', () => {
  /** Cue ball sent into the bottom long cushion (Y = 0), `incidence` degrees from the cushion. */
  function bank(side: number, incidence = 45) {
    const a = (-incidence * Math.PI) / 180;
    const r = simulateShot([ball('c', 'white', 0.6 - 0.3 / Math.tan(-a), 0.3)], strike({ angle: a, force: 4, side, height: 0 }));
    const hit = r.events.find((e) => e.kind === 'cushion')!;
    return { r, out: vel(r, frameOf(r, hit.t) + 3, 0) };
  }

  it('the ball comes back from the cushion, slower', () => {
    const { r, out } = bank(0);
    expect(out.y).toBeGreaterThan(0);
    expect(speed(out)).toBeLessThan(speed(vel(r, 2, 0)));
  });

  it('running side lengthens the rebound angle, reverse side shortens it', () => {
    // Travelling to the right then off the bottom cushion: left side (seen by the player) is running
    const along = (v: { x: number; y: number }) => Math.atan2(v.y, v.x);
    expect(along(bank(-0.5).out)).toBeLessThan(along(bank(0).out));
    // Reverse side matters most when the ball comes in steeply
    expect(along(bank(0.5, 70).out)).toBeGreaterThan(along(bank(0, 70).out));
  });
});

describe('ball rotation (for the rolling display)', () => {
  it('a rolling ball turns by distance / radius, about the axis across its path', () => {
    const r = simulateShot([ball('w', 'white', 0.4, W / 2)], strike({ force: 3, height: 0.4 }), { params: EQUAL });
    const roll = r.events.find((e) => e.kind === 'roll')!;
    const f1 = frameOf(r, roll.t + 0.05);
    const f2 = f1 + 6;
    const q = (f: number) => Array.from(r.frames[f].slice(2, 6));
    const [a, b] = [q(f1), q(f2)];
    const n = (v: number[]) => Math.hypot(...v);
    const qa = a.map((v) => v / n(a));
    const qb = b.map((v) => v / n(b));
    // Relative rotation qb · qa⁻¹: its angle and axis
    const [w1, x1, y1, z1] = qb;
    const [w2, x2, y2, z2] = [qa[0], -qa[1], -qa[2], -qa[3]];
    const rel = [
      w1 * w2 - x1 * x2 - y1 * y2 - z1 * z2,
      w1 * x2 + x1 * w2 + y1 * z2 - z1 * y2,
      w1 * y2 - x1 * z2 + y1 * w2 + z1 * x2,
      w1 * z2 + x1 * y2 - y1 * x2 + z1 * w2,
    ];
    const angle = 2 * Math.acos(Math.min(1, Math.abs(rel[0])));
    const d = Math.hypot(pos(r, f2, 0).X - pos(r, f1, 0).X, pos(r, f2, 0).Y - pos(r, f1, 0).Y);
    expect(angle).toBeCloseTo(d / P.ballRadius, 2);
    // Moving along +X, a rolling ball turns about +Y
    expect(Math.abs(rel[2]) / Math.hypot(rel[1], rel[2], rel[3])).toBeGreaterThan(0.99);
  });
});
