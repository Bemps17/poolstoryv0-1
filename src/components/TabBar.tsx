import { Home, Dumbbell, BookOpen, Settings, Maximize2 } from 'lucide-react';
import { useFullscreen } from '../hooks/useFullscreen';

interface TabBarProps {
  activeTab: 'home' | 'exercises' | 'guides' | 'settings';
  onTabChange: (tab: 'home' | 'exercises' | 'guides' | 'settings') => void;
  onShare?: () => void;
}

export function TabBar({ activeTab, onTabChange, onShare }: TabBarProps) {
  const { isFullscreen, toggleFullscreen, isSupported } = useFullscreen();

  const tabs = [
    { id: 'home' as const, icon: Home, label: 'Accueil' },
    { id: 'exercises' as const, icon: Dumbbell, label: 'Exercices' },
    { id: 'guides' as const, icon: BookOpen, label: 'Guides' },
    { id: 'settings' as const, icon: Settings, label: 'Paramètres' },
  ];

  return (
    <div className="bg-slate-900/95 backdrop-blur-md border-t border-slate-700 safe-area-bottom">
      <div className="flex items-center justify-around px-2 py-2">
        {tabs.map(({ id, icon: Icon, label }) => (
          <button
            key={id}
            onClick={() => onTabChange(id)}
            className={`flex flex-col items-center justify-center gap-1 px-3 py-2 rounded-lg transition-all min-w-[60px] ${
              activeTab === id
                ? 'text-blue-400 bg-slate-800/50'
                : 'text-slate-400 hover:text-slate-300'
            }`}
          >
            <Icon size={20} />
            <span className="text-xs font-medium hidden xs:block">{label}</span>
          </button>
        ))}
        
        {/* Share and Fullscreen buttons */}
        <div className="flex items-center gap-1 ml-2 pl-2 border-l border-slate-700">
          {onShare && (
            <button
              onClick={onShare}
              className="p-2 rounded-lg text-slate-400 hover:text-slate-300 hover:bg-slate-800/50 transition-all"
              title="Partager"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.367 2.684 3 3 0 00-5.367-2.684z" />
              </svg>
            </button>
          )}
          
          {isSupported && (
            <button
              onClick={toggleFullscreen}
              className="p-2 rounded-lg text-slate-400 hover:text-slate-300 hover:bg-slate-800/50 transition-all"
              title={isFullscreen ? "Quitter le plein écran" : "Plein écran"}
            >
              <Maximize2 size={20} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
