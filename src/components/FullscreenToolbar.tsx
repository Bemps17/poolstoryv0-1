import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Minimize, RotateCcw, Camera, Settings, Trash2, Sun, Moon, Monitor } from 'lucide-react';
import { useFullscreen } from '../hooks/useFullscreen';
import { useSettingsStore } from '../stores/useSettingsStore';
import { useBallsStore } from '../stores/useBallsStore';
import { vibrate } from '../utils/helpers';

interface FullscreenToolbarProps {
  onScreenshot?: (share?: boolean) => void;
  onToggleSidebar?: () => void;
  showSidebar?: boolean;
}

export const FullscreenToolbar: React.FC<FullscreenToolbarProps> = ({
  onScreenshot,
  onToggleSidebar,
  showSidebar = true
}) => {
  const { isFullscreen, exit } = useFullscreen();
  const { theme, setTheme, autoTheme, toggleAutoTheme, hapticEnabled } = useSettingsStore();
  const { clearBalls } = useBallsStore();
  const [isVisible, setIsVisible] = useState(true);
  const [isExpanded, setIsExpanded] = useState(false);

  // Auto-hide après 3 secondes d'inactivité
  useEffect(() => {
    if (!isFullscreen) return;

    let timeoutId: number;

    const resetTimer = () => {
      setIsVisible(true);
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => {
        setIsVisible(false);
      }, 3000);
    };

    // Écouter les mouvements de la souris
    const handleMouseMove = () => {
      resetTimer();
    };

    // Initialiser le timer
    resetTimer();

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('touchstart', resetTimer);

    return () => {
      clearTimeout(timeoutId);
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('touchstart', resetTimer);
    };
  }, [isFullscreen]);

  const handleExit = () => {
    if (hapticEnabled) vibrate(5);
    exit();
  };

  const handleClear = () => {
    if (hapticEnabled) vibrate(10);
    clearBalls();
  };

  const handleScreenshot = (share = false) => {
    if (hapticEnabled) vibrate(5);
    onScreenshot?.(share);
  };

  const handleToggleTheme = () => {
    if (hapticEnabled) vibrate(5);
    const themes: ('light' | 'tv' | 'classic' | 'neon' | 'standard')[] = ['standard', 'light', 'tv', 'classic', 'neon'];
    const currentIndex = Math.max(0, themes.indexOf(theme as 'light' | 'tv' | 'classic' | 'neon' | 'standard'));
    const nextIndex = (currentIndex + 1) % themes.length;
    setTheme(themes[nextIndex]);
  };

  if (!isFullscreen) return null;

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          className="fixed top-4 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2"
        >
          <div className="bg-slate-900/95 backdrop-blur-md border border-slate-700/50 rounded-2xl px-4 py-3 shadow-2xl">
            <div className="flex items-center gap-2">
              {/* Bouton principal - Sortir du plein écran */}
              <button
                onClick={handleExit}
                className="p-2.5 rounded-xl bg-red-500/20 hover:bg-red-500/30 text-red-400 transition-all"
                title="Quitter le plein écran (F11)"
              >
                <Minimize size={20} />
              </button>

              {/* Séparateur */}
              <div className="w-px h-8 bg-slate-700/50" />

              {/* Actions rapides */}
              <div className="flex items-center gap-1">
                <button
                  onClick={handleClear}
                  className="p-2 rounded-lg hover:bg-slate-800/50 text-slate-400 transition-all"
                  title="Vider la table"
                >
                  <Trash2 size={18} />
                </button>
                
                <button
                  onClick={() => handleScreenshot()}
                  className="p-2 rounded-lg hover:bg-slate-800/50 text-slate-400 transition-all"
                  title="Capturer l'écran"
                >
                  <Camera size={18} />
                </button>

                <button
                  onClick={handleToggleTheme}
                  className="p-2 rounded-lg hover:bg-slate-800/50 text-slate-400 transition-all"
                  title={`Thème: ${theme} (auto: ${autoTheme ? 'on' : 'off'})`}
                >
                  {theme === 'light' ? <Sun size={18} /> : <Moon size={18} />}
                </button>

                {/* Bouton expand pour plus d'options */}
                <button
                  onClick={() => setIsExpanded(!isExpanded)}
                  className={`p-2 rounded-lg transition-all ${
                    isExpanded ? 'bg-slate-800/50 text-blue-400' : 'hover:bg-slate-800/50 text-slate-400'
                  }`}
                  title="Plus d'options"
                >
                  <Settings size={18} />
                </button>
              </div>

              {/* Options étendues */}
              <AnimatePresence>
                {isExpanded && (
                  <motion.div
                    initial={{ opacity: 0, width: 0 }}
                    animate={{ opacity: 1, width: 'auto' }}
                    exit={{ opacity: 0, width: 0 }}
                    className="flex items-center gap-1 overflow-hidden"
                  >
                    <div className="w-px h-8 bg-slate-700/50" />
                    
                    <button
                      onClick={() => onToggleSidebar?.()}
                      className="p-2 rounded-lg hover:bg-slate-800/50 text-slate-400 transition-all"
                      title={showSidebar ? 'Masquer la barre latérale' : 'Afficher la barre latérale'}
                    >
                      <RotateCcw size={18} />
                    </button>

                    <button
                      onClick={toggleAutoTheme}
                      className={`p-2 rounded-lg transition-all ${
                        autoTheme ? 'bg-blue-500/20 text-blue-400' : 'hover:bg-slate-800/50 text-slate-400'
                      }`}
                      title="Theme automatique"
                    >
                      <Monitor size={18} />
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
