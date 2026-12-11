import type { Annotation, Ball, TablePoint } from '../types';
import { DISCIPLINES, type BallColor } from '../config/constants';
import type { ShotVariant } from '../stores/useReplayStore';

/**
 * Built-in lessons on billiard physics: the hit, spin, cue ball deflection, cushions.
 *
 * Diagrams use the table frame of utils/coords.ts (x along the length, 0 = baulk end;
 * y across the width; on the MiniTable, y grows downwards, so a player at the baulk end
 * looking up the table has +y on their right). Geometry is computed in millimetres on
 * the Ultimate Pool table (1830 × 910, balls 50.8 mm) so that angles are true.
 *
 * Main reference: the work of Dr Dave Alciatore (Colorado State University) on pool physics.
 */

export interface CueTipPoint {
  /** Offset from the centre of the cue ball, as a fraction of its radius: -1 (left) to 1 (right). */
  x: number;
  /** -1 (bottom) to 1 (top). */
  y: number;
  label: string;
}

export interface TutorialDiagram {
  balls: Ball[];
  annotations: Annotation[];
  caption: string;
  /** Strokes the physics engine plays on this position (one chip per variant). */
  shots?: ShotVariant[];
}

export interface TutorialSection {
  title: string;
  paragraphs: string[];
  /** Where to strike the cue ball, seen from the player. */
  cueTip?: CueTipPoint[];
  diagram?: TutorialDiagram;
  /** One sentence to remember. */
  keyPoint?: string;
}

export interface Tutorial {
  id: string;
  title: string;
  /** One sentence shown in the list. */
  summary: string;
  minutes: number;
  sections: TutorialSection[];
  /** Built-in exercises (data/exercises.ts) to practise the lesson. */
  exerciseIds: string[];
}

// ---------------------------------------------------------------------------
// Geometry, in millimetres
// ---------------------------------------------------------------------------

const U = DISCIPLINES.ultimatePool;
const L = U.tableWidth;
const W = U.tableHeight;
const R = U.ballDiameter / 2;
/** The Ultimate Pool cue ball is smaller (47.6 mm). */
const RC = U.cueBallDiameter / 2;
/** y of a ball's centre when it touches the cushion at y = 0. */
const RAIL = R / W;

interface V {
  x: number;
  y: number;
}
const mm = (p: TablePoint): V => ({ x: p.x * L, y: p.y * W });
const tp = (v: V): TablePoint => ({ x: v.x / L, y: v.y / W });
const add = (a: V, b: V): V => ({ x: a.x + b.x, y: a.y + b.y });
const sub = (a: V, b: V): V => ({ x: a.x - b.x, y: a.y - b.y });
const scale = (a: V, k: number): V => ({ x: a.x * k, y: a.y * k });
const dot = (a: V, b: V) => a.x * b.x + a.y * b.y;
const cross = (a: V, b: V) => a.x * b.y - a.y * b.x;
const unit = (a: V): V => scale(a, 1 / Math.hypot(a.x, a.y));
const rot = (a: V, deg: number): V => {
  const r = (deg * Math.PI) / 180;
  return { x: a.x * Math.cos(r) - a.y * Math.sin(r), y: a.x * Math.sin(r) + a.y * Math.cos(r) };
};
/** Point `d` mm from `p` in direction `dir`. */
const step = (p: TablePoint, dir: V, d: number): TablePoint => tp(add(mm(p), scale(unit(dir), d)));
/** Like `step`, but stops where the ball would touch a cushion. */
const stepIn = (p: TablePoint, dir: V, d: number): TablePoint => {
  const o = mm(p);
  const u = unit(dir);
  let k = d;
  if (u.x > 0) k = Math.min(k, (L - R - o.x) / u.x);
  if (u.x < 0) k = Math.min(k, (R - o.x) / u.x);
  if (u.y > 0) k = Math.min(k, (W - R - o.y) / u.y);
  if (u.y < 0) k = Math.min(k, (R - o.y) / u.y);
  return tp(add(o, scale(u, k)));
};
/** Point `d` mm from `from` towards `to`. */
const toward = (from: TablePoint, to: TablePoint, d: number) => step(from, sub(mm(to), mm(from)), d);

const AMBER = '#FFB547';
const WHITE = '#FFFFFF';
const CHALK = '#6FC3FF';
const RED = '#FF6B5E';

let seq = 0;
const nextId = (p: string) => `t${p}-${++seq}`;
const ball = (type: BallColor, p: TablePoint): Ball => ({ id: nextId('b'), type, x: p.x, y: p.y });
const arrow = (from: TablePoint, to: TablePoint, color = WHITE): Annotation => ({ id: nextId('a'), kind: 'arrow', from, to, color });
const line = (from: TablePoint, to: TablePoint, color = WHITE): Annotation => ({ id: nextId('a'), kind: 'line', from, to, color });
const ghost = (at: TablePoint, color = WHITE): Annotation => ({ id: nextId('a'), kind: 'ghost', at, color });
const zone = (at: TablePoint, radius = 0.028, color = AMBER): Annotation => ({ id: nextId('a'), kind: 'zone', center: at, radius, color });
/** A stroke for the physics engine: aim point, force 1–10, striking point (fractions of the radius), elevation. */
const shot = (label: string, aim: TablePoint, force: number, opts: { side?: number; height?: number; elevation?: number } = {}): ShotVariant => ({
  label,
  strike: { aim, force, ...opts },
});

/**
 * A cut shot: object ball `obj` to `pocket`, cut angle `cut` (degrees, sign picks the side),
 * cue ball `dist` mm before the ghost ball. Returns the positions and the directions after contact.
 */
function cutShot(obj: TablePoint, pocket: TablePoint, cut: number, dist: number) {
  const n = unit(sub(mm(pocket), mm(obj))); // object ball direction
  const ghostPos = tp(sub(mm(obj), scale(n, R + RC)));
  const dIn = rot(n, cut); // cue ball direction before contact
  const cue = tp(sub(mm(ghostPos), scale(dIn, dist)));
  const t = unit(sub(dIn, scale(n, dot(dIn, n)))); // tangent line: stun shot
  const side = Math.sign(cross(dIn, t)); // rotating dIn by side·deg turns it towards t
  return { n, ghost: ghostPos, cue, dIn, t, side };
}

// ---------------------------------------------------------------------------
// Diagrams
// ---------------------------------------------------------------------------

const TR: TablePoint = { x: 1, y: 1 };
/** Striking height for a stop: the cue ball must still slide when it reaches the object ball. */
const STUN_CUT = 0.05;
/** Side for running english off the bottom cushion in cushionSpinDiagram (sign checked by the tests). */
const RUNNING = 0.5;
const MID_BOTTOM: TablePoint = { x: 0.5, y: 1 };

/** Half-ball cut (30°) into the top right corner. */
function contactDiagram(): TutorialDiagram {
  const red = toward(TR, { x: 0.3, y: 0.2 }, 900);
  const s = cutShot(red, TR, -30, 520);
  return {
    caption: 'La blanche vise la bille fantôme (cercle pointillé) : la rouge part sur la ligne qui relie les deux centres au contact.',
    balls: [ball('red', red), ball('white', s.cue)],
    annotations: [
      arrow(toward(s.cue, s.ghost, R + 12), toward(s.ghost, s.cue, 6)),
      ghost(s.ghost),
      arrow(toward(red, TR, R + 10), toward(TR, red, 60), AMBER),
    ],
    shots: [shot('', s.ghost, 4, { height: 0.2 })],
  };
}

/** The 90° rule (stun) and the 30° rule (natural roll) on the same half-ball cut. */
function anglesDiagram(): TutorialDiagram {
  const red = toward(TR, { x: 0.3, y: 0.2 }, 900);
  const s = cutShot(red, TR, -30, 520);
  const roll = rot(s.dIn, 30 * s.side);
  return {
    caption: 'Bleu : blanche glissante (stop), elle part à 90° de la rouge. Blanc : blanche qui roule, elle part environ 30° après sa direction de départ.',
    balls: [ball('red', red), ball('white', s.cue)],
    annotations: [
      arrow(toward(s.cue, s.ghost, R + 12), toward(s.ghost, s.cue, 6)),
      ghost(s.ghost),
      arrow(toward(red, TR, R + 10), toward(TR, red, 60), AMBER),
      arrow(step(s.ghost, s.t, R + 8), stepIn(s.ghost, s.t, 420), CHALK),
      arrow(step(s.ghost, roll, R + 8), stepIn(s.ghost, roll, 520), WHITE),
    ],
    shots: [shot('Stop', s.ghost, 5, { height: STUN_CUT }), shot('Roulé', s.ghost, 4, { height: 0.35 })],
  };
}

/** Straight shot to the bottom middle pocket, with the cue ball's end point for stop, follow and draw. */
function straightDiagram(kind: 'stop' | 'follow' | 'draw'): TutorialDiagram {
  const red: TablePoint = { x: 0.5, y: 0.6 };
  const cue: TablePoint = { x: 0.5, y: 0.16 };
  const annotations: Annotation[] = [
    arrow(toward(cue, red, R + 12), toward(red, cue, R + 8)),
    arrow(toward(red, MID_BOTTOM, R + 8), toward(MID_BOTTOM, red, 30), AMBER),
  ];
  let caption = '';
  if (kind === 'stop') {
    annotations.push(zone(red, 0.03, CHALK));
    caption = 'Stop : la blanche prend exactement la place de la rouge.';
  } else if (kind === 'follow') {
    annotations.push(arrow(toward(red, MID_BOTTOM, R + 30), toward(red, MID_BOTTOM, 200), CHALK));
    caption = 'Coulé : la blanche continue derrière la rouge. Sur un coup droit vers une poche, gare à la suivre dedans.';
  } else {
    annotations.push(arrow(toward(red, cue, R + 30), toward(red, cue, 300), CHALK));
    caption = 'Rétro : la blanche revient vers toi.';
  }
  const shots = { stop: [shot('Stop', red, 5)], follow: [shot('Coulé', red, 3, { height: 0.25 })], draw: [shot('Rétro', red, 4, { height: -0.45 })] }[kind];
  return { caption, balls: [ball('red', red), ball('white', cue)], annotations, shots };
}

/** After a cut: where the cue ball goes with draw, stop and follow. */
function cutSpinDiagram(): TutorialDiagram {
  const red = toward(TR, { x: 0.3, y: 0.2 }, 900);
  const s = cutShot(red, TR, -30, 520);
  const follow = rot(s.dIn, 30 * s.side);
  const draw = rot(s.t, 35 * s.side);
  return {
    caption: 'Après la même coupe : coulé (blanc), stop (bleu, à 90°), rétro (rouge, plus de 90°, la blanche revient vers toi).',
    balls: [ball('red', red), ball('white', s.cue)],
    annotations: [
      arrow(toward(s.cue, s.ghost, R + 12), toward(s.ghost, s.cue, 6)),
      ghost(s.ghost),
      arrow(toward(red, TR, R + 10), toward(TR, red, 60), AMBER),
      arrow(step(s.ghost, follow, R + 8), stepIn(s.ghost, follow, 480), WHITE),
      arrow(step(s.ghost, s.t, R + 8), stepIn(s.ghost, s.t, 400), CHALK),
      arrow(step(s.ghost, draw, R + 8), stepIn(s.ghost, draw, 360), RED),
    ],
    shots: [shot('Coulé', s.ghost, 4, { height: 0.5 }), shot('Stop', s.ghost, 5, { height: STUN_CUT }), shot('Rétro', s.ghost, 6, { height: -0.45 })],
  };
}

/** Squirt: aiming at the red with right side, the cue ball leaves to the left (exaggerated). */
function squirtDiagram(): TutorialDiagram {
  const cue: TablePoint = { x: 0.22, y: 0.5 };
  const red: TablePoint = { x: 0.78, y: 0.5 };
  const off = step(red, { x: 0, y: -1 }, 70);
  return {
    caption: 'Effet à droite : la blanche part à gauche de la ligne visée (pointillés) et touche la rouge trop à gauche, ou la manque. Angle exagéré sur le schéma ; lance le coup pour voir l’angle réel.',
    balls: [ball('white', cue), ball('red', red)],
    annotations: [line(toward(cue, red, R + 12), toward(red, cue, R + 6)), arrow(toward(cue, off, R + 12), toward(off, cue, 0), RED)],
    shots: [shot('Sans effet', red, 6, { elevation: 0 }), shot('Effet à droite', red, 6, { side: 0.6, elevation: 0 })],
  };
}

/** Squirt then swerve: the path bends back towards the side of the spin. */
function swerveDiagram(): TutorialDiagram {
  const cue: TablePoint = { x: 0.22, y: 0.5 };
  const red: TablePoint = { x: 0.78, y: 0.5 };
  const p1 = { x: 0.42, y: 0.5 - 30 / W };
  const p2 = { x: 0.6, y: 0.5 - 24 / W };
  const p3 = toward(red, { x: 0.6, y: 0.5 - 24 / W }, 2 * R);
  return {
    caption: 'Rejet puis courbe : la blanche part à gauche, puis la courbe la ramène vers la droite. Ici elle touche quand même la rouge.',
    balls: [ball('white', cue), ball('red', red)],
    annotations: [
      line(toward(cue, red, R + 12), toward(red, cue, R + 6)),
      line(toward(cue, p1, R + 12), p1, RED),
      line(p1, p2, RED),
      arrow(p2, p3, RED),
    ],
    shots: [shot('', red, 3, { side: 0.7, elevation: 8 })],
  };
}

/** Squirt test: cue ball from the centre of the baulk line to the centre of the top cushion. */
function squirtTestDiagram(): TutorialDiagram {
  const cue: TablePoint = { x: 0.2, y: 0.5 };
  const aim: TablePoint = { x: 1 - R / L, y: 0.5 };
  const hit: TablePoint = { x: 1 - R / L, y: 0.5 - 55 / W };
  return {
    caption: 'Vise le milieu de la bande du haut avec de l’effet à droite : l’écart entre le point visé et le point touché, c’est ton rejet.',
    balls: [ball('white', cue)],
    annotations: [line(toward(cue, aim, R + 12), aim), arrow(toward(cue, hit, R + 12), hit, RED), zone(aim, 0.02, CHALK)],
    shots: [shot('Sans effet', aim, 3, { elevation: 0 }), shot('Effet à droite', aim, 3, { side: 0.6, elevation: 0 })],
  };
}

/** One-cushion path off the bottom cushion (y = 0), computed with the mirror image of the target. */
function bounce(from: TablePoint, target: TablePoint): TablePoint {
  const mirror = { x: target.x, y: 2 * RAIL - target.y };
  const k = (from.y - RAIL) / (from.y - mirror.y);
  return { x: from.x + (mirror.x - from.x) * k, y: RAIL };
}

/** Escaping a snooker: the black hides the yellow, one cushion. */
function mirrorDiagram(): TutorialDiagram {
  const cue: TablePoint = { x: 0.14, y: 0.42 };
  const black: TablePoint = { x: 0.38, y: 0.45 };
  const yellow: TablePoint = { x: 0.62, y: 0.42 };
  const b = bounce(cue, yellow);
  return {
    caption: 'La noire cache la jaune. Vise le reflet de la jaune derrière la bande : la blanche touche la bande à mi-chemin et revient sur la jaune. Sur la table, la blanche roule et ressort un peu long : le coup vise quelques centimètres plus court.',
    balls: [ball('white', cue), ball('black', black), ball('yellow', yellow)],
    annotations: [arrow(toward(cue, b, R + 12), b), arrow(b, toward(yellow, b, R + 8))],
    // A rolling cue ball comes off the cushion a little long: the stroke aims about 4 cm short of the mirror point.
    shots: [shot('', { x: b.x - 0.02, y: b.y }, 3)],
  };
}

/** Same arrival, three rebounds: neutral, running side (longer), reverse side (shorter). */
function cushionSpinDiagram(): TutorialDiagram {
  const cue: TablePoint = { x: 0.12, y: 0.62 };
  const b: TablePoint = { x: 0.36, y: RAIL };
  const vin = sub(mm(b), mm(cue));
  const out: V = { x: vin.x, y: -vin.y };
  // vin goes towards +x and -y: rotating `out` by -deg brings it closer to the cushion (longer angle)
  return {
    caption: 'Même arrivée, trois départs : sans effet (blanc, angle symétrique), effet qui « accompagne » (bleu, angle plus long), effet contraire (rouge, angle plus court).',
    balls: [ball('white', cue)],
    annotations: [
      arrow(toward(cue, b, R + 12), b),
      arrow(b, step(b, out, 560)),
      arrow(b, step(b, rot(out, -14), 600), CHALK),
      arrow(b, step(b, rot(out, 16), 520), RED),
    ],
    shots: [shot('Sans effet', b, 4), shot('Accompagne', b, 4, { side: RUNNING }), shot('Contraire', b, 4, { side: -RUNNING })],
  };
}

/** A double (bank shot) into the bottom middle pocket off the top long cushion. */
function doubleDiagram(): TutorialDiagram {
  const red: TablePoint = { x: 0.42, y: 0.3 };
  const pocket = MID_BOTTOM;
  const b = bounce(red, pocket);
  const s = cutShot(red, b, 20, 320);
  return {
    caption: 'Doublé : on vise le reflet de la poche derrière la bande. La rouge touche la bande puis revient dans la poche du milieu.',
    balls: [ball('red', red), ball('white', s.cue)],
    annotations: [
      arrow(toward(s.cue, s.ghost, R + 12), toward(s.ghost, s.cue, 6)),
      ghost(s.ghost),
      arrow(toward(red, b, R + 10), b, AMBER),
      arrow(b, toward(pocket, b, 40), AMBER),
    ],
    shots: [shot('', s.ghost, 6)],
  };
}

// ---------------------------------------------------------------------------
// Lessons
// ---------------------------------------------------------------------------

export const TUTORIALS: Tutorial[] = [
  {
    id: 'physique',
    title: 'La physique du choc',
    summary: 'Ce qui se passe quand la blanche touche une bille : la bille fantôme, glisser puis rouler, les règles des 90° et des 30°.',
    minutes: 5,
    exerciseIds: ['stop-milieu', 'stop-suivi-retro'],
    sections: [
      {
        title: 'La bille fantôme',
        paragraphs: [
          'Au moment du choc, la bille touchée part sur la ligne qui relie le centre des deux billes. Pour l’envoyer dans la poche, la blanche doit donc arriver à une place précise : collée à la bille, du côté opposé à la poche. C’est la « bille fantôme ».',
          'Viser, c’est envoyer le centre de la blanche au centre de cette bille fantôme, pas viser le bord de la bille.',
          'Plus la coupe est fine, plus la bille fantôme est décalée, et plus une petite erreur de visée coûte cher.',
        ],
        diagram: contactDiagram(),
        keyPoint: 'La bille touchée part toujours dans l’axe des deux centres au moment du contact.',
      },
      {
        title: 'Glisser, puis rouler',
        paragraphs: [
          'Frappée au centre, la blanche commence par glisser sur le tapis sans tourner. Le frottement la fait ensuite rouler : elle finit toujours par rouler naturellement, comme une roue.',
          'Frappée assez haut (à peu près aux 7/10 de sa hauteur), elle roule dès le départ. Frappée sous le centre, elle tourne à l’envers et le frottement use cet effet en chemin.',
          'Ce qui compte, c’est l’état de la blanche au moment du choc : elle glisse, elle roule, ou elle tourne encore à l’envers. C’est ce qui décide où elle part ensuite.',
        ],
        keyPoint: 'Le tapis transforme tout effet haut ou bas en roulement naturel : la distance use l’effet.',
      },
      {
        title: 'Les règles des 90° et des 30°',
        paragraphs: [
          'Si la blanche glisse sans tourner au moment du choc (un stop), elle part à angle droit de la bille touchée, sur la « ligne de tangente ». C’est la règle des 90°.',
          'Si la blanche roule naturellement, elle part à environ 30° de sa direction de départ, pour toutes les coupes entre un quart et trois quarts de bille. C’est la règle des 30°. Plus la coupe est pleine ou très fine, plus cet angle se réduit.',
          'Ces deux repères suffisent pour prévoir la sortie de la blanche sur la plupart des coups, avant même de parler d’effet.',
        ],
        diagram: anglesDiagram(),
        keyPoint: 'Stop : 90° de la bille touchée. Blanche qui roule : environ 30° de sa direction de départ.',
      },
      {
        title: 'La bille « lancée »',
        paragraphs: [
          'Au contact, les billes frottent l’une contre l’autre. Sur une coupe, ce frottement entraîne un peu la bille touchée dans le sens de déplacement de la blanche : elle part légèrement moins coupée que prévu.',
          'L’écart est petit (quelques degrés au plus) mais suffit à rater une bille longue. Il est plus fort à petite vitesse, sur les coupes autour d’une demi-bille, et avec des billes sales.',
          'Une blanche qui roule (coulé ou rétro bien marqué) réduit cet effet ; une frappe plus forte aussi.',
        ],
        keyPoint: 'Coupe lente : vise un tout petit peu plus fin.',
      },
    ],
  },
  {
    id: 'effets',
    title: 'Les effets',
    summary: 'Stop, coulé, rétro et effet latéral : où frapper la blanche et ce qu’elle fait ensuite.',
    minutes: 6,
    exerciseIds: ['stop-suivi-retro', 'position-zone', 'stop-milieu'],
    sections: [
      {
        title: 'Où frapper la blanche',
        paragraphs: [
          'Vue de face, la blanche est une cible. Frapper au-dessus du centre donne de l’effet haut, en dessous de l’effet bas, à droite ou à gauche de l’effet latéral. On peut aussi combiner, comme les aiguilles d’une montre (« effet à 4 h »).',
          'Ne pas dépasser à peu près la moitié du rayon : au-delà, le procédé glisse sur la bille et c’est la fausse queue. Un procédé bien craié repousse un peu cette limite.',
          'Garde la queue la plus horizontale possible : une queue levée fait courber la blanche (voir « Le rejet de la blanche »).',
        ],
        cueTip: [
          { x: 0, y: 0, label: 'Centre' },
          { x: 0, y: 0.5, label: 'Haut' },
          { x: 0, y: -0.5, label: 'Bas' },
          { x: -0.5, y: 0, label: 'Gauche' },
          { x: 0.5, y: 0, label: 'Droite' },
        ],
        keyPoint: 'La zone utile tient dans un cercle de la moitié du rayon de la blanche.',
      },
      {
        title: 'Le stop',
        paragraphs: [
          'Sur un coup droit, la blanche qui glisse sans tourner au moment du choc donne toute sa vitesse à la bille touchée : elle s’arrête net.',
          'De près, frappe au centre. Plus la blanche est loin, plus il faut frapper sous le centre, ou plus fort, pour qu’il reste juste assez d’effet bas pour arriver « à plat » sur la bille.',
          'Sur une coupe, le même stop envoie la blanche à 90° de la bille touchée.',
          'La blanche de l’Ultimate Pool est plus petite et plus légère que les billes de couleur : après un stop parfait, elle recule même de quelques centimètres.',
        ],
        cueTip: [{ x: 0, y: -0.2, label: 'Stop' }],
        diagram: straightDiagram('stop'),
        keyPoint: 'Le stop, c’est une blanche qui glisse au moment du contact.',
      },
      {
        title: 'Le coulé (effet haut)',
        paragraphs: [
          'Frappée au-dessus du centre, la blanche tourne vers l’avant. Après le choc, elle repart dans le même sens : elle suit la bille touchée.',
          'Sur un coup droit vers une poche, c’est le risque de suivre la bille dedans. Sur une coupe, la blanche part d’abord sur la tangente puis s’incurve vers l’avant, vers l’angle de 30°.',
          'Plus tu frappes haut et plus la blanche ira loin derrière la bille. Le coulé est l’effet le plus régulier : c’est un bon choix pour placer la blanche.',
        ],
        cueTip: [{ x: 0, y: 0.5, label: 'Coulé' }],
        diagram: straightDiagram('follow'),
      },
      {
        title: 'Le rétro (effet bas)',
        paragraphs: [
          'Frappée sous le centre, la blanche tourne à l’envers. Si elle tourne encore à l’envers au moment du choc, elle revient vers toi.',
          'Le tapis use cet effet : plus la distance est longue, plus il faut frapper bas et fort. Accompagne bien le coup, sans piquer la queue vers le bas.',
          'Sur une coupe, le rétro fait partir la blanche à plus de 90° de la bille touchée, vers l’arrière.',
        ],
        cueTip: [{ x: 0, y: -0.5, label: 'Rétro' }],
        diagram: straightDiagram('draw'),
        keyPoint: 'Le rétro se perd avec la distance : plus c’est loin, plus il faut frapper bas.',
      },
      {
        title: 'Après une coupe',
        paragraphs: [
          'Sur une même coupe, l’effet haut ou bas change complètement la sortie de la blanche : c’est l’outil principal du placement.',
          'Coulé, la blanche s’ouvre vers l’avant. Stop, elle part à 90°. Rétro, elle revient vers l’arrière.',
        ],
        diagram: cutSpinDiagram(),
      },
      {
        title: 'L’effet latéral',
        paragraphs: [
          'Frapper à droite ou à gauche fait tourner la blanche sur elle-même. Contre une bille, cet effet change peu sa sortie ; contre une bande, il change beaucoup l’angle de rebond (voir « Les bandes »).',
          'Il a deux prix à payer. La blanche part du côté opposé à l’effet (le rejet), et la bille touchée est un peu « lancée » de l’autre côté : effet à droite, elle part légèrement à gauche.',
          'Règle d’or : n’en mets que quand tu en as besoin, pour un placement après la bande. Sinon, reste dans l’axe vertical.',
        ],
        cueTip: [
          { x: -0.5, y: 0, label: 'Gauche' },
          { x: 0.5, y: 0, label: 'Droite' },
        ],
        keyPoint: 'L’effet latéral sert surtout après la bande, et il se paie par le rejet.',
      },
    ],
  },
  {
    id: 'rejet',
    title: 'Le rejet de la blanche',
    summary: 'Pourquoi la blanche ne part pas droit avec de l’effet latéral, comment la courbe compense, et comment corriger ta visée.',
    minutes: 5,
    exerciseIds: ['coup-long'],
    sections: [
      {
        title: 'Ce qu’est le rejet',
        paragraphs: [
          'Avec de l’effet à droite, la blanche ne part pas dans l’axe de la queue : elle est repoussée vers la gauche. Avec de l’effet à gauche, vers la droite. C’est le rejet (les Anglais disent « squirt »).',
          'L’écart dépend surtout de l’effet mis et de la queue : plus le bout de la flèche est lourd, plus le rejet est fort. Les flèches dites « à faible déviation » le réduisent.',
          'Il ne fait que quelques degrés, mais sur un coup long cela suffit pour rater la bille.',
        ],
        diagram: squirtDiagram(),
        keyPoint: 'Effet à droite, la blanche part à gauche ; effet à gauche, elle part à droite.',
      },
      {
        title: 'La courbe',
        paragraphs: [
          'La queue n’est jamais tout à fait horizontale, puisqu’il faut passer au-dessus de la bande. Avec de l’effet latéral, la blanche décrit alors une courbe qui la ramène du côté de l’effet.',
          'La courbe est plus forte quand la queue est levée, que le coup est lent et que la distance est longue. Elle s’arrête quand la blanche roule franchement.',
        ],
        diagram: swerveDiagram(),
      },
      {
        title: 'Le bilan, et comment corriger',
        paragraphs: [
          'Rejet et courbe s’opposent. Coup fort et court : le rejet l’emporte, la blanche finit du côté opposé à l’effet. Coup lent et long : la courbe en rattrape une partie.',
          'Pour corriger, vise un peu du côté de l’effet : effet à droite, vise légèrement à droite de la bille fantôme.',
          'Autre méthode, dite du pivot : vise au centre, puis fais pivoter l’arrière de la queue autour de ton chevalet pour décaler le procédé. Avec la bonne longueur de chevalet (propre à chaque queue), le pivot compense le rejet tout seul.',
        ],
        keyPoint: 'Vise un peu du côté de l’effet, et garde la queue la plus horizontale possible.',
      },
      {
        title: 'Mesurer ton propre rejet',
        paragraphs: [
          'Pose la blanche au milieu de la ligne de départ. Vise le milieu de la bande du haut et joue à vitesse moyenne avec de l’effet franc à droite.',
          'Regarde où la blanche touche la bande : l’écart avec le point visé, c’est ton rejet avec ta queue. Recommence à gauche, puis à d’autres vitesses.',
          'Note les écarts : ils te donnent la correction à faire en match.',
        ],
        diagram: squirtTestDiagram(),
      },
    ],
  },
  {
    id: 'bandes',
    title: 'Les bandes',
    summary: 'Prévoir le rebond, viser avec le reflet, l’influence de la vitesse et de l’effet, les doublés et les sorties de snooker.',
    minutes: 6,
    exerciseIds: ['coupe-bande', 'double-milieu'],
    sections: [
      {
        title: 'Le reflet',
        paragraphs: [
          'Sans effet et à vitesse moyenne, une bille repart de la bande avec à peu près le même angle qu’à l’arrivée, comme la lumière sur un miroir.',
          'Pour toucher une bille par la bande, imagine son reflet de l’autre côté de la bande, à la même distance, et vise ce reflet. La blanche touche la bande sur la ligne, puis revient sur la bille.',
          'Le reflet se prend par rapport à la ligne où roule le centre de la bille quand elle touche la bande, une demi-bille avant le bord du tapis.',
        ],
        diagram: mirrorDiagram(),
        keyPoint: 'Vise le reflet de la cible derrière la bande.',
      },
      {
        title: 'La vitesse change l’angle',
        paragraphs: [
          'Jouée fort, la bille s’enfonce dans la bande et en ressort plus droite : l’angle de sortie se ferme.',
          'Une bille qui roule (coulé, ou simplement jouée lentement de loin) garde son effet haut après le rebond : sa trajectoire s’incurve vers l’avant et l’angle s’ouvre.',
          'Pour que le reflet marche, joue à vitesse moyenne, ou corrige : plus fort, vise un peu plus long.',
        ],
        keyPoint: 'Fort : l’angle se ferme. Bille qui roule : l’angle s’ouvre.',
      },
      {
        title: 'L’effet sur la bande',
        paragraphs: [
          'L’effet latéral agit surtout sur la bande. Un effet qui « accompagne » la bille, du côté où elle part le long de la bande, ouvre l’angle : elle ressort plus long.',
          'L’effet contraire ferme l’angle : elle ressort plus court, plus droite.',
          'C’est le meilleur usage de l’effet latéral : envoyer la blanche à l’endroit voulu après la bande. Rappelle-toi qu’il crée aussi du rejet au départ.',
        ],
        cueTip: [
          { x: 0.5, y: 0, label: 'Accompagne' },
          { x: -0.5, y: 0, label: 'Contraire' },
        ],
        diagram: cushionSpinDiagram(),
      },
      {
        title: 'Le doublé',
        paragraphs: [
          'Pour un doublé, c’est la bille touchée qui va à la bande. On vise le reflet de la poche derrière la bande, et on frappe la bille pour l’envoyer vers le point de bande.',
          'Les doublés joués fort reviennent plus court : vise un peu plus long. La bille lancée par la coupe et la vitesse changent aussi l’angle : entraîne-toi pour trouver tes repères.',
        ],
        diagram: doubleDiagram(),
        keyPoint: 'Doublé fort : il revient court, vise plus long.',
      },
    ],
  },
];

export function findTutorial(id: string): Tutorial | undefined {
  return TUTORIALS.find((t) => t.id === id);
}
