import { useEffect, useRef, useState } from 'react';
import { Crosshair, RotateCcw, SlidersHorizontal, Triangle, Undo2, Copy } from 'lucide-react';
import { Canvas } from '../Canvas';
import { Canvas3D } from '../Canvas3D';
import { Sheet } from '../ui/Sheet';
import { AimPanel } from '../table/AimPanel';
import { ShotPlayer } from '../table/ShotPlayer';
import { PhysicsSettingsSheet } from './PhysicsSettingsSheet';
import { TableStoreContext } from '../../stores/tableContext';
import { useBallsStore, useSimBallsStore } from '../../stores/useBallsStore';
import { useAimStore } from '../../stores/useAimStore';
import { useReplayStore } from '../../stores/useReplayStore';
import { useSettingsStore } from '../../stores/useSettingsStore';
import { usePhysicsStore } from '../../stores/usePhysicsStore';
import { useNavStore } from '../../stores/useNavStore';
import { useBackHandler } from '../../hooks/useBackHandler';
import { applyShot, newRack } from '../../sim/game';
import { BALL_FILL } from '../../config/ballStyles';
import type { Ball } from '../../types';

type Mode = 'aim' | 'place';

const COUNTED: { type: Ball['type']; label: string }[] = [
  { type: 'red', label: 'rouges' },
  { type: 'yellow', label: 'jaunes' },
  { type: 'black', label: 'noire' },
];

/**
 * The simulator tab: a game played shot after shot with the virtual cue ball, on its own board.
 * After each shot the balls stay where the engine stopped them; « Annuler le coup » goes back.
 */
export function SimScreen() {
  const balls = useSimBallsStore((s) => s.balls);
  const historyIndex = useSimBallsStore((s) => s.historyIndex);
  const { is3D, toggle3D } = useSettingsStore();
  const go = useNavStore((s) => s.go);
  const changed = usePhysicsStore((s) => Object.keys(s.overrides).length > 0);
  const [mode, setMode] = useState<Mode>('aim');
  const [newOpen, setNewOpen] = useState(false);
  const [physicsOpen, setPhysicsOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const applied = useRef<unknown>(null);

  useBackHandler(true, () => go('quick'));

  // First visit: a rack ready to break
  useEffect(() => {
    if (useSimBallsStore.getState().balls.length === 0) useSimBallsStore.getState().loadBoard({ balls: newRack(), annotations: [] });
  }, []);

  // The virtual cue ball aims on this board while the tab is open, in aiming mode
  useEffect(() => {
    if (mode === 'aim') useAimStore.getState().start(useSimBallsStore.getState().balls);
    else useAimStore.getState().stop();
  }, [mode]);
  useEffect(() => () => useAimStore.getState().stop(), []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2200);
    return () => clearTimeout(t);
  }, [toast]);

  // At the end of a shot, the balls stay where they stopped
  useEffect(
    () =>
      useReplayStore.subscribe((r) => {
        const board = useSimBallsStore.getState();
        if (!r.record || r.origin !== board.balls || r.playing || r.t < r.record.duration || applied.current === r.record) return;
        applied.current = r.record;
        const out = applyShot(board.balls, r.record);
        board.setBalls(out.balls);
        // A fresh aim at the nearest ball for the next shot (force and spin are kept)
        useAimStore.setState({ aim: null });
        if (out.cuePocketed) {
          setMode('place');
          setToast('Blanche empochée : replace-la, puis vise');
        } else {
          useAimStore.getState().start(out.balls);
          const potted = out.pocketed.filter((t) => t !== 'white');
          if (potted.length) setToast(potted.length === 1 ? `Bille empochée : ${label(potted[0])}` : `${potted.length} billes empochées`);
        }
      }),
    [],
  );

  const restart = (board: Ball[]) => {
    useReplayStore.getState().close();
    useAimStore.setState({ aim: null });
    useSimBallsStore.getState().loadBoard({ balls: board, annotations: [] });
    setNewOpen(false);
    setMode('aim');
    useAimStore.getState().start(board);
  };

  const undoShot = () => {
    useReplayStore.getState().close();
    useSimBallsStore.getState().undo();
    useAimStore.setState({ aim: null });
    if (mode === 'aim') useAimStore.getState().start(useSimBallsStore.getState().balls);
  };

  const counts = COUNTED.map((c) => ({ ...c, n: balls.filter((b) => b.type === c.type).length }));
  const btn = 'flex size-11 shrink-0 items-center justify-center rounded-xl transition-transform active:scale-90 disabled:opacity-40';

  return (
    <TableStoreContext.Provider value={useSimBallsStore}>
      <div className="flex h-full w-full flex-col overflow-hidden bg-ground pt-[env(safe-area-inset-top)] text-ink landscape:pr-[env(safe-area-inset-right)]">
        <header className="flex shrink-0 items-center gap-1.5 px-2 pt-2">
          <div className="min-w-0 flex-1 pl-1">
            <h1 className="font-display text-lg leading-tight font-bold">Simulateur</h1>
            <p className="flex items-center gap-3 text-sm text-muted tabular-nums" aria-label="Billes sur la table">
              {counts.map((c) => (
                <span key={c.type} className="flex items-center gap-1 whitespace-nowrap" aria-label={`${c.n} ${c.n > 1 || c.type === 'black' ? c.label : c.label.replace(/s$/, '')}`}>
                  <span className="inline-block size-2.5 rounded-full" style={{ background: BALL_FILL[c.type] }} aria-hidden="true" />
                  <span aria-hidden="true">{c.n}</span>
                </span>
              ))}
            </p>
          </div>
          <button type="button" onClick={undoShot} disabled={historyIndex === 0} aria-label="Annuler le coup" className={`${btn} bg-surface text-ink`}>
            <Undo2 size={20} />
          </button>
          <button type="button" onClick={() => setNewOpen(true)} aria-label="Nouvelle partie" className={`${btn} bg-surface text-ink`}>
            <RotateCcw size={20} />
          </button>
          <button
            type="button"
            onClick={() => setPhysicsOpen(true)}
            aria-label={changed ? 'Réglages du moteur (modifiés)' : 'Réglages du moteur'}
            className={`${btn} relative bg-surface text-ink`}
          >
            <SlidersHorizontal size={20} />
            {changed && <span className="absolute top-2 right-2 size-2.5 rounded-full bg-brass" aria-hidden="true" />}
          </button>
        </header>

        <div className="relative flex min-h-0 min-w-0 flex-1">
          {is3D ? <Canvas3D /> : <Canvas />}
          <button
            type="button"
            onClick={toggle3D}
            aria-label={is3D ? 'Revenir à la vue 2D' : 'Passer en vue 3D'}
            className="absolute top-3 right-3 flex h-11 min-w-11 items-center justify-center rounded-xl bg-ground/70 px-3 font-display text-sm font-bold text-ink backdrop-blur-sm transition-transform active:scale-95"
          >
            {is3D ? '2D' : '3D'}
          </button>

          {mode === 'aim' ? (
            <AimPanel onClose={() => setMode('place')} closeLabel="Déplacer les billes" />
          ) : (
            <div className="absolute inset-x-2 bottom-2 flex items-center gap-2 rounded-2xl bg-ground/85 p-2 shadow-lg backdrop-blur-md landscape:inset-x-auto landscape:left-1/2 landscape:w-[min(30rem,calc(100%-1rem))] landscape:-translate-x-1/2">
              <p className="min-w-0 flex-1 px-2 text-sm text-ink-soft">{is3D ? 'Glisse une bille pour la déplacer.' : 'Fais glisser les billes, puis vise.'}</p>
              <button
                type="button"
                onClick={() => setMode('aim')}
                className="flex h-11 shrink-0 items-center gap-2 rounded-xl bg-accent px-4 font-semibold text-accent-ink transition-transform active:scale-95"
              >
                <Crosshair size={18} aria-hidden="true" /> Viser
              </button>
            </div>
          )}
          <ShotPlayer />
          {toast && (
            <div role="status" className="pointer-events-none absolute top-3 left-1/2 -translate-x-1/2 rounded-full bg-surface-2/95 px-4 py-2 text-sm font-medium whitespace-nowrap shadow-lg">
              {toast}
            </div>
          )}
        </div>

        <Sheet open={newOpen} title="Nouvelle partie" onClose={() => setNewOpen(false)}>
          <div className="flex flex-col gap-2.5">
            <button type="button" onClick={() => restart(newRack())} className="flex h-14 items-center gap-3.5 rounded-xl bg-surface-2 px-4 text-left text-[15px] font-medium">
              <Triangle size={20} aria-hidden="true" /> Casse : triangle officiel
            </button>
            <button
              type="button"
              onClick={() => restart(useBallsStore.getState().balls.map((b) => ({ ...b })))}
              disabled={useBallsStore.getState().balls.length === 0}
              className="flex h-14 items-center gap-3.5 rounded-xl bg-surface-2 px-4 text-left text-[15px] font-medium disabled:opacity-40"
            >
              <Copy size={20} aria-hidden="true" /> Reprendre la position de la table libre
            </button>
          </div>
        </Sheet>
        <PhysicsSettingsSheet open={physicsOpen} onClose={() => setPhysicsOpen(false)} />
      </div>
    </TableStoreContext.Provider>
  );
}

function label(type: Ball['type']) {
  return { red: 'rouge', yellow: 'jaune', black: 'noire', white: 'blanche' }[type as string] ?? type;
}
