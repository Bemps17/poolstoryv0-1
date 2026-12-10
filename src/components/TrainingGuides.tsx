import { useEffect, useRef, useCallback } from 'react';
import { calculateTrajectory, calculateGhostBall, calculateAngle, calculateDistance } from '../utils/physics';
import { useBallsStore } from '../stores/useBallsStore';
import { useSettingsStore } from '../stores/useSettingsStore';
import type { Ball } from '../types';

interface CanvasMetrics {
  w: number;
  h: number;
  fieldW: number;
  fieldH: number;
  rColor: number;
  fieldX: number;
  fieldY: number;
}

interface TrainingGuidesProps {
  canvas: HTMLCanvasElement | null;
  ctx: CanvasRenderingContext2D | null | undefined;
  metrics: CanvasMetrics | null;
}

export function TrainingGuides({ canvas, ctx, metrics }: TrainingGuidesProps) {
  const { balls } = useBallsStore();
  const { guideMode } = useSettingsStore();
  const mousePositionRef = useRef<{ x: number; y: number } | null>(null);
  const selectedBallRef = useRef<Ball | null>(null);

  // Conversion coordonnées canvas -> normalisées
  const canvasToNormalized = (canvasX: number, canvasY: number) => {
    if (!canvas || !metrics) return { x: 0, y: 0 };
    
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    
    const normalizedX = (canvasX * scaleX - metrics.fieldX) / metrics.fieldW;
    const normalizedY = (canvasY * scaleY - metrics.fieldY) / metrics.fieldH;
    
    return { x: normalizedX, y: normalizedY };
  };

  // Conversion coordonnées normalisées -> canvas
  const normalizedToCanvas = (normalizedX: number, normalizedY: number) => {
    if (!canvas || !metrics) return { x: 0, y: 0 };
    
    const canvasX = metrics.fieldX + normalizedX * metrics.fieldW;
    const canvasY = metrics.fieldY + normalizedY * metrics.fieldH;
    
    return { x: canvasX, y: canvasY };
  };

  // Trouver la bille blanche
  const getCueBall = (): Ball | null => {
    return balls.find(ball => ball.type === 'white') || null;
  };

  // Dessiner la trajectoire
  const drawTrajectory = useCallback((startX: number, startY: number, endX: number, endY: number) => {
    if (!ctx || !canvas) return;

    const trajectory = calculateTrajectory(startX, startY, endX, endY);
    
    const context = ctx;
    context.save();
    // eslint-disable-next-line react-hooks/immutability -- le contexte canvas est un objet impératif, mutable par conception
    context.strokeStyle = '#00a2ff';
    context.lineWidth = 2;
    context.setLineDash([10, 5]);
    
    context.beginPath();
    let isFirst = true;
    
    for (const point of trajectory) {
      const canvasPos = normalizedToCanvas(point.x, point.y);
      
      if (isFirst) {
        context.moveTo(canvasPos.x, canvasPos.y);
        isFirst = false;
      } else {
        context.lineTo(canvasPos.x, canvasPos.y);
      }
      
      // Dessiner les points de rebond
      if (point.type === 'bounce') {
        context.fillStyle = '#ff6b6b';
        context.beginPath();
        context.arc(canvasPos.x, canvasPos.y, 6, 0, Math.PI * 2);
        context.fill();
      }
    }
    
    context.stroke();
    context.restore();
  }, [ctx, canvas, metrics]);

  // Dessiner la ghost ball
  const drawGhostBall = useCallback((targetBall: Ball) => {
    const cueBall = getCueBall();
    if (!cueBall || !ctx || !canvas) return;

    const ghost = calculateGhostBall(cueBall, targetBall);
    if (!ghost) return;

    const canvasPos = normalizedToCanvas(ghost.x, ghost.y);
    
    const context = ctx;
    context.save();
    // eslint-disable-next-line react-hooks/immutability -- le contexte canvas est un objet impératif, mutable par conception
    context.globalAlpha = 0.5;
    context.strokeStyle = '#00a2ff';
    context.lineWidth = 2;
    context.setLineDash([5, 5]);
    
    // Cercle de la ghost ball
    context.beginPath();
    context.arc(canvasPos.x, canvasPos.y, metrics?.rColor || 15, 0, Math.PI * 2);
    context.stroke();
    
    // Ligne de visée
    const cueCanvas = normalizedToCanvas(cueBall.x, cueBall.y);
    
    context.beginPath();
    context.moveTo(cueCanvas.x, cueCanvas.y);
    context.lineTo(ghost.x, ghost.y);
    context.stroke();
    
    context.restore();
  }, [ctx, canvas, metrics]);

  // Dessiner les angles
  const drawAngles = useCallback(() => {
    const cueBall = getCueBall();
    if (!cueBall || !ctx || !canvas) return;

    // Dessiner l'angle pour chaque bille
    balls.forEach(ball => {
      if (ball.type === 'white') return;
      
      const ballCanvas = normalizedToCanvas(ball.x, ball.y);
      
      // Calculer et afficher l'angle
      const angle = calculateAngle(
        { x: 0.5, y: 1 }, // Position fictive pour simuler la poche
        { x: ball.x, y: ball.y },
        { x: cueBall.x, y: cueBall.y }
      );
      
      const context = ctx;
      context.save();
      context.fillStyle = '#fbbf24';
      context.font = '12px monospace';
      context.fillText(`${Math.round(angle)}°`, ballCanvas.x + 20, ballCanvas.y - 20);
      
      // Dessiner l'arc d'angle
      context.strokeStyle = '#fbbf24';
      context.lineWidth = 1;
      context.beginPath();
      context.arc(ballCanvas.x, ballCanvas.y, 30, 0, (angle * Math.PI) / 180);
      context.stroke();
      context.restore();
    });
  }, [ctx, canvas, metrics, balls]);

  // Dessiner le système de coordonnées
  const drawSystem = useCallback(() => {
    if (!ctx || !canvas || !metrics) return;

    const context = ctx;
    context.save();
    // eslint-disable-next-line react-hooks/immutability -- le contexte canvas est un objet impératif, mutable par conception
    context.strokeStyle = '#64748b';
    context.lineWidth = 1;
    context.font = '10px monospace';
    context.fillStyle = '#64748b';
    
    // Grille de coordonnées
    for (let x = 0; x <= 10; x++) {
      const canvasX = metrics.fieldX + (x / 10) * metrics.fieldW;
      context.beginPath();
      context.moveTo(canvasX, metrics.fieldY);
      context.lineTo(canvasX, metrics.fieldY + metrics.fieldH);
      context.stroke();
      
      if (x % 2 === 0) {
        context.fillText(`0.${x}`, canvasX - 10, metrics.fieldY + metrics.fieldH + 15);
      }
    }
    
    for (let y = 0; y <= 10; y++) {
      const canvasY = metrics.fieldY + (y / 10) * metrics.fieldH;
      context.beginPath();
      context.moveTo(metrics.fieldX, canvasY);
      context.lineTo(metrics.fieldX + metrics.fieldW, canvasY);
      context.stroke();
      
      if (y % 2 === 0) {
        context.fillText(`0.${y}`, metrics.fieldX - 30, canvasY + 3);
      }
    }
    
    // Coordonnées des billes
    balls.forEach(ball => {
      const canvas = normalizedToCanvas(ball.x, ball.y);
      context.fillStyle = '#00a2ff';
      context.fillText(`(${ball.x.toFixed(2)}, ${ball.y.toFixed(2)})`, canvas.x + 15, canvas.y - 15);
    });
    
    context.restore();
  }, [ctx, canvas, metrics, balls]);

  // Dessiner les mesures
  const drawMeasure = useCallback(() => {
    if (!ctx || !canvas || !metrics) return;

    const context = ctx;
    context.save();
    // eslint-disable-next-line react-hooks/immutability -- le contexte canvas est un objet impératif, mutable par conception
    context.strokeStyle = '#10b981';
    context.lineWidth = 1;
    context.font = '10px monospace';
    context.fillStyle = '#10b981';
    
    // Mesurer la distance entre la bille blanche et les autres billes
    const cueBall = getCueBall();
    if (!cueBall) return;

    balls.forEach(ball => {
      if (ball.type === 'white') return;
      
      const distance = calculateDistance(cueBall, ball);
      const cueCanvas = normalizedToCanvas(cueBall.x, cueBall.y);
      const ballCanvas = normalizedToCanvas(ball.x, ball.y);
      
      // Ligne de mesure
      context.beginPath();
      context.moveTo(cueCanvas.x, cueCanvas.y);
      context.lineTo(ballCanvas.x, ballCanvas.y);
      context.stroke();
      
      // Distance au milieu
      const midX = (cueCanvas.x + ballCanvas.x) / 2;
      const midY = (cueCanvas.y + ballCanvas.y) / 2;
      context.fillText(`${(distance * 100).toFixed(1)}cm`, midX, midY - 5);
    });
    
    context.restore();
  }, [ctx, canvas, metrics, balls]);

  // Gérer le mouvement de la souris
  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!canvas) return;
    
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    mousePositionRef.current = canvasToNormalized(x, y);
    
    // Trouver la bille la plus proche
    let closestBall: Ball | null = null;
    let minDistance = Infinity;
    
    balls.forEach(ball => {
      const ballCanvas = normalizedToCanvas(ball.x, ball.y);
      const distance = Math.sqrt(
        Math.pow(x - ballCanvas.x, 2) + Math.pow(y - ballCanvas.y, 2)
      );
      
      if (distance < minDistance && distance < (metrics?.rColor || 15) * 2) {
        minDistance = distance;
        closestBall = ball;
      }
    });
    
    selectedBallRef.current = closestBall;
  }, [canvas, balls, metrics]);

  // Effet principal
  useEffect(() => {
    if (!canvas || !ctx || !guideMode || guideMode === 'grid') return;

    const draw = () => {
      // Effacer seulement la zone des guides (pas les billes)
      ctx.save();
      
      switch (guideMode) {
        case 'trajectory':
          if (mousePositionRef.current && getCueBall()) {
            const cueBall = getCueBall()!;
            drawTrajectory(cueBall.x, cueBall.y, mousePositionRef.current.x, mousePositionRef.current.y);
          }
          break;
          
        case 'ghost':
          if (selectedBallRef.current) {
            drawGhostBall(selectedBallRef.current);
          }
          break;
          
        case 'angles':
          drawAngles();
          break;
          
        case 'system':
          drawSystem();
          break;
          
        case 'measure':
          drawMeasure();
          break;
      }
      
      ctx.restore();
    };

    draw();

    // Écouter les événements de souris
    canvas.addEventListener('mousemove', handleMouseMove);
    
    return () => {
      canvas.removeEventListener('mousemove', handleMouseMove);
    };
  }, [canvas, ctx, metrics, balls, guideMode, drawTrajectory, drawGhostBall, drawAngles, drawSystem, drawMeasure, handleMouseMove, getCueBall]);

  return null;
}
