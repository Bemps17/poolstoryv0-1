import type { ReactNode } from 'react';
import { ChevronLeft } from 'lucide-react';

interface ScreenHeaderProps {
  title: string;
  onBack: () => void;
  backLabel?: string;
  /** Optional buttons on the right. */
  children?: ReactNode;
}

/** Header of a secondary screen: back button, title, optional actions. */
export function ScreenHeader({ title, onBack, backLabel = 'Retour à la table', children }: ScreenHeaderProps) {
  return (
    <header className="flex h-14 shrink-0 items-center gap-3">
      <button
        type="button"
        onClick={onBack}
        aria-label={backLabel}
        className="flex size-11 items-center justify-center rounded-xl bg-surface text-ink transition-transform active:scale-95"
      >
        <ChevronLeft size={24} />
      </button>
      <h1 className="min-w-0 flex-1 truncate font-display text-[22px] font-bold tracking-tight">{title}</h1>
      {children}
    </header>
  );
}
