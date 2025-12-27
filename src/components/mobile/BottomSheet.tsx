import { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';

interface BottomSheetProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}

export function BottomSheet({ isOpen, onClose, title, children }: BottomSheetProps) {
  // Fermer avec la touche Escape
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      document.body.style.overflow = 'hidden';
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-40"
            onClick={onClose}
          />
          
          {/* Bottom Sheet */}
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed left-0 right-0 bottom-0 bg-slate-900 rounded-t-2xl z-50 max-h-[80vh] overflow-hidden"
          >
            {/* Handle */}
            <div className="flex justify-center py-2">
              <div className="w-10 h-1 bg-slate-600 rounded-full" />
            </div>
            
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-slate-700/50">
              <h3 className="text-lg font-semibold text-slate-200">{title}</h3>
              <button
                onClick={onClose}
                className="w-8 h-8 min-w-[32px] min-h-[32px] flex items-center justify-center rounded-lg hover:bg-slate-800 transition-colors"
                aria-label="Fermer"
              >
                <X size={18} className="text-slate-400" />
              </button>
            </div>
            
            {/* Content */}
            <div className="overflow-y-auto max-h-[60vh] px-4 py-4">
              {children}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

interface FilterSheetProps {
  isOpen: boolean;
  onClose: () => void;
  onApply: () => void;
  onReset: () => void;
  selectedType: 'all' | 'basic' | 'advanced';
  setSelectedType: (type: 'all' | 'basic' | 'advanced') => void;
  selectedCategory: string;
  setSelectedCategory: (category: string) => void;
  selectedLevel: string;
  setSelectedLevel: (level: string) => void;
  activeFilters: number;
}

export function FilterSheet({
  isOpen,
  onClose,
  onApply,
  onReset,
  selectedType,
  setSelectedType,
  selectedCategory,
  setSelectedCategory,
  selectedLevel,
  setSelectedLevel,
  activeFilters
}: FilterSheetProps) {
  const exerciseTypes = [
    { id: 'all', label: 'Tous les types', icon: '📚' },
    { id: 'basic', label: 'Exercices fondamentaux', icon: '🎯' },
    { id: 'advanced', label: 'Exercices experts', icon: '🏆' }
  ];

  const categories = [
    { id: 'all', label: 'Toutes catégories', icon: '📋' },
    { id: 'positioning', label: 'Position', icon: '🎯' },
    { id: 'technique', label: 'Technique', icon: '⚡' },
    { id: 'game', label: 'Jeu', icon: '🎮' },
    { id: 'drill', label: 'Entraînement', icon: '🏃' },
    { id: 'control', label: 'Contrôle', icon: '🎚️' },
    { id: 'bande', label: 'Bandes', icon: '↩️' },
    { id: 'strategy', label: 'Stratégie', icon: '🧠' },
    { id: 'mental', label: 'Mental', icon: '💪' },
    { id: 'match', label: 'Match', icon: '🏆' }
  ];

  const levels = [
    { id: 'all', label: 'Tous niveaux', icon: '' },
    { id: 'beginner', label: 'Débutant', icon: '🟢' },
    { id: 'intermediate', label: 'Intermédiaire', icon: '🟡' },
    { id: 'advanced', label: 'Avancé', icon: '🟠' },
    { id: 'expert', label: 'Expert', icon: '🔴' },
    { id: 'pro', label: 'Pro', icon: '🏆' }
  ];

  return (
    <BottomSheet isOpen={isOpen} onClose={onClose} title="Filtres">
      <div className="space-y-6">
        {/* Type d'exercices */}
        <div>
          <h4 className="text-sm font-medium text-slate-300 mb-3">Type d'exercices</h4>
          <div className="space-y-2">
            {exerciseTypes.map((type) => (
              <button
                key={type.id}
                onClick={() => setSelectedType(type.id as 'all' | 'basic' | 'advanced')}
                className={`w-full flex items-center gap-3 p-3 rounded-lg text-left transition-colors ${
                  selectedType === type.id
                    ? 'bg-blue-500/20 text-blue-400 border border-blue-500/50'
                    : 'bg-slate-800 text-slate-300 border border-slate-700 hover:bg-slate-800/50'
                }`}
              >
                <span className="text-xl">{type.icon}</span>
                <span className="text-sm font-medium">{type.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Niveau */}
        <div>
          <h4 className="text-sm font-medium text-slate-300 mb-3">Niveau</h4>
          <div className="space-y-2">
            {levels.map((level) => (
              <button
                key={level.id}
                onClick={() => setSelectedLevel(level.id)}
                className={`w-full flex items-center gap-3 p-3 rounded-lg text-left transition-colors ${
                  selectedLevel === level.id
                    ? 'bg-blue-500/20 text-blue-400 border border-blue-500/50'
                    : 'bg-slate-800 text-slate-300 border border-slate-700 hover:bg-slate-800/50'
                }`}
              >
                <span className="text-lg">{level.icon}</span>
                <span className="text-sm font-medium">{level.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Catégories */}
        <div>
          <h4 className="text-sm font-medium text-slate-300 mb-3">Catégories</h4>
          <div className="flex flex-wrap gap-2">
            {categories.map((category) => (
              <button
                key={category.id}
                onClick={() => setSelectedCategory(category.id)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                  selectedCategory === category.id
                    ? 'bg-blue-500 text-white'
                    : 'bg-slate-800 text-slate-300 border border-slate-700 hover:bg-slate-800/50'
                }`}
              >
                <span className="mr-2">{category.icon}</span>
                {category.label}
              </button>
            ))}
          </div>
        </div>

        {/* Boutons d'action */}
        <div className="flex gap-3 pt-4 border-t border-slate-700/50">
          <button
            onClick={onReset}
            className="flex-1 px-4 py-3 rounded-lg bg-slate-800 text-slate-300 font-medium hover:bg-slate-700 transition-colors"
          >
            Réinitialiser
          </button>
          <button
            onClick={() => {
              onApply();
              onClose();
            }}
            className="flex-1 px-4 py-3 rounded-lg bg-blue-500 text-white font-medium hover:bg-blue-600 transition-colors"
          >
            Appliquer ({activeFilters})
          </button>
        </div>
      </div>
    </BottomSheet>
  );
}
