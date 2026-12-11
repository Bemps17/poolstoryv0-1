import type { Ball, CanvasMetrics } from '../types';
import { framesAt, STRIDE, type ShotRecord } from '../physics';
import { tableToCanvas } from './coords';

const TRAIL: Partial<Record<Ball['type'], string>> = {
  white: 'rgba(255, 255, 255, 0.75)',
  red: 'rgba(255, 120, 105, 0.8)',
  yellow: 'rgba(255, 212, 90, 0.8)',
  black: 'rgba(20, 20, 20, 0.7)',
};

let cache: { record: ShotRecord; t: number; frame: Float32Array } | null = null;

/** framesAt, remembered for the last (record, t): every ball of the 3D scene asks for the same frame. */
export function replayFrame(record: ShotRecord, t: number): Float32Array {
  if (cache?.record !== record || cache.t !== t) cache = { record, t, frame: framesAt(record, t) };
  return cache.frame;
}

/** Balls of a recording at time t (pocketed balls left out), in the table frame. */
export function replayBalls(record: ShotRecord, t: number): Ball[] {
  const frame = framesAt(record, t);
  const out: Ball[] = [];
  record.balls.forEach((b, i) => {
    if (frame[i * STRIDE + 6] >= 0.5) return;
    out.push({ id: b.id, type: b.type, x: frame[i * STRIDE], y: frame[i * STRIDE + 1] });
  });
  return out;
}

/** Path of every ball that moved, from the start of the shot to time t. */
export function drawTrails(ctx: CanvasRenderingContext2D, record: ShotRecord, t: number, m: CanvasMetrics) {
  const last = Math.max(0, Math.min(record.frames.length - 1, Math.floor(t * record.fps)));
  ctx.save();
  ctx.lineWidth = Math.max(1.5, m.rColor * 0.18);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  record.balls.forEach((b, i) => {
    const x0 = record.frames[0][i * STRIDE];
    const y0 = record.frames[0][i * STRIDE + 1];
    const fl = record.frames[last];
    if (Math.abs(fl[i * STRIDE] - x0) < 1e-4 && Math.abs(fl[i * STRIDE + 1] - y0) < 1e-4) return;
    ctx.strokeStyle = TRAIL[b.type] ?? 'rgba(255,255,255,0.6)';
    ctx.setLineDash(b.type === 'white' ? [] : [m.rColor * 0.5, m.rColor * 0.4]);
    ctx.beginPath();
    for (let f = 0; f <= last; f += 2) {
      const fr = record.frames[f];
      if (fr[i * STRIDE + 6] >= 0.5) break;
      const p = tableToCanvas({ x: fr[i * STRIDE], y: fr[i * STRIDE + 1] }, m);
      if (f === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    }
    ctx.stroke();
  });
  ctx.restore();
}
