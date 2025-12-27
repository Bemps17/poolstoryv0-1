import { useState, useCallback, useRef, useEffect } from 'react';
import { Toolbar, Canvas, Canvas3D, Loader, Home } from './components';
import { PWAInstallPrompt } from './components/PWAInstallPrompt';
import type { CanvasHandle } from './components/Canvas';
import { useAutoSave, useKeyboardShortcuts } from './hooks';
import { useSettingsStore } from './stores/useSettingsStore';
import { THEMES } from './config/constants';

function App() {
  const [isLoading, setIsLoading] = useState(true);
  const [showHome, setShowHome] = useState(false);
  const canvasRef = useRef<CanvasHandle>(null);
  const { theme, isTV, is3D, discipline, setDiscipline } = useSettingsStore();
  
  // Force Ultimate Pool as default discipline on app load
  useEffect(() => {
    if (discipline !== 'ultimatePool') {
      setDiscipline('ultimatePool');
    }
  }, [discipline, setDiscipline]);

  // Simulate loading time
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
      setShowHome(true);
    }, 1500); // 1.5 seconds loader - plus rapide

    return () => clearTimeout(timer);
  }, []);

  const handleStartApp = useCallback(() => {
    setShowHome(false);
  }, []);
  
  // Enable keyboard shortcuts
  useKeyboardShortcuts();

  // Auto-save hook
  useAutoSave();

  const currentTheme = isTV ? THEMES.tv : THEMES[theme];

  // Show loader
  if (isLoading) {
    return <Loader />;
  }

  // Show home page
  if (showHome) {
    return <Home onStart={handleStartApp} />;
  }

  return (
    <div className="flex flex-col h-[100dvh] w-screen overflow-hidden text-slate-100 font-sans transition-colors duration-300 bg-slate-900"
      style={{ backgroundColor: currentTheme.bg }}
    >
      <style>{`
        :root { color-scheme: dark; }
        body { margin: 0; overscroll-behavior: none; }
        .safe-area-bottom { padding-bottom: env(safe-area-inset-bottom); }
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>

      {/* PWA Install Prompt */}
      <PWAInstallPrompt />

      {/* Main App */}
      <div className="flex-1 flex flex-col bg-slate-900 relative">
        <Toolbar
          onMenuOpen={() => {}}
          getPosition={() => ({ centerX: 0.5, centerY: 0.5 })}
        />
        
        <div className="flex-1 relative overflow-hidden">
          <Canvas
            ref={canvasRef}
          />
          {is3D && (
            <Canvas3D />
          )}
        </div>
      </div>
    </div>
  );
}

export default App;
