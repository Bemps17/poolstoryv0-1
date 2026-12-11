import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { paramsFor, type PhysicsParams } from '../physics/params';

/** Coefficients the player may change. Sizes and masses come from the table and are not tunable. */
export type TunableKey = 'muSlide' | 'muRoll' | 'muSpin' | 'eBall' | 'throwScale' | 'eCushion' | 'muCushion' | 'endMassRatio';

export interface TunableSpec {
  key: TunableKey;
  label: string;
  /** What changes on the table when the value goes up. */
  hint: string;
  min: number;
  max: number;
  step: number;
  unit?: string;
}

/** Every tunable coefficient, for the « Experts » section. */
export const EXPERT_SPECS: TunableSpec[] = [
  { key: 'muSlide', label: 'Frottement de glisse', hint: 'Plus haut : la bille glissante se met à rouler plus vite (l’effet s’use plus tôt).', min: 0.05, max: 0.4, step: 0.01 },
  { key: 'muRoll', label: 'Résistance au roulement', hint: 'Plus haut : tapis plus lent, les billes s’arrêtent plus tôt.', min: 0.004, max: 0.03, step: 0.001 },
  { key: 'muSpin', label: 'Frottement de rotation sur place', hint: 'Plus haut : l’effet latéral s’use plus vite.', min: 0.1, max: 1, step: 0.01, unit: '× rayon' },
  { key: 'eBall', label: 'Restitution bille-bille', hint: 'Plus haut : choc plus élastique, la bille touchée part plus vite.', min: 0.85, max: 1, step: 0.005 },
  { key: 'throwScale', label: 'Effet de jet (friction bille-bille)', hint: 'Plus haut : la bille touchée est davantage déviée par le frottement (jet).', min: 0, max: 2, step: 0.05, unit: '×' },
  { key: 'eCushion', label: 'Restitution des bandes', hint: 'Plus haut : les billes repartent plus vite des bandes.', min: 0.6, max: 0.98, step: 0.01 },
  { key: 'muCushion', label: 'Adhérence des bandes', hint: 'Plus haut : l’effet modifie davantage l’angle de sortie.', min: 0.05, max: 0.4, step: 0.01 },
  { key: 'endMassRatio', label: 'Rapport masse bille / bout de flèche', hint: 'Plus haut : flèche plus légère, moins de rejet (« faible déviation »).', min: 8, max: 60, step: 1 },
];

/** The few sliders most players need, in plain words. `invert`: the slider's right end is the low value. */
export const SIMPLE_SPECS: (TunableSpec & { left: string; right: string; invert?: boolean })[] = [
  { ...EXPERT_SPECS[1], label: 'Vitesse du tapis', left: 'Lent', right: 'Rapide', invert: true },
  { ...EXPERT_SPECS[5], label: 'Rebond des bandes', left: 'Mou', right: 'Vif' },
  { ...EXPERT_SPECS[6], label: 'Adhérence des bandes', left: 'Glissante', right: 'Accrocheuse' },
  { ...EXPERT_SPECS[4], label: 'Effet de jet', left: 'Aucun', right: 'Fort' },
  { ...EXPERT_SPECS[7], label: 'Rejet de la queue', left: 'Fort', right: 'Faible' },
];

export const DEFAULT_PARAMS: PhysicsParams = paramsFor();

interface PhysicsState {
  /** Only the values the player changed. */
  overrides: Partial<Record<TunableKey, number>>;
  set: (key: TunableKey, value: number) => void;
  reset: () => void;
}

export const usePhysicsStore = create<PhysicsState>()(
  persist(
    (set) => ({
      overrides: {},
      set: (key, value) =>
        set((s) => {
          const overrides = { ...s.overrides };
          if (Math.abs(value - DEFAULT_PARAMS[key]) < 1e-9) delete overrides[key];
          else overrides[key] = value;
          return { overrides };
        }),
      reset: () => set({ overrides: {} }),
    }),
    { name: 'poolstory-physics', version: 1 },
  ),
);

/** The engine's parameters: the table's values, with the player's changes. */
export function currentParams(): PhysicsParams {
  return { ...DEFAULT_PARAMS, ...usePhysicsStore.getState().overrides };
}
