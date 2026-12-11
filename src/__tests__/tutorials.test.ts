import { describe, it, expect } from 'vitest';
import { TUTORIALS } from '../data/tutorials';
import { EXERCISES } from '../data/exercises';
import { tableShot, STRIDE } from '../physics';

// Ultimate Pool table: 1830 × 910 mm, balls 50.8 mm
const L = 1830;
const W = 910;
const R = 50.8 / 2;

const diagrams = TUTORIALS.flatMap((t) => t.sections.filter((s) => s.diagram).map((s) => [`${t.id} › ${s.title}`, s.diagram!] as const));

describe('tutorials', () => {
  it('have unique ids and link to existing exercises', () => {
    const ids = TUTORIALS.map((t) => t.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const t of TUTORIALS) {
      for (const id of t.exerciseIds) expect(EXERCISES.some((e) => e.id === id), `${t.id} → ${id}`).toBe(true);
    }
  });

  it.each(diagrams)('%s: balls on the cloth, not overlapping, one cue ball', (_name, d) => {
    for (const b of d.balls) {
      expect(b.x * L).toBeGreaterThanOrEqual(R - 0.5);
      expect(b.x * L).toBeLessThanOrEqual(L - R + 0.5);
      expect(b.y * W).toBeGreaterThanOrEqual(R - 0.5);
      expect(b.y * W).toBeLessThanOrEqual(W - R + 0.5);
    }
    for (let i = 0; i < d.balls.length; i++) {
      for (let j = i + 1; j < d.balls.length; j++) {
        const a = d.balls[i];
        const b = d.balls[j];
        expect(Math.hypot((a.x - b.x) * L, (a.y - b.y) * W)).toBeGreaterThanOrEqual(2 * R - 0.5);
      }
    }
    expect(d.balls.filter((b) => b.type === 'white')).toHaveLength(1);
  });

  it('keep striking points inside the cue ball', () => {
    for (const t of TUTORIALS) {
      for (const s of t.sections) {
        for (const p of s.cueTip ?? []) expect(Math.hypot(p.x, p.y)).toBeLessThanOrEqual(0.6);
      }
    }
  });

  it('stun shot leaves at 90° of the object ball, rolling cue ball at about 30°', () => {
    const physics = TUTORIALS.find((t) => t.id === 'physique')!;
    const d = physics.sections.find((s) => s.title.includes('90°'))!.diagram!;
    const vec = (i: number) => {
      const a = d.annotations[i] as { from: { x: number; y: number }; to: { x: number; y: number } };
      return { x: (a.to.x - a.from.x) * L, y: (a.to.y - a.from.y) * W };
    };
    const angle = (u: { x: number; y: number }, v: { x: number; y: number }) =>
      (Math.acos((u.x * v.x + u.y * v.y) / (Math.hypot(u.x, u.y) * Math.hypot(v.x, v.y))) * 180) / Math.PI;
    // annotations: 0 cue path, 1 ghost, 2 object ball path, 3 stun path, 4 rolling path
    expect(angle(vec(2), vec(3))).toBeCloseTo(90, 0);
    expect(angle(vec(0), vec(4))).toBeCloseTo(30, 0);
  });

  describe('animated shots (physics engine)', () => {
    const section = (title: string) => TUTORIALS.flatMap((t) => t.sections).find((s) => s.title === title)!.diagram!;
    const play = (title: string, label = '') => {
      const d = section(title);
      const v = d.shots!.find((x) => x.label === label)!;
      const r = tableShot(d.balls, v.strike);
      const id = (type: string) => d.balls.find((b) => b.type === type)!.id;
      const potted = (type: string) => r.events.some((e) => e.kind === 'pocket' && e.ball === id(type));
      const hits = (a: string, b: string) =>
        r.events.some((e) => e.kind === 'ball' && [e.ball, e.other].includes(id(a)) && [e.ball, e.other].includes(id(b)));
      const end = (type: string) => {
        const i = d.balls.findIndex((b) => b.type === type);
        const f = r.frames[r.frames.length - 1];
        return { x: f[i * STRIDE], y: f[i * STRIDE + 1] };
      };
      const firstCushion = (type: string) => r.events.find((e) => e.kind === 'cushion' && e.ball === id(type));
      return { d, r, potted, hits, end, firstCushion, at: (t: number, type: string) => {
        const i = d.balls.findIndex((b) => b.type === type);
        const f = r.frames[Math.min(r.frames.length - 1, Math.round(t * r.fps))];
        return { x: f[i * STRIDE], y: f[i * STRIDE + 1] };
      } };
    };

    it('every diagram with shots has labelled variants when there are several', () => {
      for (const t of TUTORIALS) for (const s of t.sections) {
        const shots = s.diagram?.shots ?? [];
        if (shots.length > 1) for (const v of shots) expect(v.label).not.toBe('');
      }
    });

    it.each([['La bille fantôme', ''], ['Les règles des 90° et des 30°', 'Stop'], ['Les règles des 90° et des 30°', 'Roulé'], ['Après une coupe', 'Coulé'], ['Après une coupe', 'Stop'], ['Après une coupe', 'Rétro']])(
      '%s (%s): the red goes in, the cue ball stays on the table',
      (title, label) => {
        const p = play(title, label);
        expect(p.potted('red')).toBe(true);
        expect(p.potted('white')).toBe(false);
      },
    );

    it('straight shots: stop stays near the red, follow goes forward, draw comes back', () => {
      const red = section('Le stop').balls.find((b) => b.type === 'red')!;
      const stop = play('Le stop', 'Stop');
      const follow = play('Le coulé (effet haut)', 'Coulé');
      const draw = play('Le rétro (effet bas)', 'Rétro');
      for (const p of [stop, follow, draw]) {
        expect(p.potted('red')).toBe(true);
        expect(p.potted('white')).toBe(false);
      }
      expect(Math.abs(stop.end('white').y - red.y) * W).toBeLessThan(2 * R);
      expect((follow.end('white').y - red.y) * W).toBeGreaterThan(150);
      expect((red.y - draw.end('white').y) * W).toBeGreaterThan(250);
    });

    it('squirt: with right side the cue ball drifts left (towards y = 0) and still touches the red', () => {
      const plain = play('Mesurer ton propre rejet', 'Sans effet');
      const side = play('Mesurer ton propre rejet', 'Effet à droite');
      const hitPlain = plain.at(plain.firstCushion('white')!.t, 'white');
      const hitSide = side.at(side.firstCushion('white')!.t, 'white');
      expect(Math.abs(hitPlain.y - 0.5) * W).toBeLessThan(5);
      expect((0.5 - hitSide.y) * W).toBeGreaterThan(30);
      expect(play('Ce qu’est le rejet', 'Effet à droite').hits('white', 'red')).toBe(true);
    });

    it('swerve: the cue ball first goes left, then curves back right and hits the red', () => {
      const p = play('La courbe');
      expect(p.at(0.1, 'white').y).toBeLessThan(0.5);
      expect(p.at(0.8, 'white').y).toBeGreaterThan(p.at(0.1, 'white').y);
      expect(p.hits('white', 'red')).toBe(true);
      expect(p.potted('white')).toBe(false);
    });

    it('mirror: the cue ball reaches the yellow off the cushion without touching the black', () => {
      const p = play('Le reflet');
      const cushion = p.firstCushion('white')!;
      const contact = p.r.events.find((e) => e.kind === 'ball')!;
      expect(cushion.t).toBeLessThan(contact.t);
      expect(p.hits('white', 'yellow')).toBe(true);
      expect(p.hits('white', 'black')).toBe(false);
    });

    it('cushion spin: running side comes off longer, reverse side shorter', () => {
      const dist = (label: string) => {
        const p = play('L’effet sur la bande', label);
        const t = p.firstCushion('white')!.t;
        return p.at(t + 0.6, 'white').x;
      };
      expect(dist('Accompagne')).toBeGreaterThan(dist('Sans effet') + 0.03);
      expect(dist('Contraire')).toBeLessThan(dist('Sans effet') - 0.01);
    });

    it('double: the red goes in the middle pocket off the cushion', () => {
      const p = play('Le doublé');
      expect(p.potted('red')).toBe(true);
      expect(p.end('red').x).toBeCloseTo(0.5, 1);
      expect(p.potted('white')).toBe(false);
    });
  });
});
