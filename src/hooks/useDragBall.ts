import { useRef, useCallback } from 'react';
import { useBallsStore } from '../stores/useBallsStore';
import { useSettingsStore } from '../stores/useSettingsStore';
import { vibrate } from '../utils/helpers';
import type { CanvasMetrics } from '../types';

interface DragState {
  id: string;
  offsetX: number;
  offsetY: number;
}

export function useDragBall(
  canvasRef: React.RefObject<HTMLCanvasElement | null>,
  metricsRef: React.RefObject<CanvasMetrics | null>
) {
  const draggingRef = useRef<DragState | null>(null);
  const { balls, updateBall, saveToHistory } = useBallsStore();
  const { hapticEnabled } = useSettingsStore();

  const getCanvasCoords = useCallback(
    (clientX: number, clientY: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return { x: 0, y: 0 };

      const rect = canvas.getBoundingClientRect();
      const scale = canvas.width / rect.width;
      return {
        x: (clientX - rect.left) * scale,
        y: (clientY - rect.top) * scale,
      };
    },
    [canvasRef]
  );

  const handlePointerDown = useCallback(
    (e: React.PointerEvent) => {
      const { x, y } = getCanvasCoords(e.clientX, e.clientY);
      const metrics = metricsRef.current;
      if (!metrics) return;

      const hitBall = [...balls].reverse().find(
        (b) => Math.hypot(b.x - x, b.y - y) < metrics.rColor * 1.5
      );

      if (hitBall) {
        if (hapticEnabled) vibrate(7);
        draggingRef.current = {
          id: hitBall.id,
          offsetX: x - hitBall.x,
          offsetY: y - hitBall.y,
        };
        (e.target as HTMLElement).setPointerCapture(e.pointerId);
      }
    },
    [balls, getCanvasCoords, metricsRef, hapticEnabled]
  );

  const handlePointerMove = useCallback(
    (e: React.PointerEvent) => {
      if (!draggingRef.current) return;

      const { x, y } = getCanvasCoords(e.clientX, e.clientY);
      updateBall(
        draggingRef.current.id,
        x - draggingRef.current.offsetX,
        y - draggingRef.current.offsetY
      );
    },
    [getCanvasCoords, updateBall]
  );

  const handlePointerUp = useCallback(() => {
    if (draggingRef.current) {
      saveToHistory();
      draggingRef.current = null;
    }
  }, [saveToHistory]);

  return {
    handlePointerDown,
    handlePointerMove,
    handlePointerUp,
  };
}
