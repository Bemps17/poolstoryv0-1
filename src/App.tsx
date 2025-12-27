import { useState, useCallback, useRef, useEffect } from 'react';
import { SidebarModern, Toolbar, Canvas, Canvas3D, FullscreenToolbar } from './components';
import { MobileTraining } from './components/mobile';
import type { CanvasHandle } from './components/Canvas';
import { useAutoSave, useTheme } from './hooks';
import { useSettingsStore } from './stores/useSettingsStore';
import { THEMES } from './config/constants';

function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const canvasRef = useRef<CanvasHandle>(null);
  const { theme, isTV, is3D, discipline, setDiscipline } = useSettingsStore();
  
  // Enable automatic theme detection
  useTheme();
  
  // Force Ultimate Pool as default discipline on app load
  useEffect(() => {
    if (discipline !== 'ultimatePool') {
      setDiscipline('ultimatePool');
    }
  }, [discipline, setDiscipline]);
  
  // Auto-save hook
  useAutoSave();

  const currentTheme = isTV ? THEMES.tv : THEMES[theme];

  // Screenshot handler
  const handleScreenshot = useCallback((share?: boolean) => {
    canvasRef.current?.takeScreenshot(share);
  }, []);

  // Get center position for adding balls (called in event handler, not render)
  const getAddBallPosition = useCallback(() => {
    // Return normalized coordinates (0-1) for the playing field
    // Center of the playing field
    return {
      centerX: 0.5,
      centerY: 0.5,
    };
  }, []);

  return (
    <div
      className="flex flex-col h-[100dvh] w-screen overflow-hidden text-slate-100 font-sans transition-colors duration-300"
      style={{ backgroundColor: currentTheme.bg }}
    >
      <style>{`
        :root { color-scheme: dark; }
        body { margin: 0; overscroll-behavior: none; }
        .safe-area-bottom { padding-bottom: env(safe-area-inset-bottom); }
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>

      {/* Layout conditionnel : mobile vs desktop */}
      <div className="flex flex-1 overflow-hidden">
        {/* Vue mobile (écrans < 640px) */}
        <div className="sm:hidden flex flex-col flex-1">
          <MobileTraining />
          
          {/* Canvas mobile - toujours visible */}
          <div className="flex-1 relative">
            {/* Overlay when menu is open */}
            {menuOpen && (
              <div
                className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
                onClick={() => setMenuOpen(false)}
              />
            )}
            
            {/* Canvas - 2D or 3D based on setting */}
            {is3D ? <Canvas3D /> : <Canvas ref={canvasRef} />}
            
            {/* Toolbar mobile */}
            <Toolbar
              onMenuOpen={() => setMenuOpen(true)}
              getPosition={getAddBallPosition}
            />
          </div>
        </div>

        {/* Vue desktop (écrans ≥ 640px) */}
        <div className="hidden sm:flex flex-1">
          {/* Overlay when menu is open */}
          {menuOpen && (
            <div
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
              onClick={() => setMenuOpen(false)}
            />
          )}

          {/* Sidebar */}
          <SidebarModern
            isOpen={menuOpen}
            onClose={() => setMenuOpen(false)}
            onScreenshot={handleScreenshot}
          />

          {/* Canvas - 2D or 3D based on setting */}
          {is3D ? <Canvas3D /> : <Canvas ref={canvasRef} />}

          {/* Toolbar */}
          <Toolbar
            onMenuOpen={() => setMenuOpen(true)}
            getPosition={getAddBallPosition}
          />
        </div>
      </div>

      {/* Fullscreen Toolbar - apparaît en mode plein écran */}
      <FullscreenToolbar
        onScreenshot={handleScreenshot}
        onToggleSidebar={() => setMenuOpen(!menuOpen)}
        showSidebar={menuOpen}
      />
    </div>
  );
}

export default App;
