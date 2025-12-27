import { useState, useCallback, useRef, useEffect } from 'react';
import { SidebarModern, Toolbar, Canvas, Canvas3D, FullscreenToolbar, Loader, Home } from './components';
import type { CanvasHandle } from './components/Canvas';
import { useAutoSave, useKeyboardShortcuts, useFullscreen } from './hooks';
import { useSettingsStore } from './stores/useSettingsStore';
import { THEMES } from './config/constants';

function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [showHome, setShowHome] = useState(false);
  const canvasRef = useRef<CanvasHandle>(null);
  const { theme, isTV, is3D, discipline, setDiscipline, toggleGuides } = useSettingsStore();
  
  // Fullscreen hook
  const { isFullscreen, isSupported, containerRef, toggleFullscreen } = useFullscreen();
  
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

  // Show loader
  if (isLoading) {
    return <Loader />;
  }

  // Show home page
  if (showHome) {
    return <Home onStart={handleStartApp} />;
  }

  return (
    <div
      ref={containerRef}
      className={`flex flex-col h-[100dvh] w-screen overflow-hidden text-slate-100 font-sans transition-colors duration-300 ${
        isFullscreen ? '' : 'bg-slate-900'
      }`}
      style={{ backgroundColor: isFullscreen ? '#000' : currentTheme.bg }}
    >
      <style>{`
        :root { color-scheme: dark; }
        body { margin: 0; overscroll-behavior: none; }
        .safe-area-bottom { padding-bottom: env(safe-area-inset-bottom); }
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
        ${isFullscreen ? '.fullscreen-canvas { height: 100vh !important; width: 100vw !important; } .fullscreen-canvas main { width: 100vw !important; height: 100vh !important; }' : ''}
      `}</style>

      {/* Fullscreen Toolbar - visible only in fullscreen */}
      {isSupported && (
        <FullscreenToolbar
          isVisible={isFullscreen}
          onToggleFullscreen={toggleFullscreen}
          onToggleSettings={() => setMenuOpen(!menuOpen)}
          onScreenshot={handleScreenshot}
          onToggleGrid={undefined}
          onToggleGuides={toggleGuides}
          isFullscreen={isFullscreen}
        />
      )}

      {/* Overlay when menu is open */}
      {menuOpen && !isFullscreen && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
          onClick={() => setMenuOpen(false)}
        />
      )}

      {/* Sidebar - hidden in fullscreen unless explicitly opened */}
      {(!isFullscreen || menuOpen) && (
        <SidebarModern
          isOpen={menuOpen}
          onClose={() => setMenuOpen(false)}
          onScreenshot={handleScreenshot}
          onToggleFullscreen={isSupported ? toggleFullscreen : undefined}
        />
      )}

      {/* Canvas - 2D or 3D based on setting */}
      <div className={`flex-1 relative w-full h-full ${isFullscreen ? 'fullscreen-canvas' : ''}`}>
        {is3D ? <Canvas3D /> : <Canvas ref={canvasRef} />}
      </div>

      {/* Toolbar - hidden in fullscreen */}
      {!isFullscreen && (
        <Toolbar
          onMenuOpen={() => setMenuOpen(true)}
          getPosition={getAddBallPosition}
        />
      )}
    </div>
  );
}

export default App;
