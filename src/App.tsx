import { useState, useCallback, useRef, useEffect } from 'react';
import { SidebarModern, Toolbar, Canvas, Canvas3D, FullscreenToolbar, TabBar } from './components';
import type { CanvasHandle } from './components/Canvas';
import { useAutoSave, useKeyboardShortcuts, useFullscreen, useBackButton } from './hooks';
import { useSettingsStore } from './stores/useSettingsStore';
import { THEMES } from './config/constants';

function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'home' | 'exercises' | 'guides' | 'settings'>('home');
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
  
  // Enable keyboard shortcuts
  useKeyboardShortcuts();

  // Auto-save hook
  useAutoSave();

  // Handle back button - return to home instead of closing app
  const handleBackButton = useCallback(() => {
    if (activeTab !== 'home') {
      setActiveTab('home');
      return true; // Prevent default back action
    }
    if (menuOpen) {
      setMenuOpen(false);
      return true; // Prevent default back action
    }
    return false; // Allow default back action (close app)
  }, [activeTab, menuOpen]);

  useBackButton(handleBackButton);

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
          activeTab={activeTab}
          onTabChange={setActiveTab}
        />
      )}

      {/* Canvas - 2D or 3D based on setting */}
      <div className={`flex-1 relative w-full h-full ${isFullscreen ? 'fullscreen-canvas' : ''}`}>
        {is3D ? <Canvas3D /> : <Canvas ref={canvasRef} />}
      </div>

      {/* Toolbar - hidden in fullscreen and on mobile (replaced by TabBar) */}
      {!isFullscreen && (
        <div className="hidden sm:block">
          <Toolbar
            onMenuOpen={() => setMenuOpen(true)}
            getPosition={getAddBallPosition}
            onToggleFullscreen={isSupported ? toggleFullscreen : undefined}
          />
        </div>
      )}

      {/* TabBar - visible on mobile, hidden on desktop and fullscreen */}
      {!isFullscreen && (
        <div className="sm:hidden">
          <TabBar
            activeTab={activeTab}
            onTabChange={setActiveTab}
            onShare={() => handleScreenshot(true)}
          />
        </div>
      )}
    </div>
  );
}

export default App;
