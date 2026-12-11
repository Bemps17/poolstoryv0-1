import { useEffect } from 'react';
import { Pause, Play, RotateCcw, X } from 'lucide-react';
import { useReplayStore, REPLAY_SPEEDS } from '../../stores/useReplayStore';
import { useTableStore } from '../../stores/tableContext';
import { useBackHandler } from '../../hooks/useBackHandler';
import { LinesToggle } from './LinesToggle';

const SPEED_LABEL: Record<number, string> = { 0.25: '×¼', 0.5: '×½', 1: '×1' };

/**
 * Playback controls of the shot computed for the position on the table:
 * play / pause, replay, speed (×¼, ×½, ×1), timeline. Drives the animation clock.
 */
export function ShotPlayer() {
  const { record, origin, t, playing, speed, variants, variant, play, pause, restart, seek, setSpeed, tick, close, choose } = useReplayStore();
  const balls = useTableStore()((s) => s.balls);
  const visible = record !== null && origin === balls;

  // The position changed (a ball moved, another position opened): the shot no longer applies
  useEffect(() => {
    if (record && origin !== balls) close();
  }, [record, origin, balls, close]);

  // Animation clock
  useEffect(() => {
    if (!playing) return;
    let last = performance.now();
    let raf = requestAnimationFrame(function frame(now) {
      // The first frame's timestamp can be slightly earlier than performance.now() above
      tick(Math.max(0, Math.min(0.1, (now - last) / 1000)));
      last = now;
      raf = requestAnimationFrame(frame);
    });
    return () => cancelAnimationFrame(raf);
  }, [playing, tick]);

  useBackHandler(visible, close);

  if (!visible || !record) return null;
  const btn = 'flex size-11 shrink-0 items-center justify-center rounded-xl transition-transform active:scale-90';

  return (
    <div className="absolute inset-x-2 bottom-2 flex flex-col gap-1.5 rounded-2xl bg-ground/85 p-2 shadow-lg backdrop-blur-md landscape:inset-x-auto landscape:left-1/2 landscape:w-[min(30rem,calc(100%-1rem))] landscape:-translate-x-1/2">
      {variants.length > 1 && (
        <div role="group" aria-label="Variantes du coup" className="no-scrollbar flex gap-1.5 overflow-x-auto">
          {variants.map((v, i) => (
            <button
              key={v.label}
              type="button"
              aria-pressed={variant === i}
              onClick={() => choose(i)}
              className={`h-10 shrink-0 rounded-full px-4 text-sm font-semibold transition-colors ${
                variant === i ? 'bg-accent text-accent-ink' : 'bg-surface text-ink-soft'
              }`}
            >
              {v.label}
            </button>
          ))}
        </div>
      )}
      <div className="flex items-center gap-1.5">
        <button type="button" onClick={playing ? pause : play} aria-label={playing ? 'Pause' : 'Lancer le coup'} className={`${btn} bg-accent text-accent-ink`}>
          {playing ? <Pause size={22} /> : <Play size={22} />}
        </button>
        <button type="button" onClick={restart} aria-label="Rejouer depuis le début" className={`${btn} bg-surface text-ink`}>
          <RotateCcw size={20} />
        </button>
        <LinesToggle className={`${btn} bg-surface text-ink`} />
        <div role="group" aria-label="Vitesse de lecture" className="flex flex-1 justify-center gap-1">
          {REPLAY_SPEEDS.map((s) => (
            <button
              key={s}
              type="button"
              aria-pressed={speed === s}
              aria-label={`Vitesse ${s === 1 ? 'réelle' : SPEED_LABEL[s]}`}
              onClick={() => setSpeed(s)}
              className={`h-11 min-w-12 rounded-xl px-2 font-display text-sm font-bold transition-colors ${
                speed === s ? 'bg-surface-2 text-ink ring-1 ring-accent' : 'text-muted'
              }`}
            >
              {SPEED_LABEL[s]}
            </button>
          ))}
        </div>
        <button type="button" onClick={close} aria-label="Fermer le lecteur" className={`${btn} text-muted`}>
          <X size={20} />
        </button>
      </div>
      <label className="flex items-center gap-2 px-1 text-xs tabular-nums text-muted">
        <span className="sr-only">Moment du coup</span>
        <input
          type="range"
          min={0}
          max={record.duration}
          step={1 / record.fps}
          value={t}
          onChange={(e) => seek(Number(e.target.value))}
          className="h-6 flex-1 accent-[var(--color-accent)]"
        />
        <span className="shrink-0 whitespace-nowrap text-right tabular-nums">
          {t.toFixed(1)} / {record.duration.toFixed(1)} s
        </span>
      </label>
    </div>
  );
}
