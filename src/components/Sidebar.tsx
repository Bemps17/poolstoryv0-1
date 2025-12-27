import { X, Monitor, Box, Layers, Triangle, Trash2 } from 'lucide-react';
import { useSettingsStore } from '../stores/useSettingsStore';
import { useBallsStore } from '../stores/useBallsStore';
import { DISCIPLINES } from '../config/constants';
import { vibrate } from '../utils/helpers';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  onSetRack: () => void;
}

export function Sidebar({ isOpen, onClose, onSetRack }: SidebarProps) {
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

  const handleDisciplineChange = (key: 'pool' | 'snooker' | 'carom') => {
    if (hapticEnabled) vibrate(5);
    setDiscipline(key);
    onClose();
  };

  const handleClearTable = () => {
    if (hapticEnabled) vibrate([10, 30, 10]);
    clearBalls();
  };

  return (
    <div
      className={`fixed inset-y-0 left-0 w-80 glass border-r border-white/10 z-50 transform transition-transform duration-300 p-6 ${
        isOpen ? 'translate-x-0' : '-translate-x-full'
      }`}
    >
      <div className="flex justify-between items-center mb-10">
        <h2 className="text-xl font-black italic tracking-tighter">
          <span className="text-[#00a2ff]">POOL</span>STORY
        </h2>
        <button
          onClick={onClose}
          className="p-2 hover:bg-white/10 rounded-full transition-colors"
        >
          <X size={20} />
        </button>
      </div>

      <div className="space-y-8">
        <section>
          <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block mb-4">
            Discipline
          </label>
          <div className="grid grid-cols-1 gap-2">
            {(Object.entries(DISCIPLINES) as [keyof typeof DISCIPLINES, typeof DISCIPLINES[keyof typeof DISCIPLINES]][]).map(
              ([key, d]) => (
                <button
                  key={key}
                  onClick={() => handleDisciplineChange(key)}
                  className={`flex items-center justify-between p-3 rounded-xl border transition-all ${
                    discipline === key
                      ? 'bg-[#00a2ff] border-[#00a2ff] text-black font-bold'
                      : 'bg-white/5 border-white/10 hover:bg-white/10'
                  }`}
                >
                  {d.name} <Layers size={16} opacity={0.5} />
                </button>
              )
            )}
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

        <section className="pt-4 border-t border-white/10">
          <button
            onClick={onSetRack}
            className="w-full py-4 bg-white text-black rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-[#00a2ff] transition-colors mb-2"
          >
            <Triangle size={18} fill="currentColor" /> Placer Rack
          </button>
          <button
            onClick={handleClearTable}
            className="w-full py-4 bg-red-500/10 text-red-400 rounded-2xl font-bold border border-red-500/20 hover:bg-red-500/20 transition-colors"
          >
            <Trash2 size={18} className="inline mr-2" />
            Vider la table
          </button>
        </section>
      </div>
    </div>
  );
}
