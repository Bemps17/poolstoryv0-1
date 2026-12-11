import { useRef, useEffect } from 'react';
import { Capacitor } from '@capacitor/core';
import { App as NativeApp } from '@capacitor/app';
import { TableScreen } from './components/table/TableScreen';
import { QuickScreen } from './components/table/QuickScreen';
import { LibraryScreen } from './components/library/LibraryScreen';
import { ExercisesScreen } from './components/exercises/ExercisesScreen';
import { SettingsScreen } from './components/settings/SettingsScreen';
import type { CanvasHandle } from './components/Canvas';
import { handleBack } from './hooks/useBackHandler';
import { useSettingsStore } from './stores/useSettingsStore';
import { useNavStore } from './stores/useNavStore';
import { THEMES } from './config/constants';

function App() {
  const canvasRef = useRef<CanvasHandle>(null);
  const { discipline, setDiscipline, theme, setTheme, autoTheme, toggleAutoTheme } = useSettingsStore();
  const screen = useNavStore((s) => s.screen);
  const go = useNavStore((s) => s.go);

  // Ultimate Pool is the product's discipline: force it on load
  useEffect(() => {
    // Leftover from the removed auto-save hook (zustand persist already saves the board)
    localStorage.removeItem('poolstory_autosave');
    if (discipline !== 'ultimatePool') setDiscipline('ultimatePool');
  }, [discipline, setDiscipline]);

  // Only the cloths offered in the settings are kept (older versions had light/neon/TV looks)
  useEffect(() => {
    if (autoTheme) toggleAutoTheme();
    if (!THEMES[theme]?.label) setTheme('standard');
  }, [theme, setTheme, autoTheme, toggleAutoTheme]);

  // Android back button: close the topmost sheet, else go back, else leave the app
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;
    const sub = NativeApp.addListener('backButton', () => {
      if (!handleBack()) void NativeApp.exitApp();
    });
    return () => {
      void sub.then((s) => s.remove());
    };
  }, []);

  const openSettings = () => go('settings');

  switch (screen) {
    case 'table':
      return <TableScreen canvasRef={canvasRef} onOpenSettings={openSettings} />;
    case 'library':
      return <LibraryScreen />;
    case 'exercises':
      return <ExercisesScreen />;
    case 'settings':
      return <SettingsScreen />;
    default:
      return <QuickScreen canvasRef={canvasRef} onOpenSettings={openSettings} />;
  }
}

export default App;
