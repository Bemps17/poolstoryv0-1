import { Menu, X, Undo2, Redo2, Target, Grid3X3 } from 'lucide-react';
import { useSettingsStore } from '../stores/useSettingsStore';
import { useBallsStore } from '../stores/useBallsStore';
import { vibrate } from '../utils/helpers';
import { BallSelector } from './BallSelector';
import type { BallColor } from '../config/constants';

interface ToolbarProps {
  onMenuOpen: () => void;
  getPosition: () => { centerX: number; centerY: number };
}


export function Toolbar({ onMenuOpen, getPosition }: ToolbarProps) {
  const { hapticEnabled, showGuides, toggleGuides, snapToGrid, toggleSnapToGrid } = useSettingsStore();
  const { addBall, clearBalls, undo, redo, canUndo, canRedo } = useBallsStore();

  const handleAddBall = (color: BallColor) => {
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
      <div className="max-w-4xl mx-auto flex items-center justify-between p-1 sm:p-2 md:p-3 gap-0.5 sm:gap-2">
        {/* Menu Button */}
        <button
          onClick={onMenuOpen}
          className="flex-shrink-0 w-6 h-6 sm:w-8 sm:h-8 md:w-10 md:h-10 flex items-center justify-center rounded-lg sm:rounded-xl bg-slate-800 border border-slate-700 active:scale-90 transition-transform"
          aria-label="Menu"
        >
          <Menu size={12} className="sm:w-4 sm:h-4 md:w-5 md:h-5" />
        </button>

        {/* Undo Button */}
        <button
          onClick={handleUndo}
          disabled={!canUndo()}
          className={`flex-shrink-0 w-6 h-6 sm:w-8 sm:h-8 md:w-10 md:h-10 flex items-center justify-center rounded-lg sm:rounded-xl border active:scale-90 transition-all ${
            canUndo()
              ? 'bg-slate-800 border-slate-700 text-slate-200'
              : 'bg-slate-800/50 border-slate-700/50 text-slate-600'
          }`}
          aria-label="Annuler"
        >
          <Undo2 size={12} className="sm:w-4 sm:h-4 md:w-5 md:h-5" />
        </button>

        {/* Ball Selector with swipe */}
        <BallSelector onAddBall={handleAddBall} hapticEnabled={hapticEnabled} />

        {/* Redo Button */}
        <button
          onClick={handleRedo}
          disabled={!canRedo()}
          className={`flex-shrink-0 w-6 h-6 sm:w-8 sm:h-8 md:w-10 md:h-10 flex items-center justify-center rounded-lg sm:rounded-xl border active:scale-90 transition-all ${
            canRedo()
              ? 'bg-slate-800 border-slate-700 text-slate-200'
              : 'bg-slate-800/50 border-slate-700/50 text-slate-600'
          }`}
          aria-label="Refaire"
        >
          <Redo2 size={12} className="sm:w-4 sm:h-4 md:w-5 md:h-5" />
        </button>

        {/* Guides Toggle */}
        <button
          onClick={handleToggleGuides}
          className={`flex-shrink-0 w-6 h-6 sm:w-8 sm:h-8 md:w-10 md:h-10 flex items-center justify-center rounded-lg sm:rounded-xl border active:scale-90 transition-all ${
            showGuides
              ? 'bg-[#00a2ff]/20 border-[#00a2ff]/50 text-[#00a2ff]'
              : 'bg-slate-800 border-slate-700 text-slate-400'
          }`}
          aria-label="Afficher guides"
        >
          <Target size={12} className="sm:w-4 sm:h-4 md:w-5 md:h-5" />
        </button>

        {/* Snap to Grid Toggle */}
        <button
          onClick={toggleSnapToGrid}
          className={`flex-shrink-0 w-6 h-6 sm:w-8 sm:h-8 md:w-10 md:h-10 flex items-center justify-center rounded-lg sm:rounded-xl border active:scale-90 transition-all ${
            snapToGrid
              ? 'bg-purple-500/20 border-purple-500/50 text-purple-400'
              : 'bg-slate-800 border-slate-700 text-slate-400'
          }`}
          aria-label="Grille magnétique"
        >
          <Grid3X3 size={12} className="sm:w-4 sm:h-4 md:w-5 md:h-5" />
        </button>

        {/* Clear Button */}
        <button
          onClick={handleClear}
          className="flex-shrink-0 w-6 h-6 sm:w-8 sm:h-8 md:w-10 md:h-10 flex items-center justify-center rounded-lg sm:rounded-xl bg-slate-800 border border-slate-700 text-red-400 active:scale-90 transition-transform"
          aria-label="Vider la table"
        >
          <X size={12} className="sm:w-4 sm:h-4 md:w-5 md:h-5" />
        </button>
      </div>
    </footer>
  );
}
