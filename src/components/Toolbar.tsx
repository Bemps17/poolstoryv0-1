import { Menu, Target } from 'lucide-react';
import { useSettingsStore } from '../stores/useSettingsStore';
import { useBallsStore } from '../stores/useBallsStore';
import { DISCIPLINES } from '../config/constants';
import { vibrate } from '../utils/helpers';
import type { BallColor } from '../config/constants';

interface ToolbarProps {
  onMenuOpen: () => void;
  centerX: number;
  centerY: number;
}

const BALL_STYLES: Record<string, string> = {
  white: 'bg-white',
  red: 'bg-red-500',
  yellow: 'bg-yellow-400',
  black: 'bg-slate-900',
  blue: 'bg-blue-600',
  pink: 'bg-pink-500',
  green: 'bg-green-500',
  brown: 'bg-amber-700',
};

export function Toolbar({ onMenuOpen, centerX, centerY }: ToolbarProps) {
  const { discipline, showGuides, toggleGuides, hapticEnabled } = useSettingsStore();
  const { addBall } = useBallsStore();

  const colors = DISCIPLINES[discipline].colors;

  const handleAddBall = (color: BallColor) => {
    if (hapticEnabled) vibrate(5);
    addBall(color, centerX, centerY);
  };

  return (
    <footer className="glass border-t border-white/10 p-4 pb-8 sm:pb-4">
      <div className="max-w-2xl mx-auto flex items-center gap-4">
        <button
          onClick={onMenuOpen}
          className="p-4 rounded-2xl bg-white/5 border border-white/10 active:scale-90 transition-transform hover:bg-white/10"
        >
          <Menu size={24} />
        </button>

        <div className="flex-1 flex items-center justify-center gap-3 bg-black/20 p-2 rounded-3xl border border-white/5 overflow-x-auto no-scrollbar">
          {colors.map((color) => (
            <button
              key={color}
              onClick={() => handleAddBall(color)}
              className={`w-12 h-12 rounded-full shadow-xl active:scale-75 transition-transform flex-shrink-0 border-2 border-white/10 ${
                BALL_STYLES[color] || 'bg-slate-400'
              }`}
              aria-label={`Ajouter bille ${color}`}
            />
          ))}
        </div>

        <button
          onClick={toggleGuides}
          className={`p-4 rounded-2xl border transition-colors ${
            showGuides
              ? 'bg-[#00a2ff]/20 border-[#00a2ff]/50 text-[#00a2ff]'
              : 'bg-white/5 border-white/10 text-slate-400 hover:bg-white/10'
          }`}
        >
          <Target size={24} />
        </button>
      </div>
    </footer>
  );
}
