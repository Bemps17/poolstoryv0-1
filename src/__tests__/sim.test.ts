import { describe, it, expect, beforeEach } from 'vitest';
import { usePhysicsStore, currentParams, DEFAULT_PARAMS, EXPERT_SPECS, SIMPLE_SPECS } from '../stores/usePhysicsStore';
import { useBallsStore, useSimBallsStore } from '../stores/useBallsStore';
import { tableShot } from '../physics';
import { applyShot, newRack } from '../sim/game';
import type { Ball } from '../types';

describe('engine settings', () => {
  beforeEach(() => usePhysicsStore.getState().reset());

  it('only stores the values that differ from the table’s', () => {
    const s = usePhysicsStore.getState();
    s.set('eCushion', 0.7);
    s.set('muRoll', DEFAULT_PARAMS.muRoll);
    expect(usePhysicsStore.getState().overrides).toEqual({ eCushion: 0.7 });
    expect(currentParams().eCushion).toBe(0.7);
    expect(currentParams().ballRadius).toBe(DEFAULT_PARAMS.ballRadius);
    s.set('eCushion', DEFAULT_PARAMS.eCushion);
    expect(usePhysicsStore.getState().overrides).toEqual({});
  });

  it('keeps every default inside its slider', () => {
    for (const spec of [...EXPERT_SPECS, ...SIMPLE_SPECS]) {
      expect(DEFAULT_PARAMS[spec.key]).toBeGreaterThanOrEqual(spec.min);
      expect(DEFAULT_PARAMS[spec.key]).toBeLessThanOrEqual(spec.max);
    }
  });

  it('a livelier cushion sends the ball further', () => {
    const balls: Ball[] = [{ id: 'w', type: 'white', x: 0.3, y: 0.5 }];
    const strike = { aim: { x: 0.3, y: 0.1 }, force: 4 };
    const endY = (eCushion: number) => {
      const r = tableShot(balls, strike, undefined, { ...DEFAULT_PARAMS, eCushion });
      return r.frames[r.frames.length - 1][1];
    };
    // After the bottom cushion (y = 0) the ball comes back up the table: further with a livelier cushion
    expect(endY(0.95)).toBeGreaterThan(endY(0.65));
  });

  it('no throw without ball–ball friction', () => {
    const balls: Ball[] = [
      { id: 'w', type: 'white', x: 0.3, y: 0.5 },
      { id: 'r', type: 'red', x: 0.6, y: 0.55 },
    ];
    // Half-ball hit, stun: the red leaves along the line of centres only without friction
    const strike = { aim: { x: 0.6 - 0.0145, y: 0.55 - 0.0 }, force: 6 };
    const dir = (throwScale: number) => {
      const r = tableShot(balls, strike, undefined, { ...DEFAULT_PARAMS, throwScale });
      const hit = r.events.find((e) => e.kind === 'ball')!;
      const f0 = r.frames[Math.ceil(hit.t * r.fps) + 1];
      const f1 = r.frames[Math.ceil(hit.t * r.fps) + 12];
      return Math.atan2((f1[1 * 7 + 1] - f0[1 * 7 + 1]) * 910, (f1[7] - f0[7]) * 1830);
    };
    expect(Math.abs(dir(0) - dir(1))).toBeGreaterThan(0.005);
  });
});

describe('simulated game', () => {
  it('a new game is the 15-ball rack and the cue ball, all distinct', () => {
    const balls = newRack();
    expect(balls).toHaveLength(16);
    expect(balls.filter((b) => b.type === 'white')).toHaveLength(1);
    expect(new Set(balls.map((b) => b.id)).size).toBe(16);
  });

  it('after a shot: balls where they stopped, pocketed balls out', () => {
    const balls: Ball[] = [
      { id: 'w', type: 'white', x: 0.5, y: 0.16 },
      { id: 'r', type: 'red', x: 0.5, y: 0.6 },
      { id: 'y', type: 'yellow', x: 0.2, y: 0.3 },
    ];
    const r = tableShot(balls, { aim: { x: 0.5, y: 0.6 }, force: 5 });
    const out = applyShot(balls, r);
    expect(out.pocketed).toEqual(['red']);
    expect(out.cuePocketed).toBe(false);
    expect(out.balls.map((b) => b.id).sort()).toEqual(['w', 'y']);
    const y = out.balls.find((b) => b.id === 'y')!;
    expect(y.x).toBeCloseTo(0.2, 5);
    expect(y.y).toBeCloseTo(0.3, 5);
    expect(out.balls.find((b) => b.id === 'w')!.y).toBeGreaterThan(0.5);
  });

  it('a pocketed cue ball comes back in the D', () => {
    const balls: Ball[] = [
      { id: 'w', type: 'white', x: 0.5, y: 0.6 },
      { id: 'r', type: 'red', x: 0.2, y: 0.3 },
    ];
    const r = tableShot(balls, { aim: { x: 0.5, y: 1 }, force: 4 });
    const out = applyShot(balls, r);
    expect(out.cuePocketed).toBe(true);
    const cue = out.balls.find((b) => b.type === 'white')!;
    expect(cue.x).toBeLessThan(0.21);
  });

  it('the simulator’s board is separate from the free table', () => {
    useBallsStore.getState().loadBoard({ balls: [{ id: 'a', type: 'red', x: 0.4, y: 0.4 }], annotations: [] });
    useSimBallsStore.getState().loadBoard({ balls: newRack(), annotations: [] });
    expect(useBallsStore.getState().balls).toHaveLength(1);
    expect(useSimBallsStore.getState().balls).toHaveLength(16);
  });
});
