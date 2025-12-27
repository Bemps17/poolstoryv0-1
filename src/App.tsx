import { useState, useCallback } from 'react';
import { Sidebar, Toolbar, Canvas } from './components';
import { useAutoSave } from './hooks';
import { useSettingsStore } from './stores/useSettingsStore';
import { useBallsStore } from './stores/useBallsStore';
import { THEMES, DISCIPLINES } from './config/constants';
import { vibrate } from './utils/helpers';

function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { theme, isTV, discipline, hapticEnabled } = useSettingsStore();
  const { setBalls } = useBallsStore();

  // Auto-save hook
  useAutoSave();

  const currentTheme = isTV ? THEMES.tv : THEMES[theme];

  // Create rack based on discipline
  const handleSetRack = useCallback(() => {
    if (hapticEnabled) vibrate([10, 30, 10]);

    // Get approximate center (will be adjusted by canvas metrics)
    const centerX = 400;
    const centerY = 200;
    const spacing = 30;

    const newBalls: { id: string; type: string; x: number; y: number }[] = [];
    const disc = DISCIPLINES[discipline];

    if (discipline === 'carom') {
      // Carambole: 3 balls
      newBalls.push(
        { id: 'white', type: 'white', x: centerX * 0.4, y: centerY, },
        { id: 'yellow', type: 'yellow', x: centerX * 1.5, y: centerY * 0.7, },
        { id: 'red', type: 'red', x: centerX * 1.5, y: centerY * 1.3, }
      );
    } else {
      // Pool/Snooker: Triangle rack
      const rackX = centerX * 1.5;
      let ballIndex = 0;

      for (let row = 0; row < 5; row++) {
        for (let col = 0; col <= row; col++) {
          const colors = disc.colors.filter((c) => c !== 'white');
          const colorIndex = ballIndex % colors.length;
          newBalls.push({
            id: `ball_${ballIndex}`,
            type: colors[colorIndex],
            x: rackX + row * spacing * 0.866,
            y: centerY - (row * spacing) / 2 + col * spacing,
          });
          ballIndex++;
        }
      }

      // Cue ball
      newBalls.push({
        id: 'cue',
        type: 'white',
        x: centerX * 0.5,
        y: centerY,
      });
    }

    setBalls(newBalls as Parameters<typeof setBalls>[0]);
    setMenuOpen(false);
  }, [discipline, hapticEnabled, setBalls]);

  return (
    <div
      className="flex flex-col h-[100dvh] w-screen overflow-hidden text-slate-100 transition-colors duration-500"
      style={{ backgroundColor: currentTheme.bg }}
    >
      {/* Overlay when menu is open */}
      {menuOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40"
          onClick={() => setMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <Sidebar
        isOpen={menuOpen}
        onClose={() => setMenuOpen(false)}
        onSetRack={handleSetRack}
      />

      {/* Canvas */}
      <Canvas />

      {/* Toolbar */}
      <Toolbar
        onMenuOpen={() => setMenuOpen(true)}
        centerX={400}
        centerY={200}
      />
    </div>
  );
}

export default App;
