import { Eye, EyeOff } from 'lucide-react';
import { useAimStore } from '../../stores/useAimStore';

/** Shows or hides the lines on the table: predicted paths while aiming, trails during a replay. */
export function LinesToggle({ className }: { className: string }) {
  const showLines = useAimStore((s) => s.showLines);
  const toggleLines = useAimStore((s) => s.toggleLines);
  return (
    <button
      type="button"
      onClick={toggleLines}
      aria-pressed={!showLines}
      aria-label={showLines ? 'Masquer les lignes' : 'Afficher les lignes'}
      className={className}
    >
      {showLines ? <Eye size={20} /> : <EyeOff size={20} />}
    </button>
  );
}
