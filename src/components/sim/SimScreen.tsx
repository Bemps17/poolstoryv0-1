import { useEffect, useRef, useState } from 'react';
import { Box, Copy, Crosshair, Ellipsis, Maximize, Minimize, Move, RotateCcw, SlidersHorizontal, Triangle, Undo2 } from 'lucide-react';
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
  const fullscreen = useNavStore((s) => s.fullscreen);
  const setFullscreen = useNavStore((s) => s.setFullscreen);
  const [menuOpen, setMenuOpen] = useState(false);
  const changed = usePhysicsStore((s) => Object.keys(s.overrides).length > 0);
  const [mode, setMode] = useState<Mode>('aim');
  const [newOpen, setNewOpen] = useState(false);
  const [physicsOpen, setPhysicsOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const applied = useRef<unknown>(null);

  useBackHandler(true, () => go('quick'));
  useBackHandler(fullscreen, () => setFullscreen(false));
  // Leaving the tab brings the tab bar back
  useEffect(() => () => useNavStore.getState().setFullscreen(false), []);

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
  const menuRow = 'flex h-14 items-center gap-3.5 rounded-xl bg-surface-2 px-4 text-left text-[15px] font-medium disabled:opacity-40';
  const menuThen = (action: () => void) => () => {
    setMenuOpen(false);
    action();
  };
  const btn = 'flex size-11 shrink-0 items-center justify-center rounded-xl transition-transform active:scale-90 disabled:opacity-40';

  return (
    <TableStoreContext.Provider value={useSimBallsStore}>
      <div className="flex h-full w-full flex-col overflow-hidden bg-ground pt-[env(safe-area-inset-top)] text-ink landscape:pr-[env(safe-area-inset-right)]">
        {/* Nothing covers the table: the controls sit in a strip under it (they unfold over it on demand) */}
        <div className="relative flex min-h-0 min-w-0 flex-1">
          <div className="flex min-h-0 min-w-0 flex-1 pb-[68px]">{is3D ? <Canvas3D /> : <Canvas />}</div>

          {mode === 'aim' ? (
            <AimPanel onClose={() => setMode('place')} closeLabel="Déplacer les billes" onMenu={() => setMenuOpen(true)} />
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
              <button type="button" onClick={() => setMenuOpen(true)} aria-label="Menu" className={`${btn} bg-surface text-ink`}>
                <Ellipsis size={20} />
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

        <Sheet open={menuOpen} title="Simulateur" onClose={() => setMenuOpen(false)}>
          <div className="flex flex-col gap-2.5">
            <p className="flex items-center gap-4 px-1 pb-1 text-sm text-muted tabular-nums" aria-label="Billes sur la table">
              {counts.map((c) => (
                <span key={c.type} className="flex items-center gap-1.5 whitespace-nowrap">
                  <span className="inline-block size-3 rounded-full" style={{ background: BALL_FILL[c.type] }} aria-hidden="true" />
                  {c.n} {c.n > 1 || c.type === 'black' ? c.label : c.label.replace(/s$/, '')}
                </span>
              ))}
            </p>
            <button type="button" disabled={historyIndex === 0} onClick={menuThen(undoShot)} className={menuRow}>
              <Undo2 size={20} aria-hidden="true" /> Annuler le coup
            </button>
            {mode === 'aim' && (
              <button type="button" onClick={menuThen(() => setMode('place'))} className={menuRow}>
                <Move size={20} aria-hidden="true" /> Déplacer les billes
              </button>
            )}
            <button type="button" onClick={menuThen(() => setFullscreen(!fullscreen))} className={menuRow}>
              {fullscreen ? <Minimize size={20} aria-hidden="true" /> : <Maximize size={20} aria-hidden="true" />}
              {fullscreen ? 'Quitter le plein écran' : 'Plein écran (sans barre d’onglets)'}
            </button>
            <button type="button" onClick={menuThen(toggle3D)} className={menuRow}>
              <Box size={20} aria-hidden="true" /> {is3D ? 'Vue 2D' : 'Vue 3D'}
            </button>
            <button type="button" onClick={menuThen(() => setNewOpen(true))} className={menuRow}>
              <RotateCcw size={20} aria-hidden="true" /> Nouvelle partie
            </button>
            <button type="button" onClick={menuThen(() => setPhysicsOpen(true))} className={menuRow}>
              <SlidersHorizontal size={20} aria-hidden="true" /> Réglages du moteur
              {changed && <span className="ml-auto text-xs text-brass">modifiés</span>}
            </button>
          </div>
        </Sheet>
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
