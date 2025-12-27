import { Triangle } from 'lucide-react';
import { 
  POOL_PRESETS,
  type PoolPresetKey
} from '../config/constants';
import { useBallsStore } from '../stores/useBallsStore';
import { useSettingsStore } from '../stores/useSettingsStore';
import { vibrate } from '../utils/helpers';
import type { Ball } from '../types';

interface PresetSelectorProps {
  onSelect?: () => void;
}

export function PresetSelector({ onSelect }: PresetSelectorProps) {
  const { setBalls } = useBallsStore();
  const { hapticEnabled } = useSettingsStore();

  // Pool preset handler
  const handlePoolPreset = (presetKey: PoolPresetKey) => {
    if (hapticEnabled) vibrate(5);
    
    const preset = POOL_PRESETS[presetKey];
    const newBalls: Ball[] = [];
    const uniqueId = crypto.randomUUID();
    
    const startX = 0.7;
    const startY = 0.5;
    const spacing = 0.045;
    
    let ballIndex = 0;
    for (let row = 0; row < 5; row++) {
      for (let col = 0; col <= row; col++) {
        if (ballIndex < preset.rack.length) {
          const ballDef = preset.rack[ballIndex];
          const x = startX - row * spacing * 0.866;
          const y = startY + (col - row / 2) * spacing;
          
          const ball: Ball = {
            id: `${uniqueId}-pool-${ballIndex}`,
            x, y,
            type: ballDef.color,
            row, col
          };
          
          if ('number' in ballDef && ballDef.number !== undefined) {
            ball.number = ballDef.number;
          }
          
          newBalls.push(ball);
          ballIndex++;
        }
      }
    }
    
    newBalls.push({ id: `${uniqueId}-cue`, x: 0.25, y: 0.5, type: 'white' });
    setBalls(newBalls);
    onSelect?.();
  };

  // Render based on discipline
  // Always show Ultimate Pool presets
  return (
    <div className="space-y-2 mb-2">
      {(Object.keys(POOL_PRESETS) as PoolPresetKey[]).map((key) => (
        <button
          key={key}
          onClick={() => handlePoolPreset(key)}
          className="w-full flex items-center gap-3 p-3 rounded-lg bg-slate-800 hover:bg-slate-700 transition-colors border border-slate-700"
        >
          <Triangle size={18} />
          <div className="text-left">
            <div className="font-medium">{POOL_PRESETS[key].name}</div>
            <div className="text-xs text-slate-400">{POOL_PRESETS[key].description}</div>
          </div>
        </button>
      ))}
    </div>
  );
}
