import { Download, Upload, Target, Zap, Trophy, Activity, Grid3X3, ChevronDown } from 'lucide-react';
import { useState } from 'react';
import { useBallsStore } from '../stores/useBallsStore';
import { usePositionsStore } from '../stores/usePositionsStore';
import { useSettingsStore } from '../stores/useSettingsStore';
import { vibrate } from '../utils/helpers';
import { TRAINING_CONFIGS, CONFIG_CATEGORIES, DIFFICULTY_COLORS, type TrainingConfig } from '../data/trainingConfigs';
import { motion, AnimatePresence } from 'framer-motion';

export function TrainingConfigs() {
  const { balls } = useBallsStore();
  const { hapticEnabled } = useSettingsStore();
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [savedConfigs, setSavedConfigs] = useState<TrainingConfig[]>([]);
  const [showSaveDialog, setShowSaveDialog] = useState(false);
  const [configName, setConfigName] = useState('');

  // Get icon component outside render
  const CategoryIcon = (() => {
    type IconComponent = React.ComponentType<{ size?: number; className?: string }>;
    const icons: Record<string, IconComponent> = {
      all: Grid3X3,
      positioning: Target,
      technique: Zap,
      game: Trophy,
      drill: Activity
    };
    return icons[selectedCategory] || Grid3X3;
  })();

  // Filtrer les configurations selon la catégorie et la discipline
  const filteredConfigs = TRAINING_CONFIGS.filter(config => {
    const categoryMatch = selectedCategory === 'all' || config.category === selectedCategory;
    // Pour l'instant, on montre tout. On pourra filtrer par discipline plus tard
    return categoryMatch;
  });

  // Charger une configuration
  const loadConfig = (config: TrainingConfig) => {
    if (hapticEnabled) vibrate(5);
    // Detach from any saved position so "Enregistrer" can't overwrite it
    usePositionsStore.getState().openExercise(config.balls);
  };

  // Sauvegarder la configuration actuelle
  const saveCurrentConfig = () => {
    if (!configName.trim()) return;
    
    const newConfig: TrainingConfig = {
      id: `custom-${Date.now()}`,
      name: configName,
      description: 'Configuration personnalisée',
      difficulty: 'intermediate',
      category: 'drill',
      balls: [...balls],
      tags: ['personnalisé']
    };

    setSavedConfigs([...savedConfigs, newConfig]);
    setConfigName('');
    setShowSaveDialog(false);
    if (hapticEnabled) vibrate(10);
  };

  // Exporter une configuration
  const exportConfig = (config: TrainingConfig) => {
    if (hapticEnabled) vibrate(5);
    
    const exportData = {
      version: '1.0.0',
      timestamp: Date.now(),
      config: {
        name: config.name,
        description: config.description,
        difficulty: config.difficulty,
        category: config.category,
        balls: config.balls,
        tags: config.tags
      }
    };

    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `poolstory-${config.name.toLowerCase().replace(/\s+/g, '-')}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  // Importer une configuration
  const importConfig = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = JSON.parse(event.target?.result as string);
        
        if (data.config && data.config.balls) {
          const importedConfig: TrainingConfig = {
            id: `imported-${Date.now()}`,
            name: data.config.name || 'Configuration importée',
            description: data.config.description || '',
            difficulty: data.config.difficulty || 'intermediate',
            category: data.config.category || 'drill',
            balls: data.config.balls,
            tags: [...(data.config.tags || []), 'importé']
          };

          setSavedConfigs([...savedConfigs, importedConfig]);
          if (hapticEnabled) vibrate(10);
        }
      } catch (error) {
        console.error('Erreur lors de l\'import:', error);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  
  return (
    <div className="space-y-4">
      {/* En-tête */}
      <div className="flex items-center justify-between">
        <h3 className="text-xs text-slate-500 font-bold uppercase tracking-widest">Entraînement</h3>
        <div className="flex gap-2">
          <button
            onClick={() => setShowSaveDialog(true)}
            className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 transition-colors"
            title="Sauvegarder la configuration actuelle"
          >
            <Download size={16} className="text-slate-400" />
          </button>
          <label className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 transition-colors cursor-pointer" title="Importer une configuration">
            <Upload size={16} className="text-slate-400" />
            <input type="file" accept=".json" onChange={importConfig} className="hidden" />
          </label>
        </div>
      </div>

      {/* Sélecteur de catégorie */}
      <div className="relative">
        <button
          onClick={() => setSelectedCategory(selectedCategory === 'all' ? 'positioning' : 'all')}
          className="w-full flex items-center justify-between p-3 rounded-lg bg-slate-800 hover:bg-slate-700 transition-colors"
        >
          <div className="flex items-center gap-2">
            <CategoryIcon size={16} className="text-slate-400" />
            <span className="text-sm text-slate-300">
              {CONFIG_CATEGORIES.find(c => c.id === selectedCategory)?.name || 'Toutes'}
            </span>
          </div>
          <ChevronDown size={16} className="text-slate-500" />
        </button>
      </div>

      {/* Liste des configurations */}
      <div className="space-y-2 max-h-96 overflow-y-auto">
        <AnimatePresence>
          {filteredConfigs.map((config, index) => (
            <motion.div
              key={config.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ delay: index * 0.05 }}
              className="group"
            >
              <div className="p-3 rounded-lg bg-slate-800/50 hover:bg-slate-800 transition-all cursor-pointer border border-slate-700/50 hover:border-slate-600">
                <div className="flex items-start justify-between mb-2">
                  <div className="flex-1">
                    <h4 className="text-sm font-medium text-slate-200 group-hover:text-white transition-colors">
                      {config.name}
                    </h4>
                    <p className="text-xs text-slate-400 mt-1">{config.description}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`text-xs font-medium ${DIFFICULTY_COLORS[config.difficulty]}`}>
                      {config.difficulty === 'beginner' ? 'Débutant' : 
                       config.difficulty === 'intermediate' ? 'Intermédiaire' : 'Avancé'}
                    </span>
                  </div>
                </div>
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1 text-xs text-slate-500">
                      <Target size={12} />
                      <span>{config.balls.length} billes</span>
                    </div>
                    {config.tags.length > 0 && (
                      <div className="flex gap-1">
                        {config.tags.slice(0, 2).map(tag => (
                          <span key={tag} className="px-2 py-0.5 text-xs bg-slate-700 text-slate-300 rounded">
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => loadConfig(config)}
                      className="p-1.5 rounded bg-blue-500/20 hover:bg-blue-500/30 text-blue-400 transition-colors"
                      title="Charger cette configuration"
                    >
                      <Download size={14} />
                    </button>
                    <button
                      onClick={() => exportConfig(config)}
                      className="p-1.5 rounded bg-slate-700 hover:bg-slate-600 text-slate-400 transition-colors"
                      title="Exporter cette configuration"
                    >
                      <Upload size={14} />
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Configurations sauvegardées */}
      {savedConfigs.length > 0 && (
        <div className="space-y-2">
          <h4 className="text-xs text-slate-500 font-bold uppercase tracking-widest">Mes configurations</h4>
          {savedConfigs.map((config) => (
            <div key={config.id} className="p-3 rounded-lg bg-slate-800/30 border border-slate-700/30">
              <div className="flex items-center justify-between">
                <div>
                  <h5 className="text-sm font-medium text-slate-300">{config.name}</h5>
                  <p className="text-xs text-slate-500">{config.balls.length} billes</p>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => loadConfig(config)}
                    className="p-1.5 rounded bg-blue-500/20 hover:bg-blue-500/30 text-blue-400 transition-colors"
                  >
                    <Download size={14} />
                  </button>
                  <button
                    onClick={() => setSavedConfigs(savedConfigs.filter(c => c.id !== config.id))}
                    className="p-1.5 rounded bg-red-500/20 hover:bg-red-500/30 text-red-400 transition-colors"
                  >
                    ×
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Dialog de sauvegarde */}
      <AnimatePresence>
        {showSaveDialog && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
            onClick={() => setShowSaveDialog(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-slate-800 rounded-xl p-6 border border-slate-700 w-full max-w-sm"
            >
              <h3 className="text-lg font-semibold text-white mb-4">Sauvegarder la configuration</h3>
              <input
                type="text"
                value={configName}
                onChange={(e) => setConfigName(e.target.value)}
                placeholder="Nom de la configuration"
                className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 mb-4"
                autoFocus
              />
              <div className="flex gap-3">
                <button
                  onClick={() => setShowSaveDialog(false)}
                  className="flex-1 px-4 py-2 bg-slate-700 hover:bg-slate-600 text-slate-300 rounded-lg transition-colors"
                >
                  Annuler
                </button>
                <button
                  onClick={saveCurrentConfig}
                  disabled={!configName.trim()}
                  className="flex-1 px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Sauvegarder
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
