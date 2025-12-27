import { useRef, useEffect, useCallback } from 'react';
import { getMetrics, drawTable, drawAllBalls } from '../utils/canvas';
import { useSettingsStore } from '../stores/useSettingsStore';
import { useBallsStore } from '../stores/useBallsStore';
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

    const ratio = 2; // Standard billiard table ratio
    let canvasW = w;
    let canvasH = w / ratio;

    if (canvasH > h) {
      canvasH = h;
      canvasW = h * ratio;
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

    drawTable(ctx, metrics, discipline, theme, showGuides);
    drawAllBalls(ctx, balls, metrics.rColor);
  }, [discipline, theme, showGuides, balls]);

  useEffect(() => {
    calculateDimensions();
    draw();

    const handleResize = () => {
      calculateDimensions();
      draw();
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [calculateDimensions, draw]);

  useEffect(() => {
    draw();
  }, [draw]);

  return { canvasRef, metricsRef, draw };
}
