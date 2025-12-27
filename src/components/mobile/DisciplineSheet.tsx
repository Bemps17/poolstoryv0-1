import { BottomSheet } from './BottomSheet';
import { useSettingsStore } from '../../stores/useSettingsStore';
import { DISCIPLINES, type DisciplineId } from '../../config/constants';

interface DisciplineSheetProps {
  isOpen: boolean;
  onClose: () => void;
}

export function DisciplineSheet({ isOpen, onClose }: DisciplineSheetProps) {
  const { discipline, setDiscipline } = useSettingsStore();

  const handleSelectDiscipline = (disciplineId: string) => {
    setDiscipline(disciplineId as DisciplineId);
    onClose();
  };

  return (
    <BottomSheet isOpen={isOpen} onClose={onClose} title="Choisir une discipline">
      <div className="space-y-3">
        {Object.entries(DISCIPLINES).map(([id, config]) => (
          <button
            key={id}
            onClick={() => handleSelectDiscipline(id)}
            className={`w-full flex items-center gap-3 p-3 rounded-lg text-left transition-colors ${
              discipline === id
                ? 'bg-blue-500/20 text-blue-400 border border-blue-500/50'
                : 'bg-slate-800 text-slate-300 border border-slate-700 hover:bg-slate-800/50'
            }`}
          >
            <div className="w-10 h-10 rounded-lg bg-slate-700 flex items-center justify-center text-xl">
              {id === 'ultimatePool' ? '🎱' : id === 'pool' ? '🎱' : id === 'snooker' ? '🔴' : '⚪'}
            </div>
            <div className="flex-1">
              <h4 className="font-medium">{config.name}</h4>
              <p className="text-xs text-slate-400 mt-0.5">
                {Object.values(config.ballCount).reduce((a, b) => a + b, 0)} billes • {id === 'ultimatePool' ? 'Billard américain' : id === 'pool' ? 'Pool classique' : id === 'snooker' ? 'Snooker' : 'Carombole'}
              </p>
            </div>
            {discipline === id && (
              <div className="w-5 h-5 bg-blue-500 rounded-full flex items-center justify-center">
                <span className="text-xs">✓</span>
              </div>
            )}
          </button>
        ))}
      </div>
    </BottomSheet>
  );
}
