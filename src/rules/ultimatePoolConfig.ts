/* =========================================================
   ULTIMATE POOL – CONFIGURATION PAR DÉFAUT
   ========================================================= */

import type { BallColor } from '../config/constants';

/* -----------------------------
   CONFIGURATION TABLE
------------------------------ */

export const ULTIMATE_POOL_TABLE = {
  // Dimensions table Rasson Apollo (mm)
  tableWidth: 1830,          // Surface de jeu
  tableHeight: 910,
  
  // Dimensions billes (mm)
  ballDiameter: 50.8,        // 2 pouces
  cueBallDiameter: 47.6,     // 1 7/8 pouces (plus petite pour séparateur)
  
  // Poches (mm)
  pocketCorner: 86,
  pocketSide: 102,
  
  // Rails
  railHeight: 35,
  
  // Ratio
  ratio: 2,
} as const;

/* -----------------------------
   CONFIGURATION BILLES
------------------------------ */

export const ULTIMATE_POOL_BALLS = {
  // Nombre de billes par groupe
  red: 7,
  yellow: 7,
  black: 1,
  white: 1,
  
  // Total
  total: 16,
} as const;

/* -----------------------------
   COULEURS DISPONIBLES
------------------------------ */

export const ULTIMATE_POOL_COLORS: readonly BallColor[] = [
  'white',
  'red', 
  'yellow',
  'black'
] as const;

/* -----------------------------
   CONFIGURATION RACK
------------------------------ */

export interface RackPosition {
  x: number;
  y: number;
}

export interface RackConfig {
  // Position du rack (coordonnées normalisées 0-1)
  rackPosition: RackPosition;
  cuePosition: RackPosition;
  
  // Espacement entre billes (coordonnées normalisées)
  spacing: number;
  
  // Nombre de rangées
  rows: number;
}

// Configuration du rack selon l'orientation
export const ULTIMATE_POOL_RACK = {
  portrait: {
    rackPosition: { x: 0.5, y: 0.75 },
    cuePosition: { x: 0.5, y: 0.25 },
    spacing: 0.045,
    rows: 5,
  },
  landscape: {
    rackPosition: { x: 0.35, y: 0.5 },
    cuePosition: { x: 0.75, y: 0.5 },
    spacing: 0.045,
    rows: 5,
  },
} as const;

/* -----------------------------
   PATTERN DU RACK ULTIMATE POOL
   (Rouges vs Jaunes alternés)
------------------------------ */

export type RackBallDef = {
  color: BallColor;
  number?: number;
};

// Pattern officiel Ultimate Pool (15 billes + noire au centre)
export const ULTIMATE_POOL_RACK_PATTERN: RackBallDef[] = [
  // Official diagram (International Eightball Rules v2d, rule 5): 7 reds, 7 yellows,
  // black in the centre on the black spot, one red and one yellow on the back corners.
  // Row 1 (apex, on the head marker of the rack line)
  { color: 'red' },
  // Row 2
  { color: 'yellow' }, { color: 'red' },
  // Row 3 (black in the centre)
  { color: 'red' }, { color: 'black' }, { color: 'yellow' },
  // Row 4
  { color: 'yellow' }, { color: 'red' }, { color: 'yellow' }, { color: 'red' },
  // Row 5 (back row)
  { color: 'red' }, { color: 'yellow' }, { color: 'yellow' }, { color: 'red' }, { color: 'yellow' }
];

/* -----------------------------
   CONFIGURATION TOURNOI
------------------------------ */

export const ULTIMATE_POOL_TOURNAMENT = {
  // Shot clock
  shotClockSeconds: 45,
  shotClockExtensionSeconds: 15,
  allowExtensionPerFrame: 1,
  
  // Break
  alternateBreak: true,
  
  // Règles
  openTableAfterBreak: true,
  callPocket: false, // Pas d'annonce de poche en Ultimate Pool
} as const;

/* -----------------------------
   FONCTIONS UTILITAIRES
------------------------------ */

/**
 * Génère les positions des billes pour le rack
 */
export function generateRackPositions(
  isPortrait: boolean
): { balls: Array<{ x: number; y: number; color: BallColor }>; cue: { x: number; y: number } } {
  const config = isPortrait 
    ? ULTIMATE_POOL_RACK.portrait 
    : ULTIMATE_POOL_RACK.landscape;
  
  const { rackPosition, cuePosition, spacing, rows } = config;
  const balls: Array<{ x: number; y: number; color: BallColor }> = [];
  
  let ballIndex = 0;
  
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col <= row; col++) {
      if (ballIndex < ULTIMATE_POOL_RACK_PATTERN.length) {
        const ballDef = ULTIMATE_POOL_RACK_PATTERN[ballIndex];
        let x: number, y: number;
        
        if (isPortrait) {
          // Portrait: triangle pointing up
          x = rackPosition.x + (col - row / 2) * spacing;
          y = rackPosition.y - row * spacing * 0.866;
        } else {
          // Landscape: triangle pointing right (apex faces cue ball)
          x = rackPosition.x + row * spacing * 0.866;
          y = rackPosition.y + (col - row / 2) * spacing;
        }
        
        balls.push({ x, y, color: ballDef.color });
        ballIndex++;
      }
    }
  }
  
  return {
    balls,
    cue: cuePosition,
  };
}

/**
 * Vérifie si une couleur est valide pour Ultimate Pool
 */
export function isValidUltimatePoolColor(color: string): color is BallColor {
  return ULTIMATE_POOL_COLORS.includes(color as BallColor);
}
