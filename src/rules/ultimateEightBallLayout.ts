/* =========================================================
   ULTIMATE EIGHTBALL LAYOUT ENGINE
   Placement précis des billes selon les règles officielles
   International Eightball / Ultimate Pool League
   ========================================================= */

/* =========================================================
   ORIENTATION & DEVICE
========================================================= */

export type Orientation = "PORTRAIT" | "LANDSCAPE";

export interface DeviceInfo {
  screenWidth: number;
  screenHeight: number;
}

export function getOrientation(device: DeviceInfo): Orientation {
  return device.screenWidth > device.screenHeight
    ? "LANDSCAPE"
    : "PORTRAIT";
}

export function getCurrentOrientation(): Orientation {
  return getOrientation({
    screenWidth: window.innerWidth,
    screenHeight: window.innerHeight
  });
}

/* =========================================================
   ORIENTATION DE LA TABLE
========================================================= */

export interface TableOrientation {
  baulkAtBottom: boolean;
  rotateDegrees: 0 | 90 | 180 | 270;
}

export function getTableOrientation(
  orientation: Orientation,
  isPlayerTurnBottom: boolean = true
): TableOrientation {
  if (orientation === "PORTRAIT") {
    return {
      baulkAtBottom: isPlayerTurnBottom,
      rotateDegrees: isPlayerTurnBottom ? 0 : 180
    };
  }
  
  // Landscape: table horizontale
  return {
    baulkAtBottom: isPlayerTurnBottom,
    rotateDegrees: isPlayerTurnBottom ? 0 : 180
  };
}

/* =========================================================
   DIMENSIONS OFFICIELLES (RATIO)
   Ratio 1:2 pour table anglaise Ultimate Pool
========================================================= */

export interface TableDimensions {
  width: number;
  height: number;
  ballDiameter: number;
  pocketRadius: number;
  railWidth: number;
}

// Ratio officiel Ultimate Pool (table anglaise 7ft)
// Toutes les valeurs sont en unités normalisées
export const ULTIMATE_TABLE_RATIO: TableDimensions = {
  width: 1000,
  height: 2000, // ratio 1:2 (anglais)
  ballDiameter: 50,
  pocketRadius: 60,
  railWidth: 50
};

// Dimensions réelles en mm (Rasson Apollo)
export const ULTIMATE_TABLE_MM: TableDimensions = {
  width: 910,
  height: 1830,
  ballDiameter: 50.8, // 2 pouces
  pocketRadius: 43, // corner pocket
  railWidth: 35
};

/* =========================================================
   MARKERS DE TABLE (REPÈRES GÉOMÉTRIQUES)
========================================================= */

export interface TableMarkers {
  // Spot de la noire (centre de la table)
  blackSpot: { x: number; y: number };
  // Position de l'apex du rack
  rackApex: { x: number; y: number };
  // Ligne de baulk (zone de casse)
  baulkLine: number;
  // Zone D (demi-cercle de casse)
  baulkDCenter: { x: number; y: number };
  baulkDRadius: number;
  // Ligne de tête (head string)
  headString: number;
  // Ligne de pied (foot string)
  footString: number;
}

export function getTableMarkers(
  table: TableDimensions,
  orientation: Orientation
): TableMarkers {
  const isPortrait = orientation === "PORTRAIT";
  
  if (isPortrait) {
    // Portrait: table verticale, rack en bas
    return {
      blackSpot: {
        x: table.width / 2,
        y: table.height * 0.75
      },
      rackApex: {
        x: table.width / 2,
        y: table.height * 0.75
      },
      baulkLine: table.height * 0.2,
      baulkDCenter: {
        x: table.width / 2,
        y: table.height * 0.2
      },
      baulkDRadius: table.width * 0.15,
      headString: table.height * 0.25,
      footString: table.height * 0.75
    };
  }
  
  // Landscape: table horizontale, rack à gauche
  return {
    blackSpot: {
      x: table.width * 0.25,
      y: table.height / 2
    },
    rackApex: {
      x: table.width * 0.25,
      y: table.height / 2
    },
    baulkLine: table.width * 0.8,
    baulkDCenter: {
      x: table.width * 0.8,
      y: table.height / 2
    },
    baulkDRadius: table.height * 0.15,
    headString: table.width * 0.75,
    footString: table.width * 0.25
  };
}

/* =========================================================
   PLACEMENT DES BILLES – ULTIMATE RACK
   
   Règles officielles International Eightball:
   - Noire sur le spot (centre ligne 3)
   - Apex sur le foot spot
   - Triangle inversé anglais
   - Billes collées (frozen)
   - Alternance rouge/jaune sur les coins
========================================================= */

export type UltimateBall = "RED" | "YELLOW" | "BLACK" | "WHITE";

export interface BallPosition {
  ball: UltimateBall;
  x: number;
  y: number;
  row: number;
  col: number;
}

export interface CueBallPosition {
  x: number;
  y: number;
  inD: boolean; // Dans la zone D
}

export interface RackLayout {
  balls: BallPosition[];
  cueBall: CueBallPosition;
}

/**
 * Génère le rack officiel Ultimate Pool
 * Triangle de 15 billes avec noire au centre
 */
export function generateUltimateRack(
  table: TableDimensions,
  orientation: Orientation
): RackLayout {
  const d = table.ballDiameter;
  const h = d * Math.sin(Math.PI / 3); // Hauteur du triangle équilatéral
  
  const isPortrait = orientation === "PORTRAIT";
  const markers = getTableMarkers(table, orientation);
  
  const balls: BallPosition[] = [];
  
  // Pattern officiel Ultimate Pool
  // Noire au centre (ligne 3), alternance rouge/jaune
  const pattern: UltimateBall[][] = [
    ["RED"],                                    // Ligne 1 (apex)
    ["YELLOW", "RED"],                          // Ligne 2
    ["RED", "BLACK", "YELLOW"],                 // Ligne 3 (noire au centre)
    ["YELLOW", "RED", "YELLOW", "RED"],         // Ligne 4
    ["RED", "YELLOW", "RED", "YELLOW", "RED"]   // Ligne 5
  ];
  
  if (isPortrait) {
    // Portrait: triangle pointe vers le haut
    const centerX = markers.rackApex.x;
    const startY = markers.rackApex.y;
    
    pattern.forEach((row, rowIndex) => {
      const rowWidth = row.length * d;
      const startX = centerX - (rowWidth - d) / 2;
      
      row.forEach((ball, colIndex) => {
        balls.push({
          ball,
          x: startX + colIndex * d,
          y: startY - rowIndex * h,
          row: rowIndex,
          col: colIndex
        });
      });
    });
    
    return {
      balls,
      cueBall: {
        x: markers.baulkDCenter.x,
        y: markers.baulkDCenter.y,
        inD: true
      }
    };
  }
  
  // Landscape: triangle pointe vers la droite
  const centerY = markers.rackApex.y;
  const startX = markers.rackApex.x;
  
  pattern.forEach((row, rowIndex) => {
    const rowHeight = row.length * d;
    const startY = centerY - (rowHeight - d) / 2;
    
    row.forEach((ball, colIndex) => {
      balls.push({
        ball,
        x: startX + rowIndex * h,
        y: startY + colIndex * d,
        row: rowIndex,
        col: colIndex
      });
    });
  });
  
  return {
    balls,
    cueBall: {
      x: markers.baulkDCenter.x,
      y: markers.baulkDCenter.y,
      inD: true
    }
  };
}

/* =========================================================
   CONVERSION EN COORDONNÉES NORMALISÉES (0-1)
   Pour utilisation avec Canvas, SVG, WebGL
========================================================= */

export interface NormalizedPosition {
  x: number; // 0-1
  y: number; // 0-1
}

export interface NormalizedRackLayout {
  balls: Array<{
    ball: UltimateBall;
    x: number;
    y: number;
    row: number;
    col: number;
  }>;
  cueBall: NormalizedPosition;
}

/**
 * Convertit les positions en coordonnées normalisées (0-1)
 */
export function normalizeRackLayout(
  layout: RackLayout,
  table: TableDimensions,
  orientation: Orientation
): NormalizedRackLayout {
  const isPortrait = orientation === "PORTRAIT";
  
  // En portrait, la largeur de la table correspond à X, la hauteur à Y
  // En landscape, c'est inversé pour le rendu
  const normalizeX = (x: number) => {
    if (isPortrait) {
      return x / table.width;
    }
    return x / table.width;
  };
  
  const normalizeY = (y: number) => {
    if (isPortrait) {
      return y / table.height;
    }
    return y / table.height;
  };
  
  return {
    balls: layout.balls.map(ball => ({
      ball: ball.ball,
      x: normalizeX(ball.x),
      y: normalizeY(ball.y),
      row: ball.row,
      col: ball.col
    })),
    cueBall: {
      x: normalizeX(layout.cueBall.x),
      y: normalizeY(layout.cueBall.y)
    }
  };
}

/* =========================================================
   HELPER: GÉNÉRATION RAPIDE POUR UI
========================================================= */

export interface UltimateLayoutResult {
  orientation: Orientation;
  tableOrientation: TableOrientation;
  rack: NormalizedRackLayout;
  markers: TableMarkers;
}

/**
 * Génère le layout complet pour l'UI
 * Utilise les dimensions de l'écran actuel
 */
export function generateUltimateLayout(
  isPlayerTurnBottom: boolean = true
): UltimateLayoutResult {
  const orientation = getCurrentOrientation();
  const tableOrientation = getTableOrientation(orientation, isPlayerTurnBottom);
  const rawRack = generateUltimateRack(ULTIMATE_TABLE_RATIO, orientation);
  const rack = normalizeRackLayout(rawRack, ULTIMATE_TABLE_RATIO, orientation);
  const markers = getTableMarkers(ULTIMATE_TABLE_RATIO, orientation);
  
  return {
    orientation,
    tableOrientation,
    rack,
    markers
  };
}

/* =========================================================
   RANDOMISATION DU RACK (optionnel)
   Garde la noire au centre, randomise rouge/jaune
========================================================= */

export function randomizeRackColors(
  layout: NormalizedRackLayout
): NormalizedRackLayout {
  // Vérifier que la noire existe
  const blackBall = layout.balls.find(b => b.ball === "BLACK");
  if (!blackBall) return layout;
  
  // Mélanger les positions rouge/jaune
  const colors: UltimateBall[] = [];
  for (let i = 0; i < 7; i++) colors.push("RED");
  for (let i = 0; i < 7; i++) colors.push("YELLOW");
  
  // Fisher-Yates shuffle
  for (let i = colors.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [colors[i], colors[j]] = [colors[j], colors[i]];
  }
  
  // Réassigner les couleurs
  let colorIndex = 0;
  const newBalls = layout.balls.map(ball => {
    if (ball.ball === "BLACK") return ball;
    return {
      ...ball,
      ball: colors[colorIndex++]
    };
  });
  
  return {
    ...layout,
    balls: newBalls
  };
}

/* =========================================================
   CONVERSION VERS FORMAT BALL (pour useBallsStore)
========================================================= */

import type { BallColor } from '../config/constants';

export interface StoreBall {
  id: string;
  x: number;
  y: number;
  type: BallColor;
  row?: number;
  col?: number;
}

/**
 * Convertit le layout en format compatible avec useBallsStore
 */
export function layoutToStoreBalls(
  layout: NormalizedRackLayout
): StoreBall[] {
  const uniqueId = crypto.randomUUID();
  
  const colorMap: Record<UltimateBall, BallColor> = {
    RED: 'red',
    YELLOW: 'yellow',
    BLACK: 'black',
    WHITE: 'white'
  };
  
  const balls: StoreBall[] = layout.balls.map((ball, index) => ({
    id: `${uniqueId}-${ball.ball.toLowerCase()}-${index}`,
    x: ball.x,
    y: ball.y,
    type: colorMap[ball.ball],
    row: ball.row,
    col: ball.col
  }));
  
  // Ajouter la bille blanche
  balls.push({
    id: `${uniqueId}-cue`,
    x: layout.cueBall.x,
    y: layout.cueBall.y,
    type: 'white'
  });
  
  return balls;
}
