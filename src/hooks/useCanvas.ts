import { useRef, useEffect, useCallback } from 'react';
import { getMetrics, drawTable, drawAllBalls } from '../utils/canvas';
import { useSettingsStore } from '../stores/useSettingsStore';
import { useBallsStore } from '../stores/useBallsStore';
import { DISCIPLINES } from '../config/constants';
import type { CanvasMetrics } from '../types';

export function useCanvas(wrapperRef: React.RefObject<HTMLDivElement | null>) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const metricsRef = useRef<CanvasMetrics | null>(null);

  const { discipline, theme, showGuides } = useSettingsStore();
  const { balls } = useBallsStore();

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
    console.log('Canvas dimensions:', canvasW, canvasH, 'wrapper:', w, h);
    canvas.width = canvasW;
    canvas.height = canvasH;

    metricsRef.current = getMetrics(canvas, discipline);
  }, [discipline, wrapperRef]);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Check if canvas has valid dimensions
    if (canvas.width <= 0 || canvas.height <= 0) {
      return;
    }

    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    const metrics = getMetrics(canvas, discipline);
    metricsRef.current = metrics;

    // Double-check metrics before drawing
    if (metrics.w <= 0 || metrics.h <= 0 || metrics.fieldW <= 0 || metrics.fieldH <= 0) {
      return;
    }

    drawTable(ctx, metrics, discipline, theme, showGuides);
    
    // Use English Pool ball rendering for ultimatePool discipline
    const isEnglishPool = discipline === 'ultimatePool';
    drawAllBalls(ctx, balls, metrics.rColor, isEnglishPool, metrics);
  }, [discipline, theme, showGuides, balls]);

  useEffect(() => {
    calculateDimensions();
    draw();

    const handleResize = () => {
      calculateDimensions();
      draw();
    };

    // Also listen for fullscreen changes
    const handleFullscreenChange = () => {
      setTimeout(() => {
        calculateDimensions();
        draw();
      }, 100); // Small delay to ensure DOM is updated
    };

    window.addEventListener('resize', handleResize);
    window.addEventListener('fullscreenchange', handleFullscreenChange);
    window.addEventListener('webkitfullscreenchange', handleFullscreenChange);
    window.addEventListener('mozfullscreenchange', handleFullscreenChange);
    window.addEventListener('MSFullscreenChange', handleFullscreenChange);

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('fullscreenchange', handleFullscreenChange);
      window.removeEventListener('webkitfullscreenchange', handleFullscreenChange);
      window.removeEventListener('mozfullscreenchange', handleFullscreenChange);
      window.removeEventListener('MSFullscreenChange', handleFullscreenChange);
    };
  }, [calculateDimensions, draw]);

  useEffect(() => {
    draw();
  }, [draw]);

  return { canvasRef, metricsRef, draw };
}
