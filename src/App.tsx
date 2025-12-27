import { useState, useCallback, useRef } from 'react';
import { Sidebar, Toolbar, Canvas, Canvas3D } from './components';
import type { CanvasHandle } from './components/Canvas';
import { useAutoSave, useKeyboardShortcuts } from './hooks';
import { useSettingsStore } from './stores/useSettingsStore';
import { THEMES } from './config/constants';

function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const canvasRef = useRef<CanvasHandle>(null);
  const { theme, isTV, is3D } = useSettingsStore();
  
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
    const metrics = canvasRef.current?.getMetrics();
    if (metrics) {
      const rail = metrics.fieldW * 0.085;
      return {
        centerX: metrics.fieldW / 2 + rail,
        centerY: metrics.fieldH / 2 + rail,
      };
    }
    return { centerX: 200, centerY: 400 };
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

      {/* Overlay when menu is open */}
      {menuOpen && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
          onClick={() => setMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <Sidebar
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
  );
}

export default App;
