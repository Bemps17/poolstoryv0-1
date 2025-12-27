import { useRef, forwardRef, useImperativeHandle } from 'react';
import { Trash2 } from 'lucide-react';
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
  const {
    handlePointerDown,
    handlePointerMove,
    handlePointerUp,
    contextMenu,
    handleDeleteBall,
    handleCloseContextMenu,
  } = useDragBall(canvasRef, metricsRef);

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

        {/* Context Menu (Long Press) */}
        {contextMenu && (
          <>
            {/* Backdrop */}
            <div
              className="fixed inset-0 z-40"
              onClick={handleCloseContextMenu}
            />
            {/* Menu */}
            <div
              className="absolute z-50 bg-slate-800/95 backdrop-blur-md rounded-xl border border-slate-600 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150"
              style={{
                left: contextMenu.x,
                top: contextMenu.y,
                transform: 'translate(-50%, -100%) translateY(-8px)',
              }}
            >
              <button
                onClick={handleDeleteBall}
                className="flex items-center gap-3 px-4 py-3 text-red-400 hover:bg-red-500/20 transition-colors w-full"
              >
                <Trash2 size={18} />
                <span className="text-sm font-medium">Supprimer</span>
              </button>
            </div>
          </>
        )}
      </div>
    </main>
  );
});
