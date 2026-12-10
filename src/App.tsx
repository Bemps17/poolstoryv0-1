import { useState, useRef, useEffect, useCallback } from 'react';
import { SidebarModern, FullscreenToolbar } from './components';
import { TableScreen } from './components/table/TableScreen';
import type { CanvasHandle } from './components/Canvas';
import { useTheme } from './hooks';
import { useSettingsStore } from './stores/useSettingsStore';

function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const canvasRef = useRef<CanvasHandle>(null);
  const { discipline, setDiscipline } = useSettingsStore();

  // Automatic theme detection (only when enabled in settings)
  useTheme();

  // Ultimate Pool is the product's discipline: force it on load
  useEffect(() => {
    // Leftover from the removed auto-save hook (zustand persist already saves the board)
    localStorage.removeItem('poolstory_autosave');
    if (discipline !== 'ultimatePool') {
      setDiscipline('ultimatePool');
    }
  }, [discipline, setDiscipline]);

  const handleScreenshot = useCallback((share?: boolean) => {
    void canvasRef.current?.takeScreenshot(share);
  }, []);

  return (
    <>
      <TableScreen canvasRef={canvasRef} onMenuOpen={() => setMenuOpen(true)} />

      {/* Side menu: exercises, favourites, guides, settings */}
      {menuOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm"
          onClick={() => setMenuOpen(false)}
          aria-hidden="true"
        />
      )}
      <SidebarModern isOpen={menuOpen} onClose={() => setMenuOpen(false)} onScreenshot={handleScreenshot} />

      {/* Floating toolbar shown in browser fullscreen mode */}
      <FullscreenToolbar
        onScreenshot={handleScreenshot}
        onToggleSidebar={() => setMenuOpen(!menuOpen)}
        showSidebar={menuOpen}
      />
    </>
  );
}

export default App;
