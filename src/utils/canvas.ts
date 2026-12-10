import { DISCIPLINES, BALL_COLORS, THEMES, ENGLISH_POOL_BALLS } from '../config/constants';
import type { DisciplineKey, ThemeKey } from '../config/constants';
import type { Ball, CanvasMetrics } from '../types';

export function getMetrics(
  canvas: HTMLCanvasElement,
  discipline: DisciplineKey
): CanvasMetrics {
  const disc = DISCIPLINES[discipline];
  
  // Determine orientation: portrait (h > w) or landscape (w >= h)
  const isPortrait = canvas.height > canvas.width;
  
  // Rail width as percentage of the smaller dimension
  const railWidthRatio = 0.085;
  const rail = (isPortrait ? canvas.width : canvas.height) * railWidthRatio;
  
  // Playing field dimensions (inside rails)
  const fieldW = canvas.width - rail * 2;
  const fieldH = canvas.height - rail * 2;
  
  // Scale: pixels per mm based on the long side of the table
  // In portrait: height is the long side (tableWidth in mm)
  // In landscape: width is the long side (tableWidth in mm)
  const longSidePx = isPortrait ? fieldH : fieldW;
  const pxMM = longSidePx / disc.tableWidth;
  
  // Ball radius in pixels (using actual ball diameter from specs)
  const ballDiameter = disc.ballDiameter;
  const cueBallDiameter = disc.cueBallDiameter;
  const rColor = (ballDiameter / 2) * pxMM;
  const rWhite = (cueBallDiameter / 2) * pxMM;
  
  // Pocket radii in pixels
  const pocketCornerR = (disc.pocketCorner / 2) * pxMM;
  const pocketSideR = (disc.pocketSide / 2) * pxMM;
  
  return {
    w: canvas.width,
    h: canvas.height,
    pxMM,
    rail,
    rColor,
    rWhite,
    fieldX: rail,
    fieldY: rail,
    fieldW,
    fieldH,
    pocketCornerR,
    pocketSideR,
  };
}

export function drawTable(
  ctx: CanvasRenderingContext2D,
  metrics: CanvasMetrics,
  discipline: DisciplineKey,
  theme: ThemeKey,
  showGuides: boolean
): void {
  const { w, h, rail, fieldX, fieldY, fieldW, fieldH } = metrics;
  const themeConfig = THEMES[theme];
  const disc = DISCIPLINES[discipline];

  ctx.clearRect(0, 0, w, h);

  // Outer frame (dark border around entire table)
  const frameWidth = rail * 0.3;
  ctx.fillStyle = theme === 'standard' ? '#0B0F11' : '#2a2a2a';
  ctx.beginPath();
  ctx.roundRect(
    fieldX - rail - frameWidth,
    fieldY - rail - frameWidth,
    fieldW + (rail + frameWidth) * 2,
    fieldH + (rail + frameWidth) * 2,
    8
  );
  ctx.fill();

  // Rails with metal gradient (Rasson Apollo style)
  // Default theme: dark rails (redesign); other themes keep the metal look
  const railStops = theme === 'standard'
    ? ['#323B40', '#232B2F', '#192024', '#121719']
    : ['#e8e8e8', '#d0d0d0', '#a8a8a8', '#909090'];
  const railGradient = ctx.createLinearGradient(0, fieldY - rail, 0, fieldY);
  railGradient.addColorStop(0, railStops[0]);
  railGradient.addColorStop(0.3, railStops[1]);
  railGradient.addColorStop(0.7, railStops[2]);
  railGradient.addColorStop(1, railStops[3]);

  // Draw rails as filled rectangles (top, bottom, left, right)
  ctx.fillStyle = railGradient;
  
  // Top rail
  ctx.fillRect(fieldX - rail, fieldY - rail, fieldW + rail * 2, rail);
  // Bottom rail
  ctx.fillRect(fieldX - rail, fieldY + fieldH, fieldW + rail * 2, rail);
  // Left rail
  ctx.fillRect(fieldX - rail, fieldY, rail, fieldH);
  // Right rail
  ctx.fillRect(fieldX + fieldW, fieldY, rail, fieldH);

  // Inner cushion edge (dark line between rail and cloth)
  ctx.strokeStyle = theme === 'standard' ? '#145761' : '#4a4a4a';
  ctx.lineWidth = 2;
  ctx.strokeRect(fieldX, fieldY, fieldW, fieldH);

  // Cloth base color
  ctx.fillStyle = themeConfig.cloth;
  ctx.beginPath();
  ctx.roundRect(fieldX + 2, fieldY + 2, fieldW - 4, fieldH - 4, 6);
  ctx.fill();

  // Cloth texture (subtle noise pattern)
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(fieldX + 2, fieldY + 2, fieldW - 4, fieldH - 4, 6);
  ctx.clip();
  
  // Create subtle fabric texture with semi-transparent noise
  const imageData = ctx.getImageData(fieldX, fieldY, fieldW, fieldH);
  const data = imageData.data;
  for (let i = 0; i < data.length; i += 4) {
    const noise = (Math.random() - 0.5) * 8;
    data[i] = Math.max(0, Math.min(255, data[i] + noise));
    data[i + 1] = Math.max(0, Math.min(255, data[i + 1] + noise));
    data[i + 2] = Math.max(0, Math.min(255, data[i + 2] + noise));
  }
  ctx.putImageData(imageData, fieldX, fieldY);
  ctx.restore();

  // Determine orientation
  const isPortrait = h > w;

  // Guides (baulk line and D)
  if (showGuides) {
    ctx.strokeStyle = themeConfig.pocketGlow ? 'rgba(0, 162, 255, 0.4)' : 'rgba(255,255,255,0.2)';
    ctx.lineWidth = 1;
    
    if (isPortrait) {
      // Portrait: baulk line is horizontal near top
      const baulkY = fieldY + fieldH * 0.2;
      ctx.beginPath();
      ctx.moveTo(fieldX, baulkY);
      ctx.lineTo(fieldX + fieldW, baulkY);
      ctx.stroke();
      // D arc
      ctx.beginPath();
      ctx.arc(fieldX + fieldW / 2, baulkY, fieldW * 0.16, Math.PI, 0);
      ctx.stroke();
      // Spot
      const spotY = fieldY + fieldH * 0.72;
      ctx.fillStyle = 'rgba(0,0,0,0.2)';
      ctx.beginPath();
      ctx.arc(fieldX + fieldW / 2, spotY, 3, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Landscape: baulk line is vertical near left
      const baulkX = fieldX + fieldW * 0.2;
      ctx.beginPath();
      ctx.moveTo(baulkX, fieldY);
      ctx.lineTo(baulkX, fieldY + fieldH);
      ctx.stroke();
      // D arc
      ctx.beginPath();
      ctx.arc(baulkX, fieldY + fieldH / 2, fieldH * 0.16, -Math.PI / 2, Math.PI / 2);
      ctx.stroke();
      // Spot
      const spotX = fieldX + fieldW * 0.72;
      ctx.fillStyle = 'rgba(0,0,0,0.2)';
      ctx.beginPath();
      ctx.arc(spotX, fieldY + fieldH / 2, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Pockets
  if (disc.holes) {
    const { pocketCornerR, pocketSideR, rColor } = metrics;
    // Use rColor-based pocket size if pocketCornerR is 0 (fallback)
    const cornerR = pocketCornerR > 0 ? pocketCornerR : rColor * 1.5;
    const sideR = pocketSideR > 0 ? pocketSideR : rColor * 1.5;
    
    // Corner pockets (4 corners)
    const cornerPockets: [number, number][] = [
      [fieldX, fieldY],
      [fieldX + fieldW, fieldY],
      [fieldX, fieldY + fieldH],
      [fieldX + fieldW, fieldY + fieldH],
    ];
    
    // Side pockets depend on orientation
    // In portrait: side pockets are on left and right (middle of long sides)
    // In landscape: side pockets are on top and bottom (middle of long sides)
    const sidePockets: [number, number][] = isPortrait
      ? [
          [fieldX, fieldY + fieldH / 2],
          [fieldX + fieldW, fieldY + fieldH / 2],
        ]
      : [
          [fieldX + fieldW / 2, fieldY],
          [fieldX + fieldW / 2, fieldY + fieldH],
        ];

    // Draw corner pockets
    cornerPockets.forEach(([px, py]) => {
      if (themeConfig.pocketGlow) {
        const g = ctx.createRadialGradient(px, py, 0, px, py, cornerR * 3);
        g.addColorStop(0, 'rgba(0,162,255,0.25)');
        g.addColorStop(1, 'transparent');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(px, py, cornerR * 3, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#080808';
      ctx.beginPath();
      ctx.arc(px, py, cornerR, 0, Math.PI * 2);
      ctx.fill();
    });
    
    // Draw side pockets
    sidePockets.forEach(([px, py]) => {
      if (themeConfig.pocketGlow) {
        const g = ctx.createRadialGradient(px, py, 0, px, py, sideR * 3);
        g.addColorStop(0, 'rgba(0,162,255,0.25)');
        g.addColorStop(1, 'transparent');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(px, py, sideR * 3, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#080808';
      ctx.beginPath();
      ctx.arc(px, py, sideR, 0, Math.PI * 2);
      ctx.fill();
    });
  }
}

export function drawBall(
  ctx: CanvasRenderingContext2D,
  ball: Ball,
  radius: number,
  isEnglishPool: boolean = false
): void {
  const { x, y, type } = ball;
  const spec = ENGLISH_POOL_BALLS[type];
  const colors = BALL_COLORS[type] || BALL_COLORS.white;

  // Shadow
  ctx.shadowColor = 'rgba(0,0,0,0.5)';
  ctx.shadowBlur = 8;
  ctx.shadowOffsetY = 4;

  // Use detailed spec for English Pool, fallback to legacy colors
  if (isEnglishPool && spec) {
    // Main ball gradient
    const g = ctx.createRadialGradient(
      x - radius * 0.3,
      y - radius * 0.3,
      radius * 0.1,
      x,
      y,
      radius
    );
    g.addColorStop(0, spec.highlight);
    g.addColorStop(0.5, spec.base);
    g.addColorStop(1, spec.shadow);

    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();

    // Reset shadow before drawing band
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;

    // Draw white band for red balls (English pool characteristic)
    if (spec.band && type === 'red') {
      const bandWidth = radius * spec.band.widthRatio * 2;
      const bandY = y;
      
      // Create clipping path for the ball
      ctx.save();
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.clip();
      
      // Draw the band as a horizontal stripe
      ctx.fillStyle = spec.band.color;
      ctx.fillRect(x - radius, bandY - bandWidth / 2, radius * 2, bandWidth);
      
      ctx.restore();
    }
  } else {
    // Legacy gradient rendering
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
  }

  // Specular highlight (glossy finish)
  const highlightGradient = ctx.createRadialGradient(
    x - radius * 0.4,
    y - radius * 0.4,
    0,
    x - radius * 0.4,
    y - radius * 0.4,
    radius * 0.7
  );
  highlightGradient.addColorStop(0, 'rgba(255,255,255,0.35)');
  highlightGradient.addColorStop(1, 'rgba(255,255,255,0)');
  
  ctx.fillStyle = highlightGradient;
  ctx.beginPath();
  ctx.arc(x - radius * 0.4, y - radius * 0.4, radius * 0.7, 0, Math.PI * 2);
  ctx.fill();

  // Draw ball number (pastille) for numbered balls
  if (ball.number !== undefined && ball.number > 0 && isEnglishPool) {
    const pastilleRadius = radius * 0.35;
    
    // Pastille background (white circle)
    ctx.fillStyle = '#F2F2F2';
    ctx.beginPath();
    ctx.arc(x, y, pastilleRadius, 0, Math.PI * 2);
    ctx.fill();
    
    // Pastille border
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 1;
    ctx.stroke();
    
    // Number text
    ctx.fillStyle = '#000000';
    ctx.font = `bold ${Math.round(pastilleRadius * 1.2)}px Arial`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(ball.number.toString(), x, y + 1);
  }
}

export function drawAllBalls(
  ctx: CanvasRenderingContext2D,
  balls: Ball[],
  radius: number,
  isEnglishPool: boolean = false,
  metrics?: CanvasMetrics
): void {
  balls.forEach((ball) => {
    // Convert normalized coordinates to canvas coordinates if metrics provided
    const ballToDraw = metrics 
      ? {
          ...ball,
          x: ball.x * metrics.fieldW + metrics.fieldX,
          y: ball.y * metrics.fieldH + metrics.fieldY,
        }
      : ball;
    
    drawBall(ctx, ballToDraw, radius, isEnglishPool);
  });
}
