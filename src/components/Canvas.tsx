import { useRef, useState, useEffect, forwardRef, useImperativeHandle } from 'react';
import { Trash2, Copy } from 'lucide-react';
import { useCanvas, useDragBall } from '../hooks';
import { useSettingsStore } from '../stores/useSettingsStore';
import { TrainingGuides } from './TrainingGuides';

interface CanvasMetrics {
  w: number;
  h: number;
  fieldW: number;
  fieldH: number;
  rColor: number;
  fieldX: number;
  fieldY: number;
}

export interface CanvasHandle {
  takeScreenshot: (share?: boolean) => Promise<void>;
  getMetrics: () => { w: number; h: number; fieldW: number; fieldH: number; rColor: number } | null;
}

export const Canvas = forwardRef<CanvasHandle>(function Canvas(_, ref) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const { is3D, showGuides } = useSettingsStore();
  const { canvasRef, metricsRef } = useCanvas(wrapperRef);
  const {
    handlePointerDown,
    handlePointerMove,
    handlePointerUp,
    contextMenu,
    handleDeleteBall,
    handleCloseContextMenu,
  } = useDragBall(canvasRef, metricsRef);
  
  // TODO: Implement ball duplication functionality
  const handleDuplicate = () => {
    console.log('Duplicate ball - not implemented yet');
  };
  
  const quickDuplicatePattern = () => {
    console.log('Quick duplicate - not implemented yet');
  };
  
  const duplicateInCircle = () => {
    console.log('Duplicate in circle - not implemented yet');
  };

  // Zoom state (pinch or wheel)
  const [scale, setScale] = useState(1);
  const scaleRef = useRef(1);
  const pointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const initialDistanceRef = useRef<number | null>(null);
  const baseScaleRef = useRef(1);
  const lastTapRef = useRef<number>(0);
  const [loading, setLoading] = useState(true);
  const [canvasState, setCanvasState] = useState<{
    element: HTMLCanvasElement | null;
    context: CanvasRenderingContext2D | null;
    metrics: CanvasMetrics | null;
  }>({
    element: null,
    context: null,
    metrics: null,
  });

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 300);
    return () => clearTimeout(t);
  }, []);

  // Update canvas state when refs change
  useEffect(() => {
    const updateState = () => {
      setCanvasState({
        element: canvasRef.current,
        context: canvasRef.current?.getContext('2d') || null,
        metrics: metricsRef.current,
      });
    };
    
    // Initial update
    updateState();
    
    // Set up a timer to check for updates
    const interval = setInterval(updateState, 100);
    
    return () => clearInterval(interval);
  }, [canvasRef, metricsRef]);

  const clampScale = (v: number) => Math.min(1.6, Math.max(0.7, v));

  const updateScaleFromPointers = () => {
    const pts = Array.from(pointersRef.current.values());
    if (pts.length < 2) return;
    const dx = pts[0].x - pts[1].x;
    const dy = pts[0].y - pts[1].y;
    const dist = Math.hypot(dx, dy);
    if (initialDistanceRef.current === null) {
      initialDistanceRef.current = dist;
      baseScaleRef.current = scaleRef.current;
      return;
    }
    const ratio = dist / initialDistanceRef.current;
    const next = clampScale(baseScaleRef.current * ratio);
    scaleRef.current = next;
    setScale(next);
  };

  const handlePointerDownWrapper = (e: React.PointerEvent) => {
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointersRef.current.size === 2) {
      initialDistanceRef.current = null;
    }
  };

  const handlePointerMoveWrapper = (e: React.PointerEvent) => {
    if (!pointersRef.current.has(e.pointerId)) return;
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointersRef.current.size === 2) {
      updateScaleFromPointers();
    }
  };

  const handlePointerUpWrapper = (e: React.PointerEvent) => {
    pointersRef.current.delete(e.pointerId);
    if (pointersRef.current.size < 2) {
      initialDistanceRef.current = null;
      baseScaleRef.current = scaleRef.current;
    }

    // Double tap to reset zoom
    if (e.isPrimary) {
      const now = Date.now();
      if (now - lastTapRef.current < 250) {
        const next = 1;
        scaleRef.current = next;
        setScale(next);
      }
      lastTapRef.current = now;
    }
  };

  useImperativeHandle(ref, () => ({
    takeScreenshot: async (share = false) => {
      if (!canvasRef.current) return;
      
      // Create HD export (2x scale)
      const originalCanvas = canvasRef.current;
      const hdCanvas = document.createElement('canvas');
      hdCanvas.width = originalCanvas.width * 2;
      hdCanvas.height = originalCanvas.height * 2;
      const hdCtx = hdCanvas.getContext('2d');
      if (!hdCtx) return;
      
      hdCtx.scale(2, 2);
      hdCtx.drawImage(originalCanvas, 0, 0);
      
      const dataUrl = hdCanvas.toDataURL('image/png');
      const filename = `poolstory-${new Date().getTime()}.png`;
      
      // Try Web Share API if share requested and available
      if (share && navigator.share && navigator.canShare) {
        try {
          const blob = await (await fetch(dataUrl)).blob();
          const file = new File([blob], filename, { type: 'image/png' });
          if (navigator.canShare({ files: [file] })) {
            await navigator.share({
              title: 'PoolStory - Ma configuration',
              files: [file],
            });
            return;
          }
        } catch (err) {
          console.log('Share cancelled or failed:', err);
        }
      }
      
      // Fallback: download
      const link = document.createElement('a');
      link.download = filename;
      link.href = dataUrl;
      link.click();
    },
    getMetrics: () => metricsRef.current,
  }));

  return (
    <main
      ref={wrapperRef}
      className="flex-1 relative flex items-center justify-center p-2 sm:p-4 overflow-hidden"
      onPointerDown={handlePointerDownWrapper}
      onPointerMove={handlePointerMoveWrapper}
      onPointerUp={handlePointerUpWrapper}
      onPointerCancel={handlePointerUpWrapper}
    >
      <div
        className="relative transition-transform duration-700"
        style={{
          transform: `${is3D ? 'perspective(1200px) rotateX(25deg) translateY(20px)' : ''} scale(${scale})`,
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

        {/* Skeleton loader */}
        {loading && (
          <div className="absolute inset-0 rounded-lg bg-gradient-to-r from-slate-800 via-slate-700 to-slate-800 animate-pulse opacity-60 pointer-events-none" />
        )}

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
                onClick={() => {
                  handleDuplicate();
                  handleCloseContextMenu();
                }}
                className="flex items-center gap-3 px-4 py-3 text-blue-400 hover:bg-blue-500/20 transition-colors w-full border-b border-slate-700"
              >
                <Copy size={18} />
                <span className="text-sm font-medium">Dupliquer</span>
                <span className="ml-auto text-xs text-slate-400">Ctrl+D</span>
              </button>
              
              <button
                onClick={() => {
                  quickDuplicatePattern();
                  handleCloseContextMenu();
                }}
                className="flex items-center gap-3 px-4 py-3 text-purple-400 hover:bg-purple-500/20 transition-colors w-full border-b border-slate-700"
              >
                <Copy size={18} />
                <span className="text-sm font-medium">Ligne (3)</span>
              </button>
              
              <button
                onClick={() => {
                  duplicateInCircle();
                  handleCloseContextMenu();
                }}
                className="flex items-center gap-3 px-4 py-3 text-green-400 hover:bg-green-500/20 transition-colors w-full border-b border-slate-700"
              >
                <Copy size={18} />
                <span className="text-sm font-medium">Cercle (6)</span>
              </button>
              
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
        
        {/* Training Guides Overlay */}
        {showGuides && (
          <TrainingGuides 
            canvas={canvasState.element} 
            ctx={canvasState.context} 
            metrics={canvasState.metrics} 
          />
        )}
      </div>
    </main>
  );
});
