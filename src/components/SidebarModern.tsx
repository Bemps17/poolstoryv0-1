import { X, Share2, Settings, BookOpen, Dumbbell, ChevronDown, Trash2, RotateCcw, Play, Download, Smartphone, Sun, Moon, Monitor, Star } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useState } from 'react';
import { useSettingsStore } from '../stores/useSettingsStore';
import { useBallsStore } from '../stores/useBallsStore';
import { DISCIPLINES } from '../config/constants';
import type { DisciplineKey, ThemeKey } from '../config/constants';
import { vibrate } from '../utils/helpers';
import { useSwipeGesture } from '../hooks/useSwipeGesture';
import { UnifiedTraining } from './UnifiedTraining';
import { BillardGuideModern } from './BillardGuideModern';
import { Accordion, AccordionItem } from './Accordion';
import { RulesModal } from './RulesModal';
import { FavoritesSection } from './FavoritesSection';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  onScreenshot?: (share?: boolean) => void;
}

const sidebarVariants = {
  closed: { x: '-100%', transition: { type: 'spring' as const, stiffness: 400, damping: 40 } },
  open: { x: 0, transition: { type: 'spring' as const, stiffness: 400, damping: 40 } },
};

export function SidebarModern({ isOpen, onClose, onScreenshot }: SidebarProps) {
  const { 
    discipline, 
    setDiscipline, 
    theme,
    setTheme,
    autoTheme,
    toggleAutoTheme,
    is3D, 
    toggle3D,
    showGuides,
    toggleGuides,
    hapticEnabled,
    toggleHaptic
  } = useSettingsStore();
  const { balls, clearBalls } = useBallsStore();
  const [activeSection, setActiveSection] = useState<'exercises' | 'favorites' | 'guides' | 'settings' | 'discipline'>('exercises');
  const [isRulesModalOpen, setIsRulesModalOpen] = useState(false);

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

  const handleDisciplineChange = (newDiscipline: DisciplineKey) => {
    setDiscipline(newDiscipline);
    if (hapticEnabled) vibrate(5);
  };

  const handleInstallPWA = () => {
    if (hapticEnabled) vibrate(5);
    
    // Vérifier si le prompt d'installation PWA est disponible
    const deferredPrompt = (window as Window & { deferredPrompt?: { prompt(): void; userChoice: Promise<{ outcome: string }> } }).deferredPrompt;
    if (deferredPrompt) {
      deferredPrompt.prompt();
      deferredPrompt.userChoice.then((choiceResult) => {
        if (choiceResult.outcome === 'accepted') {
          console.log('PWA installée');
        }
        (window as Window & { deferredPrompt?: unknown }).deferredPrompt = undefined;
      });
    } else {
      // Fallback : guider l'utilisateur manuellement
      const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
      if (isIOS) {
        alert('Pour installer : 1. Appuyez sur Partager 2. "Sur l\'écran d\'accueil"');
      } else {
        alert('Pour installer : 1. Appuyez sur ⋮ 2. "Installer l\'application" ou "Ajouter à l\'écran d\'accueil"');
      }
    }
  };

  return (
    <motion.aside
      variants={sidebarVariants}
      initial="closed"
      animate={isOpen ? 'open' : 'closed'}
      className="fixed left-0 top-0 h-full w-80 max-w-[85vw] sm:w-80 bg-slate-900 border-r border-slate-800 z-50 overflow-hidden flex flex-col"
    >
      {/* Header avec discipline */}
      <div className="flex flex-col border-b border-slate-800 flex-shrink-0">
        {/* Titre et boutons */}
        <div className="flex items-center justify-between p-4">
          <h2 className="text-xl font-bold text-white tracking-tight">PoolStory</h2>
          <div className="flex items-center gap-2">
            <button
              onClick={() => handleScreenshot(true)}
              className="p-2.5 rounded-xl hover:bg-slate-800 transition-colors"
            >
              <Share2 size={20} className="text-slate-400" />
            </button>
            <button
              onClick={onClose}
              className="p-2.5 rounded-xl hover:bg-slate-800 transition-colors"
            >
              <X size={20} className="text-slate-400" />
            </button>
          </div>
        </div>

        {/* Sélecteur de discipline */}
        <div className="px-4 pb-4">
          <button
            onClick={() => setActiveSection(activeSection === 'discipline' ? 'exercises' : 'discipline')}
              className={`w-full flex items-center justify-between p-3 rounded-xl bg-slate-800/50 hover:bg-slate-800 transition-all border border-slate-700/50 ${
                activeSection === 'discipline' ? 'ring-2 ring-blue-500/50' : ''
              }`}
          >
            <div className="flex items-center gap-3">
              <div className="flex gap-1.5">
                {DISCIPLINES[discipline].colors.slice(0, 3).map((color, i) => (
                  <div
                    key={i}
                    className="w-5 h-5 rounded-full border border-slate-600 shadow-sm"
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
              <div className="text-left">
                <p className="text-sm font-semibold text-white">{DISCIPLINES[discipline].name}</p>
                <p className="text-xs text-slate-400">Discipline active</p>
              </div>
            </div>
            <ChevronDown 
              size={20} 
              className={`text-slate-400 transition-transform ${
                activeSection === 'discipline' ? 'rotate-180' : ''
              }`} 
            />
          </button>

          {/* Panel de sélection des disciplines */}
          <AnimatePresence>
            {activeSection === 'discipline' && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="mt-3 space-y-2"
              >
                {Object.entries(DISCIPLINES).map(([key, disc]) => (
                  <button
                    key={key}
                    onClick={() => {
                      handleDisciplineChange(key as DisciplineKey);
                      setActiveSection('exercises');
                    }}
                    className={`w-full flex items-center justify-between p-3 rounded-xl transition-all ${
                      discipline === key
                        ? 'bg-blue-500/20 border-2 border-blue-500/50'
                        : 'bg-slate-800/30 hover:bg-slate-800 border-2 border-transparent'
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
                      <span className="text-base font-medium text-slate-200">{disc.name}</span>
                    </div>
                    {discipline === key && (
                      <div className="w-3 h-3 bg-blue-400 rounded-full shadow-sm shadow-blue-400/50" />
                    )}
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Navigation tabs - 4 onglets équilibrés avec standards d'accessibilité */}
      <div className="flex border-b border-slate-800 flex-shrink-0" role="tablist">
        <button
          onClick={() => setActiveSection('exercises')}
          role="tab"
          aria-selected={activeSection === 'exercises'}
          aria-controls="exercises-panel"
          tabIndex={activeSection === 'exercises' ? 0 : -1}
          className={`flex-1 flex flex-col items-center justify-center gap-2 py-4 px-4 min-h-[48px] transition-all focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:ring-inset ${
            activeSection === 'exercises'
              ? 'text-blue-400 bg-slate-800/50 border-b-2 border-blue-400'
              : 'text-slate-400 hover:text-slate-300 hover:bg-slate-800/30'
          }`}
        >
          <Dumbbell size={24} aria-hidden="true" />
          <span className="text-sm font-semibold">Exercices</span>
        </button>
        <button
          onClick={() => setActiveSection('favorites')}
          role="tab"
          aria-selected={activeSection === 'favorites'}
          aria-controls="favorites-panel"
          tabIndex={activeSection === 'favorites' ? 0 : -1}
          className={`flex-1 flex flex-col items-center justify-center gap-2 py-4 px-4 min-h-[48px] transition-all focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:ring-inset ${
            activeSection === 'favorites'
              ? 'text-yellow-400 bg-slate-800/50 border-b-2 border-yellow-400'
              : 'text-slate-400 hover:text-slate-300 hover:bg-slate-800/30'
          }`}
        >
          <Star size={24} aria-hidden="true" />
          <span className="text-sm font-semibold">Favoris</span>
        </button>
        <button
          onClick={() => setActiveSection('guides')}
          role="tab"
          aria-selected={activeSection === 'guides'}
          aria-controls="guides-panel"
          tabIndex={activeSection === 'guides' ? 0 : -1}
          className={`flex-1 flex flex-col items-center justify-center gap-2 py-4 px-4 min-h-[48px] transition-all focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:ring-inset ${
            activeSection === 'guides'
              ? 'text-blue-400 bg-slate-800/50 border-b-2 border-blue-400'
              : 'text-slate-400 hover:text-slate-300 hover:bg-slate-800/30'
          }`}
        >
          <BookOpen size={24} aria-hidden="true" />
          <span className="text-sm font-semibold">Guides</span>
        </button>
        <button
          onClick={() => setActiveSection('settings')}
          role="tab"
          aria-selected={activeSection === 'settings'}
          aria-controls="settings-panel"
          tabIndex={activeSection === 'settings' ? 0 : -1}
          className={`flex-1 flex flex-col items-center justify-center gap-2 py-4 px-4 min-h-[48px] transition-all focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:ring-inset ${
            activeSection === 'settings'
              ? 'text-blue-400 bg-slate-800/50 border-b-2 border-blue-400'
              : 'text-slate-400 hover:text-slate-300 hover:bg-slate-800/30'
          }`}
        >
          <Settings size={24} aria-hidden="true" />
          <span className="text-sm font-semibold">Paramètres</span>
        </button>
      </div>

      {/* Swipe indicator pour mobile */}
      <div className="flex justify-end p-3 sm:hidden">
        <div className="flex items-center gap-2 text-sm text-slate-500 bg-slate-800/50 px-3 py-1.5 rounded-full">
          <span>Glisser</span>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path d="M15 18l-6-6 6-6" />
          </svg>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto">
        <AnimatePresence mode="wait">
          {activeSection === 'exercises' && (
            <motion.div
              key="exercises"
              id="exercises-panel"
              role="tabpanel"
              aria-labelledby="exercises-tab"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.2 }}
              className="p-4"
            >
              <UnifiedTraining />
            </motion.div>
          )}

          {activeSection === 'favorites' && (
            <motion.div
              key="favorites"
              id="favorites-panel"
              role="tabpanel"
              aria-labelledby="favorites-tab"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.2 }}
              className="p-4"
            >
              <FavoritesSection onSelectExercise={(exerciseId) => {
                // TODO: Charger l'exercice sélectionné
                console.log('Charger exercice favori:', exerciseId);
              }} />
            </motion.div>
          )}

          {activeSection === 'guides' && (
            <motion.div
              key="guides"
              id="guides-panel"
              role="tabpanel"
              aria-labelledby="guides-tab"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.2 }}
              className="p-4"
            >
              <BillardGuideModern />
            </motion.div>
          )}

          {activeSection === 'settings' && (
            <motion.div
              key="settings"
              id="settings-panel"
              role="tabpanel"
              aria-labelledby="settings-tab"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.2 }}
              className="p-4 space-y-4"
            >
              {/* Actions rapides */}
              <div className="mb-4">
                <h3 className="text-base font-bold text-slate-200 mb-3">⚡ Actions rapides</h3>
                <div className="space-y-3">
                  <button
                    onClick={() => {
                      setIsRulesModalOpen(true);
                      if (hapticEnabled) vibrate(5);
                    }}
                    aria-label="Consulter les règles"
                    className="w-full flex items-center justify-center gap-3 p-4 min-h-[48px] rounded-xl bg-purple-500/20 hover:bg-purple-500/30 transition-all border border-purple-500/50 text-purple-400 font-medium focus:outline-none focus:ring-2 focus:ring-purple-500/50"
                  >
                    <BookOpen size={20} className="flex-shrink-0" />
                    <span>Règles Ultimate Pool</span>
                  </button>
                  <button
                    onClick={handleClear}
                    aria-label="Vider la table"
                    className="w-full flex items-center justify-center gap-3 p-4 min-h-[48px] rounded-xl bg-red-500/20 hover:bg-red-500/30 transition-all border border-red-500/50 text-red-400 font-medium focus:outline-none focus:ring-2 focus:ring-red-500/50"
                  >
                    <Trash2 size={20} className="flex-shrink-0" />
                    <span>Vider la table</span>
                  </button>
                  <button
                    onClick={() => handleScreenshot(true)}
                    aria-label="Partager la table"
                    className="w-full flex items-center justify-center gap-3 p-4 min-h-[48px] rounded-xl bg-blue-500/20 hover:bg-blue-500/30 transition-all border border-blue-500/50 text-blue-400 font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                  >
                    <Share2 size={20} className="flex-shrink-0" />
                    <span>Partager</span>
                  </button>
                </div>
              </div>

              <Accordion>
                <AccordionItem title="🎨 Affichage" defaultOpen={false}>
                  <div className="space-y-4">
                    {/* Sélecteur de thème */}
                    <div className="p-3 rounded-lg bg-slate-800/30">
                      <h4 className="text-sm font-semibold text-slate-200 mb-3 flex items-center gap-2">
                        {theme === 'light' ? <Sun size={16} /> : <Moon size={16} />}
                        Thème
                      </h4>
                      
                      {/* Toggle Auto Theme */}
                      <label className="flex items-center justify-between cursor-pointer p-2 rounded-lg hover:bg-slate-800/50 transition-colors mb-3">
                        <div className="flex items-center gap-2">
                          <Monitor size={16} className="text-slate-400" />
                          <span className="text-sm text-slate-300">Automatique</span>
                        </div>
                        <button
                          onClick={() => {
                            toggleAutoTheme();
                            if (hapticEnabled) vibrate(5);
                          }}
                          aria-label={autoTheme ? "Désactiver le thème automatique" : "Activer le thème automatique"}
                          aria-checked={autoTheme}
                          role="switch"
                          className={`w-12 h-6 min-h-[24px] rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500/50 ${
                            autoTheme ? 'bg-blue-500' : 'bg-slate-700'
                          }`}
                        >
                          <div
                            className={`w-4 h-4 bg-white rounded-full transition-transform shadow-md ${
                              autoTheme ? 'translate-x-7' : 'translate-x-1'
                            }`}
                          />
                        </button>
                      </label>

                      {/* Sélection manuelle du thème */}
                      {!autoTheme && (
                        <div className="grid grid-cols-2 gap-2">
                          {[
                            { key: 'standard', label: 'Sombre', icon: <Moon size={16} /> },
                            { key: 'light', label: 'Clair', icon: <Sun size={16} /> },
                            { key: 'classic', label: 'Classique', icon: '🎱' },
                            { key: 'neon', label: 'Néon', icon: '✨' }
                          ].map((themeOption) => (
                            <button
                              key={themeOption.key}
                              onClick={() => {
                                setTheme(themeOption.key as ThemeKey);
                                if (hapticEnabled) vibrate(5);
                              }}
                              className={`flex items-center justify-center gap-2 p-3 rounded-lg transition-all min-h-[44px] ${
                                theme === themeOption.key
                                  ? 'bg-blue-500/20 text-blue-400 border border-blue-500/50'
                                  : 'bg-slate-700/50 text-slate-300 border border-slate-600/50 hover:bg-slate-700'
                              }`}
                            >
                              {typeof themeOption.icon === 'string' ? (
                                <span>{themeOption.icon}</span>
                              ) : (
                                themeOption.icon
                              )}
                              <span className="text-xs font-medium">{themeOption.label}</span>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>

                    <label className="flex items-center justify-between cursor-pointer p-2 rounded-lg hover:bg-slate-800/50 transition-colors">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-blue-500/20 flex items-center justify-center">
                          <RotateCcw size={20} className="text-blue-400" />
                        </div>
                        <div>
                          <p className="text-base font-medium text-slate-200">Mode 3D</p>
                          <p className="text-sm text-slate-400">Vue en perspective</p>
                        </div>
                      </div>
                      <button
                        onClick={() => {
                          toggle3D();
                          if (hapticEnabled) vibrate(5);
                        }}
                        aria-label={is3D ? "Désactiver le mode 3D" : "Activer le mode 3D"}
                        aria-checked={is3D}
                        role="switch"
                        className={`w-14 h-8 min-h-[32px] rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500/50 ${
                          is3D ? 'bg-blue-500' : 'bg-slate-700'
                        }`}
                      >
                        <div
                          className={`w-6 h-6 bg-white rounded-full transition-transform shadow-md ${
                            is3D ? 'translate-x-7' : 'translate-x-1'
                          }`}
                        />
                      </button>
                    </label>

                    <label className="flex items-center justify-between cursor-pointer p-2 rounded-lg hover:bg-slate-800/50 transition-colors">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-green-500/20 flex items-center justify-center">
                          <Play size={20} className="text-green-400" />
                        </div>
                        <div>
                          <p className="text-base font-medium text-slate-200">Guides</p>
                          <p className="text-sm text-slate-400">Aides visuelles</p>
                        </div>
                      </div>
                      <button
                        onClick={() => {
                          toggleGuides();
                          if (hapticEnabled) vibrate(5);
                        }}
                        aria-label={showGuides ? "Désactiver les guides" : "Activer les guides"}
                        aria-checked={showGuides}
                        role="switch"
                        className={`w-14 h-8 min-h-[32px] rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-green-500/50 ${
                          showGuides ? 'bg-green-500' : 'bg-slate-700'
                        }`}
                      >
                        <div
                          className={`w-6 h-6 bg-white rounded-full transition-transform shadow-md ${
                            showGuides ? 'translate-x-7' : 'translate-x-1'
                          }`}
                        />
                      </button>
                    </label>

                    <label className="flex items-center justify-between cursor-pointer p-2 rounded-lg hover:bg-slate-800/50 transition-colors">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-purple-500/20 flex items-center justify-center">
                          <span className="text-purple-400 font-bold">📳</span>
                        </div>
                        <div>
                          <p className="text-base font-medium text-slate-200">Vibrations</p>
                          <p className="text-sm text-slate-400">Retour haptique</p>
                        </div>
                      </div>
                      <button
                        onClick={() => {
                          toggleHaptic();
                          if (hapticEnabled) vibrate(5);
                        }}
                        aria-label={hapticEnabled ? "Désactiver les vibrations" : "Activer les vibrations"}
                        aria-checked={hapticEnabled}
                        role="switch"
                        className={`w-14 h-8 min-h-[32px] rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-purple-500/50 ${
                          hapticEnabled ? 'bg-purple-500' : 'bg-slate-700'
                        }`}
                      >
                        <div
                          className={`w-6 h-6 bg-white rounded-full transition-transform shadow-md ${
                            hapticEnabled ? 'translate-x-7' : 'translate-x-1'
                          }`}
                        />
                      </button>
                    </label>
                  </div>
                </AccordionItem>

                <AccordionItem title="📊 Statistiques">
                  <div className="space-y-3 p-2">
                    <div className="flex justify-between items-center p-3 rounded-lg bg-slate-800/30">
                      <span className="text-slate-400">Billes sur table</span>
                      <span className="text-xl font-bold text-slate-200">{balls.length}</span>
                    </div>
                    <div className="flex justify-between items-center p-3 rounded-lg bg-slate-800/30">
                      <span className="text-slate-400">Discipline</span>
                      <span className="text-base font-medium text-slate-200">{DISCIPLINES[discipline].name}</span>
                    </div>
                  </div>
                </AccordionItem>

                <AccordionItem title="⌨️ Raccourcis">
                  <div className="space-y-2 text-sm">
                    {[
                      { key: 'Ctrl+Z', desc: 'Annuler' },
                      { key: 'Ctrl+Y', desc: 'Refaire' },
                      { key: 'Ctrl+K', desc: 'Vider' },
                      { key: 'Ctrl+3', desc: '3D' },
                      { key: 'Ctrl+T', desc: 'Mode TV' },
                      { key: 'Ctrl+G', desc: 'Guides' },
                      { key: 'Ctrl+D', desc: 'Dupliquer' }
                    ].map((shortcut) => (
                      <div key={shortcut.key} className="flex justify-between items-center p-2 rounded hover:bg-slate-800/50">
                        <span className="text-slate-400">{shortcut.desc}</span>
                        <kbd className="px-3 py-1 bg-slate-700 rounded-md text-slate-300 font-mono text-xs">
                          {shortcut.key}
                        </kbd>
                      </div>
                    ))}
                  </div>
                </AccordionItem>

                <AccordionItem title="📱 Application" defaultOpen={true}>
                  <div className="space-y-4">
                    <div className="p-3 rounded-lg bg-slate-800/30">
                      <h4 className="text-sm font-semibold text-slate-200 mb-2 flex items-center gap-2">
                        <Smartphone size={16} />
                        Installer PoolStory
                      </h4>
                      <p className="text-xs text-slate-400 mb-3">
                        Installez l'application pour un accès rapide et hors ligne
                      </p>
                      <button
                        onClick={handleInstallPWA}
                        aria-label="Installer l'application PoolStory"
                        className="w-full flex items-center justify-center gap-3 p-4 min-h-[48px] rounded-lg bg-green-500/20 hover:bg-green-500/30 transition-all border border-green-500/50 text-green-400 font-medium focus:outline-none focus:ring-2 focus:ring-green-500/50"
                      >
                        <Download size={20} className="flex-shrink-0" />
                        <span>Télécharger l'app</span>
                      </button>
                    </div>
                    
                    <div className="p-3 rounded-lg bg-slate-800/30">
                      <h4 className="text-sm font-semibold text-slate-200 mb-2">Version</h4>
                      <p className="text-xs text-slate-400">
                        Version 1.0.0<br />
                        PWA - Progressive Web App
                      </p>
                    </div>
                  </div>
                </AccordionItem>
              </Accordion>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Rules Modal */}
      <RulesModal 
        isOpen={isRulesModalOpen} 
        onClose={() => setIsRulesModalOpen(false)} 
      />
    </motion.aside>
  );
}
