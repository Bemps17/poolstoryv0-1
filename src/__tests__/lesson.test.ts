import { beforeEach, describe, expect, it } from 'vitest';
import { usePositionsStore } from '../stores/usePositionsStore';
import { useBallsStore } from '../stores/useBallsStore';
import { usePracticeStore } from '../stores/usePracticeStore';
import type { Board } from '../types';

const lessonBoard: Board = {
  balls: [{ id: 'l1', type: 'red', x: 0.5, y: 0.5 }],
  annotations: [{ id: 'a1', type: 'arrow', points: [{ x: 0.1, y: 0.1 }, { x: 0.2, y: 0.2 }], color: '#fff' }] as unknown as Board['annotations'],
};

describe('free table and lessons', () => {
  beforeEach(() => {
    usePositionsStore.setState({ positions: [], currentId: null, lesson: false, stash: null });
    useBallsStore.getState().loadBoard({ balls: [{ id: 'w', type: 'white', x: 0.3, y: 0.4 }], annotations: [] });
    usePracticeStore.getState().setActive(null);
  });

  it('puts the player board back after an exercise', () => {
    usePositionsStore.getState().openExercise('ex', lessonBoard);
    expect(useBallsStore.getState().annotations).toHaveLength(1);
    usePositionsStore.getState().leaveLesson();
    const { balls, annotations } = useBallsStore.getState();
    expect(annotations).toHaveLength(0);
    expect(balls.map((b) => b.id)).toEqual(['w']);
    expect(usePracticeStore.getState().activeId).toBeNull();
    expect(usePositionsStore.getState().lesson).toBe(false);
  });

  it('keeps the first board when lessons follow each other', () => {
    usePositionsStore.getState().openBoard(lessonBoard);
    usePositionsStore.getState().openExercise('ex', lessonBoard);
    usePositionsStore.getState().leaveLesson();
    expect(useBallsStore.getState().balls.map((b) => b.id)).toEqual(['w']);
  });

  it('does nothing outside a lesson', () => {
    usePositionsStore.getState().leaveLesson();
    expect(useBallsStore.getState().balls.map((b) => b.id)).toEqual(['w']);
  });
});
