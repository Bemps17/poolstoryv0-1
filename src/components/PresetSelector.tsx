import { Triangle } from 'lucide-react';
import { POOL_PRESETS, type PoolPresetKey } from '../config/constants';
import { useBallsStore } from '../stores/useBallsStore';
import { useSettingsStore } from '../stores/useSettingsStore';
import { vibrate } from '../utils/helpers';
import type { Ball } from '../types';

interface PresetSelectorProps {
  onSelect?: () => void;
}

export function PresetSelector({ onSelect }: PresetSelectorProps) {
  const { setBalls } = useBallsStore();
  const { discipline, hapticEnabled } = useSettingsStore();

  const handleSetPreset = (presetKey: PoolPresetKey) => {
    if (discipline !== 'pool') return;
    
    if (hapticEnabled) vibrate(5);
    
    const preset = POOL_PRESETS[presetKey];
    const newBalls: Ball[] = [];
    const uniqueId = crypto.randomUUID(); // Generate unique ID for this preset application
    
    // Generate triangle rack for pool
    const startX = 0.7; // 70% from left
    const startY = 0.5; // Center vertically
    const spacing = 1.05; // Slight overlap for tight rack
    
    let ballIndex = 0;
    for (let row = 0; row < 5; row++) {
      for (let col = 0; col <= row; col++) {
        if (ballIndex < preset.rack.length) {
          const ballDef = preset.rack[ballIndex];
          const x = startX + row * spacing * 0.866; // cos(60°) ≈ 0.866
          const y = startY + (col - row / 2) * spacing;
          
          const ball: Ball = {
            id: `${uniqueId}-${presetKey}-${ballIndex}`,
            x,
            y,
            type: ballDef.color,
            row,
            col
          };
          
          if ('number' in ballDef && ballDef.number !== undefined) {
            ball.number = ballDef.number;
          }
          
          newBalls.push(ball);
          ballIndex++;
        }
      }
    }
    
    // Add cue ball
    newBalls.push({
      id: 'cue-ball',
      x: 0.3,
      y: 0.5,
      type: 'white'
    });
    
    setBalls(newBalls);
    onSelect?.();
  };

  if (discipline !== 'pool') {
    return null;
  }

  return (
    <div className="space-y-2">
      {(Object.keys(POOL_PRESETS) as PoolPresetKey[]).map((key) => (
        <button
          key={key}
          onClick={() => handleSetPreset(key)}
          className="w-full flex items-center justify-between p-3 rounded-lg bg-slate-800 hover:bg-slate-700 transition-colors border border-slate-700"
        >
          <div className="flex items-center gap-3">
            <Triangle size={18} />
            <div className="text-left">
              <div className="font-medium">{POOL_PRESETS[key].name}</div>
              <div className="text-xs text-slate-400">{POOL_PRESETS[key].description}</div>
            </div>
          </div>
        </button>
      ))}
    </div>
  );
}
