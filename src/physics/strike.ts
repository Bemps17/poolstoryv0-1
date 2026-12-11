import type { PhysicsParams } from './params';
import { add, cross, scale, unit, type V3, Z } from './vec';

/** A cue stroke, as a player describes it. */
export interface Strike {
  /** Direction of the stroke, in radians, in the physics frame (0 = towards the top end, counter-clockwise). */
  angle: number;
  /** 1 (very soft) to 10 (break). */
  force: number;
  /** Striking point on the cue ball, as a fraction of its radius: side (-1 left … 1 right), height (-1 bottom … 1 top). */
  side: number;
  height: number;
  /** Elevation of the cue above horizontal, in degrees. */
  elevation: number;
}

/** Ball speed (m/s) given by each force level for a centre hit. */
export const FORCE_SPEEDS = [0.6, 0.9, 1.3, 1.7, 2.2, 2.8, 3.5, 4.4, 5.5, 7.0];

export const FORCE_LABELS: Record<number, string> = { 1: 'très doux', 3: 'doux', 5: 'moyen', 7: 'fort', 9: 'très fort', 10: 'casse' };

/** Ball speed (m/s) for a force level, interpolated between whole levels. */
export function speedForForce(force: number): number {
  const f = Math.min(10, Math.max(1, force)) - 1;
  const i = Math.min(8, Math.floor(f));
  return FORCE_SPEEDS[i] + (FORCE_SPEEDS[i + 1] - FORCE_SPEEDS[i]) * (f - i);
}

/** Squirt angle (radians) for a side offset, Alciatore TP A.31: grows with the offset and the shaft end mass. */
export function squirtAngle(side: number, endMassRatio: number): number {
  const a = Math.abs(side);
  const s = Math.atan((2.5 * a * Math.sqrt(1 - a * a)) / (1 + endMassRatio + 2.5 * (1 - a * a)));
  return s * Math.sign(side);
}

/**
 * Initial velocity and spin of the cue ball after the stroke: an impulse along the cue,
 * applied at the striking point (rigid-body impulse, tip restitution eTip), then the squirt.
 * Returns horizontal velocity v and angular velocity w, in the physics frame (z up).
 */
export function strikeCueBall(s: Strike, p: PhysicsParams): { v: V3; w: V3 } {
  const R = p.cueBallRadius;
  const m = p.cueBallMass;
  const M = p.cueMass;
  const I = 0.4 * m * R * R;
  const theta = (s.elevation * Math.PI) / 180;
  const d: V3 = [Math.cos(s.angle), Math.sin(s.angle), 0];
  const right: V3 = [d[1], -d[0], 0];
  // Cue direction (pointing down by the elevation) and the matching "up" in the stroke plane
  const J: V3 = add(scale(d, Math.cos(theta)), scale(Z, -Math.sin(theta)));
  const up: V3 = add(scale(d, Math.sin(theta)), scale(Z, Math.cos(theta)));
  const a = Math.max(-0.7, Math.min(0.7, s.side));
  const b = Math.max(-0.7, Math.min(0.7, s.height));
  const c = Math.sqrt(Math.max(0, 1 - a * a - b * b));
  const r: V3 = scale(add(add(scale(right, a), scale(up, b)), scale(J, -c)), R);

  // Cue speed that gives the force level's ball speed on a centre hit
  const V = speedForForce(s.force) / (((1 + p.eTip) * M) / (M + m));
  const rxJ = cross(r, J);
  const inv = 1 / M + 1 / m + (rxJ[0] ** 2 + rxJ[1] ** 2 + rxJ[2] ** 2) / I;
  const impulse = ((1 + p.eTip) * V) / inv;

  let v: V3 = [J[0] * (impulse / m), J[1] * (impulse / m), 0];
  let w: V3 = scale(rxJ, impulse / I);
  // A force level means a ball speed, whatever the striking point and the elevation:
  // spin and elevation keep their effect, the player just strikes a little harder.
  const k = speedForForce(s.force) / Math.hypot(v[0], v[1]);
  v = scale(v, k);
  w = scale(w, k);
  // Squirt: right side sends the ball to the left of the cue line, and the reverse
  const sq = squirtAngle(a, p.endMassRatio);
  v = rotZ(v, sq);
  w = rotZ(w, sq);
  return { v, w };
}

export function rotZ(a: V3, ang: number): V3 {
  const c = Math.cos(ang);
  const s = Math.sin(ang);
  return [a[0] * c - a[1] * s, a[0] * s + a[1] * c, a[2]];
}

/** Angle of the stroke from one point to another, both in the physics frame. */
export function angleTo(from: { x: number; y: number }, to: { x: number; y: number }): number {
  const u = unit([to.x - from.x, to.y - from.y, 0]);
  return Math.atan2(u[1], u[0]);
}
