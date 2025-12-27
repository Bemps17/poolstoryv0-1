import { Menu, X, Undo2, Redo2, Target } from 'lucide-react';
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
  const { discipline, hapticEnabled, showGuides, toggleGuides } = useSettingsStore();
  const { addBall, clearBalls, undo, redo, canUndo, canRedo } = useBallsStore();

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

  const handleUndo = () => {
    if (hapticEnabled) vibrate(3);
    undo();
  };

  const handleRedo = () => {
    if (hapticEnabled) vibrate(3);
    redo();
  };

  const handleToggleGuides = () => {
    if (hapticEnabled) vibrate(3);
    toggleGuides();
  };

  return (
    <footer className="bg-slate-900/95 backdrop-blur-md border-t border-slate-700 w-full z-30 safe-area-bottom">
      <div className="max-w-4xl mx-auto flex items-center justify-between p-2 sm:p-3 gap-1 sm:gap-2">
        {/* Menu Button */}
        <button
          onClick={onMenuOpen}
          className="flex-shrink-0 w-9 h-9 sm:w-11 sm:h-11 flex items-center justify-center rounded-xl bg-slate-800 border border-slate-700 active:scale-90 transition-transform"
          aria-label="Menu"
        >
          <Menu size={18} className="sm:w-5 sm:h-5" />
        </button>

        {/* Undo Button */}
        <button
          onClick={handleUndo}
          disabled={!canUndo()}
          className={`flex-shrink-0 w-9 h-9 sm:w-11 sm:h-11 flex items-center justify-center rounded-xl border active:scale-90 transition-all ${
            canUndo()
              ? 'bg-slate-800 border-slate-700 text-slate-200'
              : 'bg-slate-800/50 border-slate-700/50 text-slate-600'
          }`}
          aria-label="Annuler"
        >
          <Undo2 size={18} className="sm:w-5 sm:h-5" />
        </button>

        {/* Ball Selector */}
        <div className="flex flex-1 justify-center items-center gap-1 sm:gap-2 bg-slate-800/40 p-1 sm:p-1.5 rounded-2xl border border-slate-700/50 overflow-x-auto no-scrollbar">
          {colors.map((color) => (
            <button
              key={color}
              onClick={() => handleAddBall(color)}
              className={`flex-shrink-0 w-8 h-8 sm:w-10 sm:h-10 rounded-full shadow-lg ring-1 ring-white/10 active:scale-90 transition-transform ${
                BALL_GRADIENTS[color] || 'bg-slate-400'
              }`}
              aria-label={`Ajouter bille ${color}`}
            />
          ))}
        </div>

        {/* Redo Button */}
        <button
          onClick={handleRedo}
          disabled={!canRedo()}
          className={`flex-shrink-0 w-9 h-9 sm:w-11 sm:h-11 flex items-center justify-center rounded-xl border active:scale-90 transition-all ${
            canRedo()
              ? 'bg-slate-800 border-slate-700 text-slate-200'
              : 'bg-slate-800/50 border-slate-700/50 text-slate-600'
          }`}
          aria-label="Refaire"
        >
          <Redo2 size={18} className="sm:w-5 sm:h-5" />
        </button>

        {/* Guides Toggle */}
        <button
          onClick={handleToggleGuides}
          className={`flex-shrink-0 w-9 h-9 sm:w-11 sm:h-11 flex items-center justify-center rounded-xl border active:scale-90 transition-all ${
            showGuides
              ? 'bg-[#00a2ff]/20 border-[#00a2ff]/50 text-[#00a2ff]'
              : 'bg-slate-800 border-slate-700 text-slate-400'
          }`}
          aria-label="Afficher guides"
        >
          <Target size={18} className="sm:w-5 sm:h-5" />
        </button>

        {/* Clear Button */}
        <button
          onClick={handleClear}
          className="flex-shrink-0 w-9 h-9 sm:w-11 sm:h-11 flex items-center justify-center rounded-xl bg-slate-800 border border-slate-700 text-red-400 active:scale-90 transition-transform"
          aria-label="Vider la table"
        >
          <X size={18} className="sm:w-5 sm:h-5" />
        </button>
      </div>
    </footer>
  );
}
