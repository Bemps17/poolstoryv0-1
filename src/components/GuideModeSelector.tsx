import { Grid3X3, Target, Eye, Triangle, MapPin, Ruler } from 'lucide-react';
import { useSettingsStore } from '../stores/useSettingsStore';
import { vibrate } from '../utils/helpers';

const GUIDE_MODES = [
  {
    id: 'grid',
    name: 'Grille',
    description: 'Alignement magnétique',
    icon: Grid3X3,
    color: 'text-slate-400'
  },
  {
    id: 'trajectory',
    name: 'Trajectoire',
    description: 'Ligne pointillée dynamique',
    icon: Target,
    color: 'text-blue-400'
  },
  {
    id: 'ghost',
    name: 'Ghost Ball',
    description: 'Bille fantôme au point d\'impact',
    icon: Eye,
    color: 'text-purple-400'
  },
  {
    id: 'angles',
    name: 'Angles',
    description: 'Visualiser angles de tir',
    icon: Triangle,
    color: 'text-yellow-400'
  },
  {
    id: 'system',
    name: 'Système',
    description: 'Coordonnées X/Y sur la table',
    icon: MapPin,
    color: 'text-green-400'
  },
  {
    id: 'measure',
    name: 'Mesure',
    description: 'Distance entre billes',
    icon: Ruler,
    color: 'text-red-400'
  }
] as const;

export function GuideModeSelector() {
  const { guideMode, setGuideMode, hapticEnabled } = useSettingsStore();

  const handleModeChange = (mode: typeof guideMode) => {
    if (hapticEnabled) vibrate(5);
    setGuideMode(mode);
  };

  return (
    <div className="space-y-2">
      <h4 className="text-xs text-slate-500 font-bold uppercase tracking-widest">Mode de guides</h4>
      
      <div className="grid grid-cols-2 gap-2">
        {GUIDE_MODES.map((mode) => {
          const Icon = mode.icon;
          const isActive = guideMode === mode.id;
          
          return (
            <button
              key={mode.id}
              onClick={() => handleModeChange(mode.id)}
              className={`flex items-center gap-2 p-3 rounded-lg border transition-all ${
                isActive
                  ? 'bg-slate-700 border-slate-600'
                  : 'bg-slate-800 border-slate-700 hover:bg-slate-700'
              }`}
            >
              <Icon size={16} className={isActive ? mode.color : 'text-slate-500'} />
              <div className="text-left flex-1">
                <div className={`text-sm font-medium ${isActive ? mode.color : 'text-slate-300'}`}>
                  {mode.name}
                </div>
                <div className="text-xs text-slate-500">{mode.description}</div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
