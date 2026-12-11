import { useRef, useEffect, useState } from 'react';
import { Capacitor } from '@capacitor/core';
import { App as NativeApp } from '@capacitor/app';
import { TableScreen } from './components/table/TableScreen';
import { QuickScreen } from './components/table/QuickScreen';
import { LibraryScreen } from './components/library/LibraryScreen';
import { TrainScreen } from './components/learn/TrainScreen';
import { SimScreen } from './components/sim/SimScreen';
import { TabBar } from './components/nav/TabBar';
import { SettingsScreen } from './components/settings/SettingsScreen';
import type { CanvasHandle } from './components/Canvas';
import { handleBack } from './hooks/useBackHandler';
import { useSettingsStore } from './stores/useSettingsStore';
import { useNavStore, isTab } from './stores/useNavStore';
import { THEMES } from './config/constants';
import { useUpdateStore } from './stores/useUpdateStore';
import { getAppVersion } from './services/appInfo';
import { ChangelogSheet } from './components/settings/ChangelogSheet';

function App() {
  const canvasRef = useRef<CanvasHandle>(null);
  const { discipline, setDiscipline, theme, setTheme, autoTheme, toggleAutoTheme } = useSettingsStore();
  const screen = useNavStore((s) => s.screen);
  const go = useNavStore((s) => s.go);
  const fullscreen = useNavStore((s) => s.fullscreen);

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

  // After an update: show what's new once. Then look for a newer version, at most once a day.
  const [whatsNew, setWhatsNew] = useState(false);
  useEffect(() => {
    void getAppVersion().then(({ build }) => {
      const { lastSeenBuild, setLastSeenBuild, lastCheck, check } = useUpdateStore.getState();
      if (build > lastSeenBuild) {
        if (lastSeenBuild > 0) setWhatsNew(true);
        setLastSeenBuild(build);
      }
      if (Capacitor.isNativePlatform() && Date.now() - lastCheck > 24 * 3600 * 1000) void check();
    });
  }, []);

  const openSettings = () => go('settings');

  const screens = {
    quick: <QuickScreen canvasRef={canvasRef} onOpenSettings={openSettings} />,
    table: <TableScreen canvasRef={canvasRef} onOpenSettings={openSettings} />,
    library: <LibraryScreen />,
    train: <TrainScreen />,
    sim: <SimScreen />,
    settings: <SettingsScreen />,
  };

  return (
    <>
      {isTab(screen) ? (
        // Tabs: the screen, and the tab bar under it (on its left in landscape)
        <div className="flex h-[100dvh] w-screen flex-col bg-ground landscape:flex-row-reverse">
          <div className="flex min-h-0 min-w-0 flex-1">{screens[screen]}</div>
          {!(screen === 'sim' && fullscreen) && <TabBar current={screen} />}
        </div>
      ) : (
        screens[screen]
      )}
      <ChangelogSheet open={whatsNew} onClose={() => setWhatsNew(false)} onlyLatest />
    </>
  );
}

export default App;
