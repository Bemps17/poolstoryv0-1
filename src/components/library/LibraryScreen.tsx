import { useMemo, useState } from 'react';
import { Search, Plus, MoreVertical } from 'lucide-react';
import { usePositionsStore } from '../../stores/usePositionsStore';
import { useNavStore } from '../../stores/useNavStore';
import { ScreenHeader } from '../ui/ScreenHeader';
import { MiniTable } from './MiniTable';
import { PositionActionsSheet } from './PositionSheets';
import type { SavedPosition } from '../../types';
import { useBackHandler } from '../../hooks/useBackHandler';

const matches = (query: string, ...fields: string[]) => {
  const q = query.trim().toLocaleLowerCase('fr');
  return !q || fields.some((f) => f.toLocaleLowerCase('fr').includes(q));
};

function formatDate(ts: number): string {
  return new Date(ts).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
}

/** Saved positions: search, open, rename, duplicate, delete. */
export function LibraryScreen() {
  const go = useNavStore((s) => s.go);
  const back = () => go('quick');
  useBackHandler(true, back);
  const { positions, open, startNew } = usePositionsStore();
  const [query, setQuery] = useState('');
  const [actionsFor, setActionsFor] = useState<SavedPosition | null>(null);

  const visiblePositions = useMemo(
    () => [...positions].sort((a, b) => b.updatedAt - a.updatedAt).filter((p) => matches(query, p.name, p.note)),
    [positions, query]
  );

  return (
    <div className="flex h-[100dvh] w-screen flex-col overflow-hidden bg-ground pt-[env(safe-area-inset-top)] text-ink">
      <div className="mx-auto flex w-full max-w-2xl min-h-0 flex-1 flex-col gap-3.5 px-4 pt-4">
        <ScreenHeader title="Mes positions" onBack={back} />

        <label className="flex h-12 shrink-0 items-center gap-2.5 rounded-2xl bg-surface px-3.5 text-muted">
          <Search size={18} aria-hidden="true" />
          <span className="sr-only">Rechercher</span>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Rechercher une position, une note…"
            className="min-w-0 flex-1 bg-transparent text-[15px] text-ink placeholder:text-faint focus:outline-none"
          />
        </label>

        <div className="-mx-4 min-h-0 flex-1 overflow-y-auto px-4 pb-28">
              {positions.length === 0 ? (
                <EmptyState
                  title="Aucune position enregistrée"
                  text="Place les billes d'un coup de ton match, puis Menu › Enregistrer la position."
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
        </div>
      </div>

      <button
          type="button"
          onClick={startNew}
          className="fixed right-4 bottom-[max(1.5rem,env(safe-area-inset-bottom))] flex h-14 items-center gap-2 rounded-[18px] bg-accent pr-5.5 pl-4.5 font-semibold text-accent-ink shadow-[0_10px_24px_rgba(0,0,0,0.45)] transition-transform active:scale-95"
        >
          <Plus size={20} strokeWidth={2.5} aria-hidden="true" />
          Nouvelle position
        </button>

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
