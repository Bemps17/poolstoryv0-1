import { Download, Upload, Target, Crosshair, RefreshCw, Brain, Zap, Trophy, Star, Clock, TrendingUp, Calendar, ChevronDown, Dumbbell, Activity } from 'lucide-react';
import { useState } from 'react';
import { useBallsStore } from '../stores/useBallsStore';
import { useSettingsStore } from '../stores/useSettingsStore';
import { vibrate } from '../utils/helpers';
import { TRAINING_CONFIGS } from '../data/trainingConfigs';
import { ADVANCED_TRAINING_CONFIGS, WEEKLY_PROGRAM } from '../data/advancedTrainingConfigs';
import { motion, AnimatePresence } from 'framer-motion';
import { AccordionItem } from './Accordion';

import type { Ball } from '../types';

interface UnifiedConfig {
  id: string;
  name: string;
  description: string;
  type: 'basic' | 'advanced';
  level?: 'beginner' | 'intermediate' | 'advanced' | 'expert' | 'pro';
  category?: string;
  balls: Ball[];
  difficulty?: number;
  instructions?: {
    objective: string;
    placement: string;
    rule?: string;
    tip?: string;
  };
  tags: string[];
}

export function UnifiedTraining() {
  const { setBalls } = useBallsStore();
  const { hapticEnabled } = useSettingsStore();
  const [selectedType, setSelectedType] = useState<'all' | 'basic' | 'advanced'>('all');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedLevel, setSelectedLevel] = useState<'all' | 'beginner' | 'intermediate' | 'advanced' | 'expert' | 'pro'>('all');
  const [showWeeklyProgram, setShowWeeklyProgram] = useState(false);

  // Combiner toutes les configurations
  const allConfigs: UnifiedConfig[] = [
    ...TRAINING_CONFIGS.map(config => ({
      ...config,
      type: 'basic' as const,
      level: config.difficulty as 'beginner' | 'intermediate' | 'advanced',
      difficulty: config.difficulty === 'beginner' ? 1 : 
                 config.difficulty === 'intermediate' ? 2 : 3
    })),
    ...ADVANCED_TRAINING_CONFIGS.map(config => ({
      ...config,
      type: 'advanced' as const,
      tags: ['avancé']
    }))
  ];

  // Filtrer les configurations
  const filteredConfigs = allConfigs.filter(config => {
    const typeMatch = selectedType === 'all' || config.type === selectedType;
    const categoryMatch = selectedCategory === 'all' || config.category === selectedCategory;
    const levelMatch = selectedLevel === 'all' || config.level === selectedLevel;
    return typeMatch && categoryMatch && levelMatch;
  });

  // Charger une configuration
  const loadConfig = (config: UnifiedConfig) => {
    if (hapticEnabled) vibrate(5);
    setBalls(config.balls);
  };

  // Exporter une configuration
  const exportConfig = (config: UnifiedConfig) => {
    if (hapticEnabled) vibrate(5);
    
    const exportData = {
      version: '3.0.0',
      type: 'unified-training',
      timestamp: Date.now(),
      config: {
        name: config.name,
        description: config.description,
        type: config.type,
        level: config.level,
        category: config.category,
        balls: config.balls,
        tags: config.tags,
        difficulty: config.difficulty,
        instructions: config.instructions
      }
    };

    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `poolstory-training-${config.name.toLowerCase().replace(/[^a-z0-9]/g, '-')}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  // Get icon component outside render
  const CategoryIcon = (() => {
    type IconComponent = React.ComponentType<{ size?: number; className?: string }>;
    const icons: Record<string, IconComponent> = {
      all: Target,
      positioning: Target,
      technique: Zap,
      game: Trophy,
      drill: Activity,
      control: Crosshair,
      bande: RefreshCw,
      strategy: Brain,
      mental: Zap,
      match: Trophy
    };
    return icons[selectedCategory] || Target;
  })();

  // Filter level type
  type FilterLevel = 'all' | 'beginner' | 'intermediate' | 'advanced' | 'expert' | 'pro';

  // Get difficulty stars
  const getDifficultyStars = (config: UnifiedConfig) => {
    const difficulty = config.difficulty || 
      (config.level === 'beginner' ? 1 :
       config.level === 'intermediate' ? 2 :
       config.level === 'advanced' ? 3 :
       config.level === 'expert' ? 4 : 5);
    
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        size={12}
        className={i < difficulty ? 'text-yellow-400 fill-yellow-400' : 'text-slate-600'}
      />
    ));
  };

  // Get level color
  const getLevelColor = (level?: string) => {
    if (!level) return 'text-slate-400';
    switch(level) {
      case 'beginner': return 'text-green-400';
      case 'intermediate': return 'text-yellow-400';
      case 'advanced': return 'text-blue-400';
      case 'expert': return 'text-purple-400';
      case 'pro': return 'text-red-400';
      default: return 'text-slate-400';
    }
  };

  return (
    <div className="space-y-4">
      {/* En-tête explicatif */}
      <div className="p-3 rounded-lg bg-slate-800/30 border border-slate-700/50">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
            <Dumbbell size={16} />
            Exercices d'entraînement
          </h3>
          <button
            onClick={() => setShowWeeklyProgram(!showWeeklyProgram)}
            className={`p-2 rounded-lg transition-colors min-h-[36px] min-w-[36px] ${
              showWeeklyProgram ? 'bg-blue-500/20 text-blue-400' : 'bg-slate-800 text-slate-400'
            }`}
            title="Programme hebdomadaire"
          >
            <Calendar size={16} />
          </button>
        </div>
        <p className="text-xs text-slate-400 leading-relaxed">
          🎯 Choisissez des exercices adaptés à votre niveau et améliorez votre technique.
          <br />
          💡 Utilisez les filtres ci-dessous pour trouver les exercices parfaits pour vous.
        </p>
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
              Programme semaine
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
              💪 Répétition jusqu'à la perfection
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Filtres */}
      <div className="space-y-3">
        {/* Type d'entraînement */}
        <div>
          <h4 className="text-xs font-semibold text-slate-400 mb-2">Type d'exercices</h4>
          <div className="flex gap-2">
            {[
              { id: 'all', label: 'Tous les exercices', icon: <Target size={12} />, desc: 'Voir tout' },
              { id: 'basic', label: 'Exercices de base', icon: <Dumbbell size={12} />, desc: 'Fundamentaux' },
              { id: 'advanced', label: 'Exercices avancés', icon: <Trophy size={12} />, desc: 'Expert' }
            ].map((type) => (
              <button
                key={type.id}
                onClick={() => setSelectedType(type.id as 'all' | 'basic' | 'advanced')}
                title={type.desc}
                className={`flex-1 flex flex-col items-center justify-center gap-1 px-2 py-3 rounded-lg text-xs font-medium transition-colors min-h-[48px] ${
                  selectedType === type.id
                    ? 'bg-blue-500/20 text-blue-400 border border-blue-500/50'
                    : 'bg-slate-800/50 text-slate-400 border border-slate-700/50 hover:bg-slate-800'
                }`}
              >
                {type.icon}
                <span className="hidden xs:inline">{type.label.split(' ')[0]}</span>
                <span className="xs:hidden text-[10px]">{type.label.split(' ')[0]}</span>
              </button>
            ))}
          </div>
          <p className="text-xs text-slate-500 mt-2">
            {selectedType === 'all' && '📚 Affiche tous les exercices disponibles'}
            {selectedType === 'basic' && '🎯 Exercices pour maîtriser les bases du billard'}
            {selectedType === 'advanced' && '🏆 Exercices techniques pour joueurs expérimentés'}
          </p>
        </div>

        {/* Filtres supplémentaires */}
        <div>
          <h4 className="text-xs font-semibold text-slate-400 mb-2">Filtrer par catégorie et niveau</h4>
          <div className="flex gap-2">
            {/* Catégorie */}
            <div className="flex-1 relative">
              <button
                onClick={() => setSelectedCategory(selectedCategory === 'all' ? 'positioning' : 'all')}
                className="w-full flex items-center justify-between p-3 rounded-lg bg-slate-800/50 hover:bg-slate-800 transition-colors text-xs min-h-[44px]"
                title="Filtrer par catégorie d'exercice"
              >
                <div className="flex items-center gap-2">
                  <CategoryIcon size={14} className="text-slate-400" />
                  <span className="truncate font-medium">
                    {selectedCategory === 'all' ? 'Toutes catégories' : 
                     selectedCategory === 'positioning' ? 'Position' :
                     selectedCategory === 'technique' ? 'Technique' :
                     selectedCategory === 'game' ? 'Jeu' :
                     selectedCategory === 'drill' ? 'Exercices' :
                     selectedCategory === 'control' ? 'Contrôle' :
                     selectedCategory === 'bande' ? 'Bandes' :
                     selectedCategory === 'strategy' ? 'Stratégie' :
                     selectedCategory === 'mental' ? 'Mental' : 'Match'}
                  </span>
                </div>
                <ChevronDown size={12} className="text-slate-500" />
              </button>
            </div>

            {/* Niveau */}
            <div className="relative">
              <select
                value={selectedLevel}
                onChange={(e) => setSelectedLevel(e.target.value as FilterLevel)}
                className="appearance-none bg-slate-800/50 hover:bg-slate-800 border border-slate-700/50 rounded-lg px-3 py-3 text-xs text-slate-300 cursor-pointer pr-8 min-h-[44px] font-medium"
                title="Filtrer par niveau de difficulté"
              >
                <option value="all">Tous niveaux</option>
                <option value="beginner">🟢 Débutant</option>
                <option value="intermediate">🟡 Intermédiaire</option>
                <option value="advanced">🟠 Avancé</option>
                <option value="expert">🔴 Expert</option>
                <option value="pro">🏆 Pro</option>
              </select>
              <ChevronDown size={12} className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" />
            </div>
          </div>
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
                icon={
                  config.type === 'advanced' ? 
                  <Trophy size={16} className={config.level ? getLevelColor(config.level) : 'text-slate-400'} /> :
                  <Target size={16} className={config.level ? getLevelColor(config.level) : 'text-slate-400'} />
                }
              >
                <div className="space-y-3">
                  {/* En-tête de l'exercice */}
                  <div className="flex items-start justify-between">
                    <p className="text-xs text-slate-400">{config.description}</p>
                    <div className="flex items-center gap-2">
                      <span className={`text-xs font-medium ${config.level ? getLevelColor(config.level) : 'text-slate-400'}`}>
                        {config.type === 'advanced' ? 
                          (config.level === 'advanced' ? 'Avancé' :
                           config.level === 'expert' ? 'Expert' : 'Pro') :
                          (config.level === 'beginner' ? 'Débutant' :
                           config.level === 'intermediate' ? 'Intermédiaire' : 'Avancé')}
                      </span>
                      <div className="flex">{getDifficultyStars(config)}</div>
                    </div>
                  </div>

                  {/* Instructions détaillées pour les exercices avancés */}
                  {config.type === 'advanced' && config.instructions && (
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
                  )}

                  {/* Actions */}
                  <div className="flex items-center justify-between pt-2 border-t border-slate-700/50">
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <Target size={12} />
                      <span>{config.balls.length} billes</span>
                      <Clock size={12} />
                      <span>
                        {config.difficulty && config.difficulty <= 3 ? '5-10 min' : 
                         config.difficulty && config.difficulty <= 4 ? '10-15 min' : '15-20 min'}
                      </span>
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
            <span className="text-slate-300">{allConfigs.length}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Type actuel</span>
            <span className="text-slate-300">
              {selectedType === 'all' ? 'Mixte' : selectedType === 'basic' ? 'Base' : 'Avancé'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
