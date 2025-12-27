import { Menu, Undo2, Redo2 } from 'lucide-react';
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
  const { hapticEnabled } = useSettingsStore();
  const { addBall, undo, redo, canUndo, canRedo } = useBallsStore();

  const handleAddBall = (color: BallColor) => {
    const { centerX, centerY } = getPosition();
    addBall(color, centerX, centerY);
  };

  const handleUndo = () => {
    if (hapticEnabled) vibrate(3);
    undo();
  };

  const handleRedo = () => {
    if (hapticEnabled) vibrate(3);
    redo();
  };

  return (
    <footer className="bg-slate-900/95 backdrop-blur-md border-t border-slate-700 w-full z-30 safe-area-bottom">
      <div className="w-full flex items-center justify-between px-1 py-1.5 xs:px-1.5 xs:py-2 sm:px-2 sm:py-3 md:px-3 md:py-4 gap-1 xs:gap-2 sm:gap-3">
        {/* Menu Button */}
        <button
          onClick={onMenuOpen}
          className="flex-shrink-0 w-9 h-9 xs:w-10 xs:h-10 sm:w-11 sm:h-11 md:w-12 md:h-12 flex items-center justify-center rounded-lg bg-slate-800 border border-slate-700 active:scale-90 transition-transform"
          aria-label="Menu"
        >
          <Menu size={16} className="xs:w-4 xs:h-4 sm:w-5 sm:h-5 md:w-5 md:h-5" />
        </button>

        {/* Undo Button */}
        <button
          onClick={handleUndo}
          disabled={!canUndo()}
          className={`flex-shrink-0 w-9 h-9 xs:w-10 xs:h-10 sm:w-11 sm:h-11 md:w-12 md:h-12 flex items-center justify-center rounded-lg border active:scale-90 transition-all ${
            canUndo()
              ? 'bg-slate-800 border-slate-700 text-slate-200'
              : 'bg-slate-800/50 border-slate-700/50 text-slate-600'
          }`}
          aria-label="Annuler"
        >
          <Undo2 size={16} className="xs:w-4 xs:h-4 sm:w-5 sm:h-5 md:w-5 md:h-5" />
        </button>

        {/* Ball Selector with swipe */}
        <BallSelector onAddBall={handleAddBall} hapticEnabled={hapticEnabled} />

        {/* Redo Button */}
        <button
          onClick={handleRedo}
          disabled={!canRedo()}
          className={`flex-shrink-0 w-9 h-9 xs:w-10 xs:h-10 sm:w-11 sm:h-11 md:w-12 md:h-12 flex items-center justify-center rounded-lg border active:scale-90 transition-all ${
            canRedo()
              ? 'bg-slate-800 border-slate-700 text-slate-200'
              : 'bg-slate-800/50 border-slate-700/50 text-slate-600'
          }`}
          aria-label="Refaire"
        >
          <Redo2 size={16} className="xs:w-4 xs:h-4 sm:w-5 sm:h-5 md:w-5 md:h-5" />
        </button>
      </div>
    </footer>
  );
}
