import { useRef, forwardRef, useImperativeHandle } from 'react';
import { useCanvas, useDragBall } from '../hooks';
import { useSettingsStore } from '../stores/useSettingsStore';

export interface CanvasHandle {
  takeScreenshot: () => void;
  getMetrics: () => { w: number; h: number; fieldW: number; fieldH: number; rColor: number } | null;
}

export const Canvas = forwardRef<CanvasHandle>(function Canvas(_, ref) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const { is3D } = useSettingsStore();
  const { canvasRef, metricsRef } = useCanvas(wrapperRef);
  const { handlePointerDown, handlePointerMove, handlePointerUp } = useDragBall(
    canvasRef,
    metricsRef
  );

  useImperativeHandle(ref, () => ({
    takeScreenshot: () => {
      if (!canvasRef.current) return;
      const link = document.createElement('a');
      link.download = `poolstory-${new Date().getTime()}.png`;
      link.href = canvasRef.current.toDataURL();
      link.click();
    },
    getMetrics: () => metricsRef.current,
  }));

  return (
    <main
      ref={wrapperRef}
      className="flex-1 relative flex items-center justify-center p-2 sm:p-4 overflow-hidden"
    >
      <div
        className="relative transition-transform duration-700"
        style={{
          transform: is3D
            ? 'perspective(1200px) rotateX(25deg) translateY(20px)'
            : 'none',
        }}
      >
        <canvas
          ref={canvasRef}
          className="rounded-lg shadow-2xl touch-none cursor-move bg-black"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerUp}
        />
      </div>
    </main>
  );
});
