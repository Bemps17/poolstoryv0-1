import { useEffect, useRef } from 'react';
import { calculateTrajectory, calculateGhostBall, calculateAngle, calculateDistance } from '../utils/physics';
import { useBallsStore } from '../stores/useBallsStore';
import { useSettingsStore } from '../stores/useSettingsStore';
import type { Ball } from '../types';

interface TrainingGuidesProps {
  canvas: HTMLCanvasElement | null;
  ctx: CanvasRenderingContext2D | null | undefined;
  metrics: any;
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
  const drawTrajectory = (startX: number, startY: number, endX: number, endY: number) => {
    if (!ctx || !canvas) return;

    const trajectory = calculateTrajectory(startX, startY, endX, endY);
    
    ctx.save();
    ctx.strokeStyle = '#00a2ff';
    ctx.lineWidth = 2;
    ctx.setLineDash([10, 5]);
    
    ctx.beginPath();
    let isFirst = true;
    
    for (const point of trajectory) {
      const canvas = normalizedToCanvas(point.x, point.y);
      
      if (isFirst) {
        ctx.moveTo(canvas.x, canvas.y);
        isFirst = false;
      } else {
        ctx.lineTo(canvas.x, canvas.y);
      }
      
      // Dessiner les points de rebond
      if (point.type === 'bounce') {
        ctx.fillStyle = '#ff6b6b';
        ctx.beginPath();
        ctx.arc(canvas.x, canvas.y, 6, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    
    ctx.stroke();
    ctx.restore();
  };

  // Dessiner la ghost ball
  const drawGhostBall = (targetBall: Ball) => {
    const cueBall = getCueBall();
    if (!cueBall || !ctx || !canvas) return;

    const ghost = calculateGhostBall(cueBall, targetBall);
    if (!ghost) return;

    const canvasPos = normalizedToCanvas(ghost.x, ghost.y);
    
    ctx.save();
    ctx.globalAlpha = 0.5;
    ctx.strokeStyle = '#00a2ff';
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 5]);
    
    // Cercle de la ghost ball
    ctx.beginPath();
    ctx.arc(canvasPos.x, canvasPos.y, metrics.rColor, 0, Math.PI * 2);
    ctx.stroke();
    
    // Ligne de visée
    const cueCanvas = normalizedToCanvas(cueBall.x, cueBall.y);
    
    ctx.beginPath();
    ctx.moveTo(cueCanvas.x, cueCanvas.y);
    ctx.lineTo(ghost.x, ghost.y);
    ctx.stroke();
    
    ctx.restore();
  };

  // Dessiner les angles
  const drawAngles = () => {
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
      
      ctx.save();
      ctx.fillStyle = '#fbbf24';
      ctx.font = '12px monospace';
      ctx.fillText(`${Math.round(angle)}°`, ballCanvas.x + 20, ballCanvas.y - 20);
      
      // Dessiner l'arc d'angle
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(ballCanvas.x, ballCanvas.y, 30, 0, (angle * Math.PI) / 180);
      ctx.stroke();
      ctx.restore();
    });
  };

  // Dessiner le système de coordonnées
  const drawSystem = () => {
    if (!ctx || !canvas) return;

    ctx.save();
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 1;
    ctx.font = '10px monospace';
    ctx.fillStyle = '#64748b';
    
    // Grille de coordonnées
    for (let x = 0; x <= 10; x++) {
      const canvasX = metrics.fieldX + (x / 10) * metrics.fieldW;
      ctx.beginPath();
      ctx.moveTo(canvasX, metrics.fieldY);
      ctx.lineTo(canvasX, metrics.fieldY + metrics.fieldH);
      ctx.stroke();
      
      if (x % 2 === 0) {
        ctx.fillText(`0.${x}`, canvasX - 10, metrics.fieldY + metrics.fieldH + 15);
      }
    }
    
    for (let y = 0; y <= 10; y++) {
      const canvasY = metrics.fieldY + (y / 10) * metrics.fieldH;
      ctx.beginPath();
      ctx.moveTo(metrics.fieldX, canvasY);
      ctx.lineTo(metrics.fieldX + metrics.fieldW, canvasY);
      ctx.stroke();
      
      if (y % 2 === 0) {
        ctx.fillText(`0.${y}`, metrics.fieldX - 30, canvasY + 3);
      }
    }
    
    // Coordonnées des billes
    balls.forEach(ball => {
      const canvas = normalizedToCanvas(ball.x, ball.y);
      ctx.fillStyle = '#00a2ff';
      ctx.fillText(`(${ball.x.toFixed(2)}, ${ball.y.toFixed(2)})`, canvas.x + 15, canvas.y - 15);
    });
    
    ctx.restore();
  };

  // Dessiner les mesures
  const drawMeasure = () => {
    if (!ctx || !canvas) return;

    ctx.save();
    ctx.strokeStyle = '#10b981';
    ctx.lineWidth = 1;
    ctx.font = '10px monospace';
    ctx.fillStyle = '#10b981';
    
    // Mesurer la distance entre la bille blanche et les autres billes
    const cueBall = getCueBall();
    if (!cueBall) return;

    balls.forEach(ball => {
      if (ball.type === 'white') return;
      
      const distance = calculateDistance(cueBall, ball);
      const cueCanvas = normalizedToCanvas(cueBall.x, cueBall.y);
      const ballCanvas = normalizedToCanvas(ball.x, ball.y);
      
      // Ligne de mesure
      ctx.beginPath();
      ctx.moveTo(cueCanvas.x, cueCanvas.y);
      ctx.lineTo(ballCanvas.x, ballCanvas.y);
      ctx.stroke();
      
      // Distance au milieu
      const midX = (cueCanvas.x + ballCanvas.x) / 2;
      const midY = (cueCanvas.y + ballCanvas.y) / 2;
      ctx.fillText(`${(distance * 100).toFixed(1)}cm`, midX, midY - 5);
    });
    
    ctx.restore();
  };

  // Gérer le mouvement de la souris
  const handleMouseMove = (e: MouseEvent) => {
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
      
      if (distance < minDistance && distance < metrics.rColor * 2) {
        minDistance = distance;
        closestBall = ball;
      }
    });
    
    selectedBallRef.current = closestBall;
  };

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
  }, [canvas, ctx, metrics, balls, guideMode]);

  return null;
}
