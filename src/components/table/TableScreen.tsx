import { useEffect, useState, type RefObject } from 'react';
import { ChevronLeft, Undo2, Redo2, Share2, Circle, PenLine, SlidersHorizontal, Check } from 'lucide-react';
import { Canvas, type CanvasHandle } from '../Canvas';
import { Canvas3D } from '../Canvas3D';
import { BallTray } from './BallTray';
import { DrawTools, TextAnnotationSheet } from './DrawTools';
import { PositionDetailsSheet } from '../library/PositionSheets';
import { useEditorStore } from '../../stores/useEditorStore';
import { useNavStore } from '../../stores/useNavStore';
import { usePositionsStore, useIsDirty } from '../../stores/usePositionsStore';
import { DISCIPLINES, type BallColor } from '../../config/constants';
import { useSettingsStore } from '../../stores/useSettingsStore';
import { useBallsStore } from '../../stores/useBallsStore';
import { useBackHandler } from '../../hooks/useBackHandler';
import { vibrate } from '../../utils/helpers';

interface TableScreenProps {
  canvasRef: RefObject<CanvasHandle | null>;
  onOpenSettings: () => void;
}

/** Nearest free spot to the centre (table frame), so new balls don't stack. */
function findFreeSpot(balls: { x: number; y: number }[]): { x: number; y: number } {
  const minGap = 0.07;
  for (let ring = 0; ring < 8; ring++) {
    const step = ring === 0 ? 1 : ring * 8;
    for (let i = 0; i < step; i++) {
      const angle = (i / step) * Math.PI * 2;
      const x = 0.5 + Math.cos(angle) * ring * 0.08;
      const y = 0.5 + Math.sin(angle) * ring * 0.08;
      if (x < 0.05 || x > 0.95 || y < 0.05 || y > 0.95) continue;
      if (balls.every((b) => Math.hypot(b.x - x, b.y - y) >= minGap)) return { x, y };
    }
  }
  return { x: 0.5, y: 0.5 };
}

const iconButtonBase =
  'size-11 shrink-0 items-center justify-center rounded-xl bg-surface text-ink transition-transform active:scale-95 disabled:text-faint landscape:flex-1';
const iconButton = `flex ${iconButtonBase}`;
/** Only shown in landscape, where the header is hidden. */
const landscapeIconButton = `hidden landscape:flex ${iconButtonBase}`;

/**
 * Table editor. Portrait: header, table, controls at the bottom.
 * Landscape: table on the left, controls in a column on the right.
 */
export function TableScreen({ canvasRef, onOpenSettings }: TableScreenProps) {
  const { discipline, is3D, hapticEnabled } = useSettingsStore();
  const balls = useBallsStore((s) => s.balls);
  const { addBall, undo, redo, canUndo, canRedo } = useBallsStore();
  const mode = useEditorStore((s) => s.mode);
  const setMode = useEditorStore((s) => s.setMode);
  const go = useNavStore((s) => s.go);
  const current = usePositionsStore((s) => s.positions.find((p) => p.id === s.currentId));
  const saveCurrent = usePositionsStore((s) => s.saveCurrent);
  const dirty = useIsDirty();
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [justSaved, setJustSaved] = useState(false);

  const back = () => go('library');
  useBackHandler(true, back);

  useEffect(() => {
    if (!justSaved) return;
    const t = setTimeout(() => setJustSaved(false), 1600);
    return () => clearTimeout(t);
  }, [justSaved]);

  const buzz = (ms: number) => {
    if (hapticEnabled) vibrate(ms);
  };

  const handleAddBall = (color: BallColor) => {
    buzz(5);
    const { x, y } = findFreeSpot(balls);
    addBall(color, x, y);
  };

  const handleShare = () => {
    buzz(5);
    void canvasRef.current?.takeScreenshot(true);
  };

  const handleSave = () => {
    buzz(8);
    if (current) {
      saveCurrent();
      setJustSaved(true);
    } else {
      setDetailsOpen(true);
    }
  };

  const ballCount = balls.length;
  const title = current?.name ?? 'Nouvelle position';
  const subtitle = `${DISCIPLINES[discipline].name} · ${ballCount} bille${ballCount > 1 ? 's' : ''}${
    current && dirty ? ' · modifiée' : ''
  }`;
  const saveLabel = justSaved ? 'Enregistré' : 'Enregistrer';

  const saveButton = (extra: string) => (
    <button
      type="button"
      onClick={handleSave}
      disabled={(!dirty && !!current) || (!current && ballCount === 0 && !dirty)}
      className={`h-11 items-center justify-center gap-2 rounded-xl bg-accent font-semibold text-accent-ink transition-transform active:scale-95 disabled:opacity-40 ${extra}`}
    >
      {justSaved && <Check size={18} aria-hidden="true" />}
      {saveLabel}
    </button>
  );

  return (
    <div className="flex h-[100dvh] w-screen flex-col overflow-hidden bg-ground pt-[env(safe-area-inset-top)] font-sans text-ink landscape:flex-row landscape:pl-[env(safe-area-inset-left)] landscape:pr-[env(safe-area-inset-right)]">
      {/* Header (portrait only; in landscape it moves into the side column) */}
      <header className="flex h-14 shrink-0 items-center gap-2 px-4 pt-3 landscape:hidden">
        <button type="button" onClick={back} aria-label="Retour à la bibliothèque" className={iconButton}>
          <ChevronLeft size={24} />
        </button>
        <button
          type="button"
          onClick={() => setDetailsOpen(true)}
          className="min-w-0 flex-1 rounded-xl px-1 text-left"
          aria-label={`${title} : modifier le nom et la note`}
        >
          <h1 className="truncate font-display text-[17px] font-semibold leading-tight">{title}</h1>
          <p className="truncate text-xs text-muted">{subtitle}</p>
        </button>
        <button type="button" onClick={onOpenSettings} aria-label="Réglages de la table" className={iconButton}>
          <SlidersHorizontal size={20} />
        </button>
      </header>

      {/* Table */}
      <div className="flex min-h-0 min-w-0 flex-1">
        {is3D ? <Canvas3D /> : <Canvas ref={canvasRef} />}
      </div>

      {/* Controls: bottom in portrait, right column in landscape */}
      <section
        aria-label="Outils de la table"
        className="flex shrink-0 flex-col gap-3 px-4 pt-1 pb-[max(1rem,env(safe-area-inset-bottom))] landscape:w-48 landscape:justify-center landscape:gap-2 landscape:py-2 landscape:pr-3 landscape:pl-0"
      >
        <div
          role="group"
          aria-label="Mode d'édition"
          className="grid grid-cols-2 gap-1 rounded-2xl bg-surface p-1 landscape:grid-cols-1"
        >
          {(
            [
              { id: 'balls', label: 'Billes', Icon: Circle },
              { id: 'draw', label: 'Dessin', Icon: PenLine },
            ] as const
          ).map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              aria-pressed={mode === id}
              onClick={() => {
                buzz(3);
                setMode(id);
              }}
              className={`flex h-10 items-center justify-center gap-2 rounded-xl text-[15px] font-semibold transition-colors landscape:h-9 landscape:text-sm ${
                mode === id ? 'bg-accent text-accent-ink' : 'text-ink-soft'
              }`}
            >
              <Icon size={16} aria-hidden="true" />
              {label}
            </button>
          ))}
        </div>

        {mode === 'draw' ? <DrawTools /> : <BallTray onAddBall={handleAddBall} />}

        <div className="flex items-center gap-2">
          <button type="button" onClick={back} aria-label="Retour à la bibliothèque" className={landscapeIconButton}>
            <ChevronLeft size={22} />
          </button>
          <button
            type="button"
            onClick={() => {
              buzz(3);
              undo();
            }}
            disabled={!canUndo()}
            aria-label="Annuler"
            className={iconButton}
          >
            <Undo2 size={22} />
          </button>
          <button
            type="button"
            onClick={() => {
              buzz(3);
              redo();
            }}
            disabled={!canRedo()}
            aria-label="Rétablir"
            className={iconButton}
          >
            <Redo2 size={22} />
          </button>
          <button
            type="button"
            onClick={handleShare}
            disabled={is3D || ballCount === 0}
            aria-label="Partager l'image de la table"
            className={`${iconButton} landscape:hidden`}
          >
            <Share2 size={20} />
          </button>
          {saveButton('flex flex-1 landscape:hidden')}
        </div>

        <div className="hidden gap-2 landscape:flex">
          <button
            type="button"
            onClick={handleShare}
            disabled={is3D || ballCount === 0}
            aria-label="Partager l'image de la table"
            className={iconButton}
          >
            <Share2 size={18} />
          </button>
          {saveButton('flex flex-[2]')}
        </div>
      </section>

      <TextAnnotationSheet />
      <PositionDetailsSheet open={detailsOpen} onClose={() => setDetailsOpen(false)} onSaved={() => setJustSaved(true)} />
    </div>
  );
}
