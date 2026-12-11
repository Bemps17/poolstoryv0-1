import { create } from 'zustand';
import type { Ball } from '../types';
import { tableShot, type ShotRecord, type TableStrike } from '../physics';
import { currentParams } from './usePhysicsStore';

export const REPLAY_SPEEDS = [0.25, 0.5, 1] as const;
export type ReplaySpeed = (typeof REPLAY_SPEEDS)[number];

/**
 * The shot shown on the table: its recording and the playback state.
 * Not persisted: a replay lives only while the position on the table stays the same.
 */
export interface ShotVariant {
  /** Shown on the variant chip, e.g. « Coulé ». Empty for a single shot. */
  label: string;
  strike: TableStrike;
}

interface ReplayState {
  record: ShotRecord | null;
  variants: ShotVariant[];
  variant: number;
  /** The balls the shot was computed from: when the table changes, the replay ends. */
  origin: Ball[] | null;
  strike: TableStrike | null;
  t: number;
  playing: boolean;
  speed: ReplaySpeed;
  /** Computes the shot (first variant) from these balls and shows the player, ready to play. */
  prepare: (balls: Ball[], variants: ShotVariant[]) => void;
  /** Switches to another variant of the same position and plays it. */
  choose: (index: number) => void;
  play: () => void;
  pause: () => void;
  restart: () => void;
  seek: (t: number) => void;
  setSpeed: (speed: ReplaySpeed) => void;
  /** Advances the playback by a real-time interval (called on every animation frame). */
  tick: (dtSeconds: number) => void;
  close: () => void;
}

export const useReplayStore = create<ReplayState>()((set, get) => ({
  record: null,
  variants: [],
  variant: 0,
  origin: null,
  strike: null,
  t: 0,
  playing: false,
  speed: 0.5,

  prepare: (balls, variants) => {
    if (variants.length === 0) return;
    set({ record: tableShot(balls, variants[0].strike, undefined, currentParams()), origin: balls, strike: variants[0].strike, variants, variant: 0, t: 0, playing: false });
  },
  choose: (index) => {
    const { origin, variants } = get();
    const v = variants[index];
    if (!origin || !v) return;
    set({ record: tableShot(origin, v.strike, undefined, currentParams()), strike: v.strike, variant: index, t: 0, playing: true });
  },
  play: () => {
    const { record, t } = get();
    if (!record) return;
    set({ playing: true, t: t >= record.duration ? 0 : t });
  },
  pause: () => set({ playing: false }),
  restart: () => set({ t: 0, playing: true }),
  seek: (t) => set({ t: Math.max(0, t), playing: false }),
  setSpeed: (speed) => set({ speed }),
  tick: (dt) => {
    const { record, t, speed, playing } = get();
    if (!record || !playing) return;
    const next = Math.max(0, t + dt * speed);
    if (next >= record.duration) set({ t: record.duration, playing: false });
    else set({ t: next });
  },
  close: () => set({ record: null, origin: null, strike: null, variants: [], variant: 0, t: 0, playing: false }),
}));

/** True when a replay is on the table and has left its starting frame. */
export const replayStarted = (s: Pick<ReplayState, 'record' | 't' | 'playing'>) => s.record !== null && (s.t > 0 || s.playing);
