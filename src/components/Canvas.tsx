import { useRef } from 'react';
import { useCanvas, useDragBall } from '../hooks';
import { useSettingsStore } from '../stores/useSettingsStore';

export function Canvas() {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const { is3D } = useSettingsStore();
  const { canvasRef, metricsRef } = useCanvas(wrapperRef);
  const { handlePointerDown, handlePointerMove, handlePointerUp } = useDragBall(
    canvasRef,
    metricsRef
  );

  return (
    <main
      ref={wrapperRef}
      className="flex-1 relative flex items-center justify-center p-4"
    >
      <div
        className="relative transition-all duration-1000 ease-in-out"
        style={{
          transform: is3D
            ? 'perspective(1500px) rotateX(35deg) translateY(50px) scale(1.1)'
            : 'none',
        }}
      >
        <canvas
          ref={canvasRef}
          className="rounded-sm shadow-[0_50px_100px_-20px_rgba(0,0,0,0.5)] touch-none cursor-crosshair"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerUp}
        />
      </div>
    </main>
  );
}
