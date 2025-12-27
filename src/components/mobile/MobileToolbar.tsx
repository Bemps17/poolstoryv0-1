import { useState } from 'react';
import { Undo2, Redo2, RotateCcw, RotateCw, History } from 'lucide-react';
import { useBallsStore } from '../../stores/useBallsStore';
import { BottomSheet } from './BottomSheet';

interface MobileToolbarProps {
  className?: string;
}

export function MobileToolbar({ className = '' }: MobileToolbarProps) {
  const { undo, redo, canUndo, canRedo } = useBallsStore();
  const [showHistory, setShowHistory] = useState(false);

  const handleUndo = () => {
    if (canUndo()) undo();
  };

  const handleRedo = () => {
    if (canRedo()) redo();
  };

  const handleStepBack = () => {
    // Implémenter la logique de retour en arrière par étapes
    if (canUndo()) {
      undo();
    }
  };

  const handleStepForward = () => {
    // Implémenter la logique d'avancement par étapes
    if (canRedo()) {
      redo();
    }
  };

  return (
    <>
      <div className={`flex items-center justify-center gap-1 ${className}`}>
        <button
          onClick={handleUndo}
          disabled={!canUndo()}
          className="w-10 h-10 min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg bg-slate-800 border border-slate-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all active:scale-95"
          aria-label="Annuler"
          title="Annuler (Ctrl+Z)"
        >
          <Undo2 size={18} className="text-slate-300" />
        </button>

        <button
          onClick={handleStepBack}
          disabled={!canUndo()}
          className="w-10 h-10 min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg bg-slate-800 border border-slate-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all active:scale-95"
          aria-label="Reculer"
          title="Reculer d'une étape"
        >
          <RotateCcw size={18} className="text-slate-300" />
        </button>

        <button
          onClick={handleStepForward}
          disabled={!canRedo()}
          className="w-10 h-10 min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg bg-slate-800 border border-slate-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all active:scale-95"
          aria-label="Avancer"
          title="Avancer d'une étape"
        >
          <RotateCw size={18} className="text-slate-300" />
        </button>

        <button
          onClick={handleRedo}
          disabled={!canRedo()}
          className="w-10 h-10 min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg bg-slate-800 border border-slate-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all active:scale-95"
          aria-label="Refaire"
          title="Refaire (Ctrl+Y)"
        >
          <Redo2 size={18} className="text-slate-300" />
        </button>

        <div className="w-px h-6 bg-slate-700" />

        <button
          onClick={() => setShowHistory(true)}
          className="w-10 h-10 min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg bg-slate-800 border border-slate-700 hover:bg-slate-700 transition-all active:scale-95"
          aria-label="Historique"
          title="Voir l'historique complet"
        >
          <History size={18} className="text-slate-300" />
        </button>
      </div>

      {/* Sheet d'historique */}
      <BottomSheet
        isOpen={showHistory}
        onClose={() => setShowHistory(false)}
        title="Historique des actions"
      >
        <div className="space-y-4">
          <p className="text-sm text-slate-400">
            Historique des modifications de la table de billard.
          </p>
          
          {/* Contenu de l'historique à implémenter */}
          <div className="text-center py-8">
            <p className="text-slate-500 text-sm">
              L'historique détaillé sera bientôt disponible.
            </p>
          </div>
        </div>
      </BottomSheet>
    </>
  );
}
