import { useNavStore, type TrainTab } from '../../stores/useNavStore';
import { useBackHandler } from '../../hooks/useBackHandler';
import { LearnScreen } from './LearnScreen';
import { ExercisesScreen } from '../exercises/ExercisesScreen';

const PARTS: { id: TrainTab; label: string }[] = [
  { id: 'learn', label: 'Tutoriels' },
  { id: 'exercises', label: 'Exercices' },
];

/** The « Tutos & exos » tab: lessons and drills, one at a time. */
export function TrainScreen() {
  const { trainTab, setTrainTab, go } = useNavStore();
  useBackHandler(true, () => go('quick'));

  return (
    <div className="flex h-full w-full flex-col overflow-hidden bg-ground pt-[env(safe-area-inset-top)] text-ink landscape:pr-[env(safe-area-inset-right)]">
      <div className="mx-auto w-full max-w-2xl shrink-0 px-4 pt-3">
        <div role="tablist" aria-label="Tutoriels ou exercices" className="flex rounded-xl bg-surface p-1">
          {PARTS.map((p) => (
            <button
              key={p.id}
              type="button"
              role="tab"
              aria-selected={trainTab === p.id}
              onClick={() => setTrainTab(p.id)}
              className={`h-10 flex-1 rounded-lg text-sm font-semibold transition-colors ${
                trainTab === p.id ? 'bg-surface-2 text-ink shadow' : 'text-muted'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>
      {trainTab === 'learn' ? <LearnScreen embedded /> : <ExercisesScreen embedded />}
    </div>
  );
}
