import { describe, it, expect } from 'vitest';
import { rotateByQuat, ROLL_MARKS } from '../utils/rollMarks';

const close = (a: number[], b: number[]) => a.forEach((v, i) => expect(v).toBeCloseTo(b[i], 6));

describe('roll marks', () => {
  it('turns a vector with a quaternion', () => {
    close(rotateByQuat([1, 0, 0, 0], [0, 0, 1]), [0, 0, 1]);
    // 90° about +Y: Z goes to X
    const h = Math.SQRT1_2;
    close(rotateByQuat([h, 0, h, 0], [0, 0, 1]), [1, 0, 0]);
    // Not normalized (recordings interpolate linearly): same result
    close(rotateByQuat([2 * h, 0, 2 * h, 0], [0, 0, 1]), [1, 0, 0]);
  });

  it('marks every ball of a debrief, with unit directions', () => {
    for (const type of ['white', 'red', 'yellow', 'black'] as const) {
      const set = ROLL_MARKS[type]!;
      expect(set.dirs.length).toBeGreaterThan(0);
      for (const d of set.dirs) expect(Math.hypot(...d)).toBeCloseTo(1, 6);
    }
  });
});
