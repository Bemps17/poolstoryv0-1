import { Triangle, ChevronDown } from 'lucide-react';
import { useState } from 'react';

export function PresetSelector() {
  const [showComingSoon, setShowComingSoon] = useState(false);

  // All presets are coming soon for now
  return (
    <div className="space-y-3 mb-2">
      {/* Coming Soon Accordion - All presets */}
      <div className="border border-slate-700/50 rounded-lg overflow-hidden">
        <button
          onClick={() => setShowComingSoon(!showComingSoon)}
          className="w-full flex items-center justify-between p-3 bg-slate-800/50 hover:bg-slate-800/70 transition-colors"
        >
          <span className="text-sm font-medium text-slate-300">Racks prédéfinis</span>
          <div className="flex items-center gap-2">
            <span className="text-xs bg-slate-700/50 text-slate-400 px-2 py-1 rounded">Bientôt</span>
            <ChevronDown 
              size={16} 
              className={`text-slate-400 transition-transform ${showComingSoon ? 'rotate-180' : ''}`}
            />
          </div>
        </button>
        
        {showComingSoon && (
          <div className="p-2 space-y-1 bg-slate-900/30 border-t border-slate-700/50">
            <button
              disabled
              className="w-full flex items-center gap-3 p-2 rounded text-slate-500 cursor-not-allowed opacity-60"
            >
              <Triangle size={16} />
              <div className="text-left text-sm">
                <div>Ultimate Pool</div>
                <div className="text-xs">Rouges vs Jaunes</div>
              </div>
            </button>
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
