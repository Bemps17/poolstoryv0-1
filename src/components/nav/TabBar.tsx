import { Atom, GraduationCap, LayoutGrid, type LucideIcon } from 'lucide-react';
import { useNavStore, type TabScreen } from '../../stores/useNavStore';
import { usePositionsStore } from '../../stores/usePositionsStore';

const TABS: { id: TabScreen; label: string; icon: LucideIcon }[] = [
  { id: 'train', label: 'Tutos & exos', icon: GraduationCap },
  { id: 'quick', label: 'Table libre', icon: LayoutGrid },
  { id: 'sim', label: 'Simulateur', icon: Atom },
];

/** The app's main navigation: at the bottom in portrait, a column on the left in landscape. */
export function TabBar({ current }: { current: TabScreen }) {
  const go = useNavStore((s) => s.go);
  return (
    <nav
      aria-label="Navigation principale"
      className="flex shrink-0 border-t border-line bg-ground pb-[env(safe-area-inset-bottom)] landscape:flex-col landscape:justify-center landscape:border-t-0 landscape:border-r landscape:pb-0 landscape:pl-[env(safe-area-inset-left)]"
    >
      {TABS.map(({ id, label, icon: Icon }) => {
        const active = id === current;
        return (
          <button
            key={id}
            type="button"
            onClick={() => {
              // Coming back to the free table shows the player's own board, not the last exercise or tutorial
              if (id === 'quick' && current !== 'quick') usePositionsStore.getState().leaveLesson();
              go(id);
            }}
            aria-current={active ? 'page' : undefined}
            className={`flex h-14 flex-1 flex-col items-center justify-center gap-0.5 text-[11px] font-semibold transition-colors landscape:h-auto landscape:w-[4.5rem] landscape:flex-none landscape:py-3 ${
              active ? 'text-accent' : 'text-muted'
            }`}
          >
            <Icon size={22} strokeWidth={active ? 2.4 : 2} aria-hidden="true" />
            {label}
          </button>
        );
      })}
    </nav>
  );
}
