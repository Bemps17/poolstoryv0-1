import type { Annotation, CanvasMetrics } from '../types';
import { tableLengthPx, tableToCanvas, type Pt } from './coords';

/** '#RRGGBB' + alpha → 'rgba(...)'. */
function withAlpha(hex: string, alpha: number): string {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`;
}

function strokeWidth(m: CanvasMetrics): number {
  return Math.max(2, m.rColor * 0.32);
}

function drawArrowHead(ctx: CanvasRenderingContext2D, from: Pt, to: Pt, size: number) {
  const angle = Math.atan2(to.y - from.y, to.x - from.x);
  ctx.beginPath();
  ctx.moveTo(to.x, to.y);
  ctx.lineTo(to.x - size * Math.cos(angle - Math.PI / 7), to.y - size * Math.sin(angle - Math.PI / 7));
  ctx.lineTo(to.x - size * Math.cos(angle + Math.PI / 7), to.y - size * Math.sin(angle + Math.PI / 7));
  ctx.closePath();
  ctx.fill();
}

export function drawAnnotation(ctx: CanvasRenderingContext2D, a: Annotation, m: CanvasMetrics): void {
  const lw = strokeWidth(m);
  ctx.save();
  ctx.strokeStyle = a.color;
  ctx.fillStyle = a.color;
  ctx.lineWidth = lw;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.shadowColor = 'rgba(0, 0, 0, 0.45)';
  ctx.shadowBlur = 3;

  switch (a.kind) {
    case 'arrow':
    case 'line': {
      const from = tableToCanvas(a.from, m);
      const to = tableToCanvas(a.to, m);
      const head = lw * 4;
      if (a.kind === 'line') ctx.setLineDash([lw * 3, lw * 2.5]);
      ctx.beginPath();
      ctx.moveTo(from.x, from.y);
      if (a.kind === 'arrow') {
        // Stop the shaft under the head so the tip stays sharp
        const len = Math.hypot(to.x - from.x, to.y - from.y) || 1;
        const k = Math.max(0, (len - head * 0.8) / len);
        ctx.lineTo(from.x + (to.x - from.x) * k, from.y + (to.y - from.y) * k);
      } else {
        ctx.lineTo(to.x, to.y);
      }
      ctx.stroke();
      if (a.kind === 'arrow') {
        ctx.setLineDash([]);
        drawArrowHead(ctx, from, to, head);
      }
      break;
    }
    case 'zone': {
      const c = tableToCanvas(a.center, m);
      const r = a.radius * tableLengthPx(m);
      ctx.fillStyle = withAlpha(a.color, 0.16);
      ctx.beginPath();
      ctx.arc(c.x, c.y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.setLineDash([lw * 2.5, lw * 2]);
      ctx.stroke();
      break;
    }
    case 'ghost': {
      const c = tableToCanvas(a.at, m);
      ctx.lineWidth = Math.max(1.5, lw * 0.7);
      ctx.setLineDash([lw * 1.4, lw * 1.2]);
      ctx.beginPath();
      ctx.arc(c.x, c.y, m.rColor, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.beginPath();
      ctx.arc(c.x, c.y, Math.max(1.5, m.rColor * 0.15), 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'text': {
      const c = tableToCanvas(a.at, m);
      const size = Math.max(12, m.rColor * 1.15);
      ctx.shadowBlur = 0;
      ctx.font = `600 ${size}px 'Inter Variable', system-ui, sans-serif`;
      const w = ctx.measureText(a.text).width;
      const padX = size * 0.55;
      const h = size * 1.7;
      // Keep the label inside the playing field, whatever the orientation
      const halfW = w / 2 + padX;
      const x = Math.min(Math.max(c.x, m.fieldX + halfW), m.fieldX + m.fieldW - halfW);
      const y = Math.min(Math.max(c.y, m.fieldY + h / 2), m.fieldY + m.fieldH - h / 2);
      ctx.fillStyle = 'rgba(15, 20, 22, 0.85)';
      ctx.beginPath();
      ctx.roundRect(x - halfW, y - h / 2, halfW * 2, h, h / 3);
      ctx.fill();
      ctx.fillStyle = a.color;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(a.text, x, y + 1);
      break;
    }
  }
  ctx.restore();
}

export function drawAnnotations(
  ctx: CanvasRenderingContext2D,
  annotations: Annotation[],
  draft: Annotation | null,
  m: CanvasMetrics
): void {
  for (const a of annotations) drawAnnotation(ctx, a, m);
  if (draft) drawAnnotation(ctx, draft, m);
}

function distToSegment(p: Pt, a: Pt, b: Pt): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len2 = dx * dx + dy * dy;
  const t = len2 === 0 ? 0 : Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / len2));
  return Math.hypot(p.x - (a.x + t * dx), p.y - (a.y + t * dy));
}

/** Topmost annotation under a canvas point, or null. `tolerance` in canvas pixels. */
export function hitTestAnnotation(
  annotations: Annotation[],
  p: Pt,
  m: CanvasMetrics,
  tolerance = 16
): Annotation | null {
  for (let i = annotations.length - 1; i >= 0; i--) {
    const a = annotations[i];
    switch (a.kind) {
      case 'arrow':
      case 'line':
        if (distToSegment(p, tableToCanvas(a.from, m), tableToCanvas(a.to, m)) < tolerance) return a;
        break;
      case 'zone': {
        const c = tableToCanvas(a.center, m);
        if (Math.hypot(p.x - c.x, p.y - c.y) < a.radius * tableLengthPx(m) + tolerance / 2) return a;
        break;
      }
      case 'ghost': {
        const c = tableToCanvas(a.at, m);
        if (Math.hypot(p.x - c.x, p.y - c.y) < m.rColor + tolerance) return a;
        break;
      }
      case 'text': {
        const c = tableToCanvas(a.at, m);
        const halfW = Math.max(24, a.text.length * m.rColor * 0.35);
        if (Math.abs(p.x - c.x) < halfW && Math.abs(p.y - c.y) < Math.max(14, m.rColor * 1.2)) return a;
        break;
      }
    }
  }
  return null;
}
