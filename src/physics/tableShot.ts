import type { Ball, TablePoint } from '../types';
import { paramsFor, type PhysicsParams } from './params';
import { simulateShot, type ShotRecord } from './simulate';
import type { Strike } from './strike';

/**
 * A stroke described in the table frame, as lessons and the app store it:
 * aim at a point of the table (0–1 coordinates, like Ball), plus force, striking point, elevation.
 */
export interface TableStrike {
  aim: TablePoint;
  force: number;
  side?: number;
  height?: number;
  elevation?: number;
}

/** Simulates a stroke given in the table frame (aim point instead of an angle). */
export function tableShot(balls: Ball[], s: TableStrike, cueBallId?: string, params: PhysicsParams = paramsFor()): ShotRecord {
  const P = params;
  const cue = balls.find((b) => (cueBallId ? b.id === cueBallId : b.type === 'white'));
  // Physics frame: Y = width · (1 − y)
  const dx = cue ? (s.aim.x - cue.x) * P.length : 1;
  const dy = cue ? -(s.aim.y - cue.y) * P.width : 0;
  const strike: Strike = {
    angle: Math.atan2(dy, dx),
    force: s.force,
    side: s.side ?? 0,
    height: s.height ?? 0,
    elevation: s.elevation ?? 5,
  };
  return simulateShot(balls, strike, { params: P, cueBallId });
}
