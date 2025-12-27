import { X, Monitor, Box, Triangle, Trash2, Save, Layers } from 'lucide-react';
import { useSettingsStore } from '../stores/useSettingsStore';
import { useBallsStore } from '../stores/useBallsStore';
import { DISCIPLINES } from '../config/constants';
import type { DisciplineKey } from '../config/constants';
import { vibrate } from '../utils/helpers';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  onSetRack: () => void;
  onScreenshot?: () => void;
}

export function Sidebar({ isOpen, onClose, onSetRack, onScreenshot }: SidebarProps) {
  const { 
    discipline, 
    setDiscipline, 
    isTV, 
    toggleTV, 
    is3D, 
    toggle3D,
    hapticEnabled 
  } = useSettingsStore();
  const { clearBalls } = useBallsStore();

  const handleDisciplineChange = (key: DisciplineKey) => {
    if (hapticEnabled) vibrate(5);
    setDiscipline(key);
    onClose();
  };

  const handleClearTable = () => {
    if (hapticEnabled) vibrate([10, 30, 10]);
    clearBalls();
  };

  const handleScreenshot = () => {
    if (onScreenshot) {
      onScreenshot();
      onClose();
    }
  };

  return (
    <div
      className={`fixed inset-y-0 left-0 w-72 bg-slate-900 border-r border-slate-700 z-50 transform transition-transform duration-300 ease-out p-6 shadow-2xl ${
        isOpen ? 'translate-x-0' : '-translate-x-full'
      }`}
    >
      <div className="flex justify-between items-center mb-8">
        <h2 className="text-2xl font-black tracking-tighter">
          <span className="text-[#00a2ff]">ULTIMATE</span> POOL
        </h2>
        <button
          onClick={onClose}
          className="lg:hidden text-slate-400"
        >
          <X size={24} />
        </button>
      </div>

      <div className="space-y-6">
        <section>
          <h3 className="text-xs text-slate-500 font-bold uppercase tracking-widest mb-3">
            Discipline
          </h3>
          <div className="space-y-2">
            {(Object.keys(DISCIPLINES) as DisciplineKey[]).map((key) => (
              <button
                key={key}
                onClick={() => handleDisciplineChange(key)}
                className={`w-full flex items-center justify-between p-3 rounded-lg transition-colors border ${
                  discipline === key
                    ? 'bg-[#00a2ff] border-[#00a2ff] text-black font-bold'
                    : 'bg-slate-800 border-slate-700 hover:bg-slate-700'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Layers size={18} />
                  {DISCIPLINES[key].name}
                </div>
              </button>
            ))}
          </div>
        </section>

        <section>
          <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block mb-4">
            Paramètres Vidéo
          </label>
          <div className="space-y-2">
            <button
              onClick={toggleTV}
              className="w-full flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition-colors"
            >
              <div className="flex items-center gap-3">
                <Monitor size={18} /> Mode Broadcast
              </div>
              <div
                className={`w-10 h-5 rounded-full relative transition-colors ${
                  isTV ? 'bg-[#00a2ff]' : 'bg-slate-700'
                }`}
              >
                <div
                  className={`absolute top-1 w-3 h-3 bg-white rounded-full transition-all ${
                    isTV ? 'left-6' : 'left-1'
                  }`}
                />
              </div>
            </button>
            <button
              onClick={toggle3D}
              className="w-full flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition-colors"
            >
              <div className="flex items-center gap-3">
                <Box size={18} /> Perspective 3D
              </div>
              <div
                className={`w-10 h-5 rounded-full relative transition-colors ${
                  is3D ? 'bg-[#00a2ff]' : 'bg-slate-700'
                }`}
              >
                <div
                  className={`absolute top-1 w-3 h-3 bg-white rounded-full transition-all ${
                    is3D ? 'left-6' : 'left-1'
                  }`}
                />
              </div>
            </button>
          </div>
        </section>

        <section>
          <h3 className="text-xs text-slate-500 font-bold uppercase tracking-widest mb-3">Jeu</h3>
          <button
            onClick={onSetRack}
            className="w-full flex items-center gap-3 p-3 rounded-lg bg-slate-800 hover:bg-slate-700 transition-colors border border-slate-700 mb-2"
          >
            <Triangle size={18} /> Rack Officiel (15)
          </button>
          <button
            onClick={handleClearTable}
            className="w-full flex items-center gap-3 p-3 rounded-lg bg-slate-800 hover:bg-slate-700 transition-colors border border-slate-700 text-red-400"
          >
            <Trash2 size={18} /> Vider la table
          </button>
        </section>

        <section>
          <h3 className="text-xs text-slate-500 font-bold uppercase tracking-widest mb-3">Outils</h3>
          <button
            onClick={handleScreenshot}
            className="w-full flex items-center gap-3 p-3 rounded-lg bg-slate-800 hover:bg-slate-700 transition-colors border border-slate-700"
          >
            <Save size={18} /> Exporter Image
          </button>
        </section>
      </div>
    </div>
  );
}
