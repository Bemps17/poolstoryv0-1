import { useMemo, useState } from 'react';
import { Search, SlidersHorizontal, Plus, MoreVertical, ChevronRight, ChevronLeft } from 'lucide-react';
import { usePositionsStore } from '../../stores/usePositionsStore';
import { useNavStore, type LibraryTab } from '../../stores/useNavStore';
import { TRAINING_CONFIGS } from '../../data/trainingConfigs';
import { ADVANCED_TRAINING_CONFIGS } from '../../data/advancedTrainingConfigs';
import { MiniTable } from './MiniTable';
import { PositionActionsSheet } from './PositionSheets';
import type { Ball, SavedPosition } from '../../types';
import { useBackHandler } from '../../hooks/useBackHandler';

interface LibraryScreenProps {
  onOpenSettings: () => void;
}

interface ExerciseItem {
  id: string;
  name: string;
  description: string;
  difficulty: number;
  balls: Ball[];
}

const LEVEL_TO_DIFFICULTY = { beginner: 1, intermediate: 2, advanced: 3 } as const;

/** Built-in exercises, names without their leading emoji / number. */
const EXERCISES: ExerciseItem[] = [
  ...TRAINING_CONFIGS.map((c) => ({
    id: c.id,
    name: c.name,
    description: c.description,
    difficulty: LEVEL_TO_DIFFICULTY[c.difficulty],
    balls: c.balls,
  })),
  ...ADVANCED_TRAINING_CONFIGS.map((c) => ({
    id: c.id,
    name: c.name.replace(/^[^\p{L}]+/u, ''),
    description: c.description,
    difficulty: c.difficulty,
    balls: c.balls,
  })),
];

const TABS: { id: LibraryTab; label: string }[] = [
  { id: 'positions', label: 'Positions' },
  { id: 'debriefs', label: 'Débriefs' },
  { id: 'exercises', label: 'Exercices' },
];

const matches = (query: string, ...fields: string[]) => {
  const q = query.trim().toLocaleLowerCase('fr');
  return !q || fields.some((f) => f.toLocaleLowerCase('fr').includes(q));
};

function formatDate(ts: number): string {
  return new Date(ts).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
}

/** Home screen: saved positions, débriefs (coming in J2) and exercises. */
export function LibraryScreen({ onOpenSettings }: LibraryScreenProps) {
  const { tab, setTab, go } = useNavStore();
  const back = () => go('quick');
  useBackHandler(true, back);
  const { positions, open, startNew, openExercise } = usePositionsStore();
  const [query, setQuery] = useState('');
  const [actionsFor, setActionsFor] = useState<SavedPosition | null>(null);

  const visiblePositions = useMemo(
    () => [...positions].sort((a, b) => b.updatedAt - a.updatedAt).filter((p) => matches(query, p.name, p.note)),
    [positions, query]
  );
  const visibleExercises = useMemo(() => EXERCISES.filter((e) => matches(query, e.name, e.description)), [query]);

  return (
    <div className="flex h-[100dvh] w-screen flex-col overflow-hidden bg-ground pt-[env(safe-area-inset-top)] text-ink">
      <div className="mx-auto flex w-full max-w-2xl min-h-0 flex-1 flex-col gap-3.5 px-4 pt-4">
        <header className="flex h-12 items-center gap-3">
          <button
            type="button"
            onClick={back}
            aria-label="Retour à la table"
            className="flex size-11 items-center justify-center rounded-xl bg-surface"
          >
            <ChevronLeft size={24} />
          </button>
          <h1 className="flex-1 font-display text-[24px] font-bold tracking-tight">Mes positions</h1>
          <button
            type="button"
            onClick={onOpenSettings}
            aria-label="Réglages, guides et règles"
            className="flex size-11 items-center justify-center rounded-xl bg-surface"
          >
            <SlidersHorizontal size={20} />
          </button>
        </header>

        <label className="flex h-12 shrink-0 items-center gap-2.5 rounded-2xl bg-surface px-3.5 text-muted">
          <Search size={18} aria-hidden="true" />
          <span className="sr-only">Rechercher</span>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={tab === 'exercises' ? 'Rechercher un exercice…' : 'Rechercher une position, une note…'}
            className="min-w-0 flex-1 bg-transparent text-[15px] text-ink placeholder:text-faint focus:outline-none"
          />
        </label>

        <div role="tablist" aria-label="Bibliothèque" className="grid shrink-0 grid-cols-3 gap-1 rounded-2xl bg-surface p-1">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={tab === t.id}
              onClick={() => setTab(t.id)}
              className={`h-10 rounded-xl text-sm font-semibold transition-colors ${
                tab === t.id ? 'bg-ink text-ground' : 'text-ink-soft'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="-mx-4 min-h-0 flex-1 overflow-y-auto px-4 pb-28">
          {tab === 'positions' && (
            <>
              {positions.length === 0 ? (
                <EmptyState
                  title="Aucune position enregistrée"
                  text="Place les billes d'un coup de ton match, annote-le, puis touche « Enregistrer »."
                />
              ) : visiblePositions.length === 0 ? (
                <EmptyState title="Aucun résultat" text="Aucune position ne correspond à la recherche." />
              ) : (
                <ul className="flex flex-col gap-2.5">
                  {visiblePositions.map((p) => (
                    <li key={p.id} className="flex items-center gap-1 rounded-2xl bg-surface pr-1">
                      <button
                        type="button"
                        onClick={() => open(p.id)}
                        className="flex min-w-0 flex-1 items-center gap-3.5 p-3 text-left"
                      >
                        <MiniTable balls={p.balls} annotations={p.annotations} className="h-[50px] w-[92px] shrink-0" />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[15px] font-semibold">{p.name}</span>
                          <span className="mt-0.5 block text-[13px] text-muted">
                            {p.balls.length} bille{p.balls.length > 1 ? 's' : ''} · {formatDate(p.updatedAt)}
                          </span>
                          {p.note && <span className="mt-0.5 block truncate text-[13px] text-ink-soft">{p.note}</span>}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setActionsFor(p)}
                        aria-label={`Actions pour ${p.name}`}
                        className="flex size-11 shrink-0 items-center justify-center rounded-xl text-muted"
                      >
                        <MoreVertical size={20} />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </>
          )}

          {tab === 'debriefs' && (
            <EmptyState
              title="Les débriefs arrivent bientôt"
              text="Un débrief racontera un match comme une suite de positions, avec une note pour chacune. En attendant, enregistre tes positions clés."
            />
          )}

          {tab === 'exercises' &&
            (visibleExercises.length === 0 ? (
              <EmptyState title="Aucun résultat" text="Aucun exercice ne correspond à la recherche." />
            ) : (
              <ul className="flex flex-col gap-2.5">
                {visibleExercises.map((e) => (
                  <li key={e.id}>
                    <button
                      type="button"
                      onClick={() => openExercise(e.balls)}
                      className="flex w-full items-center gap-3.5 rounded-2xl bg-surface p-3 text-left"
                    >
                      <MiniTable balls={e.balls} className="h-[50px] w-[92px] shrink-0" />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[15px] font-semibold">{e.name}</span>
                        <span className="mt-0.5 line-clamp-2 block text-[13px] text-muted">{e.description}</span>
                        <span className="mt-1 block text-xs text-ink-soft" aria-label={`Difficulté ${e.difficulty} sur 5`}>
                          Difficulté {e.difficulty}/5
                        </span>
                      </span>
                      <ChevronRight size={18} className="shrink-0 text-faint" aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            ))}
        </div>
      </div>

      {tab === 'positions' && (
        <button
          type="button"
          onClick={startNew}
          className="fixed right-4 bottom-[max(1.5rem,env(safe-area-inset-bottom))] flex h-14 items-center gap-2 rounded-[18px] bg-accent pr-5.5 pl-4.5 font-semibold text-accent-ink shadow-[0_10px_24px_rgba(0,0,0,0.45)] transition-transform active:scale-95"
        >
          <Plus size={20} strokeWidth={2.5} aria-hidden="true" />
          Nouvelle position
        </button>
      )}

      <PositionActionsSheet position={actionsFor} onClose={() => setActionsFor(null)} />
    </div>
  );
}

function EmptyState({ title, text }: { title: string; text: string }) {
  return (
    <div className="flex flex-col items-center gap-2 px-6 pt-16 text-center">
      <p className="font-display text-lg font-semibold">{title}</p>
      <p className="max-w-xs text-sm text-muted">{text}</p>
    </div>
  );
}
