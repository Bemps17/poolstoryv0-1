import { Download, Upload } from 'lucide-react';
import { useState } from 'react';
import { useBallsStore } from '../stores/useBallsStore';
import { useSettingsStore } from '../stores/useSettingsStore';
import { vibrate } from '../utils/helpers';
import type { Ball } from '../types';

interface ExportData {
  version: string;
  timestamp: number;
  balls: Ball[];
  settings: {
    discipline: string;
    theme: string;
    showGuides: boolean;
    snapToGrid: boolean;
    is3D: boolean;
    isTV: boolean;
  };
}

export function ImportExport() {
  const { balls, setBalls } = useBallsStore();
  const { discipline, theme, showGuides, snapToGrid, is3D, isTV, hapticEnabled } = useSettingsStore();
  const [importError, setImportError] = useState<string | null>(null);

  const handleExport = () => {
    if (hapticEnabled) vibrate(5);
    
    const exportData: ExportData = {
      version: '1.0.0',
      timestamp: Date.now(),
      balls: balls.map(({ id, x, y, type }) => ({ id, x, y, type })),
      settings: {
        discipline,
        theme,
        showGuides,
        snapToGrid,
        is3D,
        isTV,
      },
    };

    const blob = new Blob([JSON.stringify(exportData, null, 2)], {
      type: 'application/json',
    });
    
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `poolstory-${discipline}-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleImport = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (hapticEnabled) vibrate(5);
    setImportError(null);

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const content = e.target?.result as string;
        const data: ExportData = JSON.parse(content);

        // Validation basique
        if (!data.balls || !Array.isArray(data.balls)) {
          throw new Error('Format invalide : billes manquantes');
        }

        if (!data.settings) {
          throw new Error('Format invalide : paramètres manquants');
        }

        // Valider chaque bille
        const validBalls = data.balls.every(
          (ball) =>
            typeof ball.x === 'number' &&
            typeof ball.y === 'number' &&
            ball.type &&
            ball.id !== undefined
        );

        if (!validBalls) {
          throw new Error('Format invalide : certaines billes ont des données incorrectes');
        }

        // Appliquer les données
        setBalls(data.balls);
        
        // Appliquer les settings si disponibles
        if (data.settings.discipline) {
          // TODO: Mettre à jour les settings dans le store
          console.log('Settings importés:', data.settings);
        }

      } catch (error) {
        setImportError(error instanceof Error ? error.message : 'Erreur lors de l\'import');
      }
    };

    reader.readAsText(file);
    // Reset input pour permettre de ré-importer le même fichier
    event.target.value = '';
  };

  return (
    <div className="space-y-2">
      <button
        onClick={handleExport}
        className="w-full flex items-center gap-3 p-3 rounded-lg bg-slate-800 hover:bg-slate-700 transition-colors border border-slate-700 text-slate-300"
      >
        <Download size={18} />
        <div className="text-left">
          <div className="font-medium">Exporter configuration</div>
          <div className="text-xs text-slate-400">Télécharger JSON</div>
        </div>
      </button>

      <label className="block">
        <input
          type="file"
          accept=".json"
          onChange={handleImport}
          className="hidden"
        />
        <div className="w-full flex items-center gap-3 p-3 rounded-lg bg-slate-800 hover:bg-slate-700 transition-colors border border-slate-700 text-slate-300 cursor-pointer">
          <Upload size={18} />
          <div className="text-left">
            <div className="font-medium">Importer configuration</div>
            <div className="text-xs text-slate-400">Charger un fichier JSON</div>
          </div>
        </div>
      </label>

      {importError && (
        <div className="p-2 rounded bg-red-500/10 border border-red-500/30 text-red-400 text-sm">
          ⚠️ {importError}
        </div>
      )}
    </div>
  );
}
