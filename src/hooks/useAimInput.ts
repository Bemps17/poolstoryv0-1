import { useCallback, useRef } from 'react';
import type { CanvasMetrics } from '../types';
import { canvasToTable } from '../utils/coords';
import { useAimStore } from '../stores/useAimStore';

/**
 * Aiming the virtual cue ball: the finger, anywhere on the table, sets the aim point.
 * Balls don't move in this mode (leave the virtual cue ball to move them).
 */
export function useAimInput(canvasRef: React.RefObject<HTMLCanvasElement | null>, metricsRef: React.RefObject<CanvasMetrics | null>) {
  const down = useRef<number | null>(null);

  const aimAt = useCallback(
    (e: React.PointerEvent) => {
      const canvas = canvasRef.current;
      const m = metricsRef.current;
      if (!canvas || !m) return;
      const rect = canvas.getBoundingClientRect();
      const scale = canvas.width / rect.width;
      const p = canvasToTable({ x: (e.clientX - rect.left) * scale, y: (e.clientY - rect.top) * scale }, m);
      useAimStore.getState().setAim({ x: Math.min(1, Math.max(0, p.x)), y: Math.min(1, Math.max(0, p.y)) });
    },
    [canvasRef, metricsRef],
  );

  const handlePointerDown = useCallback(
    (e: React.PointerEvent) => {
      if (!e.isPrimary) return;
      down.current = e.pointerId;
      (e.target as Element).setPointerCapture?.(e.pointerId);
      aimAt(e);
    },
    [aimAt],
  );

  const handlePointerMove = useCallback(
    (e: React.PointerEvent) => {
      if (down.current === e.pointerId) aimAt(e);
    },
    [aimAt],
  );

  const handlePointerUp = useCallback((e: React.PointerEvent) => {
    if (down.current === e.pointerId) down.current = null;
  }, []);

  return { handlePointerDown, handlePointerMove, handlePointerUp };
}
