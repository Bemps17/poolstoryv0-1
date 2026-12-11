import { describe, it, expect, beforeEach } from 'vitest';
import { useAimStore, clampTip, defaultAim, rotateAim, strikeOf, MAX_TIP_OFFSET } from '../stores/useAimStore';
import { tableShot } from '../physics';
import type { Ball } from '../types';

const L = 1830;
const W = 910;
const balls: Ball[] = [
  { id: 'w', type: 'white', x: 0.25, y: 0.5 },
  { id: 'r', type: 'red', x: 0.6, y: 0.3 },
  { id: 'y', type: 'yellow', x: 0.45, y: 0.55 },
];

describe('virtual cue ball', () => {
  beforeEach(() => {
    useAimStore.getState().stop();
    useAimStore.setState({ force: 5, side: 0, height: 0, elevation: 5 });
  });

  it('first aims at the nearest object ball', () => {
    expect(defaultAim(balls)).toEqual({ x: 0.45, y: 0.55 });
    expect(defaultAim([balls[0]])).toEqual({ x: 0.65, y: 0.5 });
    expect(defaultAim([balls[1]])).toBeNull();
  });

  it('keeps the striking point inside the cue ball', () => {
    const t = clampTip(1, 1);
    expect(Math.hypot(t.side, t.height)).toBeCloseTo(MAX_TIP_OFFSET, 6);
    expect(clampTip(0.2, -0.3)).toEqual({ side: 0.2, height: -0.3 });
    useAimStore.getState().setTip(-2, 0);
    expect(useAimStore.getState().side).toBeCloseTo(-MAX_TIP_OFFSET, 6);
  });

  it('clamps force to 1–10 and elevation to 0–45°', () => {
    const s = useAimStore.getState();
    s.setForce(14);
    s.setElevation(-3);
    expect(useAimStore.getState().force).toBe(10);
    expect(useAimStore.getState().elevation).toBe(0);
  });

  it('turns the aim by a true angle, towards the player’s right for positive degrees', () => {
    const cue = { x: 0.25, y: 0.5 };
    const aim = rotateAim(cue, { x: 0.75, y: 0.5 }, 10);
    const a = (Math.atan2((aim.y - cue.y) * W, (aim.x - cue.x) * L) * 180) / Math.PI;
    expect(a).toBeCloseTo(10, 6);
    // Looking up the table (+x), the right is +y
    expect(aim.y).toBeGreaterThan(0.5);
  });

  it('only persists the stroke settings', () => {
    const s = useAimStore.getState();
    s.start(balls);
    s.setForce(8);
    const saved = JSON.parse(localStorage.getItem('poolstory-aim')!);
    expect(saved.state).toEqual({ force: 8, side: 0, height: 0, elevation: 5, collapsed: false, showLines: true });
  });

  it('plays the stroke: top left english sends both balls into cushions', () => {
    const s = useAimStore.getState();
    s.start(balls);
    s.setForce(7);
    s.setTip(-0.4, 0.4);
    const r = tableShot(balls, strikeOf(useAimStore.getState())!);
    expect(r.events.some((e) => e.kind === 'ball' && [e.ball, e.other].includes('y'))).toBe(true);
    expect(r.events.filter((e) => e.kind === 'cushion' && e.ball === 'w').length).toBeGreaterThan(0);
    expect(r.events.filter((e) => e.kind === 'cushion' && e.ball === 'y').length).toBeGreaterThan(0);
  });
});
