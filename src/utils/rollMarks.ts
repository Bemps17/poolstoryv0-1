import type { Ball, CanvasMetrics } from '../types';
import { DISCIPLINES } from '../config/constants';
import { tableToCanvas } from './coords';

/**
 * Marks painted on the balls during a replay so that their rotation shows: a rolling ball
 * turns, a sliding ball (stun, draw just after the hit) moves without turning.
 * Directions are unit vectors in the physics frame (X along the table, Y across, Z up)
 * at rest; the recording's quaternion turns them.
 */
export type V3 = [number, number, number];

export interface MarkSet {
  dirs: V3[];
  color: string;
  /** Angular radius of a mark on the ball, radians. */
  size: number;
}

const n = (v: V3): V3 => {
  const l = Math.hypot(...v);
  return [v[0] / l, v[1] / l, v[2] / l];
};
const AXIS = n([0.55, 0.35, 0.76]);
const POLES: V3[] = [AXIS, [-AXIS[0], -AXIS[1], -AXIS[2]]];

export const ROLL_MARKS: Partial<Record<Ball['type'], MarkSet>> = {
  // Six red spots, like a training cue ball
  white: { dirs: [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]], color: '#c8322b', size: 0.21 },
  red: { dirs: POLES, color: 'rgba(255, 245, 230, 0.9)', size: 0.3 },
  yellow: { dirs: POLES, color: 'rgba(120, 70, 10, 0.75)', size: 0.3 },
  black: { dirs: POLES, color: '#f2f2f2', size: 0.42 },
};

/** v turned by the quaternion q = [w, x, y, z] (normalized here: recordings interpolate it linearly). */
export function rotateByQuat(q: ArrayLike<number>, v: V3): V3 {
  const l = Math.hypot(q[0], q[1], q[2], q[3]) || 1;
  const w = q[0] / l;
  const x = q[1] / l;
  const y = q[2] / l;
  const z = q[3] / l;
  // t = 2 (q.xyz × v); v' = v + w t + q.xyz × t
  const tx = 2 * (y * v[2] - z * v[1]);
  const ty = 2 * (z * v[0] - x * v[2]);
  const tz = 2 * (x * v[1] - y * v[0]);
  return [v[0] + w * tx + (y * tz - z * ty), v[1] + w * ty + (z * tx - x * tz), v[2] + w * tz + (x * ty - y * tx)];
}

const U = DISCIPLINES.ultimatePool;

/**
 * Draws the marks of one ball seen from above: each mark on the upper half of the ball is
 * an ellipse, flattened as it nears the edge. `q` is the ball's orientation from the recording.
 */
export function drawRollMarks(ctx: CanvasRenderingContext2D, ball: Ball, q: ArrayLike<number>, radius: number, m: CanvasMetrics) {
  const set = ROLL_MARKS[ball.type];
  if (!set) return;
  const c = tableToCanvas(ball, m);
  // Canvas directions of the physics X and Y axes (physics Y = towards table y = 0)
  const o = tableToCanvas({ x: 0, y: 0 }, m);
  const ax = tableToCanvas({ x: 1 / U.tableWidth, y: 0 }, m);
  const ay = tableToCanvas({ x: 0, y: -1 / U.tableHeight }, m);
  const ex = unit2(ax.x - o.x, ax.y - o.y);
  const ey = unit2(ay.x - o.x, ay.y - o.y);
  // Drawn a little larger than on the 3D ball: balls are small on a phone seen from above
  const s = radius * Math.sin(set.size) * 1.5;

  ctx.save();
  ctx.beginPath();
  ctx.arc(c.x, c.y, radius, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = set.color;
  for (const d of set.dirs) {
    const [vx, vy, vz] = rotateByQuat(q, d);
    if (vz <= -Math.sin(set.size)) continue; // on the hidden half
    const px = (vx * ex.x + vy * ey.x) * radius;
    const py = (vx * ex.y + vy * ey.y) * radius;
    const flat = Math.max(0.12, vz);
    ctx.globalAlpha = Math.min(1, (vz + Math.sin(set.size)) * 4);
    ctx.beginPath();
    ctx.ellipse(c.x + px, c.y + py, s * flat, s, Math.atan2(py, px), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function unit2(x: number, y: number) {
  const l = Math.hypot(x, y) || 1;
  return { x: x / l, y: y / l };
}
