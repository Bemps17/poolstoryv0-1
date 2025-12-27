import type { Ball } from '../types';

export interface AdvancedTrainingConfig {
  id: string;
  name: string;
  description: string;
  level: 'advanced' | 'expert' | 'pro';
  category: 'control' | 'bande' | 'strategy' | 'mental' | 'match';
  balls: Ball[];
  instructions: {
    objective: string;
    placement: string;
    rule?: string;
    tip?: string;
  };
  difficulty: number; // 1-5
}

export const ADVANCED_TRAINING_CONFIGS: AdvancedTrainingConfig[] = [
  // 6. Ligne de vie - Contrôle axial
  {
    id: 'ligne-de-vie',
    name: '6️⃣ Ligne de vie (contrôle axial)',
    description: 'Maîtriser les trajectoires sur l\'axe central, sans dérive latérale',
    level: 'advanced',
    category: 'control',
    balls: [
      // Bille objet sur le spot noir (centre table)
      { id: '1', type: 'red', x: 0.5, y: 0.5 },
      // Blanche sur l'axe, côté baulk (40cm du spot)
      { id: 'cue', type: 'white', x: 0.5, y: 0.25 }
    ],
    instructions: {
      objective: 'Rentrer la bille dans une poche d\'angle. La blanche doit rester sur l\'axe et s\'arrêter entre spot noir et bande haute.',
      placement: '🔴 Bille objet : sur le spot noir\n⚪ Blanche : sur l\'axe à 40cm côté baulk',
      rule: 'Si la blanche dévie → coup pas propre. C\'est le contrôle technique du joueur.',
      tip: 'Travaillez le contrôle de la vitesse et l\'effet pour garder l\'axe.'
    },
    difficulty: 3
  },

  // 7. Bande obligatoire
  {
    id: 'bande-obligatoire',
    name: '7️⃣ Bande obligatoire (anti-panique)',
    description: 'Apprendre à jouer avec les bandes sans perdre la blanche',
    level: 'advanced',
    category: 'bande',
    balls: [
      // Bille objet à 15cm d'une bande longue
      { id: '1', type: 'yellow', x: 0.7, y: 0.3 },
      // Blanche à 60cm, angle fermé
      { id: 'cue', type: 'white', x: 0.3, y: 0.4 }
    ],
    instructions: {
      objective: 'La bille objet doit toucher une bande avant d\'entrer. Blanche sans side au départ.',
      placement: '🔴 Bille objet : à 15cm d\'une bande longue\n⚪ Blanche : à 60cm, angle fermé',
      tip: 'Le 8-pool anglais adore les coups de bande. Autant les dompter.'
    },
    difficulty: 4
  },

  // 8. Sortie de bande propre
  {
    id: 'sortie-bande',
    name: '8️⃣ Sortie de bande propre',
    description: 'Ne pas rester collé après un coup le long d\'une bande',
    level: 'expert',
    category: 'bande',
    balls: [
      // Bille objet collée à une bande longue
      { id: '1', type: 'red', x: 0.75, y: 0.5 },
      // Blanche à 45°, 30-40cm
      { id: 'cue', type: 'white', x: 0.45, y: 0.35 }
    ],
    instructions: {
      objective: 'Rentrer la bille. La blanche doit sortir de bande et revenir vers le centre.',
      placement: '🔴 Bille objet : collée à une bande longue\n⚪ Blanche : à 45°, 30-40cm',
      tip: 'Important sur tapis rapide type Rasson / Strachan.'
    },
    difficulty: 4
  },

  // 9. Deux billes - une décision
  {
    id: 'deux-billes-decision',
    name: '9️⃣ Deux billes – une décision',
    description: 'Choisir la bonne bille selon le placement, pas selon la facilité',
    level: 'advanced',
    category: 'strategy',
    balls: [
      // Bille A : proche d'une poche
      { id: 'a', type: 'red', x: 0.85, y: 0.85 },
      // Bille B : plus compliquée mais mieux placée
      { id: 'b', type: 'red', x: 0.6, y: 0.6 },
      // Blanche au hasard
      { id: 'cue', type: 'white', x: 0.3, y: 0.3 }
    ],
    instructions: {
      objective: 'Tu dois annoncer quelle bille tu joues et pourquoi (placement futur).',
      placement: '🔴 Bille A : proche d\'une poche\n🔴 Bille B : plus compliquée mais mieux placée\n⚪ Blanche : au hasard',
      tip: 'Le billard, c\'est de la stratégie déguisée en précision.'
    },
    difficulty: 3
  },

  // 10. Zéro faute (mental)
  {
    id: 'zero-faute',
    name: '🔟 Zéro faute (mental)',
    description: 'Travailler la concentration et la régularité',
    level: 'expert',
    category: 'mental',
    balls: [
      // 5 billes rouges dispersées
      { id: '1', type: 'red', x: 0.4, y: 0.3 },
      { id: '2', type: 'red', x: 0.6, y: 0.4 },
      { id: '3', type: 'red', x: 0.5, y: 0.6 },
      { id: '4', type: 'red', x: 0.35, y: 0.55 },
      { id: '5', type: 'red', x: 0.7, y: 0.35 },
      // Blanche dans le D
      { id: 'cue', type: 'white', x: 0.25, y: 0.5 }
    ],
    instructions: {
      objective: 'Tu dois rentrer les 5 billes. Une faute = tu recommences.',
      placement: '🔴 5 billes rouges dispersées\n⚪ Blanche dans le D',
      tip: 'Exercice simple... mais cruel. Comme un derby.'
    },
    difficulty: 5
  },

  // 11. Couloir invisible
  {
    id: 'couloir-invisible',
    name: '1️⃣1️⃣ Couloir invisible',
    description: 'Visualiser les lignes de tir sans repères physiques',
    level: 'expert',
    category: 'control',
    balls: [
      // Bille objet dans le quart haut
      { id: '1', type: 'yellow', x: 0.6, y: 0.75 },
      // Blanche dans le quart bas opposé
      { id: 'cue', type: 'white', x: 0.4, y: 0.25 }
    ],
    instructions: {
      objective: 'Tu dois imaginer un couloir de 10cm. La blanche doit passer dedans après l\'impact.',
      placement: '🔴 Bille objet : dans le quart haut\n⚪ Blanche : dans le quart bas opposé',
      tip: 'Développe la vision spatiale et l\'anticipation.'
    },
    difficulty: 4
  },

  // 12. Défense intelligente (safety)
  {
    id: 'defense-intelligente',
    name: '1️⃣2️⃣ Défense intelligente (safety)',
    description: 'Apprendre à ne pas attaquer bêtement',
    level: 'advanced',
    category: 'strategy',
    balls: [
      // Bille objet proche d'une poche mais risquée
      { id: '1', type: 'red', x: 0.85, y: 0.5 },
      // Bille cache potentielle
      { id: '2', type: 'yellow', x: 0.5, y: 0.5 },
      // Blanche mauvais angle
      { id: 'cue', type: 'white', x: 0.2, y: 0.3 }
    ],
    instructions: {
      objective: 'Interdiction de tenter la poche. Objectif : bille objet sur bande, blanche cachée.',
      placement: '🔴 Bille objet : proche d\'une poche mais risquée\n⚪ Blanche : mauvais angle',
      tip: 'Les champions gagnent aussi sans rentrer de bille.'
    },
    difficulty: 3
  },

  // 13. Match simulé 8-pool
  {
    id: 'match-simule',
    name: '1️⃣3️⃣ Match simulé 8-pool',
    description: 'Reproduire une vraie partie',
    level: 'pro',
    category: 'match',
    balls: [
      // 7 rouges réparties
      { id: 'r1', type: 'red', x: 0.65, y: 0.48 },
      { id: 'r2', type: 'red', x: 0.68, y: 0.46 },
      { id: 'r3', type: 'red', x: 0.68, y: 0.5 },
      { id: 'r4', type: 'red', x: 0.68, y: 0.54 },
      { id: 'r5', type: 'red', x: 0.71, y: 0.44 },
      { id: 'r6', type: 'red', x: 0.71, y: 0.48 },
      { id: 'r7', type: 'red', x: 0.71, y: 0.52 },
      // 7 jaunes réparties
      { id: 'y1', type: 'yellow', x: 0.74, y: 0.56 },
      { id: 'y2', type: 'yellow', x: 0.3, y: 0.3 },
      { id: 'y3', type: 'yellow', x: 0.35, y: 0.7 },
      { id: 'y4', type: 'yellow', x: 0.4, y: 0.4 },
      { id: 'y5', type: 'yellow', x: 0.45, y: 0.6 },
      { id: 'y6', type: 'yellow', x: 0.5, y: 0.35 },
      { id: 'y7', type: 'yellow', x: 0.55, y: 0.65 },
      // Noire sur spot
      { id: 'black', type: 'black', x: 0.5, y: 0.5 },
      // Blanche dans le D
      { id: 'cue', type: 'white', x: 0.25, y: 0.5 }
    ],
    instructions: {
      objective: 'Toujours annoncer bille et poche. Si tu doutes → sécurité obligatoire.',
      placement: '7 rouges / 7 jaunes réparties, noire sur spot, blanche dans le D',
      tip: 'Le cerveau doit bosser autant que le bras.'
    },
    difficulty: 5
  },

  // Exercices supplémentaires pour progression
  {
    id: 'precision-angle',
    name: '🎯 Précision angulaire',
    description: 'Maîtriser les angles fins avec contrôle',
    level: 'expert',
    category: 'control',
    balls: [
      { id: '1', type: 'red', x: 0.7, y: 0.48 },
      { id: '2', type: 'red', x: 0.75, y: 0.5 },
      { id: '3', type: 'red', x: 0.8, y: 0.52 },
      { id: 'cue', type: 'white', x: 0.3, y: 0.5 }
    ],
    instructions: {
      objective: 'Rentrer les 3 billes en séquence avec contrôle parfait de la blanche.',
      placement: '3 billes alignées avec léger décalage, blanche en position de départ',
      tip: 'Travaillez le dosage et l\'effet pour les angles fins.'
    },
    difficulty: 4
  },

  {
    id: 'vitesse-controle',
    name: '⚡ Vitesse et contrôle',
    description: 'Maîtriser la vitesse pour les placements',
    level: 'advanced',
    category: 'control',
    balls: [
      { id: '1', type: 'yellow', x: 0.6, y: 0.3 },
      { id: '2', type: 'yellow', x: 0.7, y: 0.5 },
      { id: '3', type: 'yellow', x: 0.6, y: 0.7 },
      { id: 'cue', type: 'white', x: 0.3, y: 0.5 }
    ],
    instructions: {
      objective: 'Rentrer chaque bille en positionnant la blanche pour la suivante.',
      placement: '3 billes en triangle, blanche au centre',
      tip: 'La vitesse est la clé du positionnement.'
    },
    difficulty: 3
  }
];

export const ADVANCED_CATEGORIES = [
  { id: 'all', name: 'Tous', icon: 'Target' },
  { id: 'control', name: 'Contrôle', icon: 'Crosshair' },
  { id: 'bande', name: 'Bandes', icon: 'RefreshCw' },
  { id: 'strategy', name: 'Stratégie', icon: 'Brain' },
  { id: 'mental', name: 'Mental', icon: 'Zap' },
  { id: 'match', name: 'Match', icon: 'Trophy' }
] as const;

export const LEVEL_COLORS = {
  advanced: 'text-blue-400',
  expert: 'text-purple-400',
  pro: 'text-red-400'
} as const;

export const WEEKLY_PROGRAM = [
  { day: 'Lundi', focus: 'Stop + axe', exercises: ['ligne-de-vie', 'stop-shot-parfait'] },
  { day: 'Mardi', focus: 'Bandes', exercises: ['bande-obligatoire', 'sortie-bande', 'bande-centrale'] },
  { day: 'Mercredi', focus: 'Placement', exercises: ['vitesse-controle', 'deux-billes-decision', 'placement-annonce'] },
  { day: 'Jeudi', focus: 'Défense', exercises: ['defense-intelligente', 'securite-snooker'] },
  { day: 'Vendredi', focus: 'Match', exercises: ['match-simule', 'zero-faute'] },
  { day: 'Week-end', focus: 'Fun + révisions', exercises: ['couloir-invisible', 'precision-angle'] }
] as const;
