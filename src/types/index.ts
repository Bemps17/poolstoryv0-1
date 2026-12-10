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

/** A point in the table frame (see utils/coords.ts). */
export interface TablePoint {
  x: number;
  y: number;
}

export type AnnotationTool = 'arrow' | 'line' | 'zone' | 'ghost' | 'text';

/** A drawing on top of the table. All points are in the table frame (0–1). */
export type Annotation =
  | { id: string; kind: 'arrow' | 'line'; from: TablePoint; to: TablePoint; color: string }
  /** radius: fraction of the table's length */
  | { id: string; kind: 'zone'; center: TablePoint; radius: number; color: string }
  | { id: string; kind: 'ghost'; at: TablePoint; color: string }
  | { id: string; kind: 'text'; at: TablePoint; text: string; color: string };

/** What is on the table: balls and drawings. */
export interface Board {
  balls: Ball[];
  annotations: Annotation[];
}

/** A position saved in the library. */
export interface SavedPosition extends Board {
  id: string;
  name: string;
  note: string;
  discipline: DisciplineKey;
  createdAt: number;
  updatedAt: number;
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
