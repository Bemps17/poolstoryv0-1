import { DISCIPLINES, type DisciplineId } from '../config/constants';

/**
 * Physical constants of a table and its balls, in SI units (metres, kilograms, seconds).
 *
 * Friction and restitution values follow pooltool (Ekiefl, MIT licence) and
 * Dr Dave Alciatore's measurements. They can be tuned later against a real table.
 */
export interface PhysicsParams {
  /** Playing surface, cushion nose to cushion nose. */
  length: number;
  width: number;
  ballRadius: number;
  cueBallRadius: number;
  ballMass: number;
  cueBallMass: number;
  /** Mouth width of the pockets, between the jaw points. */
  cornerMouth: number;
  middleMouth: number;
  /** Height of the cushion contact point above the cloth. */
  cushionHeight: number;
  g: number;
  /** Ball–cloth sliding friction. */
  muSlide: number;
  /** Rolling resistance. */
  muRoll: number;
  /** Spinning friction (vertical axis): the coefficient is this times the ball radius (pooltool). */
  muSpin: number;
  /** Ball–ball restitution, and friction (throw) as a function of the sliding speed. */
  eBall: number;
  /** Multiplies the ball–ball friction (throw): 0 = frictionless balls, 1 = measured values. */
  throwScale: number;
  /** Ball–cushion restitution and friction. */
  eCushion: number;
  muCushion: number;
  /** Cue: mass, tip restitution, ratio ball mass / shaft end mass (squirt). */
  cueMass: number;
  eTip: number;
  endMassRatio: number;
}

/** Density giving a 170 g ball for 57.15 mm, used for the other ball sizes. */
const DENSITY = 0.17 / ((4 / 3) * Math.PI * 0.028575 ** 3);
const massOf = (radius: number) => DENSITY * (4 / 3) * Math.PI * radius ** 3;

export function paramsFor(discipline: DisciplineId = 'ultimatePool'): PhysicsParams {
  const d = DISCIPLINES[discipline];
  const ballRadius = d.ballDiameter / 2000;
  const cueBallRadius = d.cueBallDiameter / 2000;
  return {
    length: d.tableWidth / 1000,
    width: d.tableHeight / 1000,
    ballRadius,
    cueBallRadius,
    ballMass: massOf(ballRadius),
    cueBallMass: massOf(cueBallRadius),
    cornerMouth: d.pocketCorner / 1000,
    middleMouth: d.pocketSide / 1000,
    cushionHeight: d.railHeight / 1000,
    g: 9.81,
    muSlide: 0.2,
    muRoll: 0.01,
    muSpin: 0.444,
    eBall: 0.95,
    throwScale: 1,
    eCushion: 0.85,
    muCushion: 0.2,
    cueMass: 0.54,
    eTip: 0.75,
    endMassRatio: 25,
  };
}

/** Ball–ball friction coefficient at a given sliding speed (Alciatore, "throw" measurements). */
export function muBall(slideSpeed: number): number {
  return 9.951e-3 + 0.108 * Math.exp(-1.088 * slideSpeed);
}
