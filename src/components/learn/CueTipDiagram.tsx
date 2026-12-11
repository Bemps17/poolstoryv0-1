import type { CueTipPoint } from '../../data/tutorials';

interface CueTipDiagramProps {
  points: CueTipPoint[];
}

const R = 40;
const PAD = 6;
/** Room for the labels written beside the ball. */
const SIDE = 56;

/** The cue ball seen from the player, with the striking points of a lesson. */
export function CueTipDiagram({ points }: CueTipDiagramProps) {
  return (
    <figure className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 rounded-2xl bg-surface-2 p-3">
      <svg viewBox={`${-R - SIDE} ${-R - PAD - 8} ${2 * (R + SIDE)} ${2 * (R + PAD + 8)}`} className="h-32 shrink-0" aria-hidden="true">
        <defs>
          <radialGradient id="cue-ball-face" cx="38%" cy="32%" r="75%">
            <stop offset="0" stopColor="#FFFFFF" />
            <stop offset="1" stopColor="#D8D1C1" />
          </radialGradient>
        </defs>
        <circle r={R} fill="url(#cue-ball-face)" />
        <circle r={R / 2} fill="none" stroke="#0B1112" strokeOpacity={0.35} strokeWidth={1} strokeDasharray="3 3" />
        <line x1={-R} x2={R} y1={0} y2={0} stroke="#0B1112" strokeOpacity={0.15} strokeWidth={1} />
        <line y1={-R} y2={R} x1={0} x2={0} stroke="#0B1112" strokeOpacity={0.15} strokeWidth={1} />
        {points.map((p) => (
          <g key={p.label}>
            <circle cx={p.x * R} cy={-p.y * R} r={4.5} fill="#D9473B" stroke="#FFFFFF" strokeWidth={1.2} />
            {points.length > 1 && <PointLabel p={p} />}
          </g>
        ))}
      </svg>
      <figcaption className="flex flex-col gap-1 text-sm text-ink-soft">
        <span className="text-xs font-semibold uppercase tracking-wide text-muted">Point de frappe</span>
        {points.length === 1 && <span className="font-semibold text-ink">{points[0].label}</span>}
        <span className="text-xs text-faint">Pointillés : limite à ne pas dépasser</span>
      </figcaption>
    </figure>
  );
}

/** Label beside a striking point: outside the ball for side, top and bottom points, under it for the centre. */
function PointLabel({ p }: { p: CueTipPoint }) {
  const common = { fontSize: 8, fontWeight: 600 };
  if (Math.abs(p.x) < 0.01 && Math.abs(p.y) < 0.01) {
    return <text x={0} y={13} textAnchor="middle" fill="#0B1112" {...common}>{p.label}</text>;
  }
  if (Math.abs(p.x) >= Math.abs(p.y)) {
    const right = p.x > 0;
    return (
      <text x={right ? R + 4 : -R - 4} y={-p.y * R + 3} textAnchor={right ? 'start' : 'end'} fill="#CCD5D0" {...common}>
        {p.label}
      </text>
    );
  }
  const top = p.y > 0;
  return (
    <text x={p.x * R} y={top ? -R - 5 : R + 11} textAnchor="middle" fill="#CCD5D0" {...common}>
      {p.label}
    </text>
  );
}
