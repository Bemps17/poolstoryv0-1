import { useEffect, useRef } from 'react';
import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp, Ellipsis, Move, Play, X } from 'lucide-react';
import { useAimStore, strikeOf, MAX_TIP_OFFSET, MAX_ELEVATION } from '../../stores/useAimStore';
import { useTableStore } from '../../stores/tableContext';
import { useReplayStore } from '../../stores/useReplayStore';
import { LinesToggle } from './LinesToggle';
import { useSettingsStore } from '../../stores/useSettingsStore';
import { useBackHandler } from '../../hooks/useBackHandler';
import { currentParams, usePhysicsStore } from '../../stores/usePhysicsStore';
import { tableShot, speedForForce, FORCE_LABELS } from '../../physics';

const SIZE = 76;
const C = SIZE / 2;
const BALL_R = SIZE / 2 - 4;

/** The cue ball seen from the player: tap or drag to choose where the tip strikes it. */
function CueTipPicker() {
  const side = useAimStore((s) => s.side);
  const height = useAimStore((s) => s.height);
  const setTip = useAimStore((s) => s.setTip);
  const dragging = useRef(false);

  const pick = (e: React.PointerEvent<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const k = SIZE / r.width;
    const x = ((e.clientX - r.left) * k - C) / BALL_R;
    const y = -((e.clientY - r.top) * k - C) / BALL_R;
    // Snap to the centre and the axes when close: centre ball and pure top / side are the usual strokes
    const snap = (v: number) => (Math.abs(v) < 0.06 ? 0 : v);
    setTip(snap(x), snap(y));
  };

  return (
    <svg
      viewBox={`0 0 ${SIZE} ${SIZE}`}
      width={SIZE}
      height={SIZE}
      role="slider"
      aria-label="Point de frappe sur la blanche"
      aria-valuetext={`${side === 0 ? 'centre' : side > 0 ? `droite ${Math.round(side * 10)}` : `gauche ${Math.round(-side * 10)}`}, ${height === 0 ? 'milieu' : height > 0 ? `haut ${Math.round(height * 10)}` : `bas ${Math.round(-height * 10)}`}`}
      className="shrink-0 touch-none"
      onPointerDown={(e) => {
        dragging.current = true;
        e.currentTarget.setPointerCapture(e.pointerId);
        pick(e);
      }}
      onPointerMove={(e) => dragging.current && pick(e)}
      onPointerUp={() => (dragging.current = false)}
      onPointerCancel={() => (dragging.current = false)}
      onDoubleClick={() => setTip(0, 0)}
    >
      <circle cx={C} cy={C} r={BALL_R} fill="#f4f1e8" />
      <circle cx={C} cy={C} r={BALL_R * MAX_TIP_OFFSET} fill="none" stroke="rgba(0,0,0,0.25)" strokeDasharray="3 3" />
      <line x1={C - BALL_R} y1={C} x2={C + BALL_R} y2={C} stroke="rgba(0,0,0,0.15)" />
      <line x1={C} y1={C - BALL_R} x2={C} y2={C + BALL_R} stroke="rgba(0,0,0,0.15)" />
      <circle cx={C + side * BALL_R} cy={C - height * BALL_R} r={6} fill="#1e66d0" stroke="#fff" strokeWidth={1.5} />
    </svg>
  );
}

/** Computes the predicted shot whenever the position, the aim or the stroke changes (at most once per frame). */
function usePrediction() {
  const useBalls = useTableStore();
  useEffect(() => {
    let raf = 0;
    const compute = () => {
      raf = 0;
      const aim = useAimStore.getState();
      const balls = useBalls.getState().balls;
      const strike = strikeOf(aim);
      if (!aim.active || !strike || !balls.some((b) => b.type === 'white')) {
        if (aim.preview) aim.setPreview(null);
        return;
      }
      aim.setPreview(tableShot(balls, strike, undefined, currentParams()));
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(compute);
    };
    schedule();
    const unAim = useAimStore.subscribe((s, prev) => {
      if (s.aim !== prev.aim || s.force !== prev.force || s.side !== prev.side || s.height !== prev.height || s.elevation !== prev.elevation) schedule();
    });
    const unBalls = useBalls.subscribe((s, prev) => {
      if (s.balls !== prev.balls) schedule();
    });
    const unPhysics = usePhysicsStore.subscribe(schedule);
    return () => {
      unAim();
      unBalls();
      unPhysics();
      if (raf) cancelAnimationFrame(raf);
    };
  }, [useBalls]);
}

/**
 * The virtual cue ball's controls, under the table: striking point, force 1–10, cue elevation,
 * fine aim, and « Jouer », which hands the stroke to the shot player.
 */
interface AimPanelProps {
  /** Back button and the last button of the row (default: leave the virtual cue ball). */
  onClose?: () => void;
  closeLabel?: string;
  /** When given, the last button of the row opens this menu instead of closing (the back button still closes). */
  onMenu?: () => void;
}

export function AimPanel({ onClose, closeLabel = 'Quitter la blanche virtuelle', onMenu }: AimPanelProps) {
  const active = useAimStore((s) => s.active);
  const replaying = useReplayStore((s) => s.record !== null);
  if (!active || replaying) return null;
  return <AimControls onClose={onClose} closeLabel={closeLabel} onMenu={onMenu} />;
}

function AimControls({ onClose, closeLabel, onMenu }: AimPanelProps & { closeLabel: string }) {
  const { force, elevation, side, height, setForce, setElevation, stop, nudge, collapsed, setCollapsed } = useAimStore();
  const hasAim = useAimStore((s) => s.aim !== null);
  const balls = useTableStore()((s) => s.balls);
  const is3D = useSettingsStore((s) => s.is3D);
  const cue = balls.find((b) => b.type === 'white');
  usePrediction();
  const close = onClose ?? stop;
  useBackHandler(true, close);

  const play = () => {
    const strike = strikeOf(useAimStore.getState());
    if (!strike || !cue) return;
    const replay = useReplayStore.getState();
    replay.prepare(balls, [{ label: '', strike }]);
    // The controls fold down: after the shot the table stays in view (unfold to change the stroke)
    setCollapsed(true);
    useReplayStore.getState().play();
  };

  const btn = 'flex size-11 shrink-0 items-center justify-center rounded-xl transition-transform active:scale-90 disabled:opacity-40';
  const label = FORCE_LABELS[force];
  const tip =
    side === 0 && height === 0
      ? 'Centre'
      : [height > 0 ? 'Haut' : height < 0 ? 'Bas' : '', side > 0 ? 'droite' : side < 0 ? 'gauche' : ''].filter(Boolean).join(' ') || 'Centre';

  return (
    <div className="absolute inset-x-2 bottom-2 flex flex-col gap-2 rounded-2xl bg-ground/85 p-2 shadow-lg backdrop-blur-md landscape:inset-x-auto landscape:left-1/2 landscape:w-[min(30rem,calc(100%-1rem))] landscape:-translate-x-1/2">
      {!collapsed && (
        <div className="flex items-start gap-2">
          <p className="min-w-0 flex-1 px-1 pt-1 text-xs text-muted">
            {!cue
              ? 'Pose la blanche sur la table pour viser.'
              : is3D
                ? 'Passe en 2D pour viser du doigt et voir la trajectoire prévue.'
                : 'Touche la table pour viser. Pointillés : trajectoires prévues.'}
          </p>
          <button type="button" onClick={() => setCollapsed(true)} aria-label="Replier les réglages du coup" className="-m-1 flex size-9 shrink-0 items-center justify-center rounded-lg text-muted">
            <ChevronDown size={20} />
          </button>
        </div>
      )}
      {!collapsed && (
      <div className="flex items-center gap-3">
        <div className="flex flex-col items-center gap-0.5">
          <CueTipPicker />
          <span className="text-[11px] text-muted">{tip}</span>
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          <label className="flex flex-col gap-0.5 text-sm">
            <span className="flex justify-between gap-2">
              <span className="font-semibold">
                Force {force}
                {label && <span className="font-normal text-muted"> · {label}</span>}
              </span>
              <span className="tabular-nums text-muted">{speedForForce(force).toFixed(1).replace('.', ',')} m/s</span>
            </span>
            <input
              type="range"
              min={1}
              max={10}
              step={1}
              value={force}
              onChange={(e) => setForce(Number(e.target.value))}
              className="h-7 accent-[var(--color-accent)]"
            />
          </label>
          <label className="flex flex-col gap-0.5 text-sm">
            <span className="flex justify-between gap-2">
              <span className="font-semibold">Queue levée</span>
              <span className="tabular-nums text-muted">{elevation}°</span>
            </span>
            <input
              type="range"
              min={0}
              max={MAX_ELEVATION}
              step={1}
              value={elevation}
              onChange={(e) => setElevation(Number(e.target.value))}
              className="h-7 accent-[var(--color-accent)]"
            />
          </label>
        </div>
      </div>
      )}
      <div className="flex items-center gap-1.5">
        <LinesToggle className={`${btn} bg-surface text-ink`} />
        {collapsed && (
          <button type="button" onClick={() => setCollapsed(false)} aria-label="Déplier les réglages du coup" className={`${btn} bg-surface text-ink`}>
            <ChevronUp size={20} />
          </button>
        )}
        <button type="button" disabled={!cue || !hasAim} onClick={() => cue && nudge(cue, -0.25)} aria-label="Tourner la visée un peu à gauche" className={`${btn} bg-surface text-ink`}>
          <ChevronLeft size={20} />
        </button>
        <button type="button" disabled={!cue || !hasAim} onClick={() => cue && nudge(cue, 0.25)} aria-label="Tourner la visée un peu à droite" className={`${btn} bg-surface text-ink`}>
          <ChevronRight size={20} />
        </button>
        <button
          type="button"
          disabled={!cue || !hasAim}
          onClick={play}
          className="flex h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-accent font-semibold text-accent-ink transition-transform active:scale-95 disabled:opacity-40"
        >
          <Play size={18} aria-hidden="true" /> {collapsed ? 'Jouer' : 'Jouer le coup'}
        </button>
        {onMenu ? (
          <button type="button" onClick={onMenu} aria-label="Menu" className={`${btn} bg-surface text-ink`}>
            <Ellipsis size={20} />
          </button>
        ) : (
          <button type="button" onClick={close} aria-label={closeLabel} className={`${btn} text-muted`}>
            {onClose ? <Move size={20} /> : <X size={20} />}
          </button>
        )}
      </div>
    </div>
  );
}
