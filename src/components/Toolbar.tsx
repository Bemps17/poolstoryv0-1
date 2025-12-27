import { Menu, Undo2, Redo, Maximize2 } from 'lucide-react';
import { useSettingsStore } from '../stores/useSettingsStore';
import { useBallsStore } from '../stores/useBallsStore';
import { useFullscreen } from '../hooks/useFullscreen';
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
  const { isFullscreen, isSupported, toggle } = useFullscreen();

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

  const handleFullscreen = () => {
    if (hapticEnabled) vibrate(5);
    toggle();
  };

  return (
    <footer className="bg-slate-900/95 backdrop-blur-md border-t border-slate-700 w-full z-30 safe-area-bottom">
      <div className="w-full flex items-center justify-between px-1 py-1.5 xs:px-1.5 xs:py-2 sm:px-2 sm:py-3 md:px-3 md:py-4 gap-1 xs:gap-2 sm:gap-3">
        {/* Menu Button */}
        <button
          onClick={onMenuOpen}
          className="flex-shrink-0 w-11 h-11 xs:w-12 xs:h-12 sm:w-12 sm:h-12 md:w-12 md:h-12 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg bg-slate-800 border border-slate-700 active:scale-95 transition-transform focus:outline-none focus:ring-2 focus:ring-blue-500/50"
          aria-label="Ouvrir le menu"
        >
          <Menu size={20} className="xs:w-5 xs:h-5 sm:w-5 sm:h-5 md:w-5 md:h-5" />
        </button>

        {/* Undo Button */}
        <button
          onClick={handleUndo}
          disabled={!canUndo()}
          aria-label="Annuler"
          className={`flex-shrink-0 w-11 h-11 xs:w-12 xs:h-12 sm:w-12 sm:h-12 md:w-12 md:h-12 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg border active:scale-95 transition-all focus:outline-none focus:ring-2 focus:ring-blue-500/50 ${
            canUndo()
              ? 'bg-slate-800 border-slate-700 text-slate-200'
              : 'bg-slate-800/50 border-slate-700/50 text-slate-600'
          }`}
          >
          <Undo2 size={20} className="xs:w-5 xs:h-5 sm:w-5 sm:h-5 md:w-5 md:h-5" />
        </button>

        {/* Ball Selector with swipe */}
        <BallSelector onAddBall={handleAddBall} hapticEnabled={hapticEnabled} />

        {/* Redo Button */}
        <button
          onClick={handleRedo}
          disabled={!canRedo()}
          aria-label="Refaire"
          className={`flex-shrink-0 w-11 h-11 xs:w-12 xs:h-12 sm:w-12 sm:h-12 md:w-12 md:h-12 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg border active:scale-95 transition-all focus:outline-none focus:ring-2 focus:ring-blue-500/50 ${
            canRedo()
              ? 'bg-slate-800 border-slate-700 text-slate-200'
              : 'bg-slate-800/50 border-slate-700/50 text-slate-600'
          }`}
        >
          <Redo size={20} className="xs:w-5 xs:h-5 sm:w-5 sm:h-5 md:w-5 md:h-5" />
        </button>

        {/* Fullscreen Button - seulement si supporté */}
        {isSupported && (
          <button
            onClick={handleFullscreen}
            aria-label={isFullscreen ? "Quitter le plein écran" : "Plein écran"}
            className={`flex-shrink-0 w-11 h-11 xs:w-12 xs:h-12 sm:w-12 sm:h-12 md:w-12 md:h-12 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg border active:scale-95 transition-all focus:outline-none focus:ring-2 focus:ring-blue-500/50 ${
              isFullscreen
                ? 'bg-blue-500/20 border-blue-500/50 text-blue-400'
                : 'bg-slate-800 border-slate-700 text-slate-200 hover:bg-slate-700'
            }`}
          >
            <Maximize2 size={20} className="xs:w-5 xs:h-5 sm:w-5 sm:h-5 md:w-5 md:h-5" />
          </button>
        )}
      </div>
    </footer>
  );
}
