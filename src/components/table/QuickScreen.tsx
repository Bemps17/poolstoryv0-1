import { useEffect, useState, type RefObject } from 'react';
import { Menu, Undo2, Redo2, Save, FolderOpen, PenLine, Share2, Eraser, SlidersHorizontal, Target, X, Download, Crosshair } from 'lucide-react';
import { Canvas, type CanvasHandle } from '../Canvas';
import { Canvas3D } from '../Canvas3D';
import { Sheet } from '../ui/Sheet';
import { PositionDetailsSheet } from '../library/PositionSheets';
import { useBallsStore } from '../../stores/useBallsStore';
import { useSettingsStore } from '../../stores/useSettingsStore';
import { useEditorStore } from '../../stores/useEditorStore';
import { useNavStore } from '../../stores/useNavStore';
import { usePositionsStore } from '../../stores/usePositionsStore';
import { BALL_FILL, BALL_LABEL } from '../../config/ballStyles';
import type { BallColor } from '../../config/constants';
import { findFreeSpot, START_SPOT } from '../../utils/placement';
import { vibrate } from '../../utils/helpers';
import { usePracticeStore } from '../../stores/usePracticeStore';
import { EXERCISES } from '../../data/exercises';
import { ExerciseSheet } from '../exercises/ExerciseSheet';
import { useUpdateStore } from '../../stores/useUpdateStore';
import { UpdateSheet } from '../settings/UpdateSheet';
import { ShotPlayer } from './ShotPlayer';
import { AimPanel } from './AimPanel';
import { useAimStore } from '../../stores/useAimStore';

const QUICK_BALLS: BallColor[] = ['white', 'red', 'yellow', 'black'];

interface QuickScreenProps {
  canvasRef: RefObject<CanvasHandle | null>;
  onOpenSettings: () => void;
}

const barButton =
  'flex size-11 shrink-0 items-center justify-center rounded-xl text-ink-soft transition-transform active:scale-90 disabled:text-faint';

/**
 * Home screen: the table as large as the screen allows, and one bar with
 * the four balls of a debrief (white, red, yellow, black), undo/redo and the menu.
 */
export function QuickScreen({ canvasRef, onOpenSettings }: QuickScreenProps) {
  const balls = useBallsStore((s) => s.balls);
  const { addBall, removeBall, undo, redo, canUndo, canRedo } = useBallsStore();
  const { is3D, toggle3D, hapticEnabled } = useSettingsStore();
  const setMode = useEditorStore((s) => s.setMode);
  const go = useNavStore((s) => s.go);
  const current = usePositionsStore((s) => s.positions.find((p) => p.id === s.currentId));
  const saveCurrent = usePositionsStore((s) => s.saveCurrent);
  const [menuOpen, setMenuOpen] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const lesson = usePositionsStore((s) => s.lesson);
  const leaveLesson = usePositionsStore((s) => s.leaveLesson);
  const activeExercise = usePracticeStore((s) => EXERCISES.find((e) => e.id === s.activeId) ?? null);
  const setActiveExercise = usePracticeStore((s) => s.setActive);
  const [exerciseOpen, setExerciseOpen] = useState(false);
  const updateAvailable = useUpdateStore((s) => s.status === 'available');
  const [updateOpen, setUpdateOpen] = useState(false);

  // On this screen a touch on the table moves balls (or aims, with the virtual cue ball)
  useEffect(() => setMode('balls'), [setMode]);
  // The virtual cue ball belongs to this screen: leaving it ends the aiming
  useEffect(() => () => useAimStore.getState().stop(), []);

  const startAiming = () => {
    let current = balls;
    if (!current.some((b) => b.type === 'white')) {
      const spot = findFreeSpot(current, START_SPOT.white);
      addBall('white', spot.x, spot.y);
      current = useBallsStore.getState().balls;
    }
    useAimStore.getState().start(current);
  };

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 1600);
    return () => clearTimeout(t);
  }, [toast]);

  const buzz = (ms: number) => {
    if (hapticEnabled) vibrate(ms);
  };

  /** Adds the ball if it isn't on the table, takes it off otherwise. */
  const toggleBall = (color: BallColor) => {
    buzz(6);
    const onTable = balls.filter((b) => b.type === color);
    if (onTable.length > 0) {
      removeBall(onTable[onTable.length - 1].id);
      return;
    }
    const spot = findFreeSpot(balls, START_SPOT[color]);
    addBall(color, spot.x, spot.y);
  };

  const closeMenuThen = (action: () => void) => () => {
    setMenuOpen(false);
    action();
  };

  const shareImage = () => {
    void canvasRef.current?.takeScreenshot(true);
  };

  const save = () => {
    if (current) {
      saveCurrent();
      setToast(`« ${current.name} » enregistrée`);
    } else {
      setDetailsOpen(true);
    }
  };

  const menuRow =
    'flex h-14 w-full items-center gap-3.5 rounded-xl bg-surface-2 px-4 text-left text-[15px] font-medium transition-transform active:scale-[0.98] disabled:opacity-40';

  return (
    <div className="flex h-full w-full flex-col overflow-hidden bg-ground pt-[env(safe-area-inset-top)] text-ink landscape:flex-row landscape:pr-[env(safe-area-inset-right)]">
      {/* Table */}
      <div className="relative flex min-h-0 min-w-0 flex-1">
        {is3D ? <Canvas3D /> : <Canvas ref={canvasRef} />}
        <button
          type="button"
          onClick={() => {
            buzz(4);
            toggle3D();
          }}
          aria-label={is3D ? 'Revenir à la vue 2D' : 'Passer en vue 3D'}
          className="absolute top-3 right-3 flex h-11 min-w-11 items-center justify-center rounded-xl bg-ground/70 px-3 font-display text-sm font-bold text-ink backdrop-blur-sm transition-transform active:scale-95"
        >
          {is3D ? '2D' : '3D'}
        </button>
        {activeExercise && (
          <div className="absolute top-3 left-3 flex max-w-[calc(100%-5.5rem)] items-center rounded-xl bg-ground/75 backdrop-blur-sm">
            <button
              type="button"
              onClick={() => setExerciseOpen(true)}
              className="flex h-11 min-w-0 items-center gap-2 pr-1 pl-3 text-left text-sm font-semibold"
            >
              <Target size={18} className="shrink-0 text-brass" aria-hidden="true" />
              <span className="truncate">{activeExercise.title}</span>
            </button>
            <button
              type="button"
              onClick={leaveLesson}
              aria-label="Terminer l'exercice et retrouver ma table"
              className="flex size-11 shrink-0 items-center justify-center text-muted"
            >
              <X size={18} />
            </button>
          </div>
        )}
        {lesson && !activeExercise && (
          <button
            type="button"
            onClick={leaveLesson}
            className="absolute top-3 left-3 flex h-11 items-center gap-2 rounded-xl bg-ground/75 pr-2 pl-3 text-sm font-semibold backdrop-blur-sm"
          >
            Schéma du tuto
            <X size={18} className="text-muted" aria-label="Fermer et retrouver ma table" />
          </button>
        )}
        <AimPanel />
        <ShotPlayer />
        {toast && (
          <div
            role="status"
            className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-surface-2/95 px-4 py-2 text-sm font-medium shadow-lg"
          >
            {toast}
          </div>
        )}
      </div>

      {/* Bar: bottom in portrait, right column in landscape */}
      <nav
        aria-label="Barre de la table"
        className="flex shrink-0 items-center justify-between gap-1.5 border-t border-line px-2 py-2 landscape:flex-col landscape:justify-center landscape:border-t-0 landscape:border-l landscape:px-2 landscape:py-2"
      >
        <button
          type="button"
          onClick={() => setMenuOpen(true)}
          aria-label={updateAvailable ? 'Menu, mise à jour disponible' : 'Menu'}
          className={`${barButton} relative bg-surface text-ink`}
        >
          <Menu size={22} />
          {updateAvailable && <span className="absolute top-2 right-2 size-2.5 rounded-full bg-brass" aria-hidden="true" />}
        </button>
        <button
          type="button"
          onClick={() => {
            buzz(3);
            undo();
          }}
          disabled={!canUndo()}
          aria-label="Annuler"
          className={barButton}
        >
          <Undo2 size={22} />
        </button>

        <div role="group" aria-label="Billes" className="flex items-center gap-1.5 landscape:flex-col">
          {QUICK_BALLS.map((color) => {
            const onTable = balls.some((b) => b.type === color);
            const label = BALL_LABEL[color] ?? color;
            return (
              <button
                key={color}
                type="button"
                onClick={() => toggleBall(color)}
                aria-pressed={onTable}
                aria-label={onTable ? `Retirer ${label}` : `Ajouter ${label}`}
                className={`flex size-[52px] items-center justify-center rounded-2xl transition-[transform,background-color] active:scale-90 landscape:size-11 ${
                  onTable ? 'bg-surface-2 ring-2 ring-accent' : 'bg-surface'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`size-9 rounded-full shadow-[inset_-3px_-4px_6px_rgba(0,0,0,0.35),0_0_0_1px_rgba(255,255,255,0.12)] transition-opacity landscape:size-7 ${
                    onTable ? 'opacity-100' : 'opacity-45'
                  }`}
                  style={{ background: BALL_FILL[color] }}
                />
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => {
            buzz(3);
            redo();
          }}
          disabled={!canRedo()}
          aria-label="Rétablir"
          className={barButton}
        >
          <Redo2 size={22} />
        </button>
      </nav>

      <Sheet open={menuOpen} title={current?.name ?? 'Table'} onClose={() => setMenuOpen(false)}>
        <div className="flex flex-col gap-2">
          {updateAvailable && (
            <button type="button" className={`${menuRow} bg-brass/15 text-brass`} onClick={closeMenuThen(() => setUpdateOpen(true))}>
              <Download size={20} aria-hidden="true" /> Mise à jour disponible
            </button>
          )}
          <button type="button" className={menuRow} onClick={closeMenuThen(save)}>
            <Save size={20} aria-hidden="true" /> {current ? 'Enregistrer' : 'Enregistrer la position'}
          </button>
          <button type="button" className={menuRow} onClick={closeMenuThen(() => go('library'))}>
            <FolderOpen size={20} aria-hidden="true" /> Mes positions
          </button>
          <button type="button" className={menuRow} onClick={closeMenuThen(startAiming)}>
            <Crosshair size={20} aria-hidden="true" /> Blanche virtuelle
          </button>
          <button
            type="button"
            className={menuRow}
            onClick={closeMenuThen(() => {
              setMode('draw');
              go('table');
            })}
          >
            <PenLine size={20} aria-hidden="true" /> Dessiner et annoter
          </button>
          <button
            type="button"
            className={menuRow}
            disabled={is3D || balls.length === 0}
            onClick={() => {
              setMenuOpen(false);
              shareImage();
            }}
          >
            <Share2 size={20} aria-hidden="true" /> Partager l'image
          </button>
          <button
            type="button"
            className={menuRow}
            onClick={closeMenuThen(() => {
              // Undoable, unlike opening a new position
              usePositionsStore.setState({ currentId: null, lesson: false, stash: null });
              setActiveExercise(null);
              useBallsStore.setState({ balls: [], annotations: [] });
              useBallsStore.getState().saveToHistory();
              setToast('Nouvelle table');
            })}
          >
            <Eraser size={20} aria-hidden="true" /> Nouvelle table vide
          </button>
          <button type="button" className={menuRow} onClick={closeMenuThen(onOpenSettings)}>
            <SlidersHorizontal size={20} aria-hidden="true" /> Réglages
          </button>
        </div>
      </Sheet>

      <UpdateSheet open={updateOpen} onClose={() => setUpdateOpen(false)} />

      <ExerciseSheet exercise={exerciseOpen ? activeExercise : null} onClose={() => setExerciseOpen(false)} />

      <PositionDetailsSheet
        open={detailsOpen}
        onClose={() => setDetailsOpen(false)}
        onSaved={() => setToast('Position enregistrée')}
      />
    </div>
  );
}
