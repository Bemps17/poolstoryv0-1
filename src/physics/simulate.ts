import type { Ball } from '../types';
import { muBall, paramsFor, type PhysicsParams } from './params';
import { strikeCueBall, type Strike } from './strike';
import { add, cross, dot, flat, norm, scale, sub, unit, type V3 } from './vec';

/**
 * Billiard simulation.
 *
 * Physics frame: metres, X along the length (0 = baulk cushion), Y across the width,
 * Z up. Y is the table frame's y flipped (Y = width·(1 − y)), so that the frame is
 * right-handed as seen on screen: a player's "right" and the sense of the spins match
 * what the 2D view shows.
 *
 * Each ball is sliding, rolling, spinning (on the spot), stationary or pocketed, with
 * the equations of motion of pooltool / Leckie & Greenspan. The time step is fixed
 * (0.5 ms); within a step, the earliest contact is found by solving the linear motion
 * (continuous detection), the balls are advanced to it and the impact is resolved.
 */

export type Motion = 'stationary' | 'sliding' | 'rolling' | 'spinning' | 'pocketed';

export type ShotEvent =
  | { t: number; kind: 'cue'; ball: string }
  | { t: number; kind: 'ball'; ball: string; other: string }
  | { t: number; kind: 'cushion'; ball: string }
  | { t: number; kind: 'pocket'; ball: string }
  | { t: number; kind: 'roll'; ball: string }
  | { t: number; kind: 'stop'; ball: string };

interface SimBall {
  id: string;
  type: Ball['type'];
  R: number;
  m: number;
  I: number;
  p: V3;
  v: V3;
  w: V3;
  /** Orientation quaternion [w, x, y, z], for the 3D view. */
  q: [number, number, number, number];
  motion: Motion;
}

/** Recording of a shot: one frame every 1/FPS s. */
export interface ShotRecord {
  fps: number;
  duration: number;
  balls: { id: string; type: Ball['type'] }[];
  /**
   * frames[f][i] for frame f and ball i: x, y in the table frame (0–1, like Ball),
   * orientation quaternion qw, qx, qy, qz in the physics frame, and 1 if pocketed.
   */
  frames: Float32Array[];
  events: ShotEvent[];
}

export const STRIDE = 7;
const DT = 0.0005;
const FPS = 120;
const MAX_TIME = 30;
const EPS_V = 1e-3;

export interface SimulateOptions {
  params?: PhysicsParams;
  /** Ball struck by the cue; defaults to the white ball. */
  cueBallId?: string;
}

/** Simulates a stroke from a position (balls in the table frame) and records it. */
export function simulateShot(balls: Ball[], strike: Strike, options: SimulateOptions = {}): ShotRecord {
  const P = options.params ?? paramsFor();
  const sim = new Simulation(balls, P);
  const cue = sim.balls.find((b) => (options.cueBallId ? b.id === options.cueBallId : b.type === 'white'));
  if (cue) {
    const { v, w } = strikeCueBall(strike, P);
    cue.v = v;
    cue.w = w;
    cue.motion = 'sliding';
    sim.events.push({ t: 0, kind: 'cue', ball: cue.id });
  }
  return sim.run();
}

class Simulation {
  balls: SimBall[];
  events: ShotEvent[] = [];
  private t = 0;
  private readonly cushions: { a: number; b: number; axis: 0 | 1; at: number; n: V3 }[];
  private readonly jaws: V3[];

  private readonly P: PhysicsParams;

  constructor(input: Ball[], P: PhysicsParams) {
    this.P = P;
    this.balls = input.map((b) => {
      const R = b.type === 'white' ? P.cueBallRadius : P.ballRadius;
      const m = b.type === 'white' ? P.cueBallMass : P.ballMass;
      return {
        id: b.id,
        type: b.type,
        R,
        m,
        I: 0.4 * m * R * R,
        p: [b.x * P.length, (1 - b.y) * P.width, 0],
        v: [0, 0, 0],
        w: [0, 0, 0],
        q: [1, 0, 0, 0],
        motion: 'stationary',
      };
    });

    // Cushion segments between the jaw points, and the jaw points themselves
    const { length: L, width: W } = P;
    const dc = P.cornerMouth / Math.SQRT2;
    const hm = P.middleMouth / 2;
    this.cushions = [
      { axis: 1, at: 0, a: dc, b: L / 2 - hm, n: [0, 1, 0] },
      { axis: 1, at: 0, a: L / 2 + hm, b: L - dc, n: [0, 1, 0] },
      { axis: 1, at: W, a: dc, b: L / 2 - hm, n: [0, -1, 0] },
      { axis: 1, at: W, a: L / 2 + hm, b: L - dc, n: [0, -1, 0] },
      { axis: 0, at: 0, a: dc, b: W - dc, n: [1, 0, 0] },
      { axis: 0, at: L, a: dc, b: W - dc, n: [-1, 0, 0] },
    ];
    // Jaw points sit a little behind the cushion line (rounded cushion nose)
    const back = 0.002;
    this.jaws = [
      [dc, -back, 0], [-back, dc, 0],
      [L - dc, -back, 0], [L + back, dc, 0],
      [dc, W + back, 0], [-back, W - dc, 0],
      [L - dc, W + back, 0], [L + back, W - dc, 0],
      [L / 2 - hm, -back, 0], [L / 2 + hm, -back, 0],
      [L / 2 - hm, W + back, 0], [L / 2 + hm, W + back, 0],
    ];
  }

  run(): ShotRecord {
    const frames: Float32Array[] = [this.snapshot()];
    const frameDt = 1 / FPS;
    let nextFrame = frameDt;
    while (this.t < MAX_TIME && this.balls.some((b) => b.motion !== 'stationary' && b.motion !== 'pocketed')) {
      this.step(DT);
      this.t += DT;
      while (this.t >= nextFrame - 1e-9) {
        frames.push(this.snapshot());
        nextFrame += frameDt;
      }
    }
    frames.push(this.snapshot());
    return {
      fps: FPS,
      duration: (frames.length - 1) / FPS,
      balls: this.balls.map((b) => ({ id: b.id, type: b.type })),
      frames,
      events: this.events,
    };
  }

  private snapshot(): Float32Array {
    const out = new Float32Array(this.balls.length * STRIDE);
    this.balls.forEach((b, i) => {
      out.set([b.p[0] / this.P.length, 1 - b.p[1] / this.P.width, b.q[0], b.q[1], b.q[2], b.q[3], b.motion === 'pocketed' ? 1 : 0], i * STRIDE);
    });
    return out;
  }

  /** One time step: contacts found by continuous detection, then motion with friction. */
  private step(dt: number) {
    let remaining = dt;
    for (let guard = 0; guard < 24 && remaining > 0; guard++) {
      const hit = this.earliestContact(remaining);
      if (!hit) {
        this.advance(remaining);
        break;
      }
      this.advance(hit.t);
      remaining -= hit.t;
      hit.resolve();
    }
    this.checkPockets();
  }

  private moving(b: SimBall) {
    return b.motion === 'sliding' || b.motion === 'rolling';
  }

  private earliestContact(dt: number): { t: number; resolve: () => void } | null {
    let best: { t: number; resolve: () => void } | null = null;
    const consider = (t: number, resolve: () => void) => {
      if (t >= 0 && t <= dt && (!best || t < best.t)) best = { t, resolve };
    };
    const live = this.balls;
    for (let i = 0; i < live.length; i++) {
      const a = live[i];
      if (a.motion === 'pocketed') continue;
      const am = this.moving(a);
      for (let j = i + 1; j < live.length; j++) {
        const b = live[j];
        if (b.motion === 'pocketed' || (!am && !this.moving(b))) continue;
        // Broad phase without allocation: skip pairs that cannot meet within dt
        const dx = b.p[0] - a.p[0];
        const dy = b.p[1] - a.p[1];
        const dvx = b.v[0] - a.v[0];
        const dvy = b.v[1] - a.v[1];
        const reach = a.R + b.R;
        const span = reach + Math.hypot(dvx, dvy) * dt;
        if (dx * dx + dy * dy > span * span) continue;
        const t = timeToTouch([dx, dy, 0], [dvx, dvy, 0], reach);
        if (t !== null) consider(t, () => this.ballBall(a, b));
      }
      if (!this.moving(a)) continue;
      for (const c of this.cushions) {
        const vel = a.v[c.axis];
        const toward = c.n[c.axis] > 0 ? vel < 0 : vel > 0;
        if (!toward) continue;
        const contactAt = c.at + c.n[c.axis] * a.R;
        const t = (contactAt - a.p[c.axis]) / vel;
        const along = 1 - c.axis;
        const where = a.p[along] + a.v[along] * Math.max(t, 0);
        if (where < c.a || where > c.b) continue;
        if (t < -1e-6) continue;
        consider(Math.max(t, 0), () => this.cushion(a, c.n));
      }
      const span = a.R + Math.hypot(a.v[0], a.v[1]) * dt;
      for (const j of this.jaws) {
        const jx = j[0] - a.p[0];
        const jy = j[1] - a.p[1];
        if (jx * jx + jy * jy > span * span) continue;
        const t = timeToTouch([jx, jy, 0], [-a.v[0], -a.v[1], 0], a.R);
        if (t !== null) consider(t, () => this.cushion(a, unit(flat(sub(a.p, j)))));
      }
    }
    return best;
  }

  /** Moves every ball by dt with its friction, without contacts. */
  private advance(dt: number) {
    if (dt <= 0) return;
    const { g, muSlide, muRoll, muSpin } = this.P;
    for (const b of this.balls) {
      if (b.motion === 'pocketed' || b.motion === 'stationary') continue;
      let left = dt;
      if (b.motion === 'sliding') {
        const u = contactVelocity(b);
        const us = norm(u);
        if (us < 1e-6) {
          this.toRolling(b);
        } else {
          const tau = (2 * us) / (7 * muSlide * g);
          const ts = Math.min(left, tau);
          const uh = scale(u, 1 / us);
          const v0 = b.v;
          b.v = sub(b.v, scale(uh, muSlide * g * ts));
          const k = (2.5 * muSlide * g * ts) / b.R;
          b.w = [b.w[0] - k * uh[1], b.w[1] + k * uh[0], b.w[2]];
          b.p = add(b.p, scale(add(v0, b.v), ts / 2));
          this.rotate(b, ts);
          left -= ts;
          if (tau <= dt) this.toRolling(b);
        }
      }
      if (b.motion === 'rolling' && left > 0) {
        const s = norm(b.v);
        const decel = muRoll * g;
        const tr = Math.min(left, s / decel);
        const s1 = Math.max(0, s - decel * tr);
        const dir = scale(b.v, 1 / s);
        b.p = add(b.p, scale(dir, ((s + s1) / 2) * tr));
        b.v = scale(dir, s1);
        b.w = [-b.v[1] / b.R, b.v[0] / b.R, b.w[2]];
        this.rotate(b, tr);
        if (s1 < EPS_V) {
          b.v = [0, 0, 0];
          b.w = [0, 0, b.w[2]];
          b.motion = Math.abs(b.w[2]) > 0.05 ? 'spinning' : 'stationary';
          if (b.motion === 'stationary') b.w = [0, 0, 0];
          this.events.push({ t: this.t, kind: 'stop', ball: b.id });
        }
      }
      // Spin about the vertical axis wears off whatever the ball does
      const spinDecel = ((5 * muSpin * b.R * g) / (2 * b.R)) * dt;
      if (Math.abs(b.w[2]) <= spinDecel) {
        b.w[2] = 0;
        if (b.motion === 'spinning') b.motion = 'stationary';
      } else {
        b.w[2] -= Math.sign(b.w[2]) * spinDecel;
      }
      if (b.motion === 'spinning') this.rotate(b, dt);
    }
  }

  private toRolling(b: SimBall) {
    b.w = [-b.v[1] / b.R, b.v[0] / b.R, b.w[2]];
    if (norm(b.v) < EPS_V) {
      b.v = [0, 0, 0];
      b.motion = Math.abs(b.w[2]) > 0.05 ? 'spinning' : 'stationary';
      return;
    }
    if (b.motion !== 'rolling') this.events.push({ t: this.t, kind: 'roll', ball: b.id });
    b.motion = 'rolling';
  }

  /** Integrates the orientation quaternion with the angular velocity. */
  private rotate(b: SimBall, dt: number) {
    const [w, x, y, z] = b.q;
    const [ox, oy, oz] = b.w;
    const h = dt / 2;
    const q: [number, number, number, number] = [
      w + h * (-ox * x - oy * y - oz * z),
      x + h * (ox * w + oy * z - oz * y),
      y + h * (oy * w + oz * x - ox * z),
      z + h * (oz * w + ox * y - oy * x),
    ];
    const n = Math.hypot(...q);
    b.q = [q[0] / n, q[1] / n, q[2] / n, q[3] / n];
  }

  /** Ball–ball impact with friction between the balls (throw, spin transfer). */
  private ballBall(a: SimBall, b: SimBall) {
    const n = unit(flat(sub(b.p, a.p)));
    const ra = scale(n, a.R);
    const rb = scale(n, -b.R);
    const vrel = sub(add(a.v, cross(a.w, ra)), add(b.v, cross(b.w, rb)));
    const vn = dot(vrel, n);
    if (vn <= 0) return;
    const invM = 1 / a.m + 1 / b.m;
    const Jn = ((1 + this.P.eBall) * vn) / invM;
    const vt = sub(vrel, scale(n, vn));
    const vts = norm(vt);
    const Jt = vts > 1e-9 ? Math.min(muBall(vts) * this.P.throwScale * Jn, vts / (3.5 * invM)) : 0;
    const t = vts > 1e-9 ? scale(vt, 1 / vts) : [0, 0, 0] as V3;
    const Pa = add(scale(n, -Jn), scale(t, -Jt));
    a.v = add(a.v, scale(flat(Pa), 1 / a.m));
    b.v = sub(b.v, scale(flat(Pa), 1 / b.m));
    a.w = add(a.w, scale(cross(ra, Pa), 1 / a.I));
    b.w = add(b.w, scale(cross(rb, scale(Pa, -1)), 1 / b.I));
    a.motion = 'sliding';
    b.motion = 'sliding';
    this.events.push({ t: this.t, kind: 'ball', ball: a.id, other: b.id });
  }

  /**
   * Ball–cushion impact. The cushion touches the ball above its centre (cushionHeight),
   * so the contact normal points slightly down; friction at that point changes the
   * spin and the rebound angle (side spin, topspin).
   */
  private cushion(b: SimBall, nh: V3) {
    if (dot(b.v, nh) >= 0) return;
    const sinT = Math.min(0.9, Math.max(0, (this.P.cushionHeight - b.R) / b.R));
    const cosT = Math.sqrt(1 - sinT * sinT);
    const rc: V3 = [-nh[0] * cosT * b.R, -nh[1] * cosT * b.R, sinT * b.R];
    const N = scale(rc, -1 / b.R);
    const Jn = -(1 + this.P.eCushion) * b.m * dot(b.v, nh);
    const vc = add(b.v, cross(b.w, rc));
    const vt = sub(vc, scale(N, dot(vc, N)));
    const vts = norm(vt);
    const Jt = vts > 1e-9 ? Math.min(this.P.muCushion * Jn, (vts * 2 * b.m) / 7) : 0;
    const Pt = vts > 1e-9 ? scale(vt, -Jt / vts) : ([0, 0, 0] as V3);
    b.v = add(b.v, add(scale(nh, Jn / b.m), scale(flat(Pt), 1 / b.m)));
    b.w = add(b.w, scale(cross(rc, Pt), 1 / b.I));
    b.motion = 'sliding';
    this.events.push({ t: this.t, kind: 'cushion', ball: b.id });
  }

  private checkPockets() {
    const { length: L, width: W, cornerMouth, middleMouth } = this.P;
    const dc = cornerMouth / Math.SQRT2;
    for (const b of this.balls) {
      if (b.motion === 'pocketed') continue;
      const [x, y] = b.p;
      const cx = Math.min(x, L - x);
      const cy = Math.min(y, W - y);
      const inCorner = cx + cy < dc * 0.8;
      const inMiddle = (y < 0.25 * b.R || y > W - 0.25 * b.R) && Math.abs(x - L / 2) < middleMouth / 2;
      const off = x < -b.R || x > L + b.R || y < -b.R || y > W + b.R;
      if (inCorner || inMiddle || off) {
        b.motion = 'pocketed';
        b.v = [0, 0, 0];
        b.w = [0, 0, 0];
        this.events.push({ t: this.t, kind: 'pocket', ball: b.id });
      }
    }
  }
}

/** Velocity of the contact point with the cloth (zero when rolling without sliding). */
function contactVelocity(b: SimBall): V3 {
  return [b.v[0] - b.R * b.w[1], b.v[1] + b.R * b.w[0], 0];
}

/**
 * Earliest t ≥ 0 when two discs, at relative position d and relative velocity dv,
 * are `reach` apart, if they are approaching. Already touching and approaching: 0.
 */
function timeToTouch(d: V3, dv: V3, reach: number): number | null {
  const b = d[0] * dv[0] + d[1] * dv[1];
  if (b >= 0) return null;
  const c = d[0] * d[0] + d[1] * d[1] - reach * reach;
  if (c <= 0) return 0;
  const a = dv[0] * dv[0] + dv[1] * dv[1];
  const disc = b * b - a * c;
  if (disc < 0) return null;
  return (-b - Math.sqrt(disc)) / a;
}

/** Position of every ball at time t of a recording, interpolated between frames. */
export function framesAt(record: ShotRecord, t: number): Float32Array {
  const f = Math.max(0, Math.min(record.frames.length - 1, t * record.fps));
  const i = Math.floor(f);
  const a = record.frames[i];
  const b = record.frames[Math.min(i + 1, record.frames.length - 1)];
  const k = f - i;
  if (k === 0 || a === b) return a;
  const out = new Float32Array(a.length);
  for (let j = 0; j < a.length; j++) out[j] = a[j] + (b[j] - a[j]) * k;
  return out;
}
