import type { Annotation, Ball } from '../../types';

const COLORS: Record<string, string> = {
  white: '#F4F1E8',
  red: '#D2342B',
  yellow: '#F2C230',
  black: '#121212',
  blue: '#2563EB',
  pink: '#EC4899',
  green: '#16A34A',
  brown: '#92400E',
  purple: '#7E22CE',
  orange: '#EA580C',
};

interface MiniTableProps {
  balls: Ball[];
  annotations?: Annotation[];
  className?: string;
}

/** Small landscape thumbnail of a position (table frame drawn as is). */
export function MiniTable({ balls, annotations = [], className }: MiniTableProps) {
  const W = 100;
  const H = 50;
  return (
    <svg viewBox={`-4 -4 ${W + 8} ${H + 8}`} className={className} aria-hidden="true">
      <rect x={-4} y={-4} width={W + 8} height={H + 8} rx={5} fill="#121719" />
      <rect x={0} y={0} width={W} height={H} rx={2} fill="#1B6F7A" />
      {annotations.map((a) =>
        a.kind === 'arrow' || a.kind === 'line' ? (
          <line
            key={a.id}
            x1={a.from.x * W}
            y1={a.from.y * H}
            x2={a.to.x * W}
            y2={a.to.y * H}
            stroke={a.color}
            strokeWidth={1.2}
            strokeDasharray={a.kind === 'line' ? '2 1.5' : undefined}
            opacity={0.85}
          />
        ) : a.kind === 'zone' ? (
          <circle key={a.id} cx={a.center.x * W} cy={a.center.y * H} r={a.radius * W} fill="none" stroke={a.color} strokeWidth={1} opacity={0.8} />
        ) : null
      )}
      {balls.map((b) => (
        <circle key={b.id} cx={b.x * W} cy={b.y * H} r={2.6} fill={COLORS[b.type] ?? '#888'} stroke="rgba(0,0,0,0.35)" strokeWidth={0.4} />
      ))}
    </svg>
  );
}
