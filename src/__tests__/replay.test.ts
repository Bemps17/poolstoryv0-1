import { describe, it, expect, beforeEach } from 'vitest';
import { useReplayStore } from '../stores/useReplayStore';
import type { Ball } from '../types';

const balls: Ball[] = [
  { id: 'w', type: 'white', x: 0.5, y: 0.16 },
  { id: 'r', type: 'red', x: 0.5, y: 0.6 },
];
const variants = [
  { label: 'Stop', strike: { aim: { x: 0.5, y: 0.6 }, force: 5 } },
  { label: 'Rétro', strike: { aim: { x: 0.5, y: 0.6 }, force: 4, height: -0.45 } },
];

describe('replay store', () => {
  beforeEach(() => useReplayStore.getState().close());

  it('prepares the first variant, ready to play', () => {
    useReplayStore.getState().prepare(balls, variants);
    const s = useReplayStore.getState();
    expect(s.record).not.toBeNull();
    expect(s.origin).toBe(balls);
    expect(s.playing).toBe(false);
    expect(s.t).toBe(0);
  });

  it('plays to the end and stops there', () => {
    const s = useReplayStore.getState();
    s.prepare(balls, variants);
    s.play();
    for (let i = 0; i < 1000; i++) useReplayStore.getState().tick(0.1);
    const end = useReplayStore.getState();
    expect(end.playing).toBe(false);
    expect(end.t).toBe(end.record!.duration);
  });

  it('never goes before the start, even with a negative frame interval', () => {
    const s = useReplayStore.getState();
    s.prepare(balls, variants);
    s.choose(1);
    useReplayStore.getState().tick(-0.016);
    expect(useReplayStore.getState().t).toBe(0);
    expect(useReplayStore.getState().variant).toBe(1);
  });
});
