import { DISCIPLINES, BALL_COLORS, THEMES } from '../config/constants';
import type { DisciplineKey, ThemeKey } from '../config/constants';
import type { Ball, CanvasMetrics } from '../types';

export function getMetrics(
  canvas: HTMLCanvasElement,
  discipline: DisciplineKey
): CanvasMetrics {
  const disc = DISCIPLINES[discipline];
  const pxMM = canvas.width / disc.tableWidth;
  const rail = canvas.width * 0.05;
  const rColor = (disc.ballSize / 2) * pxMM * 25;
  
  return {
    w: canvas.width,
    h: canvas.height,
    pxMM,
    rail,
    rColor,
    rWhite: rColor,
    fieldX: rail,
    fieldY: rail,
    fieldW: canvas.width - rail * 2,
    fieldH: canvas.height - rail * 2,
  };
}

export function drawTable(
  ctx: CanvasRenderingContext2D,
  metrics: CanvasMetrics,
  discipline: DisciplineKey,
  theme: ThemeKey,
  showGuides: boolean
): void {
  const { w, h, rail, fieldX, fieldY, fieldW, fieldH, rColor } = metrics;
  const themeConfig = THEMES[theme];
  const disc = DISCIPLINES[discipline];

  ctx.clearRect(0, 0, w, h);

  // Cloth
  ctx.fillStyle = themeConfig.cloth;
  ctx.beginPath();
  ctx.roundRect(fieldX, fieldY, fieldW, fieldH, 10);
  ctx.fill();

  // Rails
  ctx.strokeStyle = themeConfig.rail;
  ctx.lineWidth = rail;
  ctx.strokeRect(fieldX - rail / 2, fieldY - rail / 2, fieldW + rail, fieldH + rail);

  // Guides
  if (showGuides) {
    ctx.strokeStyle = 'rgba(255,255,255,0.1)';
    ctx.lineWidth = 1;
    const baulkX = fieldX + fieldW * 0.2;
    ctx.beginPath();
    ctx.moveTo(baulkX, fieldY);
    ctx.lineTo(baulkX, fieldY + fieldH);
    ctx.stroke();
  }

  // Pockets
  if (disc.holes) {
    const pR = rColor * 1.8;
    const locs: [number, number][] = [
      [fieldX, fieldY],
      [fieldX + fieldW / 2, fieldY],
      [fieldX + fieldW, fieldY],
      [fieldX, fieldY + fieldH],
      [fieldX + fieldW / 2, fieldY + fieldH],
      [fieldX + fieldW, fieldY + fieldH],
    ];

    locs.forEach(([px, py]) => {
      if (themeConfig.pocketGlow) {
        const g = ctx.createRadialGradient(px, py, 0, px, py, pR * 2);
        g.addColorStop(0, 'rgba(0,162,255,0.15)');
        g.addColorStop(1, 'transparent');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(px, py, pR * 2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#050505';
      ctx.beginPath();
      ctx.arc(px, py, pR, 0, Math.PI * 2);
      ctx.fill();
    });
  }
}

export function drawBall(
  ctx: CanvasRenderingContext2D,
  ball: Ball,
  radius: number
): void {
  const { x, y, type } = ball;
  const colors = BALL_COLORS[type] || BALL_COLORS.white;

  // Shadow
  ctx.shadowColor = 'rgba(0,0,0,0.5)';
  ctx.shadowBlur = 6;
  ctx.shadowOffsetY = 3;

  // Gradient
  const g = ctx.createRadialGradient(
    x - radius * 0.3,
    y - radius * 0.3,
    radius * 0.1,
    x,
    y,
    radius
  );
  g.addColorStop(0, colors[0]);
  g.addColorStop(1, colors[1]);

  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();

  // Reset shadow
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;

  // Highlight
  ctx.fillStyle = 'rgba(255,255,255,0.15)';
  ctx.beginPath();
  ctx.arc(x - radius * 0.3, y - radius * 0.3, radius * 0.4, 0, Math.PI * 2);
  ctx.fill();
}

export function drawAllBalls(
  ctx: CanvasRenderingContext2D,
  balls: Ball[],
  radius: number
): void {
  balls.forEach((ball) => drawBall(ctx, ball, radius));
}
