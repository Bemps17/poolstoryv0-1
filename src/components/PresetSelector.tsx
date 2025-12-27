import { Triangle, ChevronDown } from 'lucide-react';
import { useState, useEffect } from 'react';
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
  const [showComingSoon, setShowComingSoon] = useState(false);
  const [isPortrait, setIsPortrait] = useState(window.innerHeight > window.innerWidth);

  useEffect(() => {
    const handleResize = () => {
      setIsPortrait(window.innerHeight > window.innerWidth);
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Pool preset handler
  const handlePoolPreset = (presetKey: PoolPresetKey) => {
    if (hapticEnabled) vibrate(5);
    
    const preset = POOL_PRESETS[presetKey];
    const newBalls: Ball[] = [];
    const uniqueId = crypto.randomUUID();
    
    // Adjust rack position based on orientation
    let startX, startY, cueX, cueY;
    const spacing = 0.045;
    
    if (isPortrait) {
      // Portrait: rack at bottom, cue at top
      startX = 0.5;
      startY = 0.75;
      cueX = 0.5;
      cueY = 0.25;
    } else {
      // Landscape: rack on right, cue on left
      startX = 0.75;
      startY = 0.5;
      cueX = 0.25;
      cueY = 0.5;
    }
    
    let ballIndex = 0;
    const maxRows = 5;
    
    for (let row = 0; row < maxRows; row++) {
      for (let col = 0; col <= row; col++) {
        if (ballIndex < preset.rack.length) {
          const ballDef = preset.rack[ballIndex];
          let x, y;
          
          if (isPortrait) {
            // Portrait: triangle pointing up
            x = startX + (col - row / 2) * spacing;
            y = startY - row * spacing * 0.866;
          } else {
            // Landscape: triangle pointing left (apex on the left)
            // Invert rows to get proper triangle orientation
            const invertedRow = maxRows - 1 - row;
            x = startX - invertedRow * spacing * 0.866;
            y = startY + (col - invertedRow / 2) * spacing;
          }
          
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
    
    newBalls.push({ id: `${uniqueId}-cue`, x: cueX, y: cueY, type: 'white' });
    setBalls(newBalls);
    onSelect?.();
  };

  // Render Ultimate Pool preset and coming soon accordion
  return (
    <div className="space-y-3 mb-2">
      {/* Ultimate Pool Rack - Always visible */}
      <button
        onClick={() => handlePoolPreset('english')}
        className="w-full flex items-center gap-3 p-3 rounded-lg bg-slate-800 hover:bg-slate-700 transition-colors border border-slate-700"
      >
        <Triangle size={18} />
        <div className="text-left flex-1">
          <div className="font-medium">Ultimate Pool</div>
          <div className="text-xs text-slate-400">Rouges vs Jaunes</div>
        </div>
        <span className="text-xs bg-[#00a2ff]/20 text-[#00a2ff] px-2 py-1 rounded">ACTIF</span>
      </button>

      {/* Coming Soon Accordion */}
      <div className="border border-slate-700/50 rounded-lg overflow-hidden">
        <button
          onClick={() => setShowComingSoon(!showComingSoon)}
          className="w-full flex items-center justify-between p-3 bg-slate-800/50 hover:bg-slate-800/70 transition-colors"
        >
          <span className="text-sm font-medium text-slate-300">Bientôt disponible</span>
          <ChevronDown 
            size={16} 
            className={`text-slate-400 transition-transform ${showComingSoon ? 'rotate-180' : ''}`}
          />
        </button>
        
        {showComingSoon && (
          <div className="p-2 space-y-1 bg-slate-900/30 border-t border-slate-700/50">
            <button
              disabled
              className="w-full flex items-center gap-3 p-2 rounded text-slate-500 cursor-not-allowed opacity-60"
            >
              <Triangle size={16} />
              <div className="text-left text-sm">
                <div>8-Ball Américain</div>
                <div className="text-xs">Pool américain classique</div>
              </div>
            </button>
            <button
              disabled
              className="w-full flex items-center gap-3 p-2 rounded text-slate-500 cursor-not-allowed opacity-60"
            >
              <Triangle size={16} />
              <div className="text-left text-sm">
                <div>9-Ball</div>
                <div className="text-xs">Rotation 1-9</div>
              </div>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
