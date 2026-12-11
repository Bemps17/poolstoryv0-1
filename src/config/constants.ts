export type DisciplineId = 'ultimatePool' | 'pool' | 'snooker' | 'carom';

export const DISCIPLINES = {
  // Ultimate Pool / English 8-Ball (Rasson Apollo)
  ultimatePool: {
    name: 'Ultimate Pool',
    ratio: 2,
    ballDiameter: 50.8,        // mm (2 inches)
    cueBallDiameter: 47.6,     // mm (1 7/8 inches) - smaller for separator
    tableWidth: 1830,          // mm playing surface
    tableHeight: 910,          // mm playing surface
    pocketCorner: 86,          // mm diameter
    pocketSide: 102,           // mm diameter
    railHeight: 35,            // mm (Apollo specific)
    holes: true,
    colors: ['white', 'red', 'yellow', 'black'] as const,
    ballCount: { red: 7, yellow: 7, black: 1, white: 1 }
  },
  // Pool US (American 8-Ball / 9-Ball)
  pool: { 
    name: 'Pool US', 
    ratio: 2, 
    ballDiameter: 57.15,       // mm (2 1/4 inches)
    cueBallDiameter: 57.15,
    tableWidth: 2540,          // mm (9ft table)
    tableHeight: 1270,
    pocketCorner: 114,         // mm
    pocketSide: 127,           // mm
    railHeight: 37,
    holes: true, 
    colors: ['white', 'yellow', 'blue', 'red', 'purple', 'orange', 'green', 'brown', 'black'] as const,
    ballCount: { solids: 7, stripes: 7, black: 1, white: 1 }
  },
  // Snooker
  snooker: { 
    name: 'Snooker', 
    ratio: 2, 
    ballDiameter: 52.5,        // mm
    cueBallDiameter: 52.5,
    tableWidth: 3569,          // mm (12ft table)
    tableHeight: 1778,
    pocketCorner: 86,          // mm
    pocketSide: 89,            // mm
    railHeight: 37,
    holes: true, 
    colors: ['white', 'red', 'yellow', 'green', 'brown', 'blue', 'pink', 'black'] as const,
    ballCount: { red: 15, yellow: 1, green: 1, brown: 1, blue: 1, pink: 1, black: 1, white: 1 }
  },
  // Carambole (French Billiards)
  carom: { 
    name: 'Carambole', 
    ratio: 2, 
    ballDiameter: 61.5,        // mm
    cueBallDiameter: 61.5,
    tableWidth: 2840,          // mm
    tableHeight: 1420,
    pocketCorner: 0,
    pocketSide: 0,
    railHeight: 37,
    holes: false, 
    colors: ['white', 'yellow', 'red'] as const,
    ballCount: { white: 1, yellow: 1, red: 1 }
  }
} as const;

export type DisciplineKey = keyof typeof DISCIPLINES;
export type BallColor = typeof DISCIPLINES[DisciplineKey]['colors'][number];

// Game presets for Pool discipline
export const POOL_PRESETS = {
  '8-ball': {
    name: '8-Ball',
    description: 'Pool américain classique',
    rack: [
      // Row 1 (apex)
      { color: 'yellow', number: 1 },
      // Row 2
      { color: 'blue', number: 2 }, { color: 'red', number: 3 },
      // Row 3
      { color: 'purple', number: 4 }, { color: 'orange', number: 5 }, { color: 'green', number: 6 },
      // Row 4
      { color: 'brown', number: 7 }, { color: 'black', number: 8 }, { color: 'yellow', number: 9 }, { color: 'blue', number: 10 },
      // Row 5
      { color: 'red', number: 11 }, { color: 'purple', number: 12 }, { color: 'orange', number: 13 }, { color: 'green', number: 14 }, { color: 'brown', number: 15 }
    ]
  },
  '9-ball': {
    name: '9-Ball',
    description: 'Rotation 1-9',
    rack: [
      // Row 1 (apex)
      { color: 'yellow', number: 1 },
      // Row 2
      { color: 'white' }, { color: 'white' },
      // Row 3
      { color: 'white' }, { color: 'black', number: 9 }, { color: 'white' },
      // Row 4
      { color: 'white' }, { color: 'white' }, { color: 'white' }, { color: 'white' },
      // Row 5
      { color: 'white' }, { color: 'white' }, { color: 'white' }, { color: 'white' }, { color: 'white' }
    ]
  },
  'english': {
    name: 'Pool Anglais',
    description: 'Rouges vs Jaunes',
    rack: [
      // Row 1 (apex)
      { color: 'red' },
      // Row 2
      { color: 'yellow' }, { color: 'red' },
      // Row 3
      { color: 'red' }, { color: 'yellow' }, { color: 'red' },
      // Row 4
      { color: 'yellow' }, { color: 'red' }, { color: 'yellow' }, { color: 'red' },
      // Row 5
      { color: 'red' }, { color: 'yellow' }, { color: 'red' }, { color: 'yellow' }, { color: 'red' }
    ]
  }
} as const;

export type PoolPresetKey = keyof typeof POOL_PRESETS;

// Snooker presets
export const SNOOKER_PRESETS = {
  'standard': {
    name: 'Snooker Standard',
    description: '15 rouges + 6 couleurs',
    balls: [
      // 15 red balls in triangle at foot spot
      ...Array.from({ length: 15 }, () => ({ color: 'red' as const })),
      // Colored balls on their spots
      { color: 'yellow' as const, spot: 'D-left' },
      { color: 'green' as const, spot: 'D-right' },
      { color: 'brown' as const, spot: 'D-center' },
      { color: 'blue' as const, spot: 'center' },
      { color: 'pink' as const, spot: 'pink' },
      { color: 'black' as const, spot: 'black' },
    ]
  },
  '6-red': {
    name: '6-Red Snooker',
    description: '6 rouges + 6 couleurs',
    balls: [
      ...Array.from({ length: 6 }, () => ({ color: 'red' as const })),
      { color: 'yellow' as const, spot: 'D-left' },
      { color: 'green' as const, spot: 'D-right' },
      { color: 'brown' as const, spot: 'D-center' },
      { color: 'blue' as const, spot: 'center' },
      { color: 'pink' as const, spot: 'pink' },
      { color: 'black' as const, spot: 'black' },
    ]
  }
} as const;

export type SnookerPresetKey = keyof typeof SNOOKER_PRESETS;

// Carambole presets
export const CAROM_PRESETS = {
  'standard': {
    name: 'Carambole',
    description: '3 billes',
    balls: [
      { color: 'white' as const, spot: 'player' },
      { color: 'yellow' as const, spot: 'opponent' },
      { color: 'red' as const, spot: 'object' },
    ]
  },
  '3-cushion': {
    name: '3 Bandes',
    description: 'Position standard',
    balls: [
      { color: 'white' as const, spot: 'player' },
      { color: 'yellow' as const, spot: 'opponent' },
      { color: 'red' as const, spot: 'object' },
    ]
  }
} as const;

export type CaromPresetKey = keyof typeof CAROM_PRESETS;

/**
 * Table looks. `label` is shown in the settings; themes without one are legacy
 * values kept so saved settings stay valid.
 */
export const THEMES = {
  // Rasson Apollo: blue-green cloth, black rails (default)
  standard: { label: 'Apollo', cloth: '#1B6F7A', rail: '#121719', edge: '#145761', railStops: ['#323B40', '#232B2F', '#192024', '#121719'], frame: '#0B0F11', bg: '#0B1112', primary: '#4CC2B5', pocketGlow: false },
  tournament: { label: 'Bleu tournoi', cloth: '#1D5A8A', rail: '#121719', edge: '#164A72', railStops: ['#323B40', '#232B2F', '#192024', '#121719'], frame: '#0B0F11', bg: '#0B1112', primary: '#4CC2B5', pocketGlow: false },
  classic: { label: 'Vert club', cloth: '#0E6A43', rail: '#5C3A20', edge: '#0A4F31', railStops: ['#8A5A34', '#6B4426', '#56361D', '#432914'], frame: '#24160C', bg: '#0B1112', primary: '#D7A84E', pocketGlow: false },
  tv: { label: undefined, cloth: '#1a1d20', rail: '#0f172a', edge: '#4a4a4a', railStops: ['#e8e8e8', '#d0d0d0', '#a8a8a8', '#909090'], frame: '#2a2a2a', bg: '#020617', primary: '#00a2ff', pocketGlow: true },
  neon: { label: undefined, cloth: '#0a0a1a', rail: '#1a0a2e', edge: '#4a4a4a', railStops: ['#e8e8e8', '#d0d0d0', '#a8a8a8', '#909090'], frame: '#2a2a2a', bg: '#050510', primary: '#ff00ff', pocketGlow: true },
  light: { label: undefined, cloth: 'rgb(0, 150, 150)', rail: '#e5e7eb', edge: '#4a4a4a', railStops: ['#e8e8e8', '#d0d0d0', '#a8a8a8', '#909090'], frame: '#2a2a2a', bg: '#f8fafc', primary: '#0284c7', pocketGlow: false },
} as const;

export type ThemeKey = keyof typeof THEMES;

// Ball color specifications for English Pool (Ultimate Pool)
// Format: [highlight, base, shadow] for gradient rendering
export interface BallColorSpec {
  base: string;       // Main color
  highlight: string;  // Specular highlight
  shadow: string;     // Shadow color
  band?: {            // White band (for red balls in English pool)
    color: string;
    widthRatio: number; // 0.28 = 28% of diameter
  };
  pastille?: {        // Number circle
    bg: string;
    border: string;
    text: string;
  };
}

export const ENGLISH_POOL_BALLS: Record<string, BallColorSpec> = {
  // Bille blanche (cue ball) - Blanc ivoire chaud
  white: {
    base: '#FAF7F0',
    highlight: '#FFFFFF',
    shadow: '#E8E4DC',
  },
  // Billes rouges (1-7) - Rouge bordeaux/rubis avec bande blanche
  red: {
    base: '#8B1E1E',
    highlight: '#B52A2A',
    shadow: '#5C1414',
    band: {
      color: '#F5F1E8',  // Blanc ivoire/crème
      widthRatio: 0.28,  // 28% du diamètre
    },
    pastille: {
      bg: '#F2F2F2',
      border: '#000000',
      text: '#000000',
    },
  },
  // Billes jaunes (9-15) - Jaune doré vif
  yellow: {
    base: '#F4B400',
    highlight: '#FFD54F',
    shadow: '#C49000',
    pastille: {
      bg: '#F2F2F2',
      border: '#000000',
      text: '#000000',
    },
  },
  // Bille noire (8) - Noir profond brillant
  black: {
    base: '#050505',
    highlight: '#333333',
    shadow: '#000000',
    pastille: {
      bg: '#F2F2F2',
      border: '#000000',
      text: '#000000',
    },
  },
};

// Legacy format for backward compatibility [highlight, shadow]
export const BALL_COLORS: Record<string, [string, string]> = {
  white: ['#FAF7F0', '#E8E4DC'],      // Blanc ivoire
  red: ['#B52A2A', '#5C1414'],        // Rouge bordeaux
  yellow: ['#FFD54F', '#C49000'],     // Jaune doré
  black: ['#333333', '#000000'],      // Noir profond
  blue: ['#3b82f6', '#1e3a8a'],
  pink: ['#ec4899', '#831843'],
  green: ['#22c55e', '#064e3b'],
  brown: ['#92400e', '#451a03'],
  purple: ['#a855f7', '#581c87'],
  orange: ['#f97316', '#9a3412'],
};

export const AUTO_SAVE_INTERVAL = 30000; // 30 seconds
export const CLOUD_SYNC_INTERVAL = 300000; // 5 minutes
