export const DISCIPLINES = {
  pool: { 
    name: 'Pool US', 
    ratio: 2, 
    ballSize: 57.15, 
    holes: true, 
    colors: ['white', 'red', 'yellow', 'black', 'blue'] as const,
    tableWidth: 2540 // mm
  },
  snooker: { 
    name: 'Snooker', 
    ratio: 2, 
    ballSize: 52.5, 
    holes: true, 
    colors: ['white', 'red', 'yellow', 'green', 'brown', 'blue', 'pink', 'black'] as const,
    tableWidth: 3569 // mm
  },
  carom: { 
    name: 'Carambole', 
    ratio: 2, 
    ballSize: 61.5, 
    holes: false, 
    colors: ['white', 'yellow', 'red'] as const,
    tableWidth: 2840 // mm
  }
} as const;

export type DisciplineKey = keyof typeof DISCIPLINES;
export type BallColor = typeof DISCIPLINES[DisciplineKey]['colors'][number];

export const THEMES = {
  standard: { 
    cloth: '#2d7a9e', 
    rail: '#1e293b', 
    bg: '#0f172a', 
    primary: '#00a2ff', 
    pocketGlow: false 
  },
  tv: { 
    cloth: '#1a1d20', 
    rail: '#0f172a', 
    bg: '#020617', 
    primary: '#00a2ff', 
    pocketGlow: true 
  },
  classic: {
    cloth: '#0d6b3f',
    rail: '#5c3d2e',
    bg: '#1a1a1a',
    primary: '#d4af37',
    pocketGlow: false
  },
  neon: {
    cloth: '#0a0a1a',
    rail: '#1a0a2e',
    bg: '#050510',
    primary: '#ff00ff',
    pocketGlow: true
  }
} as const;

export type ThemeKey = keyof typeof THEMES;

export const BALL_COLORS: Record<string, [string, string]> = {
  white: ['#ffffff', '#e2e8f0'],
  red: ['#ef4444', '#7f1d1d'],
  yellow: ['#facc15', '#854d0e'],
  black: ['#475569', '#000000'],
  blue: ['#3b82f6', '#1e3a8a'],
  pink: ['#ec4899', '#831843'],
  green: ['#22c55e', '#064e3b'],
  brown: ['#92400e', '#451a03']
};

export const AUTO_SAVE_INTERVAL = 30000; // 30 seconds
export const CLOUD_SYNC_INTERVAL = 300000; // 5 minutes
