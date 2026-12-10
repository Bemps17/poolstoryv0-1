import type { CanvasMetrics } from '../types';

/**
 * Table coordinates.
 *
 * Every stored position (balls, annotations) uses the TABLE frame, independent of
 * the screen: x runs along the LENGTH of the table (0 = baulk end), y along its
 * WIDTH, both normalized to 0–1. This is the landscape view of the table, the frame
 * the built-in exercises and the 3D view already use.
 *
 * In portrait the table is drawn rotated 90° clockwise: table x goes down the
 * screen, table y goes from right to left.
 */
export interface Pt {
  x: number;
  y: number;
}

/** The part of the canvas metrics the conversions need. */
export type FieldMetrics = Pick<CanvasMetrics, 'w' | 'h' | 'fieldX' | 'fieldY' | 'fieldW' | 'fieldH'>;

export function isPortrait(m: Pick<CanvasMetrics, 'w' | 'h'>): boolean {
  return m.h > m.w;
}

/** Table frame (0–1) → canvas pixels. */
export function tableToCanvas(p: Pt, m: FieldMetrics): Pt {
  if (isPortrait(m)) {
    return { x: m.fieldX + (1 - p.y) * m.fieldW, y: m.fieldY + p.x * m.fieldH };
  }
  return { x: m.fieldX + p.x * m.fieldW, y: m.fieldY + p.y * m.fieldH };
}

/** Canvas pixels → table frame (0–1). */
export function canvasToTable(c: Pt, m: FieldMetrics): Pt {
  const sx = (c.x - m.fieldX) / m.fieldW;
  const sy = (c.y - m.fieldY) / m.fieldH;
  return isPortrait(m) ? { x: sy, y: 1 - sx } : { x: sx, y: sy };
}

/** Length of the table's long side in canvas pixels (unit for normalized radii). */
export function tableLengthPx(m: FieldMetrics): number {
  return isPortrait(m) ? m.fieldH : m.fieldW;
}

/**
 * Converts a point saved in the old screen-relative format, created in portrait,
 * to the table frame. Used by the store migrations only.
 */
export function legacyPortraitToTable(p: Pt): Pt {
  return { x: p.y, y: 1 - p.x };
}

export function clamp01(v: number, margin = 0): number {
  return Math.max(margin, Math.min(1 - margin, v));
}
