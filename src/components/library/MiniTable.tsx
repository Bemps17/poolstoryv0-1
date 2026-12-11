import { useId } from 'react';
import type { Annotation, Ball } from '../../types';
import { THEMES } from '../../config/constants';
import { useSettingsStore } from '../../stores/useSettingsStore';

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

const W = 100;
const H = 50;
const POCKETS: [number, number, number][] = [
  [0, 0, 2.6], [50, -0.6, 2.8], [100, 0, 2.6],
  [0, 50, 2.6], [50, 50.6, 2.8], [100, 50, 2.6],
];

/** Landscape thumbnail of a position (table frame drawn as is), in the table's colours. */
export function MiniTable({ balls, annotations = [], className }: MiniTableProps) {
  const theme = useSettingsStore((s) => s.theme);
  const t = THEMES[theme] ?? THEMES.standard;
  const marker = useId();

  return (
    <svg viewBox={`-5 -5 ${W + 10} ${H + 10}`} className={className} aria-hidden="true">
      <defs>
        <marker id={marker} viewBox="0 0 6 6" refX="5" refY="3" markerWidth="4" markerHeight="4" orient="auto-start-reverse">
          <path d="M0,0 L6,3 L0,6 z" fill="context-stroke" />
        </marker>
      </defs>
      <rect x={-5} y={-5} width={W + 10} height={H + 10} rx={4} fill={t.railStops[2]} />
      <rect x={0} y={0} width={W} height={H} rx={1} fill={t.cloth} />
      {/* Baulk line and D */}
      <line x1={20} y1={0} x2={20} y2={H} stroke="white" strokeOpacity={0.22} strokeWidth={0.5} />
      <path d={`M20,${25 - 8} A8,8 0 0,0 20,${25 + 8}`} fill="none" stroke="white" strokeOpacity={0.22} strokeWidth={0.5} />
      {POCKETS.map(([x, y, r], i) => (
        <circle key={i} cx={x} cy={y} r={r} fill="#050505" />
      ))}
      {annotations.map((a) => {
        if (a.kind === 'arrow' || a.kind === 'line') {
          return (
            <line
              key={a.id}
              x1={a.from.x * W}
              y1={a.from.y * H}
              x2={a.to.x * W}
              y2={a.to.y * H}
              stroke={a.color}
              strokeWidth={0.9}
              strokeLinecap="round"
              strokeDasharray={a.kind === 'line' ? '2 1.5' : undefined}
              markerEnd={a.kind === 'arrow' ? `url(#${marker})` : undefined}
              opacity={0.9}
            />
          );
        }
        if (a.kind === 'zone') {
          return <circle key={a.id} cx={a.center.x * W} cy={a.center.y * H} r={a.radius * W} fill={a.color} fillOpacity={0.15} stroke={a.color} strokeWidth={0.7} strokeDasharray="1.5 1" />;
        }
        if (a.kind === 'ghost') {
          return <circle key={a.id} cx={a.at.x * W} cy={a.at.y * H} r={1.4} fill="none" stroke={a.color} strokeWidth={0.6} strokeDasharray="1 0.8" />;
        }
        return null;
      })}
      {balls.map((b) => (
        <circle key={b.id} cx={b.x * W} cy={b.y * H} r={b.type === 'white' ? 1.3 : 1.4} fill={COLORS[b.type] ?? '#888'} stroke="rgba(0,0,0,0.45)" strokeWidth={0.3} />
      ))}
    </svg>
  );
}
