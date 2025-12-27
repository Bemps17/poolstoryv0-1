import { lazy, Suspense } from 'react';
import { AlertTriangle } from 'lucide-react';

// Lazy load Scene3D to reduce initial bundle size
const Scene3D = lazy(() => import('./Scene3D/Scene3D').then(m => ({ default: m.Scene3D })));

// Check WebGL support once at module load (safe for SSR with typeof check)
const webGLSupported = typeof window !== 'undefined' && (() => {
  try {
    const canvas = document.createElement('canvas');
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext('webgl') || canvas.getContext('experimental-webgl'))
    );
  } catch {
    return false;
  }
})();

function WebGLFallback() {
  return (
    <div className="w-full h-full flex items-center justify-center bg-slate-800/50 rounded-lg">
      <div className="text-center p-6">
        <AlertTriangle className="w-12 h-12 text-yellow-500 mx-auto mb-4" />
        <h3 className="text-lg font-semibold text-white mb-2">WebGL non disponible</h3>
        <p className="text-slate-400 text-sm">
          Votre navigateur ne supporte pas WebGL.<br />
          Le mode 3D n'est pas disponible.
        </p>
      </div>
    </div>
  );
}

function LoadingFallback() {
  return (
    <div className="w-full h-full flex items-center justify-center bg-slate-800/50 rounded-lg">
      <div className="text-center">
        <div className="w-12 h-12 border-4 border-[#00a2ff] border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <p className="text-slate-400 text-sm">Chargement du mode 3D...</p>
      </div>
    </div>
  );
}

export function Canvas3D() {
  if (!webGLSupported) {
    return <WebGLFallback />;
  }

  return (
    <Suspense fallback={<LoadingFallback />}>
      <Scene3D />
    </Suspense>
  );
}
