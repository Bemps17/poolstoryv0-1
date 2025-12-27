import { Download, Upload, Target, Crosshair, RefreshCw, Brain, Zap, Trophy, Star, Clock, TrendingUp, Calendar, ChevronDown } from 'lucide-react';
import { useState } from 'react';
import { useBallsStore } from '../stores/useBallsStore';
import { useSettingsStore } from '../stores/useSettingsStore';
import { vibrate } from '../utils/helpers';
import { ADVANCED_TRAINING_CONFIGS, ADVANCED_CATEGORIES, LEVEL_COLORS, WEEKLY_PROGRAM, type AdvancedTrainingConfig } from '../data/advancedTrainingConfigs';
import { motion, AnimatePresence } from 'framer-motion';
import { AccordionItem } from './Accordion';

export function AdvancedTraining() {
  const { setBalls } = useBallsStore();
  const { hapticEnabled } = useSettingsStore();
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedLevel, setSelectedLevel] = useState<'all' | 'advanced' | 'expert' | 'pro'>('all');
  const [showWeeklyProgram, setShowWeeklyProgram] = useState(false);

  // Filtrer les configurations
  const filteredConfigs = ADVANCED_TRAINING_CONFIGS.filter(config => {
    const categoryMatch = selectedCategory === 'all' || config.category === selectedCategory;
    const levelMatch = selectedLevel === 'all' || config.level === selectedLevel;
    return categoryMatch && levelMatch;
  });

  // Charger une configuration
  const loadConfig = (config: AdvancedTrainingConfig) => {
    if (hapticEnabled) vibrate(5);
    setBalls(config.balls);
  };

  // Exporter une configuration
  const exportConfig = (config: AdvancedTrainingConfig) => {
    if (hapticEnabled) vibrate(5);
    
    const exportData = {
      version: '2.0.0',
      type: 'advanced-training',
      timestamp: Date.now(),
      config: {
        name: config.name,
        description: config.description,
        level: config.level,
        category: config.category,
        balls: config.balls,
        instructions: config.instructions,
        difficulty: config.difficulty
      }
    };

    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `poolstory-advanced-${config.name.toLowerCase().replace(/[^a-z0-9]/g, '-')}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  // Get icon component outside render
  const CategoryIcon = (() => {
    type IconComponent = React.ComponentType<{ size?: number; className?: string }>;
    const icons: Record<string, IconComponent> = {
      all: Target,
      control: Crosshair,
      bande: RefreshCw,
      strategy: Brain,
      mental: Zap,
      match: Trophy
    };
    return icons[selectedCategory] || Target;
  })();

  // Filter level type
  type FilterLevel = 'all' | 'advanced' | 'expert' | 'pro';

  // Get difficulty stars
  const getDifficultyStars = (difficulty: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        size={12}
        className={i < difficulty ? 'text-yellow-400 fill-yellow-400' : 'text-slate-600'}
      />
    ));
  };

  return (
    <div className="space-y-4">
      {/* En-tête */}
      <div className="flex items-center justify-between">
        <h3 className="text-xs text-slate-500 font-bold uppercase tracking-widest">🔥 Entraînement Avancé</h3>
        <button
          onClick={() => setShowWeeklyProgram(!showWeeklyProgram)}
          className={`p-2 rounded-lg transition-colors ${
            showWeeklyProgram ? 'bg-blue-500/20 text-blue-400' : 'bg-slate-800 text-slate-400'
          }`}
          title="Programme hebdomadaire"
        >
          <Calendar size={16} />
        </button>
      </div>

      {/* Programme hebdomadaire */}
      <AnimatePresence>
        {showWeeklyProgram && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="bg-slate-800/50 rounded-lg p-4 border border-slate-700/50"
          >
            <h4 className="text-sm font-semibold text-slate-200 mb-3 flex items-center gap-2">
              <TrendingUp size={16} className="text-green-400" />
              Programme semaine (Niveau Sérieux)
            </h4>
            <div className="space-y-2">
              {WEEKLY_PROGRAM.map((day) => (
                <div key={day.day} className="flex items-center justify-between p-2 rounded bg-slate-900/30">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-medium text-slate-400 w-16">{day.day}</span>
                    <span className="text-xs text-slate-300">{day.focus}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    {day.exercises.slice(0, 2).map((_, i) => (
                      <div key={i} className="w-1.5 h-1.5 bg-blue-400 rounded-full" />
                    ))}
                  </div>
                </div>
              ))}
            </div>
            <p className="text-xs text-slate-500 italic mt-3 text-center">
              💪 Comme à l\'OM : on répète les gammes jusqu\'à ce que ça rentre tout seul
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Filtres */}
      <div className="space-y-3">
        {/* Catégorie */}
        <div className="relative">
          <button
            onClick={() => setSelectedCategory(selectedCategory === 'all' ? 'control' : 'all')}
            className="w-full flex items-center justify-between p-3 rounded-lg bg-slate-800/50 hover:bg-slate-800 transition-colors"
          >
            <div className="flex items-center gap-2">
              <CategoryIcon size={16} className="text-slate-400" />
              <span className="text-sm text-slate-300">
                {ADVANCED_CATEGORIES.find(c => c.id === selectedCategory)?.name || 'Toutes'}
              </span>
            </div>
            <ChevronDown size={16} className="text-slate-500" />
          </button>
        </div>

        {/* Niveau */}
        <div className="flex gap-2">
          {[
            { id: 'all', label: 'Tous' },
            { id: 'advanced', label: 'Avancé' },
            { id: 'expert', label: 'Expert' },
            { id: 'pro', label: 'Pro' }
          ].map((level) => (
            <button
              key={level.id}
              onClick={() => setSelectedLevel(level.id as FilterLevel)}
              className={`flex-1 px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                selectedLevel === level.id
                  ? 'bg-blue-500/20 text-blue-400 border border-blue-500/50'
                  : 'bg-slate-800/50 text-slate-400 border border-slate-700/50 hover:bg-slate-800'
              }`}
            >
              {level.label}
            </button>
          ))}
        </div>
      </div>

      {/* Liste des exercices */}
      <div className="space-y-3 max-h-96 overflow-y-auto">
        <AnimatePresence>
          {filteredConfigs.map((config, index) => (
            <motion.div
              key={config.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ delay: index * 0.05 }}
            >
              <AccordionItem
                title={config.name}
                defaultOpen={false}
                icon={<Target size={16} className={LEVEL_COLORS[config.level]} />}
              >
                <div className="space-y-3">
                  {/* En-tête de l'exercice */}
                  <div className="flex items-start justify-between">
                    <p className="text-xs text-slate-400">{config.description}</p>
                    <div className="flex items-center gap-2">
                      <span className={`text-xs font-medium ${LEVEL_COLORS[config.level]}`}>
                        {config.level === 'advanced' ? 'Avancé' :
                         config.level === 'expert' ? 'Expert' : 'Pro'}
                      </span>
                      <div className="flex">{getDifficultyStars(config.difficulty)}</div>
                    </div>
                  </div>

                  {/* Instructions détaillées */}
                  <div className="space-y-2 text-xs">
                    <div>
                      <span className="text-slate-400 font-medium">🎯 Objectif:</span>
                      <p className="text-slate-300 mt-1">{config.instructions.objective}</p>
                    </div>
                    <div>
                      <span className="text-slate-400 font-medium">📍 Placement:</span>
                      <p className="text-slate-300 mt-1 whitespace-pre-line">{config.instructions.placement}</p>
                    </div>
                    {config.instructions.rule && (
                      <div>
                        <span className="text-slate-400 font-medium">🎯 Règle:</span>
                        <p className="text-slate-300 mt-1">{config.instructions.rule}</p>
                      </div>
                    )}
                    {config.instructions.tip && (
                      <div>
                        <span className="text-slate-400 font-medium">💡 Astuce:</span>
                        <p className="text-slate-300 mt-1 italic">{config.instructions.tip}</p>
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex items-center justify-between pt-2 border-t border-slate-700/50">
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <Target size={12} />
                      <span>{config.balls.length} billes</span>
                      <Clock size={12} />
                      <span>{config.difficulty <= 3 ? '5-10 min' : config.difficulty <= 4 ? '10-15 min' : '15-20 min'}</span>
                    </div>
                    
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => loadConfig(config)}
                        className="p-1.5 rounded bg-blue-500/20 hover:bg-blue-500/30 text-blue-400 transition-colors"
                        title="Charger cet exercice"
                      >
                        <Download size={14} />
                      </button>
                      <button
                        onClick={() => exportConfig(config)}
                        className="p-1.5 rounded bg-slate-700 hover:bg-slate-600 text-slate-400 transition-colors"
                        title="Exporter cet exercice"
                      >
                        <Upload size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              </AccordionItem>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Statistiques */}
      <div className="p-3 rounded-lg bg-slate-800/30 border border-slate-700/30">
        <h4 className="text-xs font-semibold text-slate-400 mb-2">📊 Progression</h4>
        <div className="space-y-1 text-xs">
          <div className="flex justify-between">
            <span className="text-slate-500">Exercices disponibles</span>
            <span className="text-slate-300">{ADVANCED_TRAINING_CONFIGS.length}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Niveau actuel</span>
            <span className={LEVEL_COLORS[selectedLevel === 'all' ? 'advanced' : selectedLevel as 'advanced' | 'expert' | 'pro']} >
              {selectedLevel === 'all' ? 'Mixte' :
               selectedLevel === 'advanced' ? 'Avancé' :
               selectedLevel === 'expert' ? 'Expert' : 'Pro'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
