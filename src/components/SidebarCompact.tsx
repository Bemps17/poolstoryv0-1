import { X, Trash2, Share2, Settings, BookOpen, Dumbbell } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useState } from 'react';
import { useSettingsStore } from '../stores/useSettingsStore';
import { useBallsStore } from '../stores/useBallsStore';
import { DISCIPLINES } from '../config/constants';
import type { DisciplineKey } from '../config/constants';
import { vibrate } from '../utils/helpers';
import { useSwipeGesture } from '../hooks/useSwipeGesture';
import { TrainingConfigs } from './TrainingConfigs';
import { AdvancedTraining } from './AdvancedTraining';
import { GuideModeSelector } from './GuideModeSelector';
import { BillardGuide } from './BillardGuide';
import { Accordion, AccordionItem } from './Accordion';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  onScreenshot?: (share?: boolean) => void;
}

const sidebarVariants = {
  closed: { x: '-100%', transition: { type: 'spring' as const, stiffness: 400, damping: 40 } },
  open: { x: 0, transition: { type: 'spring' as const, stiffness: 400, damping: 40 } },
};


export function SidebarCompact({ isOpen, onClose, onScreenshot }: SidebarProps) {
  const { 
    discipline, 
    setDiscipline, 
    is3D, 
    toggle3D,
    showGuides,
    toggleGuides,
    hapticEnabled,
    toggleHaptic
  } = useSettingsStore();
  const { balls, clearBalls } = useBallsStore();
  const [activeSection, setActiveSection] = useState<string | null>('training');

  // Swipe gesture to close sidebar
  useSwipeGesture({
    onSwipeLeft: () => {
      if (isOpen) {
        onClose();
        if (hapticEnabled) vibrate(5);
      }
    },
    threshold: 30,
    allowedTime: 200
  });

  const handleClear = () => {
    if (hapticEnabled) vibrate(10);
    clearBalls();
  };

  const handleScreenshot = (share = false) => {
    if (hapticEnabled) vibrate(5);
    onScreenshot?.(share);
  };

  const sections = [
    { id: 'training', title: 'Entraînement', icon: <Dumbbell size={16} /> },
    { id: 'advanced', title: 'Avancé', icon: <Dumbbell size={16} /> },
    { id: 'guides', title: 'Guides', icon: <BookOpen size={16} /> },
    { id: 'settings', title: 'Paramètres', icon: <Settings size={16} /> }
  ];

  return (
    <motion.aside
      variants={sidebarVariants}
      initial="closed"
      animate={isOpen ? 'open' : 'closed'}
      className="fixed left-0 top-0 h-full w-80 max-w-[85vw] sm:w-80 bg-slate-900 border-r border-slate-800 z-50 overflow-hidden flex flex-col"
    >
      {/* Header */}
      <div className="flex items-center justify-between p-3 sm:p-4 border-b border-slate-800 flex-shrink-0">
        <h2 className="text-base sm:text-lg font-bold text-white truncate">PoolStory</h2>
        <button
          onClick={onClose}
          className="p-2 rounded-lg hover:bg-slate-800 transition-colors flex-shrink-0"
        >
          <X size={20} className="text-slate-400" />
        </button>
      </div>

      {/* Navigation tabs */}
      <div className="flex border-b border-slate-800 flex-shrink-0">
        {sections.map((section) => (
          <button
            key={section.id}
            onClick={() => setActiveSection(activeSection === section.id ? null : section.id)}
            className={`flex-1 flex items-center justify-center gap-1 sm:gap-2 py-2 sm:py-3 text-xs font-medium transition-colors ${
              activeSection === section.id
                ? 'text-blue-400 bg-slate-800/50'
                : 'text-slate-400 hover:text-slate-300 hover:bg-slate-800/30'
            }`}
          >
            {section.icon}
            <span className="hidden xs:inline sm:inline">{section.title}</span>
          </button>
        ))}
      </div>

      {/* Swipe indicator for mobile */}
      <div className="flex justify-end p-2 sm:hidden">
        <div className="flex items-center gap-1 text-xs text-slate-500">
          <span>Swipe</span>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M15 18l-6-6 6-6" />
          </svg>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-3 sm:space-y-4">
        <AnimatePresence mode="wait">
          {activeSection === 'training' && (
            <motion.div
              key="training"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <TrainingConfigs />
              
              {/* Actions rapides */}
              <div className="mt-4 space-y-2">
                <button
                  onClick={handleClear}
                  className="w-full flex items-center gap-3 p-3 rounded-lg bg-red-500/20 hover:bg-red-500/30 transition-colors border border-red-500/50 text-red-400"
                >
                  <Trash2 size={18} />
                  <span className="text-sm font-medium">Vider la table</span>
                </button>
                
                <button
                  onClick={() => handleScreenshot(true)}
                  className="w-full flex items-center gap-3 p-3 rounded-lg bg-[#00a2ff]/20 hover:bg-[#00a2ff]/30 transition-colors border border-[#00a2ff]/50 text-[#00a2ff]"
                >
                  <Share2 size={18} />
                  <span className="text-sm font-medium">Partager</span>
                </button>
              </div>
            </motion.div>
          )}

          {activeSection === 'advanced' && (
            <motion.div
              key="advanced"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <AdvancedTraining />
            </motion.div>
          )}

          {activeSection === 'guides' && (
            <motion.div
              key="guides"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <GuideModeSelector />
              <div className="mt-4">
                <BillardGuide />
              </div>
            </motion.div>
          )}

          {activeSection === 'settings' && (
            <motion.div
              key="settings"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <Accordion>
                <AccordionItem title="🎱 Discipline" defaultOpen={true}>
                  <div className="space-y-2">
                    {Object.entries(DISCIPLINES).map(([key, disc]) => (
                      <button
                        key={key}
                        onClick={() => {
                          setDiscipline(key as DisciplineKey);
                          if (hapticEnabled) vibrate(5);
                        }}
                        className={`w-full flex items-center justify-between p-3 rounded-lg transition-all ${
                          discipline === key
                            ? 'bg-blue-500/20 border border-blue-500/50'
                            : 'bg-slate-800/50 hover:bg-slate-800 border border-slate-700/50'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <div className="flex gap-1">
                            {disc.colors.slice(0, 3).map((color, i) => (
                              <div
                                key={i}
                                className="w-4 h-4 rounded-full border border-slate-600"
                                style={{ backgroundColor: color }}
                              />
                            ))}
                          </div>
                          <span className="text-sm font-medium text-slate-200">{disc.name}</span>
                        </div>
                        {discipline === key && (
                          <div className="w-2 h-2 bg-blue-400 rounded-full" />
                        )}
                      </button>
                    ))}
                  </div>
                </AccordionItem>

                <AccordionItem title="🎨 Affichage">
                  <div className="space-y-3">
                    <label className="flex items-center justify-between cursor-pointer">
                      <span className="text-sm text-slate-300">Mode 3D</span>
                      <button
                        onClick={() => {
                          toggle3D();
                          if (hapticEnabled) vibrate(5);
                        }}
                        className={`w-12 h-6 rounded-full transition-colors ${
                          is3D ? 'bg-blue-500' : 'bg-slate-700'
                        }`}
                      >
                        <div
                          className={`w-5 h-5 bg-white rounded-full transition-transform ${
                            is3D ? 'translate-x-6' : 'translate-x-0.5'
                          }`}
                        />
                      </button>
                    </label>

                    
                    <label className="flex items-center justify-between cursor-pointer">
                      <span className="text-sm text-slate-300">Guides</span>
                      <button
                        onClick={() => {
                          toggleGuides();
                          if (hapticEnabled) vibrate(5);
                        }}
                        className={`w-12 h-6 rounded-full transition-colors ${
                          showGuides ? 'bg-blue-500' : 'bg-slate-700'
                        }`}
                      >
                        <div
                          className={`w-5 h-5 bg-white rounded-full transition-transform ${
                            showGuides ? 'translate-x-6' : 'translate-x-0.5'
                          }`}
                        />
                      </button>
                    </label>

                    <label className="flex items-center justify-between cursor-pointer">
                      <span className="text-sm text-slate-300">Vibrations</span>
                      <button
                        onClick={() => {
                          toggleHaptic();
                          if (hapticEnabled) vibrate(5);
                        }}
                        className={`w-12 h-6 rounded-full transition-colors ${
                          hapticEnabled ? 'bg-blue-500' : 'bg-slate-700'
                        }`}
                      >
                        <div
                          className={`w-5 h-5 bg-white rounded-full transition-transform ${
                            hapticEnabled ? 'translate-x-6' : 'translate-x-0.5'
                          }`}
                        />
                      </button>
                    </label>
                  </div>
                </AccordionItem>

                
                <AccordionItem title="📊 Statistiques">
                  <div className="space-y-2 text-xs text-slate-400">
                    <div className="flex justify-between">
                      <span>Billes sur table</span>
                      <span className="text-slate-300">{balls.length}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Discipline active</span>
                      <span className="text-slate-300">{DISCIPLINES[discipline].name}</span>
                    </div>
                  </div>
                </AccordionItem>

                <AccordionItem title="⌨️ Raccourcis">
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
                    <div className="flex justify-between">
                      <span>Dupliquer</span>
                      <kbd className="px-2 py-0.5 bg-slate-700 rounded">Ctrl+D</kbd>
                    </div>
                  </div>
                </AccordionItem>
              </Accordion>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.aside>
  );
}
