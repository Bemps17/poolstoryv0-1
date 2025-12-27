import { useRef, useCallback, useState } from 'react';
import { useBallsStore } from '../stores/useBallsStore';
import { useSettingsStore } from '../stores/useSettingsStore';
import { vibrate } from '../utils/helpers';
import type { CanvasMetrics } from '../types';
import { useSnapToGrid } from './index';

interface DragState {
  id: string;
  offsetX: number;
  offsetY: number;
  startTime: number;
  hasMoved: boolean;
}

const LONG_PRESS_DURATION = 500; // ms

export function useDragBall(
  canvasRef: React.RefObject<HTMLCanvasElement | null>,
  metricsRef: React.RefObject<CanvasMetrics | null>
) {
  const draggingRef = useRef<DragState | null>(null);
  const longPressTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number; ballId: string } | null>(null);
  
  const { balls, updateBall, removeBall, saveToHistory } = useBallsStore();
  const { hapticEnabled, snapToGrid } = useSettingsStore();
  const { snapPoint } = useSnapToGrid(snapToGrid);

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

  // Convert canvas coordinates to playing field coordinates (0-1 range)
  const canvasToFieldCoords = useCallback(
    (canvasX: number, canvasY: number) => {
      const metrics = metricsRef.current;
      if (!metrics) return { x: 0, y: 0 };

      // Convert from canvas pixels to field-relative coordinates (0-1)
      const fieldX = (canvasX - metrics.fieldX) / metrics.fieldW;
      const fieldY = (canvasY - metrics.fieldY) / metrics.fieldH;

      return { x: fieldX, y: fieldY };
    },
    [metricsRef]
  );

  // Convert field coordinates (0-1) back to canvas coordinates
  const fieldToCanvasCoords = useCallback(
    (fieldX: number, fieldY: number) => {
      const metrics = metricsRef.current;
      if (!metrics) return { x: 0, y: 0 };

      // Convert from field-relative (0-1) to canvas pixels
      const canvasX = fieldX * metrics.fieldW + metrics.fieldX;
      const canvasY = fieldY * metrics.fieldH + metrics.fieldY;

      return { x: canvasX, y: canvasY };
    },
    [metricsRef]
  );

  const getScreenCoords = useCallback(
    (clientX: number, clientY: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return { screenX: 0, screenY: 0 };

      const rect = canvas.getBoundingClientRect();
      return {
        screenX: clientX - rect.left,
        screenY: clientY - rect.top,
      };
    },
    [canvasRef]
  );

  const clearLongPressTimer = useCallback(() => {
    if (longPressTimerRef.current) {
      clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
  }, []);

  const handlePointerDown = useCallback(
    (e: React.PointerEvent) => {
      // Ignore secondary touches to avoid interfering with pinch zoom
      if (!e.isPrimary) return;

      // Close context menu if open
      if (contextMenu) {
        setContextMenu(null);
        return;
      }

      const { x, y } = getCanvasCoords(e.clientX, e.clientY);
      const { screenX, screenY } = getScreenCoords(e.clientX, e.clientY);
      const metrics = metricsRef.current;
      if (!metrics) return;

      // Convert click position to field coordinates
      const fieldPos = canvasToFieldCoords(x, y);
      
      // Find ball using field coordinates
      const hitBall = [...balls].reverse().find(
        (b) => {
          // Convert ball position from field (0-1) to canvas coordinates
          const ballCanvas = fieldToCanvasCoords(b.x, b.y);
          return Math.hypot(ballCanvas.x - x, ballCanvas.y - y) < metrics.rColor * 1.5;
        }
      );

      if (hitBall) {
        if (hapticEnabled) vibrate(7);
        draggingRef.current = {
          id: hitBall.id,
          offsetX: fieldPos.x - hitBall.x, // Store offset in field coordinates
          offsetY: fieldPos.y - hitBall.y,
          startTime: Date.now(),
          hasMoved: false,
        };
        (e.target as HTMLElement).setPointerCapture(e.pointerId);

        // Start long press timer
        clearLongPressTimer();
        longPressTimerRef.current = setTimeout(() => {
          if (draggingRef.current && !draggingRef.current.hasMoved) {
            if (hapticEnabled) vibrate([20, 50, 20]);
            setContextMenu({ x: screenX, y: screenY, ballId: hitBall.id });
            draggingRef.current = null;
          }
        }, LONG_PRESS_DURATION);
      }
    },
    [balls, getCanvasCoords, getScreenCoords, metricsRef, hapticEnabled, contextMenu, clearLongPressTimer, canvasToFieldCoords, fieldToCanvasCoords]
  );

  const handlePointerMove = useCallback(
    (e: React.PointerEvent) => {
      if (!e.isPrimary) return;
      if (!draggingRef.current) return;

      // Mark as moved to cancel long press
      if (!draggingRef.current.hasMoved) {
        draggingRef.current.hasMoved = true;
        clearLongPressTimer();
      }

      const { x, y } = getCanvasCoords(e.clientX, e.clientY);
      
      // Convert to field coordinates (0-1)
      const fieldCoords = canvasToFieldCoords(x, y);
      
      // Calculate new position in field coordinates
      const newX = fieldCoords.x - draggingRef.current.offsetX;
      const newY = fieldCoords.y - draggingRef.current.offsetY;
      
      // Constrain to playing field (0-1 with margin for ball radius)
      const margin = 0.02; // 2% margin from edges
      const constrainedX = Math.max(margin, Math.min(1 - margin, newX));
      const constrainedY = Math.max(margin, Math.min(1 - margin, newY));
      
      // Apply snap to grid (works in field coordinates)
      const snappedPos = snapPoint({ x: constrainedX, y: constrainedY });
      
      updateBall(
        draggingRef.current.id,
        snappedPos.x,
        snappedPos.y
      );
    },
    [getCanvasCoords, updateBall, clearLongPressTimer, snapPoint, canvasToFieldCoords]
  );

  const handlePointerUp = useCallback(() => {
    clearLongPressTimer();
    if (draggingRef.current) {
      saveToHistory();
      draggingRef.current = null;
    }
  }, [saveToHistory, clearLongPressTimer]);

  const handleDeleteBall = useCallback(() => {
    if (contextMenu) {
      if (hapticEnabled) vibrate([10, 30, 10]);
      removeBall(contextMenu.ballId);
      setContextMenu(null);
    }
  }, [contextMenu, removeBall, hapticEnabled]);

  const handleCloseContextMenu = useCallback(() => {
    setContextMenu(null);
  }, []);

  return {
    handlePointerDown,
    handlePointerMove,
    handlePointerUp,
    contextMenu,
    handleDeleteBall,
    handleCloseContextMenu,
  };
}
