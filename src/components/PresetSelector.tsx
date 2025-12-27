import { Triangle, Circle } from 'lucide-react';
import { 
  POOL_PRESETS, 
  SNOOKER_PRESETS, 
  CAROM_PRESETS,
  type PoolPresetKey,
  type SnookerPresetKey,
  type CaromPresetKey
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
  const { discipline, hapticEnabled } = useSettingsStore();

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

  // Snooker preset handler
  const handleSnookerPreset = (presetKey: SnookerPresetKey) => {
    if (hapticEnabled) vibrate(5);
    
    const preset = SNOOKER_PRESETS[presetKey];
    const newBalls: Ball[] = [];
    const uniqueId = crypto.randomUUID();
    
    // Count red balls for triangle
    const redBalls = preset.balls.filter(b => b.color === 'red');
    const coloredBalls = preset.balls.filter(b => b.color !== 'red');
    
    // Red balls in triangle near black spot
    const rows = redBalls.length === 15 ? 5 : 3;
    const spacing = 0.035;
    let ballIndex = 0;
    
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col <= row; col++) {
        if (ballIndex < redBalls.length) {
          newBalls.push({
            id: `${uniqueId}-red-${ballIndex}`,
            x: 0.73 - row * spacing * 0.866,
            y: 0.5 + (col - row / 2) * spacing,
            type: 'red'
          });
          ballIndex++;
        }
      }
    }
    
    // Colored balls on spots
    const spots: Record<string, { x: number; y: number }> = {
      'D-left': { x: 0.22, y: 0.35 },
      'D-right': { x: 0.22, y: 0.65 },
      'D-center': { x: 0.22, y: 0.5 },
      'center': { x: 0.5, y: 0.5 },
      'pink': { x: 0.67, y: 0.5 },
      'black': { x: 0.85, y: 0.5 },
    };
    
    coloredBalls.forEach((ball, i) => {
      const spot = 'spot' in ball ? spots[ball.spot as string] : { x: 0.5, y: 0.5 };
      newBalls.push({
        id: `${uniqueId}-color-${i}`,
        x: spot?.x ?? 0.5,
        y: spot?.y ?? 0.5,
        type: ball.color
      });
    });
    
    // Cue ball in D
    newBalls.push({ id: `${uniqueId}-cue`, x: 0.18, y: 0.5, type: 'white' });
    setBalls(newBalls);
    onSelect?.();
  };

  // Carambole preset handler
  const handleCaromPreset = () => {
    if (hapticEnabled) vibrate(5);
    
    const uniqueId = crypto.randomUUID();
    const newBalls: Ball[] = [
      { id: `${uniqueId}-white`, x: 0.25, y: 0.35, type: 'white' },
      { id: `${uniqueId}-yellow`, x: 0.25, y: 0.65, type: 'yellow' },
      { id: `${uniqueId}-red`, x: 0.75, y: 0.5, type: 'red' },
    ];
    
    setBalls(newBalls);
    onSelect?.();
  };

  // Render based on discipline
  if (discipline === 'pool') {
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

  if (discipline === 'snooker') {
    return (
      <div className="space-y-2 mb-2">
        {(Object.keys(SNOOKER_PRESETS) as SnookerPresetKey[]).map((key) => (
          <button
            key={key}
            onClick={() => handleSnookerPreset(key)}
            className="w-full flex items-center gap-3 p-3 rounded-lg bg-slate-800 hover:bg-slate-700 transition-colors border border-slate-700"
          >
            <Triangle size={18} />
            <div className="text-left">
              <div className="font-medium">{SNOOKER_PRESETS[key].name}</div>
              <div className="text-xs text-slate-400">{SNOOKER_PRESETS[key].description}</div>
            </div>
          </button>
        ))}
      </div>
    );
  }

  if (discipline === 'carom') {
    return (
      <div className="space-y-2 mb-2">
        {(Object.keys(CAROM_PRESETS) as CaromPresetKey[]).map((key) => (
          <button
            key={key}
            onClick={() => handleCaromPreset()}
            className="w-full flex items-center gap-3 p-3 rounded-lg bg-slate-800 hover:bg-slate-700 transition-colors border border-slate-700"
          >
            <Circle size={18} />
            <div className="text-left">
              <div className="font-medium">{CAROM_PRESETS[key].name}</div>
              <div className="text-xs text-slate-400">{CAROM_PRESETS[key].description}</div>
            </div>
          </button>
        ))}
      </div>
    );
  }

  return null;
}
