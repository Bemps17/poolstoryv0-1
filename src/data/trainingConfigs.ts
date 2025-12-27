import type { Ball } from '../types';

export interface TrainingConfig {
  id: string;
  name: string;
  description: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  category: 'positioning' | 'technique' | 'game' | 'drill';
  balls: Ball[];
  tags: string[];
}

export const TRAINING_CONFIGS: TrainingConfig[] = [
  // Positionnement de base
  {
    id: 'triangle-8ball',
    name: 'Triangle 8-Ball',
    description: 'Formation standard du 8-ball pour s\'entraîner à casser',
    difficulty: 'beginner',
    category: 'positioning',
    balls: [
      // Triangle de billes
      { id: '1', type: 'yellow', x: 0.65, y: 0.5 },
      { id: '2', type: 'blue', x: 0.68, y: 0.48 },
      { id: '3', type: 'red', x: 0.68, y: 0.52 },
      { id: '4', type: 'purple', x: 0.71, y: 0.46 },
      { id: '5', type: 'orange', x: 0.71, y: 0.5 },
      { id: '6', type: 'green', x: 0.71, y: 0.54 },
      { id: '7', type: 'brown', x: 0.74, y: 0.44 },
      { id: '8', type: 'black', x: 0.74, y: 0.48 },
      { id: '9', type: 'yellow', x: 0.74, y: 0.52 },
      { id: '10', type: 'blue', x: 0.74, y: 0.56 },
      { id: '11', type: 'red', x: 0.77, y: 0.42 },
      { id: '12', type: 'purple', x: 0.77, y: 0.46 },
      { id: '13', type: 'orange', x: 0.77, y: 0.5 },
      { id: '14', type: 'green', x: 0.77, y: 0.54 },
      { id: '15', type: 'brown', x: 0.77, y: 0.58 },
      // Bille blanche
      { id: 'cue', type: 'white', x: 0.25, y: 0.5 }
    ],
    tags: ['casse', '8-ball', 'base']
  },
  {
    id: 'line-shot',
    name: 'Tir en ligne',
    description: 'Billes alignées pour s\'entraîner au tir droit',
    difficulty: 'beginner',
    category: 'technique',
    balls: [
      { id: '1', type: 'red', x: 0.4, y: 0.5 },
      { id: '2', type: 'red', x: 0.5, y: 0.5 },
      { id: '3', type: 'red', x: 0.6, y: 0.5 },
      { id: '4', type: 'red', x: 0.7, y: 0.5 },
      { id: 'cue', type: 'white', x: 0.25, y: 0.5 }
    ],
    tags: ['visée', 'ligne', 'droit']
  },
  {
    id: 'diagonal-pattern',
    name: 'Diagonale',
    description: 'Exercice de visée en diagonale',
    difficulty: 'intermediate',
    category: 'technique',
    balls: [
      { id: '1', type: 'yellow', x: 0.4, y: 0.4 },
      { id: '2', type: 'yellow', x: 0.5, y: 0.45 },
      { id: '3', type: 'yellow', x: 0.6, y: 0.5 },
      { id: '4', type: 'yellow', x: 0.7, y: 0.55 },
      { id: 'cue', type: 'white', x: 0.3, y: 0.35 }
    ],
    tags: ['diagonale', 'angle', 'visée']
  },
  // Exercices techniques
  {
    id: 'snooker-safety',
    name: 'Sécurité Snooker',
    description: 'Positionner une bille pour bloquer l\'adversaire',
    difficulty: 'advanced',
    category: 'game',
    balls: [
      { id: '1', type: 'red', x: 0.7, y: 0.3 },
      { id: '2', type: 'red', x: 0.7, y: 0.7 },
      { id: '3', type: 'black', x: 0.5, y: 0.5 },
      { id: 'cue', type: 'white', x: 0.25, y: 0.25 }
    ],
    tags: ['sécurité', 'snooker', 'tactique']
  },
  {
    id: 'bank-shot-practice',
    name: 'Tir bande',
    description: 'S\'entraîner à utiliser les bandes',
    difficulty: 'intermediate',
    category: 'technique',
    balls: [
      { id: '1', type: 'blue', x: 0.6, y: 0.2 },
      { id: '2', type: 'blue', x: 0.8, y: 0.4 },
      { id: '3', type: 'blue', x: 0.6, y: 0.8 },
      { id: 'cue', type: 'white', x: 0.3, y: 0.5 }
    ],
    tags: ['bande', 'rebond', 'technique']
  },
  // Drills spécifiques
  {
    id: 'around-the-world',
    name: 'Tour du monde',
    description: 'Placer les billes en cercle pour un défi de précision',
    difficulty: 'advanced',
    category: 'drill',
    balls: [
      // Cercle de billes
      { id: '1', type: 'yellow', x: 0.5, y: 0.2 },
      { id: '2', type: 'blue', x: 0.7, y: 0.3 },
      { id: '3', type: 'red', x: 0.8, y: 0.5 },
      { id: '4', type: 'purple', x: 0.7, y: 0.7 },
      { id: '5', type: 'orange', x: 0.5, y: 0.8 },
      { id: '6', type: 'green', x: 0.3, y: 0.7 },
      { id: '7', type: 'brown', x: 0.2, y: 0.5 },
      { id: '8', type: 'black', x: 0.3, y: 0.3 },
      { id: 'cue', type: 'white', x: 0.5, y: 0.5 }
    ],
    tags: ['précision', 'cercle', 'défi']
  },
  {
    id: 'corner-pockets',
    name: 'Poches d\'angle',
    description: 'Exercice pour maîtriser les poches d\'angle',
    difficulty: 'intermediate',
    category: 'drill',
    balls: [
      { id: '1', type: 'red', x: 0.85, y: 0.85 },
      { id: '2', type: 'red', x: 0.85, y: 0.15 },
      { id: '3', type: 'red', x: 0.15, y: 0.85 },
      { id: '4', type: 'red', x: 0.15, y: 0.15 },
      { id: 'cue', type: 'white', x: 0.5, y: 0.5 }
    ],
    tags: ['poche', 'angle', 'visée']
  },
  // Ultimate Pool spécifique
  {
    id: 'ultimate-break',
    name: 'Casse Ultimate Pool',
    description: 'Disposition optimale pour la casse en Ultimate Pool',
    difficulty: 'beginner',
    category: 'positioning',
    balls: [
      // 7 rouges
      { id: 'r1', type: 'red', x: 0.65, y: 0.48 },
      { id: 'r2', type: 'red', x: 0.68, y: 0.46 },
      { id: 'r3', type: 'red', x: 0.68, y: 0.5 },
      { id: 'r4', type: 'red', x: 0.68, y: 0.54 },
      { id: 'r5', type: 'red', x: 0.71, y: 0.44 },
      { id: 'r6', type: 'red', x: 0.71, y: 0.48 },
      { id: 'r7', type: 'red', x: 0.71, y: 0.52 },
      // 7 jaunes
      { id: 'y1', type: 'yellow', x: 0.71, y: 0.56 },
      { id: 'y2', type: 'yellow', x: 0.74, y: 0.44 },
      { id: 'y3', type: 'yellow', x: 0.74, y: 0.48 },
      { id: 'y4', type: 'yellow', x: 0.74, y: 0.52 },
      { id: 'y5', type: 'yellow', x: 0.74, y: 0.56 },
      { id: 'y6', type: 'yellow', x: 0.77, y: 0.46 },
      { id: 'y7', type: 'yellow', x: 0.77, y: 0.5 },
      // Noire et blanche
      { id: 'black', type: 'black', x: 0.77, y: 0.54 },
      { id: 'cue', type: 'white', x: 0.25, y: 0.5 }
    ],
    tags: ['ultimate-pool', 'casse', 'rouge-jaune']
  },
  {
    id: 'ultimate-sniper',
    name: 'Sniper Ultimate Pool',
    description: 'Exercice de précision avec billes espacées',
    difficulty: 'advanced',
    category: 'drill',
    balls: [
      { id: '1', type: 'red', x: 0.6, y: 0.3 },
      { id: '2', type: 'yellow', x: 0.7, y: 0.4 },
      { id: '3', type: 'red', x: 0.6, y: 0.5 },
      { id: '4', type: 'yellow', x: 0.7, y: 0.6 },
      { id: '5', type: 'black', x: 0.8, y: 0.5 },
      { id: 'cue', type: 'white', x: 0.3, y: 0.5 }
    ],
    tags: ['ultimate-pool', 'précision', 'sniper']
  }
];

export const CONFIG_CATEGORIES = [
  { id: 'all', name: 'Toutes', icon: 'Grid3X3' },
  { id: 'positioning', name: 'Positionnement', icon: 'Target' },
  { id: 'technique', name: 'Technique', icon: 'Zap' },
  { id: 'game', name: 'Jeu', icon: 'Trophy' },
  { id: 'drill', name: 'Exercices', icon: 'Activity' }
] as const;

export const DIFFICULTY_COLORS = {
  beginner: 'text-green-400',
  intermediate: 'text-yellow-400',
  advanced: 'text-red-400'
} as const;
