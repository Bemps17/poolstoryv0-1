import { X, Monitor, Box, Trash2, Save, Share2, Layers, ChevronDown, Grid3X3 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useState } from 'react';
import { useSettingsStore } from '../stores/useSettingsStore';
import { useBallsStore } from '../stores/useBallsStore';
import { DISCIPLINES } from '../config/constants';
import { vibrate } from '../utils/helpers';
import { PresetSelector } from './PresetSelector';
import { ImportExport } from './ImportExport';
import { GuideModeSelector } from './GuideModeSelector';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  onScreenshot?: (share?: boolean) => void;
}

const sidebarVariants = {
  closed: { x: '-100%', transition: { type: 'spring' as const, stiffness: 400, damping: 40 } },
  open: { x: 0, transition: { type: 'spring' as const, stiffness: 400, damping: 40 } },
};

const itemVariants = {
  closed: { opacity: 0, x: -20 },
  open: (i: number) => ({
    opacity: 1,
    x: 0,
    transition: { delay: i * 0.05, type: 'spring' as const, stiffness: 300, damping: 24 },
  }),
};

export function Sidebar({ isOpen, onClose, onScreenshot }: SidebarProps) {
  const { 
    isTV, 
    toggleTV, 
    is3D, 
    toggle3D,
    hapticEnabled,
    snapToGrid,
    toggleSnapToGrid
  } = useSettingsStore();
  const { clearBalls } = useBallsStore();
  const [showComingSoonDisciplines, setShowComingSoonDisciplines] = useState(false);

  const handleClearTable = () => {
    if (hapticEnabled) vibrate([10, 30, 10]);
    clearBalls();
  };

  const handleScreenshot = (share: boolean) => {
    if (onScreenshot) {
      onScreenshot(share);
      onClose();
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial="closed"
          animate="open"
          exit="closed"
          variants={sidebarVariants}
          className="fixed inset-y-0 left-0 w-72 bg-slate-900/95 backdrop-blur-md border-r border-slate-700 z-50 p-6 shadow-2xl"
        >
          <div className="flex justify-between items-center mb-8">
            <motion.h2
              variants={itemVariants}
              custom={0}
              className="text-2xl font-black tracking-tighter"
            >
              <span className="text-[#00a2ff]">ULTIMATE</span> POOL
            </motion.h2>
            <motion.button
              variants={itemVariants}
              custom={1}
              onClick={onClose}
              className="text-slate-400 hover:text-white transition-colors"
              whileTap={{ scale: 0.9 }}
            >
              <X size={24} />
            </motion.button>
          </div>

          <div className="space-y-6">
            <motion.section variants={itemVariants} custom={2}>
              <h3 className="text-xs text-slate-500 font-bold uppercase tracking-widest mb-3">
                Jeu
              </h3>
              <div className="space-y-2">
                <motion.button
                  variants={itemVariants}
                  custom={3}
                  whileTap={{ scale: 0.98 }}
                  className="w-full flex items-center justify-between p-3 rounded-lg transition-colors border bg-[#00a2ff] border-[#00a2ff] text-black font-bold"
                  disabled
                >
                  <div className="flex items-center gap-3">
                    <Layers size={18} />
                    Ultimate Pool
                  </div>
                  <span className="text-xs bg-black/20 px-2 py-1 rounded">ACTIF</span>
                </motion.button>
              </div>
            </motion.section>

            <motion.section variants={itemVariants} custom={4}>
              <div className="border border-slate-700/50 rounded-lg overflow-hidden">
                <button
                  onClick={() => setShowComingSoonDisciplines(!showComingSoonDisciplines)}
                  className="w-full flex items-center justify-between p-3 bg-slate-800/50 hover:bg-slate-800/70 transition-colors"
                >
                  <span className="text-xs text-slate-500 font-bold uppercase tracking-widest">Bientôt disponible</span>
                  <ChevronDown 
                    size={14} 
                    className={`text-slate-400 transition-transform ${showComingSoonDisciplines ? 'rotate-180' : ''}`}
                  />
                </button>
                
                {showComingSoonDisciplines && (
                  <div className="p-2 space-y-1 bg-slate-900/30 border-t border-slate-700/50">
                    {Object.entries(DISCIPLINES).filter(([key]) => key !== 'ultimatePool').map(([key, disc], i) => (
                      <motion.button
                        key={key}
                        variants={itemVariants}
                        custom={5 + i}
                        whileTap={{ scale: 0.98 }}
                        className="w-full flex items-center justify-between p-3 rounded-lg transition-colors border bg-slate-800/50 border-slate-700/50 text-slate-400 cursor-not-allowed"
                        disabled
                      >
                        <div className="flex items-center gap-3">
                          <Layers size={16} />
                          {disc.name}
                        </div>
                        <span className="text-xs bg-slate-700/50 px-2 py-1 rounded">Bientôt</span>
                      </motion.button>
                    ))}
                  </div>
                )}
              </div>
            </motion.section>

            <motion.section variants={itemVariants} custom={8}>
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block mb-4">
                Paramètres Vidéo
              </label>
              <div className="space-y-2">
                <motion.button
                  onClick={toggleTV}
                  whileTap={{ scale: 0.98 }}
                  className="w-full flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <Monitor size={18} /> Mode Broadcast
                  </div>
                  <motion.div
                    className={`w-10 h-5 rounded-full relative ${
                      isTV ? 'bg-[#00a2ff]' : 'bg-slate-700'
                    }`}
                    animate={{ backgroundColor: isTV ? '#00a2ff' : '#334155' }}
                  >
                    <motion.div
                      className="absolute top-1 w-3 h-3 bg-white rounded-full"
                      animate={{ left: isTV ? 24 : 4 }}
                      transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                    />
                  </motion.div>
                </motion.button>
                <motion.button
                  onClick={toggle3D}
                  whileTap={{ scale: 0.98 }}
                  className="w-full flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <Box size={18} /> Perspective 3D
                  </div>
                  <motion.div
                    className={`w-10 h-5 rounded-full relative ${
                      is3D ? 'bg-[#00a2ff]' : 'bg-slate-700'
                    }`}
                    animate={{ backgroundColor: is3D ? '#00a2ff' : '#334155' }}
                  >
                    <motion.div
                      className="absolute top-1 w-3 h-3 bg-white rounded-full"
                      animate={{ left: is3D ? 24 : 4 }}
                      transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                    />
                  </motion.div>
                </motion.button>
              </div>
            </motion.section>

            <motion.section variants={itemVariants} custom={10}>
              <h3 className="text-xs text-slate-500 font-bold uppercase tracking-widest mb-3">Options de jeu</h3>
              
              {/* Presets for all disciplines */}
              <PresetSelector />
              
              {/* Snap to Grid Toggle */}
              <motion.button
                onClick={toggleSnapToGrid}
                whileTap={{ scale: 0.98 }}
                className={`w-full flex items-center gap-3 p-3 rounded-lg transition-colors border ${
                  snapToGrid
                    ? 'bg-purple-500/20 hover:bg-purple-500/30 border-purple-500/50 text-purple-400'
                    : 'bg-slate-800 hover:bg-slate-700 border-slate-700 text-slate-400'
                }`}
              >
                <Grid3X3 size={18} /> Grille magnétique
              </motion.button>
              
              <motion.button
                onClick={handleClearTable}
                whileTap={{ scale: 0.98 }}
                className="w-full flex items-center gap-3 p-3 rounded-lg bg-slate-800 hover:bg-slate-700 transition-colors border border-slate-700 text-red-400"
              >
                <Trash2 size={18} /> Vider la table
              </motion.button>
            </motion.section>

            <motion.section variants={itemVariants} custom={12}>
              <h3 className="text-xs text-slate-500 font-bold uppercase tracking-widest mb-3">Outils</h3>
              <motion.button
                onClick={() => handleScreenshot(false)}
                whileTap={{ scale: 0.98 }}
                className="w-full flex items-center gap-3 p-3 rounded-lg bg-slate-800 hover:bg-slate-700 transition-colors border border-slate-700 mb-2"
              >
                <Save size={18} /> Exporter Image HD
              </motion.button>
              <motion.button
                onClick={() => handleScreenshot(true)}
                whileTap={{ scale: 0.98 }}
                className="w-full flex items-center gap-3 p-3 rounded-lg bg-[#00a2ff]/20 hover:bg-[#00a2ff]/30 transition-colors border border-[#00a2ff]/50 text-[#00a2ff]"
              >
                <Share2 size={18} /> Partager
              </motion.button>
            </motion.section>

            <motion.section variants={itemVariants} custom={13}>
              <h3 className="text-xs text-slate-500 font-bold uppercase tracking-widest mb-3">Import/Export</h3>
              <ImportExport />
            </motion.section>

            <motion.section variants={itemVariants} custom={14}>
              <GuideModeSelector />
            </motion.section>

            <motion.section variants={itemVariants} custom={15}>
              <h3 className="text-xs text-slate-500 font-bold uppercase tracking-widest mb-3">Raccourcis</h3>
              <div className="space-y-1 text-xs text-slate-400">
                <div className="flex justify-between">
                  <span>Annuler</span>
                  <kbd className="px-2 py-0.5 bg-slate-700 rounded">Ctrl+Z</kbd>
                </div>
                <div className="flex justify-between">
                  <span>Refaire</span>
                  <kbd className="px-2 py-0.5 bg-slate-700 rounded">Ctrl+Y</kbd>
                </div>
                <div className="flex justify-between">
                  <span>Vider</span>
                  <kbd className="px-2 py-0.5 bg-slate-700 rounded">Ctrl+K</kbd>
                </div>
                <div className="flex justify-between">
                  <span>3D</span>
                  <kbd className="px-2 py-0.5 bg-slate-700 rounded">Ctrl+3</kbd>
                </div>
                <div className="flex justify-between">
                  <span>Mode TV</span>
                  <kbd className="px-2 py-0.5 bg-slate-700 rounded">Ctrl+T</kbd>
                </div>
                <div className="flex justify-between">
                  <span>Guides</span>
                  <kbd className="px-2 py-0.5 bg-slate-700 rounded">Ctrl+G</kbd>
                </div>
              </div>
            </motion.section>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
