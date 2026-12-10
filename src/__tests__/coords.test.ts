import { describe, expect, it } from 'vitest';
import { canvasToTable, legacyPortraitToTable, tableToCanvas } from '../utils/coords';

const portrait = { w: 300, h: 600, fieldX: 20, fieldY: 20, fieldW: 260, fieldH: 560 };
const landscape = { w: 600, h: 300, fieldX: 20, fieldY: 20, fieldW: 560, fieldH: 260 };

describe('table coordinates', () => {
  it('round-trips in both orientations', () => {
    const p = { x: 0.23, y: 0.71 };
    for (const m of [portrait, landscape]) {
      const back = canvasToTable(tableToCanvas(p, m), m);
      expect(back.x).toBeCloseTo(p.x);
      expect(back.y).toBeCloseTo(p.y);
    }
  });

  it('draws the baulk end at the top in portrait and on the left in landscape', () => {
    const baulk = { x: 0.1, y: 0.5 };
    expect(tableToCanvas(baulk, portrait).y).toBeLessThan(portrait.h / 2);
    expect(tableToCanvas(baulk, landscape).x).toBeLessThan(landscape.w / 2);
  });

  it('rotates portrait clockwise: table top-left corner is screen top-right', () => {
    const c = tableToCanvas({ x: 0, y: 0 }, portrait);
    expect(c).toEqual({ x: portrait.fieldX + portrait.fieldW, y: portrait.fieldY });
  });

  it('converts legacy portrait screen coordinates to the table frame', () => {
    // A ball drawn near the top-right of a portrait screen
    const table = legacyPortraitToTable({ x: 0.9, y: 0.1 });
    expect(table).toEqual({ x: 0.1, y: expect.closeTo(0.1) });
    // It must be drawn at the same place on a portrait canvas
    const c = tableToCanvas(table, portrait);
    expect((c.x - portrait.fieldX) / portrait.fieldW).toBeCloseTo(0.9);
    expect((c.y - portrait.fieldY) / portrait.fieldH).toBeCloseTo(0.1);
  });
});
