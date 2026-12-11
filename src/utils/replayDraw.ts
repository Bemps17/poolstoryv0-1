import type { Ball, CanvasMetrics, TablePoint } from '../types';
import { framesAt, STRIDE, type ShotRecord } from '../physics';
import { tableToCanvas } from './coords';
import { drawRollMarks } from './rollMarks';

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

/**
 * Predicted shot of the virtual cue ball: the cue line to the aim point, the ghost cue ball
 * at the first contact, and the dotted path of every ball that will move.
 */
export function drawPrediction(ctx: CanvasRenderingContext2D, record: ShotRecord, aim: TablePoint, m: CanvasMetrics) {
  const cueIndex = record.balls.findIndex((b) => b.type === 'white');
  if (cueIndex < 0) return;
  const at = (f: Float32Array, i: number) => tableToCanvas({ x: f[i * STRIDE], y: f[i * STRIDE + 1] }, m);
  const start = at(record.frames[0], cueIndex);
  const target = tableToCanvas(aim, m);
  ctx.save();
  ctx.lineCap = 'round';

  // Cue line, from the cue ball to the finger
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
  ctx.lineWidth = 1;
  ctx.setLineDash([]);
  ctx.beginPath();
  ctx.moveTo(start.x, start.y);
  ctx.lineTo(target.x, target.y);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(target.x, target.y, m.rColor * 0.45, 0, Math.PI * 2);
  ctx.moveTo(target.x - m.rColor * 0.8, target.y);
  ctx.lineTo(target.x + m.rColor * 0.8, target.y);
  ctx.moveTo(target.x, target.y - m.rColor * 0.8);
  ctx.lineTo(target.x, target.y + m.rColor * 0.8);
  ctx.stroke();

  // Paths
  ctx.lineWidth = Math.max(1.5, m.rColor * 0.16);
  record.balls.forEach((b, i) => {
    const x0 = record.frames[0][i * STRIDE];
    const y0 = record.frames[0][i * STRIDE + 1];
    const fl = record.frames[record.frames.length - 1];
    if (Math.abs(fl[i * STRIDE] - x0) < 1e-4 && Math.abs(fl[i * STRIDE + 1] - y0) < 1e-4) return;
    ctx.strokeStyle = TRAIL[b.type] ?? 'rgba(255,255,255,0.6)';
    ctx.setLineDash([m.rColor * 0.25, m.rColor * 0.45]);
    ctx.beginPath();
    let end = at(record.frames[0], i);
    ctx.moveTo(end.x, end.y);
    for (let f = 2; f < record.frames.length; f += 2) {
      const fr = record.frames[f];
      if (fr[i * STRIDE + 6] >= 0.5) break;
      end = at(fr, i);
      ctx.lineTo(end.x, end.y);
    }
    ctx.stroke();
    // Where the ball stops (or the last point before its pocket)
    ctx.setLineDash([]);
    ctx.beginPath();
    ctx.arc(end.x, end.y, m.rColor * 0.9, 0, Math.PI * 2);
    ctx.stroke();
  });

  // Ghost cue ball at the first contact with another ball
  const hit = record.events.find((e) => e.kind === 'ball' && (e.ball === record.balls[cueIndex].id || e.other === record.balls[cueIndex].id));
  if (hit) {
    const p = at(framesAt(record, hit.t), cueIndex);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.arc(p.x, p.y, m.rColor, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

/** The turning marks of every ball still on the table at time t (drawn over the balls). */
export function drawReplayMarks(ctx: CanvasRenderingContext2D, record: ShotRecord, t: number, m: CanvasMetrics) {
  const frame = replayFrame(record, t);
  record.balls.forEach((b, i) => {
    const o = i * STRIDE;
    if (frame[o + 6] >= 0.5) return;
    drawRollMarks(ctx, { id: b.id, type: b.type, x: frame[o], y: frame[o + 1] }, frame.subarray(o + 2, o + 6), m.rColor, m);
  });
}
