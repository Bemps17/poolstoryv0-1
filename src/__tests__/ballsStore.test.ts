import { beforeEach, describe, expect, it } from 'vitest';
import { useBallsStore } from '../stores/useBallsStore';

const store = () => useBallsStore.getState();

describe('board store', () => {
  beforeEach(() => store().loadBoard({ balls: [], annotations: [] }));

  it('undoes and redoes balls and annotations together', () => {
    store().addBall('red', 0.5, 0.5);
    store().addAnnotation({ id: 'a1', kind: 'ghost', at: { x: 0.4, y: 0.4 }, color: '#FFFFFF' });
    expect(store().annotations).toHaveLength(1);

    store().undo();
    expect(store().annotations).toHaveLength(0);
    expect(store().balls).toHaveLength(1);

    store().undo();
    expect(store().balls).toHaveLength(0);
    expect(store().canUndo()).toBe(false);

    store().redo();
    store().redo();
    expect(store().balls).toHaveLength(1);
    expect(store().annotations).toHaveLength(1);
  });

  it('starts a fresh history when a board is loaded', () => {
    store().addBall('red', 0.5, 0.5);
    store().loadBoard({ balls: [], annotations: [] });
    expect(store().canUndo()).toBe(false);
  });
});
