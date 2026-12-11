import { DISCIPLINES, type BallColor } from '../../config/constants';
import { useSettingsStore } from '../../stores/useSettingsStore';
import { useBallsStore } from '../../stores/useBallsStore';
import { BALL_FILL, BALL_LABEL } from '../../config/ballStyles';

interface BallTrayProps {
  onAddBall: (color: BallColor) => void;
}

/** One button per ball colour of the discipline, with how many are on the table. */
export function BallTray({ onAddBall }: BallTrayProps) {
  const discipline = useSettingsStore((s) => s.discipline);
  const balls = useBallsStore((s) => s.balls);
  const disc = DISCIPLINES[discipline];
  const maxByColor = disc.ballCount as Record<string, number | undefined>;
  const fewColors = disc.colors.length <= 4;

  return (
    <div
      className={
        fewColors
          ? 'grid grid-cols-4 gap-2 landscape:grid-cols-2'
          : 'no-scrollbar flex gap-2 overflow-x-auto landscape:grid landscape:grid-cols-2 landscape:overflow-visible'
      }
    >
      {disc.colors.map((color) => {
        const count = balls.filter((b) => b.type === color).length;
        const max = maxByColor[color];
        const full = max !== undefined && count >= max;
        return (
          <button
            key={color}
            type="button"
            onClick={() => onAddBall(color)}
            disabled={full}
            aria-label={full ? `Plus de ${BALL_LABEL[color] ?? color} à ajouter` : `Ajouter ${BALL_LABEL[color] ?? color}`}
            className="flex h-14 min-w-14 flex-1 items-center justify-center gap-2 rounded-2xl border border-line bg-surface transition-transform active:scale-95 disabled:opacity-40 landscape:h-12"
          >
            <span
              aria-hidden="true"
              className="size-7 rounded-full shadow-[inset_-3px_-4px_6px_rgba(0,0,0,0.35),0_0_0_1px_rgba(255,255,255,0.12)] landscape:size-6"
              style={{ background: BALL_FILL[color] ?? '#888' }}
            />
            <span className="text-sm font-semibold tabular-nums text-muted">
              {max !== undefined && max > 1 ? `${count}/${max}` : count}
            </span>
          </button>
        );
      })}
    </div>
  );
}
