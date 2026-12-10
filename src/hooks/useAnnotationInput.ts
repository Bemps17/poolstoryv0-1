import { useCallback, useRef } from 'react';
import { useBallsStore, generateId } from '../stores/useBallsStore';
import { useEditorStore } from '../stores/useEditorStore';
import { useSettingsStore } from '../stores/useSettingsStore';
import { canvasToTable, clamp01, tableLengthPx, tableToCanvas, type Pt } from '../utils/coords';
import { hitTestAnnotation } from '../utils/annotations';
import { vibrate } from '../utils/helpers';
import type { CanvasMetrics, TablePoint } from '../types';

/** Below this drag distance (canvas px), a gesture counts as a tap. */
const TAP_PX = 10;
/** Zone radius for a simple tap, as a fraction of the table length. */
const DEFAULT_ZONE_RADIUS = 0.045;

/** Pointer handlers for the Dessin mode: draw arrows, lines, zones, ghost balls, texts; erase. */
export function useAnnotationInput(
  canvasRef: React.RefObject<HTMLCanvasElement | null>,
  metricsRef: React.RefObject<CanvasMetrics | null>
) {
  const startRef = useRef<{ table: TablePoint; canvas: Pt; pointerId: number } | null>(null);

  const toCanvasPx = useCallback(
    (clientX: number, clientY: number): Pt | null => {
      const canvas = canvasRef.current;
      if (!canvas) return null;
      const rect = canvas.getBoundingClientRect();
      const scale = canvas.width / rect.width;
      return { x: (clientX - rect.left) * scale, y: (clientY - rect.top) * scale };
    },
    [canvasRef]
  );

  const toTable = (c: Pt, m: CanvasMetrics): TablePoint => {
    const t = canvasToTable(c, m);
    return { x: clamp01(t.x), y: clamp01(t.y) };
  };

  const handlePointerDown = useCallback(
    (e: React.PointerEvent) => {
      if (!e.isPrimary) return;
      const m = metricsRef.current;
      const c = toCanvasPx(e.clientX, e.clientY);
      if (!m || !c) return;
      const { tool, color, setDraft } = useEditorStore.getState();

      if (tool === 'eraser') {
        const { annotations, removeAnnotation } = useBallsStore.getState();
        const hit = hitTestAnnotation(annotations, c, m);
        if (hit) {
          if (useSettingsStore.getState().hapticEnabled) vibrate(8);
          removeAnnotation(hit.id);
        }
        return;
      }

      const table = toTable(c, m);
      startRef.current = { table, canvas: c, pointerId: e.pointerId };
      (e.target as HTMLElement).setPointerCapture(e.pointerId);

      if (tool === 'arrow' || tool === 'line') {
        setDraft({ id: 'draft', kind: tool, from: table, to: table, color });
      } else if (tool === 'zone') {
        setDraft({ id: 'draft', kind: 'zone', center: table, radius: DEFAULT_ZONE_RADIUS, color });
      } else if (tool === 'ghost') {
        setDraft({ id: 'draft', kind: 'ghost', at: table, color });
      }
    },
    [metricsRef, toCanvasPx]
  );

  const handlePointerMove = useCallback(
    (e: React.PointerEvent) => {
      const start = startRef.current;
      if (!start || e.pointerId !== start.pointerId) return;
      const m = metricsRef.current;
      const c = toCanvasPx(e.clientX, e.clientY);
      if (!m || !c) return;
      const { draft, setDraft } = useEditorStore.getState();
      if (!draft) return;

      if (draft.kind === 'arrow' || draft.kind === 'line') {
        setDraft({ ...draft, to: toTable(c, m) });
      } else if (draft.kind === 'zone') {
        const dist = Math.hypot(c.x - start.canvas.x, c.y - start.canvas.y);
        if (dist > TAP_PX) setDraft({ ...draft, radius: dist / tableLengthPx(m) });
      } else if (draft.kind === 'ghost') {
        setDraft({ ...draft, at: toTable(c, m) });
      }
    },
    [metricsRef, toCanvasPx]
  );

  const handlePointerUp = useCallback(
    (e: React.PointerEvent) => {
      const start = startRef.current;
      if (!start || e.pointerId !== start.pointerId) return;
      startRef.current = null;
      const m = metricsRef.current;
      const { tool, draft, setDraft, setPendingText } = useEditorStore.getState();
      setDraft(null);
      if (!m) return;

      if (tool === 'text') {
        setPendingText(start.table);
        return;
      }
      if (!draft) return;

      if (draft.kind === 'arrow' || draft.kind === 'line') {
        const a = tableToCanvas(draft.from, m);
        const b = tableToCanvas(draft.to, m);
        // A tap is not a line
        if (Math.hypot(b.x - a.x, b.y - a.y) < TAP_PX * 2) return;
      }
      if (useSettingsStore.getState().hapticEnabled) vibrate(5);
      useBallsStore.getState().addAnnotation({ ...draft, id: generateId() });
    },
    [metricsRef]
  );

  const handlePointerCancel = useCallback(() => {
    startRef.current = null;
    useEditorStore.getState().setDraft(null);
  }, []);

  return { handlePointerDown, handlePointerMove, handlePointerUp, handlePointerCancel };
}
