import { Menu, X, Dumbbell, ChevronDown } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSettingsStore } from '../../stores/useSettingsStore';
import { DISCIPLINES } from '../../config/constants';

interface MobileHeaderProps {
  onMenuOpen: () => void;
  onDisciplineChange: () => void;
}

export function MobileHeader({ onMenuOpen, onDisciplineChange }: MobileHeaderProps) {
  const { discipline } = useSettingsStore();
  const currentDiscipline = DISCIPLINES[discipline];

  return (
    <header className="sticky top-0 z-40 bg-slate-900/95 backdrop-blur-md border-b border-slate-700/50 px-4 py-3">
      <div className="flex items-center justify-between">
        {/* Logo */}
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-gradient-to-br from-green-500 to-green-700 rounded-lg flex items-center justify-center">
            <Dumbbell size={16} className="text-white" />
          </div>
        </div>

        {/* Centre : titre et discipline */}
        <button
          onClick={onDisciplineChange}
          className="flex flex-col items-center min-w-[120px] px-2 py-1 rounded-lg hover:bg-slate-800/50 transition-colors"
        >
          <h1 className="text-sm font-semibold text-slate-200">Exercices</h1>
          <div className="flex items-center gap-1 text-xs text-slate-400">
            <span>{currentDiscipline.name}</span>
            <ChevronDown size={12} />
          </div>
        </button>

        {/* Menu burger */}
        <button
          onClick={onMenuOpen}
          className="w-10 h-10 min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg hover:bg-slate-800/50 transition-colors"
          aria-label="Ouvrir le menu"
        >
          <Menu size={20} className="text-slate-300" />
        </button>
      </div>
    </header>
  );
}

interface DrawerProps {
  isOpen: boolean;
  onClose: () => void;
  children: React.ReactNode;
}

export function Drawer({ isOpen, onClose, children }: DrawerProps) {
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
          
          {/* Drawer */}
          <motion.div
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed left-0 top-0 bottom-0 w-80 bg-slate-900 z-50 overflow-y-auto"
          >
            <div className="sticky top-0 bg-slate-900/95 backdrop-blur-md border-b border-slate-700/50 p-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-slate-200">Menu</h2>
                <button
                  onClick={onClose}
                  className="w-8 h-8 min-w-[32px] min-h-[32px] flex items-center justify-center rounded-lg hover:bg-slate-800 transition-colors"
                  aria-label="Fermer le menu"
                >
                  <X size={18} className="text-slate-400" />
                </button>
              </div>
            </div>
            
            <div className="p-4">
              {children}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
