import type { DisciplineKey, ThemeKey, BallColor } from '../config/constants';

export interface Ball {
  id: string;
  type: BallColor;
  x: number;
  y: number;
  number?: number;  // Ball number (1-15 for pool, 8 for black)
  row?: number;     // Row in rack (0 = apex)
  col?: number;     // Column position in row
}

export interface UserSettings {
  discipline: DisciplineKey;
  theme: ThemeKey;
  showGuides: boolean;
  isTV: boolean;
  is3D: boolean;
  soundEnabled: boolean;
  hapticEnabled: boolean;
  language: 'en' | 'fr' | 'es';
}

export interface SavedTable {
  id: string;
  userId: string;
  name: string;
  discipline: DisciplineKey;
  balls: Ball[];
  screenshotUrl?: string;
  isPublic: boolean;
  likes: number;
  views: number;
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
}

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  createdAt: Date;
  lastLogin: Date;
  settings: UserSettings;
  stats: UserStats;
}

export interface UserStats {
  totalGames: number;
  totalShots: number;
  favoriteDiscipline: DisciplineKey;
  hoursPlayed: number;
}

export interface TrainingStats {
  id: string;
  userId: string;
  drillId: string;
  drillName: string;
  discipline: DisciplineKey;
  attempts: number;
  successes: number;
  avgTime: number;
  bestTime: number;
  lastAttempt: Date;
  createdAt: Date;
}

export interface GameSession {
  id: string;
  player1Id: string;
  player2Id: string | null;
  discipline: DisciplineKey;
  currentTurn: 'player1' | 'player2';
  status: 'waiting' | 'active' | 'finished';
  balls: Ball[];
  score: {
    player1: number;
    player2: number;
  };
  createdAt: Date;
  updatedAt: Date;
  finishedAt?: Date;
}

export interface CanvasMetrics {
  w: number;
  h: number;
  pxMM: number;
  rail: number;
  rColor: number;
  rWhite: number;
  fieldX: number;
  fieldY: number;
  fieldW: number;
  fieldH: number;
  pocketCornerR: number;
  pocketSideR: number;
}
