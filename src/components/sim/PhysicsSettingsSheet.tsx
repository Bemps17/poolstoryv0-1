import { useState } from 'react';
import { ChevronDown, RotateCcw } from 'lucide-react';
import { Sheet } from '../ui/Sheet';
import { usePhysicsStore, EXPERT_SPECS, SIMPLE_SPECS, DEFAULT_PARAMS, type TunableSpec } from '../../stores/usePhysicsStore';

const decimals = (step: number) => Math.max(0, -Math.floor(Math.log10(step)));
const fmt = (v: number, step: number) => v.toFixed(decimals(step)).replace('.', ',');

interface SliderProps {
  spec: TunableSpec;
  invert?: boolean;
  left?: string;
  right?: string;
  showValue?: boolean;
}

/** One coefficient. With `invert`, the slider's right end is the coefficient's lowest value. */
function CoefficientSlider({ spec, invert, left, right, showValue }: SliderProps) {
  const value = usePhysicsStore((s) => s.overrides[spec.key] ?? DEFAULT_PARAMS[spec.key]);
  const changed = usePhysicsStore((s) => spec.key in s.overrides);
  const set = usePhysicsStore((s) => s.set);
  const toSlider = (v: number) => (invert ? spec.min + spec.max - v : v);
  const id = `coef-${spec.key}-${showValue ? 'x' : 's'}`;

  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-baseline justify-between gap-2">
        <label htmlFor={id} className="text-[15px] font-semibold">
          {spec.label}
          {changed && <span className="ml-2 text-xs font-medium text-brass">modifié</span>}
        </label>
        {showValue && (
          <span className="shrink-0 tabular-nums text-sm text-muted">
            {fmt(value, spec.step)}
            {spec.unit ? ` ${spec.unit}` : ''}
          </span>
        )}
      </div>
      <input
        id={id}
        type="range"
        min={spec.min}
        max={spec.max}
        step={spec.step}
        value={toSlider(value)}
        onChange={(e) => set(spec.key, Number(toSlider(Number(e.target.value)).toFixed(6)))}
        className="h-8 accent-[var(--color-accent)]"
      />
      {left && right ? (
        <div className="flex justify-between text-xs text-muted">
          <span>{left}</span>
          <button type="button" onClick={() => set(spec.key, DEFAULT_PARAMS[spec.key])} className="text-faint underline-offset-2 hover:underline">
            normal : {fmt(DEFAULT_PARAMS[spec.key], spec.step)}
          </button>
          <span>{right}</span>
        </div>
      ) : (
        <p className="text-xs leading-snug text-muted">
          {spec.hint} Par défaut : {fmt(DEFAULT_PARAMS[spec.key], spec.step)}.
        </p>
      )}
    </div>
  );
}

interface PhysicsSettingsSheetProps {
  open: boolean;
  onClose: () => void;
}

/**
 * The engine's coefficients: a few sliders in plain words, then every value for the experts.
 * Changes apply at once to the predicted path, the simulator and the tutorials' shots.
 */
export function PhysicsSettingsSheet({ open, onClose }: PhysicsSettingsSheetProps) {
  const changedCount = usePhysicsStore((s) => Object.keys(s.overrides).length);
  const reset = usePhysicsStore((s) => s.reset);
  const [experts, setExperts] = useState(false);

  return (
    <Sheet open={open} title="Réglages du moteur" onClose={onClose}>
      <div className="flex flex-col gap-5">
        <p className="text-sm leading-snug text-muted">
          Ajuste le moteur à ta table. Les changements s’appliquent tout de suite : trajectoire prévue, simulateur et coups des tutoriels.
        </p>
        {SIMPLE_SPECS.map((s) => (
          <CoefficientSlider key={s.key} spec={s} invert={s.invert} left={s.left} right={s.right} />
        ))}

        <button
          type="button"
          onClick={() => setExperts((v) => !v)}
          aria-expanded={experts}
          className="flex h-11 items-center justify-between rounded-xl bg-surface-2 px-4 text-[15px] font-medium"
        >
          Experts : toutes les valeurs
          <ChevronDown size={18} className={`transition-transform ${experts ? 'rotate-180' : ''}`} aria-hidden="true" />
        </button>
        {experts && (
          <div className="flex flex-col gap-5">
            {EXPERT_SPECS.map((s) => (
              <CoefficientSlider key={s.key} spec={s} showValue />
            ))}
          </div>
        )}

        <button
          type="button"
          disabled={changedCount === 0}
          onClick={reset}
          className="flex h-12 items-center justify-center gap-2 rounded-xl bg-surface-2 font-medium text-ink transition-transform active:scale-95 disabled:opacity-40"
        >
          <RotateCcw size={18} aria-hidden="true" /> Valeurs par défaut
          {changedCount > 0 && <span className="text-muted">({changedCount} modifiée{changedCount > 1 ? 's' : ''})</span>}
        </button>
      </div>
    </Sheet>
  );
}
