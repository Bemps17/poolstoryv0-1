import { useRef, useEffect, useCallback } from 'react';
import { getMetrics, drawTable, drawAllBalls } from '../utils/canvas';
import { drawAnnotations } from '../utils/annotations';
import { useEditorStore } from '../stores/useEditorStore';
import { useSettingsStore } from '../stores/useSettingsStore';
import { useTableStore } from '../stores/tableContext';
import { useReplayStore, replayStarted } from '../stores/useReplayStore';
import { drawPrediction, drawReplayMarks, drawTrails, replayBalls } from '../utils/replayDraw';
import { useAimStore } from '../stores/useAimStore';
import { DISCIPLINES } from '../config/constants';
import type { CanvasMetrics } from '../types';

export function useCanvas(wrapperRef: React.RefObject<HTMLDivElement | null>) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const metricsRef = useRef<CanvasMetrics | null>(null);
  // The table (felt texture, rails, pockets) only changes with size/theme/discipline:
  // render it once into an offscreen canvas instead of on every pointer move.
  const backgroundRef = useRef<{ key: string; canvas: HTMLCanvasElement } | null>(null);

  const { discipline, theme, showGuides } = useSettingsStore();
  const useBalls = useTableStore();
  const balls = useBalls((s) => s.balls);
  const annotations = useBalls((s) => s.annotations);
  const draft = useEditorStore((s) => s.draft);

  const calculateDimensions = useCallback(() => {
    if (!wrapperRef.current || !canvasRef.current) return;

    const padding = window.innerWidth < 640 ? 20 : 40;
    const w = wrapperRef.current.clientWidth - padding;
    const h = wrapperRef.current.clientHeight - padding;

    const disc = DISCIPLINES[discipline];
    const TABLE_RATIO = disc.tableWidth / disc.tableHeight; // ~2 for most tables

    // Mobile-first: orient table based on available space
    // In portrait mode (h > w), table is vertical (height > width)
    // In landscape mode (w > h), table is horizontal (width > height)
    let canvasW: number;
    let canvasH: number;

    if (h > w) {
      // Portrait: table is vertical (long side = height)
      canvasH = h;
      canvasW = h / TABLE_RATIO;
      if (canvasW > w) {
        canvasW = w;
        canvasH = w * TABLE_RATIO;
      }
    } else {
      // Landscape: table is horizontal (long side = width)
      canvasW = w;
      canvasH = w / TABLE_RATIO;
      if (canvasH > h) {
        canvasH = h;
        canvasW = h * TABLE_RATIO;
      }
    }

    const canvas = canvasRef.current;
    canvas.width = canvasW;
    canvas.height = canvasH;

    metricsRef.current = getMetrics(canvas, discipline);
  }, [discipline, wrapperRef]);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const metrics = getMetrics(canvas, discipline);
    metricsRef.current = metrics;

    const key = `${canvas.width}x${canvas.height}|${discipline}|${theme}|${showGuides}`;
    if (backgroundRef.current?.key !== key) {
      const bg = document.createElement('canvas');
      bg.width = canvas.width;
      bg.height = canvas.height;
      const bgCtx = bg.getContext('2d', { willReadFrequently: true });
      if (!bgCtx) return;
      drawTable(bgCtx, metrics, discipline, theme, showGuides);
      backgroundRef.current = { key, canvas: bg };
    }

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(backgroundRef.current.canvas, 0, 0);

    // Use English Pool ball rendering for ultimatePool discipline
    const isEnglishPool = discipline === 'ultimatePool';
    const replay = useReplayStore.getState();
    if (replay.record && replay.origin === balls && replayStarted(replay)) {
      // A shot is playing: annotations stay as the plan, the balls follow the recording
      drawAnnotations(ctx, annotations, draft, metrics);
      if (useAimStore.getState().showLines) drawTrails(ctx, replay.record, replay.t, metrics);
      drawAllBalls(ctx, replayBalls(replay.record, replay.t), metrics.rColor, isEnglishPool, metrics, true);
      drawReplayMarks(ctx, replay.record, replay.t, metrics);
      return;
    }
    drawAllBalls(ctx, balls, metrics.rColor, isEnglishPool, metrics);
    drawAnnotations(ctx, annotations, draft, metrics);
    const aim = useAimStore.getState();
    if (aim.active && aim.showLines && aim.aim && aim.preview) drawPrediction(ctx, aim.preview, aim.aim, metrics);
  }, [discipline, theme, showGuides, balls, annotations, draft]);

  // Playback redraws without re-rendering React
  useEffect(() => useReplayStore.subscribe(() => draw()), [draw]);
  useEffect(() => useAimStore.subscribe(() => draw()), [draw]);

  useEffect(() => {
    calculateDimensions();
    draw();

    const handleResize = () => {
      calculateDimensions();
      draw();
    };

    window.addEventListener('resize', handleResize);
    // The space around the table can change without the window resizing (full screen, bars shown or hidden)
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(handleResize);
    if (wrapperRef.current) observer?.observe(wrapperRef.current);
    return () => {
      window.removeEventListener('resize', handleResize);
      observer?.disconnect();
    };
  }, [calculateDimensions, draw, wrapperRef]);

  useEffect(() => {
    draw();
  }, [draw]);

  return { canvasRef, metricsRef, draw };
}
