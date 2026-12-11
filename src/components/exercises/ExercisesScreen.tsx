import { useMemo, useState } from 'react';
import { ChevronRight } from 'lucide-react';
import { ScreenHeader } from '../ui/ScreenHeader';
import { MiniTable } from '../library/MiniTable';
import { ExerciseSheet, DifficultyPips } from './ExerciseSheet';
import { EXERCISES, CATEGORY_LABEL, type Exercise, type ExerciseCategory } from '../../data/exercises';
import { useNavStore } from '../../stores/useNavStore';
import { usePracticeStore } from '../../stores/usePracticeStore';
import { useBackHandler } from '../../hooks/useBackHandler';

const FILTERS: { id: ExerciseCategory | 'all'; label: string }[] = [
  { id: 'all', label: 'Tous' },
  ...(Object.keys(CATEGORY_LABEL) as ExerciseCategory[]).map((id) => ({ id, label: CATEGORY_LABEL[id] })),
];

/** Built-in English pool drills, by category. */
export function ExercisesScreen({ embedded = false }: { embedded?: boolean }) {
  const go = useNavStore((s) => s.go);
  const back = () => go('quick');
  useBackHandler(!embedded, back);
  const results = usePracticeStore((s) => s.results);
  const [filter, setFilter] = useState<ExerciseCategory | 'all'>('all');
  const [selected, setSelected] = useState<Exercise | null>(null);

  const visible = useMemo(
    () => EXERCISES.filter((e) => filter === 'all' || e.category === filter).sort((a, b) => a.difficulty - b.difficulty),
    [filter]
  );

  return (
    <div
      className={
        embedded
          ? 'flex min-h-0 flex-1 flex-col'
          : 'flex h-[100dvh] w-screen flex-col overflow-hidden bg-ground pt-[env(safe-area-inset-top)] text-ink'
      }
    >
      <div className="mx-auto flex w-full max-w-2xl min-h-0 flex-1 flex-col gap-3 px-4 pt-4">
        {!embedded && <ScreenHeader title="Exercices" onBack={back} />}
        <p className="text-sm text-muted">
          Exercices de billard anglais (blackball). Pose-en un sur la table, joue-le en vrai, puis note tes réussites.
        </p>

        <div role="group" aria-label="Catégories" className="no-scrollbar -mx-4 flex shrink-0 gap-2 overflow-x-auto px-4 py-1">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              aria-pressed={filter === f.id}
              onClick={() => setFilter(f.id)}
              className={`h-10 shrink-0 rounded-full px-4 text-sm font-semibold transition-colors ${
                filter === f.id ? 'bg-accent text-accent-ink' : 'bg-surface text-ink-soft'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <ul className="-mx-4 flex min-h-0 flex-1 flex-col gap-2.5 overflow-y-auto px-4 pb-8">
          {visible.map((e) => {
            const r = results[e.id];
            const total = r ? r.success + r.fail : 0;
            return (
              <li key={e.id}>
                <button
                  type="button"
                  onClick={() => setSelected(e)}
                  className="flex w-full items-center gap-3.5 rounded-2xl bg-surface p-3 text-left transition-transform active:scale-[0.99]"
                >
                  <MiniTable balls={e.balls} annotations={e.annotations} className="h-[58px] w-[110px] shrink-0" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[15px] font-semibold">{e.title}</span>
                    <span className="mt-1 flex items-center gap-2 text-xs text-muted">
                      {CATEGORY_LABEL[e.category]}
                      <DifficultyPips level={e.difficulty} />
                    </span>
                    <span className="mt-1 line-clamp-2 block text-[13px] leading-snug text-ink-soft">{e.objective}</span>
                    {total > 0 && (
                      <span className="mt-1 block text-xs font-medium text-accent">
                        {r?.success}/{total} réussis
                      </span>
                    )}
                  </span>
                  <ChevronRight size={18} className="shrink-0 text-faint" aria-hidden="true" />
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      <ExerciseSheet exercise={selected} onClose={() => setSelected(null)} />
    </div>
  );
}
