import { Menu, X } from 'lucide-react';
import { useSettingsStore } from '../stores/useSettingsStore';
import { useBallsStore } from '../stores/useBallsStore';
import { DISCIPLINES } from '../config/constants';
import { vibrate } from '../utils/helpers';
import type { BallColor } from '../config/constants';

interface ToolbarProps {
  onMenuOpen: () => void;
  getPosition: () => { centerX: number; centerY: number };
}

const BALL_GRADIENTS: Record<string, string> = {
  white: 'bg-gradient-to-br from-white to-slate-300',
  red: 'bg-gradient-to-br from-red-500 to-red-900',
  yellow: 'bg-gradient-to-br from-yellow-400 to-yellow-700',
  black: 'bg-gradient-to-br from-slate-700 to-black',
  blue: 'bg-gradient-to-br from-blue-500 to-blue-900',
  pink: 'bg-gradient-to-br from-pink-400 to-pink-800',
  green: 'bg-gradient-to-br from-green-500 to-green-900',
  brown: 'bg-gradient-to-br from-amber-600 to-amber-900',
  purple: 'bg-gradient-to-br from-purple-500 to-purple-900',
  orange: 'bg-gradient-to-br from-orange-400 to-orange-700',
};

export function Toolbar({ onMenuOpen, getPosition }: ToolbarProps) {
  const { discipline, hapticEnabled } = useSettingsStore();
  const { addBall, clearBalls } = useBallsStore();

  const colors = DISCIPLINES[discipline].colors;

  const handleAddBall = (color: BallColor) => {
    if (hapticEnabled) vibrate(5);
    const { centerX, centerY } = getPosition();
    addBall(color, centerX, centerY);
  };

  const handleClear = () => {
    if (hapticEnabled) vibrate([10, 30, 10]);
    clearBalls();
  };

  return (
    <footer className="bg-slate-900/95 backdrop-blur-md border-t border-slate-700 w-full z-30 safe-area-bottom">
      <div className="max-w-3xl mx-auto flex items-center justify-between p-2 sm:p-4 gap-2">
        {/* Menu Button */}
        <button
          onClick={onMenuOpen}
          className="flex-shrink-0 w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center rounded-xl bg-slate-800 border border-slate-700 active:scale-90 transition-transform"
        >
          <Menu size={20} className="sm:w-6 sm:h-6" />
        </button>

        {/* Ball Selector */}
        <div className="flex flex-1 justify-center items-center gap-1.5 sm:gap-3 bg-slate-800/40 p-1.5 rounded-2xl border border-slate-700/50 overflow-x-auto no-scrollbar">
          {colors.map((color) => (
            <button
              key={color}
              onClick={() => handleAddBall(color)}
              className={`flex-shrink-0 w-9 h-9 sm:w-11 sm:h-11 rounded-full shadow-lg ring-1 ring-white/10 active:scale-90 transition-transform ${
                BALL_GRADIENTS[color] || 'bg-slate-400'
              }`}
              aria-label={`Ajouter bille ${color}`}
            />
          ))}
        </div>

        {/* Clear Button */}
        <button
          onClick={handleClear}
          className="flex-shrink-0 w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center rounded-xl bg-slate-800 border border-slate-700 text-red-400 active:scale-90 transition-transform"
        >
          <X size={20} className="sm:w-6 sm:h-6" />
        </button>
      </div>
    </footer>
  );
}
