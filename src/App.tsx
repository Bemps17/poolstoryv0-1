import { useState, useRef, useEffect, useCallback } from 'react';
import { Capacitor } from '@capacitor/core';
import { App as NativeApp } from '@capacitor/app';
import { SidebarModern, FullscreenToolbar } from './components';
import { TableScreen } from './components/table/TableScreen';
import { QuickScreen } from './components/table/QuickScreen';
import { LibraryScreen } from './components/library/LibraryScreen';
import type { CanvasHandle } from './components/Canvas';
import { useTheme } from './hooks';
import { useBackHandler, handleBack } from './hooks/useBackHandler';
import { useSettingsStore } from './stores/useSettingsStore';
import { useNavStore } from './stores/useNavStore';

function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const canvasRef = useRef<CanvasHandle>(null);
  const { discipline, setDiscipline } = useSettingsStore();
  const screen = useNavStore((s) => s.screen);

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

  // Android back button: close the topmost sheet/menu, else go back, else leave the app
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;
    const sub = NativeApp.addListener('backButton', () => {
      if (!handleBack()) void NativeApp.exitApp();
    });
    return () => {
      void sub.then((s) => s.remove());
    };
  }, []);

  // Close the side menu when switching screens
  const [prevScreen, setPrevScreen] = useState(screen);
  if (prevScreen !== screen) {
    setPrevScreen(screen);
    setMenuOpen(false);
  }

  useBackHandler(menuOpen, () => setMenuOpen(false));

  const handleScreenshot = useCallback((share?: boolean) => {
    void canvasRef.current?.takeScreenshot(share);
  }, []);

  const openSettings = () => setMenuOpen(true);

  return (
    <>
      {screen === 'quick' && <QuickScreen canvasRef={canvasRef} onOpenSettings={openSettings} />}
      {screen === 'library' && <LibraryScreen onOpenSettings={openSettings} />}
      {screen === 'table' && <TableScreen canvasRef={canvasRef} onOpenSettings={openSettings} />}

      {/* Side menu: settings, guides, legacy exercise lists */}
      {menuOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm"
          onClick={() => setMenuOpen(false)}
          aria-hidden="true"
        />
      )}
      <SidebarModern isOpen={menuOpen} onClose={() => setMenuOpen(false)} onScreenshot={handleScreenshot} />

      {/* Floating toolbar shown in browser fullscreen mode */}
      {screen === 'table' && (
        <FullscreenToolbar
          onScreenshot={handleScreenshot}
          onToggleSidebar={() => setMenuOpen(!menuOpen)}
          showSidebar={menuOpen}
        />
      )}
    </>
  );
}

export default App;
