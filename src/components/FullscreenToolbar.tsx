import { motion, AnimatePresence } from 'framer-motion';
import { 
  Maximize2, 
  Minimize2, 
  Camera, 
  Settings,
  Grid3X3,
  Circle
} from 'lucide-react';
import { useCallback } from 'react';

interface FullscreenToolbarProps {
  isVisible: boolean;
  onToggleFullscreen: () => void;
  onToggleSettings?: () => void;
  onScreenshot?: () => void;
  onToggleGrid?: () => void;
  onToggleGuides?: () => void;
  isFullscreen: boolean;
}

export function FullscreenToolbar({
  isVisible,
  onToggleFullscreen,
  onToggleSettings,
  onScreenshot,
  onToggleGrid,
  onToggleGuides,
  isFullscreen
}: FullscreenToolbarProps) {
  const handleScreenshot = useCallback(() => {
    onScreenshot?.();
  }, [onScreenshot]);

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          className="fixed top-4 right-4 z-50 flex items-center gap-2 p-2 bg-slate-900/90 backdrop-blur-md rounded-lg border border-slate-700/50"
        >
          {/* Fullscreen toggle */}
          <button
            onClick={onToggleFullscreen}
            className="p-2 rounded-lg hover:bg-slate-800/50 transition-colors group"
            title={isFullscreen ? "Quitter le plein écran (F11)" : "Plein écran (F11)"}
          >
            {isFullscreen ? (
              <Minimize2 size={18} className="text-slate-300 group-hover:text-white" />
            ) : (
              <Maximize2 size={18} className="text-slate-300 group-hover:text-white" />
            )}
          </button>

          {/* Separator */}
          <div className="w-px h-6 bg-slate-700" />

          {/* Grid toggle */}
          {onToggleGrid && (
            <button
              onClick={onToggleGrid}
              className="p-2 rounded-lg hover:bg-slate-800/50 transition-colors group"
              title="Grille (G)"
            >
              <Grid3X3 size={18} className="text-slate-300 group-hover:text-white" />
            </button>
          )}

          {/* Guides toggle */}
          {onToggleGuides && (
            <button
              onClick={onToggleGuides}
              className="p-2 rounded-lg hover:bg-slate-800/50 transition-colors group"
              title="Guides (L)"
            >
              <Circle size={18} className="text-slate-300 group-hover:text-white" />
            </button>
          )}

          {/* Separator */}
          <div className="w-px h-6 bg-slate-700" />

          {/* Screenshot */}
          {onScreenshot && (
            <button
              onClick={handleScreenshot}
              className="p-2 rounded-lg hover:bg-slate-800/50 transition-colors group"
              title="Capture d'écran (P)"
            >
              <Camera size={18} className="text-slate-300 group-hover:text-white" />
            </button>
          )}

          {/* Settings */}
          {onToggleSettings && (
            <button
              onClick={onToggleSettings}
              className="p-2 rounded-lg hover:bg-slate-800/50 transition-colors group"
              title="Paramètres"
            >
              <Settings size={18} className="text-slate-300 group-hover:text-white" />
            </button>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
