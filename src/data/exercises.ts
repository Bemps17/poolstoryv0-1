import type { Annotation, Ball, TablePoint } from '../types';
import type { BallColor } from '../config/constants';
import { ULTIMATE_POOL_RACK_PATTERN } from '../rules/ultimatePoolConfig';

/**
 * Built-in English pool (blackball / Ultimate Pool) practice drills.
 *
 * Table frame (see utils/coords.ts): x along the length, 0 = baulk end, 1 = top end;
 * y across the width. Landmarks used below:
 *   corner pockets (0,0) (0,1) (1,0) (1,1) · middle pockets (0.5,0) (0.5,1)
 *   baulk line x = 0.2 · D centred on (0.2, 0.5) · black spot (0.75, 0.5)
 * A ball is about 0.028 of the length and 0.056 of the width.
 */

export type ExerciseCategory = 'fondamentaux' | 'coups' | 'placement' | 'tactique' | 'partie';

export const CATEGORY_LABEL: Record<ExerciseCategory, string> = {
  fondamentaux: 'Fondamentaux',
  coups: 'Coups',
  placement: 'Placement',
  tactique: 'Tactique',
  partie: 'Fin de manche',
};

export interface Exercise {
  id: string;
  title: string;
  category: ExerciseCategory;
  /** 1 (débutant) to 5 (expert) */
  difficulty: 1 | 2 | 3 | 4 | 5;
  /** One sentence: what the drill trains. */
  objective: string;
  steps: string[];
  /** How to know the drill is passed. */
  success: string;
  /** Where the drill comes from, when it is a known drill. */
  source?: string;
  balls: Ball[];
  annotations: Annotation[];
}

const AMBER = '#FFB547';
const WHITE = '#FFFFFF';
const CHALK = '#6FC3FF';

let seq = 0;
const nextId = (p: string) => `${p}-${++seq}`;
const ball = (type: BallColor, x: number, y: number): Ball => ({ id: nextId('b'), type, x, y });
const arrow = (from: TablePoint, to: TablePoint, color = WHITE): Annotation => ({ id: nextId('a'), kind: 'arrow', from, to, color });
const zone = (x: number, y: number, radius = 0.03, color = AMBER): Annotation => ({ id: nextId('a'), kind: 'zone', center: { x, y }, radius, color });
const text = (x: number, y: number, t: string, color = AMBER): Annotation => ({ id: nextId('a'), kind: 'text', at: { x, y }, text: t, color });

/** Point at `mm` millimetres from `from` towards `to`, in the table frame (Ultimate Pool table 1830 × 910). */
function along(from: TablePoint, to: TablePoint, mm: number): TablePoint {
  const L = 1830;
  const W = 910;
  const dx = (to.x - from.x) * L;
  const dy = (to.y - from.y) * W;
  const d = Math.hypot(dx, dy);
  return { x: from.x + (dx / d) * (mm / L), y: from.y + (dy / d) * (mm / W) };
}

/** Full Ultimate Pool rack (rule 5): black on the black spot (x = 0.75), apex ball two rows closer to baulk. */
export function rack(): Ball[] {
  const rowStep = (50.8 * Math.sqrt(3)) / 2 / 1830;
  const colStep = 50.8 / 910;
  const apexX = 0.75 - 2 * rowStep;
  const out: Ball[] = [];
  let i = 0;
  for (let row = 0; row < 5; row++) {
    for (let k = 0; k <= row; k++) {
      out.push(ball(ULTIMATE_POOL_RACK_PATTERN[i++].color, apexX + row * rowStep, 0.5 + (k - row / 2) * colStep));
    }
  }
  return out;
}

// A straight shot to the top-right corner pocket, used by the stop/follow/draw drill
const TR = { x: 1, y: 1 };
const sfdObject = along(TR, { x: 0, y: 0 }, 330);
const sfdCue = along(sfdObject, { x: 0, y: 0 }, 450);

// Long pot along the diagonal, cue ball near the baulk end
const longObject = along(TR, { x: 0, y: 0 }, 330);
const longCue = along(longObject, { x: 0, y: 0 }, 1150);

export const EXERCISES: Exercise[] = [
  {
    id: 'stop-milieu',
    title: 'Stop shot en ligne droite',
    category: 'fondamentaux',
    difficulty: 1,
    objective: 'Frapper la blanche bien au centre, un peu sous le centre, pour qu’elle s’arrête net au contact.',
    steps: [
      'La rouge est face à la poche du milieu, la blanche dans son prolongement.',
      'Empoche la rouge en stop shot : la blanche doit s’arrêter à la place de la rouge.',
      'Après 3 réussites de suite, recule la blanche d’une longueur de queue.',
    ],
    success: '8 sur 10, la blanche immobile à moins d’une bille du point de contact.',
    source: 'Exercice classique de « stop shots en ligne », Billiards Digest (Dr Dave Alciatore).',
    balls: [ball('red', 0.5, 0.8), ball('white', 0.5, 0.45)],
    annotations: [arrow({ x: 0.5, y: 0.5 }, { x: 0.5, y: 0.74 }), zone(0.5, 0.8, 0.028), text(0.5, 0.62, 'stop')],
  },
  {
    id: 'stop-suivi-retro',
    title: 'Stop, suivi, rétro',
    category: 'fondamentaux',
    difficulty: 2,
    objective: 'Contrôler où s’arrête la blanche sur un coup droit, avec trois effets : stop, coulé et rétro.',
    steps: [
      'Coup droit vers la poche du coin. Joue d’abord un stop : la blanche s’arrête dans la zone ambre.',
      'Puis un coulé court (frappe au-dessus du centre) : la blanche avance d’une ou deux billes, sans tomber.',
      'Puis un rétro (frappe sous le centre) : la blanche revient jusqu’à la zone bleue.',
    ],
    success: '3 réussites sur 5 pour un effet avant de passer au suivant.',
    source: 'Exercice « stop-follow-draw » de Dr Dave Alciatore (Colorado State University).',
    balls: [ball('yellow', sfdObject.x, sfdObject.y), ball('white', sfdCue.x, sfdCue.y)],
    annotations: [
      arrow(along(sfdCue, sfdObject, 60), along(sfdObject, sfdCue, 60)),
      zone(sfdObject.x, sfdObject.y, 0.028),
      zone(...xy(along(sfdObject, TR, 110)), 0.024, WHITE),
      zone(...xy(along(sfdObject, sfdCue, 260)), 0.03, CHALK),
    ],
  },
  {
    id: 'ligne-rouges',
    title: 'La ligne de rouges',
    category: 'placement',
    difficulty: 2,
    objective: 'Enchaîner des billes faciles en gardant la blanche dans la bonne zone pour la suivante.',
    steps: [
      'Sept rouges en ligne au milieu de la table, la blanche dans le D.',
      'Empoche-les dans l’ordre que tu veux, n’importe quelle poche.',
      'Interdit de toucher une autre rouge avec la blanche.',
    ],
    success: 'Les 7 rouges d’affilée. Note ton meilleur score sur 7.',
    source: 'Exercice classique de « line-up » adapté à 7 billes.',
    balls: [
      ...[0.32, 0.4, 0.48, 0.56, 0.64, 0.72, 0.8].map((x) => ball('red', x, 0.5)),
      ball('white', 0.17, 0.58),
    ],
    annotations: [],
  },
  {
    id: 'coupe-bande',
    title: 'Coupes collées à la bande',
    category: 'coups',
    difficulty: 2,
    objective: 'Empocher une bille collée à la bande : viser la bande et la bille en même temps.',
    steps: [
      'Quatre jaunes collées à la grande bande, la blanche au centre de la table.',
      'Empoche chaque jaune dans la poche du coin, de la plus proche à la plus loin.',
      'Replace la blanche au même endroit à chaque coup.',
    ],
    success: '4 jaunes sur 4, deux séries de suite.',
    balls: [
      ...[0.62, 0.71, 0.8, 0.89].map((x) => ball('yellow', x, 0.97)),
      ball('white', 0.5, 0.55),
    ],
    annotations: [arrow({ x: 0.66, y: 0.97 }, { x: 0.97, y: 0.97 }, AMBER)],
  },
  {
    id: 'coup-long',
    title: 'Le coup long en coin',
    category: 'coups',
    difficulty: 3,
    objective: 'Tenir sa ligne sur la longueur de la table, le geste le plus exigeant en match.',
    steps: [
      'La jaune près d’un coin du fond (côté noire), la blanche vers la ligne de départ, dans l’axe.',
      'Joue à vitesse moyenne, en restant immobile après la frappe.',
      'Quand c’est réussi 3 fois de suite, décale la blanche d’une bille sur le côté pour ajouter un angle.',
    ],
    success: '7 sur 10.',
    balls: [ball('yellow', longObject.x, longObject.y), ball('white', longCue.x, longCue.y)],
    annotations: [arrow(along(longCue, longObject, 60), along(longObject, longCue, 60))],
  },
  {
    id: 'mighty-x',
    title: 'Le Mighty X',
    category: 'fondamentaux',
    difficulty: 4,
    objective: 'Révéler si tu tires vraiment droit : chaque bille est en ligne parfaite avec la poche.',
    steps: [
      'Les billes sont sur les deux diagonales de la table, la blanche au centre.',
      'Empoche chaque bille dans la poche du coin la plus proche, en stop shot.',
      'Replace la blanche au centre à chaque coup. Commence par les billes proches.',
    ],
    success: 'Les 8 billes sans manquer. Sinon, recommence la série.',
    source: 'Exercice « Mighty X » de Bert Kinister.',
    balls: [
      ball('red', 0.16, 0.16),
      ball('red', 0.32, 0.32),
      ball('red', 0.68, 0.68),
      ball('red', 0.84, 0.84),
      ball('yellow', 0.16, 0.84),
      ball('yellow', 0.32, 0.68),
      ball('yellow', 0.68, 0.32),
      ball('yellow', 0.84, 0.16),
      ball('white', 0.5, 0.5),
    ],
    annotations: [],
  },
  {
    id: 'double-milieu',
    title: 'Le double au milieu',
    category: 'coups',
    difficulty: 3,
    objective: 'Faire rebondir la bille sur la bande pour l’envoyer dans la poche d’en face.',
    steps: [
      'La rouge est près d’une grande bande, en face de la poche du milieu de l’autre côté.',
      'Frappe la rouge un peu sur le côté : elle part vers la bande, puis remonte vers la poche.',
      'Observe où elle touche la bande et corrige l’angle au coup suivant.',
    ],
    success: '5 sur 10. Le double est une arme du blackball quand aucun coup direct n’existe.',
    source: 'Les « doubles » font partie des exercices de blackball.uk.',
    balls: [ball('red', 0.48, 0.18), ball('white', 0.36, 0.44)],
    annotations: [
      arrow({ x: 0.38, y: 0.4 }, { x: 0.465, y: 0.23 }),
      arrow({ x: 0.485, y: 0.13 }, { x: 0.5, y: 0.03 }, AMBER),
      arrow({ x: 0.5, y: 0.06 }, { x: 0.5, y: 0.95 }, AMBER),
    ],
  },
  {
    id: 'position-zone',
    title: 'Placer la blanche pour la suivante',
    category: 'placement',
    difficulty: 3,
    objective: 'Penser au coup d’après : empocher la première rouge et finir dans la zone.',
    steps: [
      'Empoche la rouge proche de la poche du milieu.',
      'La blanche doit finir dans la zone ambre, d’où l’autre rouge est facile vers le coin (flèche bleue).',
      'Choisis l’effet (coulé, rétro) et la force avant de jouer.',
    ],
    success: 'La blanche dans la zone 6 fois sur 10, puis empoche la deuxième rouge.',
    balls: [ball('red', 0.42, 0.86), ball('red', 0.78, 0.18), ball('white', 0.3, 0.55)],
    annotations: [zone(0.6, 0.42, 0.06), arrow({ x: 0.6, y: 0.38 }, { x: 0.95, y: 0.04 }, CHALK)],
  },
  {
    id: 'noire-spot',
    title: 'La noire sur son point',
    category: 'partie',
    difficulty: 2,
    objective: 'Le coup qui gagne la manche : la noire sur son point, la blanche dans le D.',
    steps: [
      'La noire est sur son point, la blanche n’importe où dans le D.',
      'Empoche la noire dans un des deux coins du fond.',
      'Change la place de la blanche dans le D à chaque essai.',
    ],
    success: '7 sur 10, sans que la blanche tombe.',
    balls: [ball('black', 0.75, 0.5), ball('white', 0.2, 0.42)],
    annotations: [arrow({ x: 0.77, y: 0.53 }, { x: 0.97, y: 0.95 }, AMBER)],
  },
  {
    id: 'finir-trois',
    title: 'Finir : 3 rouges et la noire',
    category: 'partie',
    difficulty: 3,
    objective: 'Construire un parcours : choisir l’ordre des billes avant le premier coup.',
    steps: [
      'Blanche en main dans le D.',
      'Empoche les 3 rouges dans l’ordre de ton choix, puis la noire.',
      'Annonce ton parcours avant de commencer.',
    ],
    success: 'Finir 5 fois sur 10. Une manche se gagne souvent sur ces dernières billes.',
    balls: [
      ball('red', 0.36, 0.18),
      ball('red', 0.58, 0.82),
      ball('red', 0.86, 0.3),
      ball('black', 0.7, 0.58),
      ball('white', 0.18, 0.5),
    ],
    annotations: [],
  },
  {
    id: 'bloquer-poche',
    title: 'Bloquer une poche',
    category: 'tactique',
    difficulty: 3,
    objective: 'Arme du blackball : poser ta bille devant la poche dont l’adversaire a besoin.',
    steps: [
      'Tu joues les rouges. La jaune adverse attend devant un coin du fond.',
      'Pousse doucement ta rouge pour qu’elle s’arrête dans la zone, devant la poche, sans tomber.',
      'La jaune ne peut plus entrer dans ce coin.',
    ],
    success: '5 sur 10, la rouge immobile dans la zone.',
    source: 'Tactique de blocage décrite par blackball.uk.',
    balls: [ball('yellow', 0.88, 0.82), ball('red', 0.74, 0.64), ball('white', 0.52, 0.44)],
    annotations: [zone(0.955, 0.92, 0.028), arrow({ x: 0.77, y: 0.68 }, { x: 0.94, y: 0.89 }, AMBER)],
  },
  {
    id: 'cacher-noire',
    title: 'Se cacher derrière la noire',
    category: 'tactique',
    difficulty: 4,
    objective: 'Jouer la sécurité : toucher ta rouge et cacher la blanche derrière la noire.',
    steps: [
      'Tu joues les rouges, l’adversaire les jaunes.',
      'Touche la rouge, puis amène la blanche dans la zone, derrière la noire.',
      'Réussi si la jaune n’a plus de coup direct sur la blanche.',
    ],
    success: '4 sur 10 au début, 6 sur 10 ensuite.',
    balls: [ball('red', 0.84, 0.24), ball('black', 0.62, 0.56), ball('yellow', 0.3, 0.8), ball('white', 0.42, 0.26)],
    annotations: [zone(0.71, 0.48, 0.04), arrow({ x: 0.34, y: 0.77 }, { x: 0.58, y: 0.6 }, CHALK)],
  },
  {
    id: 'casse',
    title: 'La casse',
    category: 'partie',
    difficulty: 2,
    objective: 'Une casse légale et puissante, la blanche qui reste au centre.',
    steps: [
      'Blanche dans le D, à 2 ou 3 billes du centre.',
      'Vise la bille de tête bien pleine. Garde la queue droite et finis ton geste.',
      'Compte les points : une bille empochée ou une bille qui franchit la ligne des poches du milieu vaut 1 point.',
    ],
    success: 'Casse légale (au moins 3 points) 7 fois sur 10, sans perdre la blanche.',
    source: 'Règle de la casse légale du billard anglais international.',
    balls: [...rack(), ball('white', 0.18, 0.4)],
    annotations: [arrow({ x: 0.21, y: 0.41 }, { x: 0.68, y: 0.5 })],
  },
];

function xy(p: TablePoint): [number, number] {
  return [p.x, p.y];
}
