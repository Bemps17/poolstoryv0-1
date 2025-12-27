import { Triangle, ChevronDown } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useBallsStore } from '../stores/useBallsStore';
import { useSettingsStore } from '../stores/useSettingsStore';
import { vibrate } from '../utils/helpers';
import { generateRackPositions } from '../rules/ultimatePoolConfig';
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

  // Ultimate Pool preset handler using rules config
  const handleUltimatePoolPreset = () => {
    if (hapticEnabled) vibrate(5);
    
    const uniqueId = crypto.randomUUID();
    const { balls, cue } = generateRackPositions(isPortrait);
    
    const newBalls: Ball[] = balls.map((ball, index) => ({
      id: `${uniqueId}-ball-${index}`,
      x: ball.x,
      y: ball.y,
      type: ball.color,
      row: Math.floor((-1 + Math.sqrt(1 + 8 * index)) / 2),
      col: index - (Math.floor((-1 + Math.sqrt(1 + 8 * index)) / 2) * (Math.floor((-1 + Math.sqrt(1 + 8 * index)) / 2) + 1)) / 2,
    }));
    
    // Add cue ball
    newBalls.push({ 
      id: `${uniqueId}-cue`, 
      x: cue.x, 
      y: cue.y, 
      type: 'white' 
    });
    
    setBalls(newBalls);
    onSelect?.();
  };

  // Render Ultimate Pool preset and coming soon accordion
  return (
    <div className="space-y-3 mb-2">
      {/* Ultimate Pool Rack - Always visible */}
      <button
        onClick={handleUltimatePoolPreset}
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
