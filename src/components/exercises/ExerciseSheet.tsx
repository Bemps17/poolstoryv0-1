import { Target, RotateCcw, Check, X as XIcon } from 'lucide-react';
import { Sheet, primaryButtonClass } from '../ui/Sheet';
import { MiniTable } from '../library/MiniTable';
import { CATEGORY_LABEL, type Exercise } from '../../data/exercises';
import { usePracticeStore } from '../../stores/usePracticeStore';
import { usePositionsStore } from '../../stores/usePositionsStore';

interface ExerciseSheetProps {
  exercise: Exercise | null;
  onClose: () => void;
}

export function DifficultyPips({ level }: { level: number }) {
  return (
    <span className="inline-flex items-center gap-1" role="img" aria-label={`Niveau ${level} sur 5`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <span key={i} className={`size-1.5 rounded-full ${i <= level ? 'bg-brass' : 'bg-line'}`} />
      ))}
    </span>
  );
}

/** Details of a drill. When it is the exercise on the table, also the tally buttons. */
export function ExerciseSheet({ exercise, onClose }: ExerciseSheetProps) {
  const activeId = usePracticeStore((s) => s.activeId);
  const result = usePracticeStore((s) => (exercise ? s.results[exercise.id] : undefined));
  const { record, reset, setActive } = usePracticeStore();
  const openExercise = usePositionsStore((s) => s.openExercise);
  const active = exercise !== null && activeId === exercise.id;

  const putOnTable = () => {
    if (!exercise) return;
    openExercise(exercise.id, exercise);
    onClose();
  };

  const total = result ? result.success + result.fail : 0;

  const tally = exercise && (
    <>
          {total > 0 && (
              <div className="flex items-center gap-3 rounded-2xl bg-surface-2 px-4 py-3">
                <p className="flex-1 text-sm text-ink-soft">
                  <span className="font-display text-lg font-bold text-ink">{result?.success}</span> réussis sur {total} essais
                  <span className="text-muted"> · {Math.round(((result?.success ?? 0) / total) * 100)} %</span>
                </p>
                <button
                  type="button"
                  onClick={() => reset(exercise.id)}
                  aria-label="Remettre le compteur à zéro"
                  className="flex size-11 items-center justify-center rounded-xl text-muted"
                >
                  <RotateCcw size={18} />
                </button>
              </div>
            )}
  
            {active ? (
              <div className="flex flex-col gap-2">
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => record(exercise.id, false)}
                    className="flex h-14 items-center justify-center gap-2 rounded-xl bg-surface-2 font-semibold text-danger transition-transform active:scale-95"
                  >
                    <XIcon size={20} aria-hidden="true" /> Raté
                  </button>
                  <button
                    type="button"
                    onClick={() => record(exercise.id, true)}
                    className="flex h-14 items-center justify-center gap-2 rounded-xl bg-accent font-semibold text-accent-ink transition-transform active:scale-95"
                  >
                    <Check size={20} aria-hidden="true" /> Réussi
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button type="button" onClick={putOnTable} className="h-12 rounded-xl bg-surface-2 text-sm font-medium text-ink-soft">
                    Replacer les billes
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setActive(null);
                      onClose();
                    }}
                    className="h-12 rounded-xl bg-surface-2 text-sm font-medium text-ink-soft"
                  >
                    Terminer l’exercice
                  </button>
                </div>
              </div>
            ) : (
              <button type="button" onClick={putOnTable} className={primaryButtonClass}>
                Poser sur la table
              </button>
            )}
      </>
  );

  return (
    <Sheet open={exercise !== null} title={exercise?.title ?? ''} onClose={onClose}>
      {exercise && (
        <div className="flex flex-col gap-4">
          <MiniTable balls={exercise.balls} annotations={exercise.annotations} className="w-full rounded-xl" />
          {active && tally}

          <div className="flex items-center gap-3 text-[13px] text-muted">
            <span className="rounded-full bg-surface-2 px-2.5 py-1 font-medium text-ink-soft">{CATEGORY_LABEL[exercise.category]}</span>
            <DifficultyPips level={exercise.difficulty} />
          </div>

          <p className="text-[15px] leading-relaxed text-ink">{exercise.objective}</p>

          <ol className="flex flex-col gap-2.5">
            {exercise.steps.map((step, i) => (
              <li key={i} className="flex gap-3 text-[15px] leading-snug text-ink-soft">
                <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-surface-2 font-display text-xs font-bold text-accent">
                  {i + 1}
                </span>
                {step}
              </li>
            ))}
          </ol>

          <div className="flex gap-3 rounded-2xl border border-brass/30 bg-brass/10 p-3.5">
            <Target size={20} className="mt-0.5 shrink-0 text-brass" aria-hidden="true" />
            <p className="text-[14px] leading-snug text-ink">
              <span className="font-semibold">Réussi si : </span>
              {exercise.success}
            </p>
          </div>

          {exercise.source && <p className="text-xs text-faint">{exercise.source}</p>}

          {!active && tally}
        </div>
      )}
    </Sheet>
  );
}
