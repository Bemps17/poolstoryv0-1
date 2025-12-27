import { useState, useCallback, useRef } from 'react';
import { Sidebar, Toolbar, Canvas } from './components';
import type { CanvasHandle } from './components/Canvas';
import { useAutoSave } from './hooks';
import { useSettingsStore } from './stores/useSettingsStore';
import { useBallsStore } from './stores/useBallsStore';
import { THEMES, DISCIPLINES } from './config/constants';
import { vibrate } from './utils/helpers';

function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const canvasRef = useRef<CanvasHandle>(null);
  const { theme, isTV, discipline, hapticEnabled } = useSettingsStore();
  const { setBalls } = useBallsStore();

  // Auto-save hook
  useAutoSave();

  const currentTheme = isTV ? THEMES.tv : THEMES[theme];

  // Create Ultimate Pool rack (15 balls + cue ball)
  const handleSetRack = useCallback(() => {
    if (hapticEnabled) vibrate([10, 30, 10]);

    // Get canvas metrics for positioning
    const metrics = canvasRef.current?.getMetrics();
    const fieldW = metrics?.fieldW ?? 400;
    const fieldH = metrics?.fieldH ?? 800;
    const rColor = metrics?.rColor ?? 15;
    const rail = fieldW * 0.085;
    const centerX = fieldW / 2 + rail;
    const r = rColor;
    const dy = r * 1.732; // Vertical spacing for triangle

    const newBalls: { id: string; type: string; x: number; y: number }[] = [];
    const disc = DISCIPLINES[discipline];

    if (discipline === 'carom') {
      // Carambole: 3 balls
      newBalls.push(
        { id: 'white', type: 'white', x: centerX, y: fieldH * 0.2 },
        { id: 'yellow', type: 'yellow', x: centerX - r * 2, y: fieldH * 0.7 },
        { id: 'red', type: 'red', x: centerX + r * 2, y: fieldH * 0.7 }
      );
    } else if (discipline === 'ultimatePool') {
      // Ultimate Pool: 15 balls rack (7 red, 7 yellow, 1 black)
      // Official layout from image (apex = ball 1, back row = 13,6,14,15,7)
      // Row 1 (apex):    1(R)
      // Row 2:           2(R), 9(Y)
      // Row 3:           10(Y), 8(Black), 3(Y)
      // Row 4:           4(R), 11(R), 5(Y), 12(Y)
      // Row 5 (back):    13(Y), 6(R), 14(Y), 15(Y), 7(Y)
      const spotY = fieldH * 0.72;
      const layout = [
        ['red'],                                    // 1
        ['red', 'yellow'],                          // 2, 9
        ['yellow', 'black', 'yellow'],              // 10, 8, 3
        ['red', 'red', 'yellow', 'yellow'],         // 4, 11, 5, 12
        ['yellow', 'red', 'yellow', 'yellow', 'yellow']  // 13, 6, 14, 15, 7
      ];

      layout.forEach((row, i) => {
        const rowY = spotY + (i * dy);
        const xOffset = centerX - (i * r);
        row.forEach((type, j) => {
          newBalls.push({
            id: `ball_${i}_${j}`,
            type,
            x: xOffset + (j * 2 * r),
            y: rowY,
          });
        });
      });

      // Cue ball at baulk
      newBalls.push({
        id: 'cueball',
        type: 'white',
        x: centerX,
        y: fieldH * 0.2,
      });
    } else {
      // Pool US / Snooker: Generic triangle
      const spotY = fieldH * 0.72;
      let ballIndex = 0;
      const colors = disc.colors.filter((c) => c !== 'white');

      for (let row = 0; row < 5; row++) {
        const rowY = spotY + (row * dy);
        const xOffset = centerX - (row * r);
        for (let col = 0; col <= row; col++) {
          const colorIndex = ballIndex % colors.length;
          newBalls.push({
            id: `ball_${ballIndex}`,
            type: colors[colorIndex],
            x: xOffset + (col * 2 * r),
            y: rowY,
          });
          ballIndex++;
        }
      }

      // Cue ball
      newBalls.push({
        id: 'cueball',
        type: 'white',
        x: centerX,
        y: fieldH * 0.2,
      });
    }

    setBalls(newBalls as Parameters<typeof setBalls>[0]);
    setMenuOpen(false);
  }, [discipline, hapticEnabled, setBalls]);

  // Screenshot handler
  const handleScreenshot = useCallback(() => {
    canvasRef.current?.takeScreenshot();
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
        onSetRack={handleSetRack}
        onScreenshot={handleScreenshot}
      />

      {/* Canvas */}
      <Canvas ref={canvasRef} />

      {/* Toolbar */}
      <Toolbar
        onMenuOpen={() => setMenuOpen(true)}
        getPosition={getAddBallPosition}
      />
    </div>
  );
}

export default App;
