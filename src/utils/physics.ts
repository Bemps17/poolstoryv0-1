import type { Ball } from '../types';

export interface TrajectoryPoint {
  x: number;
  y: number;
  type: 'path' | 'bounce' | 'target';
}

export interface GhostBall {
  x: number;
  y: number;
  targetBall: Ball;
}

/**
 * Calcule la trajectoire d'une bille en fonction de sa position et de sa direction
 * @param fromX Position X de départ (normalisée 0-1)
 * @param fromY Position Y de départ (normalisée 0-1)
 * @param toX Position X de visée (normalisée 0-1)
 * @param toY Position Y de visée (normalisée 0-1)
 * @param tableWidth Largeur de la table (normalisée 0-1)
 * @param tableHeight Hauteur de la table (normalisée 0-1)
 * @param maxBounces Nombre maximum de rebonds
 * @returns Points de la trajectoire
 */
export function calculateTrajectory(
  fromX: number,
  fromY: number,
  toX: number,
  toY: number,
  tableWidth: number = 1,
  tableHeight: number = 1,
  maxBounces: number = 3
): TrajectoryPoint[] {
  const points: TrajectoryPoint[] = [];
  
  // Direction vector
  let dx = toX - fromX;
  let dy = toY - fromY;
  
  // Normalize direction
  const length = Math.sqrt(dx * dx + dy * dy);
  if (length === 0) return points;
  
  dx /= length;
  dy /= length;
  
  // Current position
  let currentX = fromX;
  let currentY = fromY;
  let currentDx = dx;
  let currentDy = dy;
  
  // Add starting point
  points.push({ x: currentX, y: currentY, type: 'path' });
  
  // Calculate trajectory with bounces
  for (let bounce = 0; bounce < maxBounces; bounce++) {
    // Calculate next intersection with table edges
    let tX = Infinity;
    let tY = Infinity;
    let hitEdge: 'left' | 'right' | 'top' | 'bottom' | null = null;
    
    // Check intersection with left edge (x = 0)
    if (currentDx < 0) {
      const t = -currentX / currentDx;
      if (t > 0.001) {
        const y = currentY + t * currentDy;
        if (y >= 0 && y <= tableHeight) {
          tX = t;
          hitEdge = 'left';
        }
      }
    }
    
    // Check intersection with right edge (x = tableWidth)
    if (currentDx > 0) {
      const t = (tableWidth - currentX) / currentDx;
      if (t > 0.001 && t < tX) {
        const y = currentY + t * currentDy;
        if (y >= 0 && y <= tableHeight) {
          tX = t;
          hitEdge = 'right';
        }
      }
    }
    
    // Check intersection with top edge (y = 0)
    if (currentDy < 0) {
      const t = -currentY / currentDy;
      if (t > 0.001) {
        const x = currentX + t * currentDx;
        if (x >= 0 && x <= tableWidth) {
          tY = t;
          if (tY < tX) {
            hitEdge = 'top';
          }
        }
      }
    }
    
    // Check intersection with bottom edge (y = tableHeight)
    if (currentDy > 0) {
      const t = (tableHeight - currentY) / currentDy;
      if (t > 0.001) {
        const x = currentX + t * currentDx;
        if (x >= 0 && x <= tableWidth) {
          if (tY === Infinity || t < tY) {
            tY = t;
            if (tY < tX) {
              hitEdge = 'bottom';
            }
          }
        }
      }
    }
    
    // Get the first intersection
    const t = Math.min(tX, tY);
    
    if (t === Infinity || !hitEdge) break;
    
    // Calculate bounce point
    const bounceX = currentX + t * currentDx;
    const bounceY = currentY + t * currentDy;
    
    // Add bounce point
    points.push({ x: bounceX, y: bounceY, type: 'bounce' });
    
    // Calculate new direction after bounce
    if (hitEdge === 'left' || hitEdge === 'right') {
      currentDx = -currentDx;
    } else {
      currentDy = -currentDy;
    }
    
    // Update current position
    currentX = bounceX;
    currentY = bounceY;
    
    // Add a small offset to avoid getting stuck
    currentX += currentDx * 0.001;
    currentY += currentDy * 0.001;
    
    // Add path after bounce
    const nextX = currentX + currentDx * 0.5;
    const nextY = currentY + currentDy * 0.5;
    points.push({ x: nextX, y: nextY, type: 'path' });
  }
  
  return points;
}

/**
 * Calcule la position de la ghost ball pour un tir sur une bille cible
 * @param cueBall Position de la bille blanche
 * @param targetBall Position de la bille cible
 * @param pocketX Position de la poche (optionnel)
 * @param pocketY Position de la poche (optionnel)
 * @returns Position de la ghost ball
 */
export function calculateGhostBall(
  cueBall: { x: number; y: number },
  targetBall: { x: number; y: number; radius?: number },
  pocketX?: number,
  pocketY?: number
): GhostBall | null {
  const ballRadius = targetBall.radius || 0.015; // Rayon par défaut en coordonnées normalisées
  
  // Si aucune poche n'est spécifiée, on calcule le point de contact direct
  if (pocketX === undefined || pocketY === undefined) {
    // Direction de la bille blanche vers la bille cible
    const dx = targetBall.x - cueBall.x;
    const dy = targetBall.y - cueBall.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    
    if (distance === 0) return null;
    
    // Normaliser la direction
    const dirX = dx / distance;
    const dirY = dy / distance;
    
    // Position de la ghost ball (juste au contact de la bille cible)
    const ghostX = targetBall.x - dirX * (ballRadius * 2);
    const ghostY = targetBall.y - dirY * (ballRadius * 2);
    
    return {
      x: ghostX,
      y: ghostY,
      targetBall: targetBall as Ball
    };
  }
  
  // TODO: Implémenter le calcul avec prise en compte de la poche
  return null;
}

/**
 * Calcule l'angle entre trois points
 * @param p1 Point 1 (bille blanche)
 * @param p2 Point 2 (bille frappée)
 * @param p3 Point 3 (poche ou direction)
 * @returns Angle en degrés
 */
export function calculateAngle(
  p1: { x: number; y: number },
  p2: { x: number; y: number },
  p3: { x: number; y: number }
): number {
  // Vecteurs
  const v1 = { x: p1.x - p2.x, y: p1.y - p2.y };
  const v2 = { x: p3.x - p2.x, y: p3.y - p2.y };
  
  // Produits scalaires
  const dot = v1.x * v2.x + v1.y * v2.y;
  const det = v1.x * v2.y - v1.y * v2.x;
  
  // Angle en radians puis conversion en degrés
  let angle = Math.atan2(det, dot) * (180 / Math.PI);
  if (angle < 0) angle += 360;
  
  return angle;
}

/**
 * Calcule la distance entre deux points
 */
export function calculateDistance(
  p1: { x: number; y: number },
  p2: { x: number; y: number }
): number {
  const dx = p2.x - p1.x;
  const dy = p2.y - p1.y;
  return Math.sqrt(dx * dx + dy * dy);
}
