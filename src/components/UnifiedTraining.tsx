import { useState } from 'react';
import { Download, Upload, Target, Trophy, Star, Clock, ChevronDown } from 'lucide-react';
import { usePositionsStore } from '../stores/usePositionsStore';
import { useSettingsStore } from '../stores/useSettingsStore';
import { useFavoritesStore } from '../stores/useFavoritesStore';
import { vibrate } from '../utils/helpers';
import { TRAINING_CONFIGS } from '../data/trainingConfigs';
import { ADVANCED_TRAINING_CONFIGS } from '../data/advancedTrainingConfigs';
import { motion, AnimatePresence } from 'framer-motion';
import { AccordionItem } from './Accordion';
import { FavoriteButton } from './FavoriteButton';

import type { Ball } from '../types';

interface UnifiedConfig {
  id: string;
  name: string;
  description: string;
  type: 'advanced';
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
  const { hapticEnabled } = useSettingsStore();
  const { addToRecent } = useFavoritesStore();
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedLevel, setSelectedLevel] = useState<'all' | 'beginner' | 'intermediate' | 'advanced' | 'expert' | 'pro'>('all');

  // Combiner toutes les configurations
  const allConfigs: UnifiedConfig[] = [
    ...TRAINING_CONFIGS.map(config => ({
      ...config,
      type: 'advanced' as const,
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
    const categoryMatch = selectedCategory === 'all' || config.category === selectedCategory;
    const levelMatch = selectedLevel === 'all' || config.level === selectedLevel;
    return categoryMatch && levelMatch;
  });

  // Charger une configuration
  const loadConfig = (config: UnifiedConfig) => {
    if (hapticEnabled) vibrate(5);
    // Detach from any saved position so "Enregistrer" can't overwrite it
    usePositionsStore.getState().openExercise(config.balls);
    // Ajouter aux exercices récents
    addToRecent({
      id: config.id,
      name: config.name,
      discipline: 'pool' // TODO: Récupérer la discipline actuelle
    });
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
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-white">
            <Trophy className="inline mr-2" size={20} />
            Exercices d'entraînement
          </h3>
        </div>
        <p className="text-xs text-slate-400 leading-relaxed">
          🎯 Choisissez des exercices adaptés à votre niveau et améliorez votre technique.
          <br />
          💡 Utilisez les filtres ci-dessous pour trouver les exercices parfaits pour vous.
        </p>
      </div>

      {/* Filtres */}
      <div className="space-y-3">
        {/* Filtres par catégorie et niveau */}
        <div>
          <h4 className="text-xs font-semibold text-slate-400 mb-2">Filtrer par catégorie et niveau</h4>
          <div className="flex gap-2">
            {/* Catégorie */}
            <div className="flex-1 relative">
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="appearance-none w-full bg-slate-800/50 hover:bg-slate-800 border border-slate-700/50 rounded-lg px-3 py-3 text-xs text-slate-300 cursor-pointer pr-8 min-h-[44px] font-medium"
                title="Filtrer par catégorie d'exercice"
              >
                <option value="all">📋 Toutes catégories</option>
                <option value="positioning">🎯 Position</option>
                <option value="technique">⚡ Technique</option>
                <option value="game">🎮 Jeu</option>
                <option value="drill">🏃 Entraînement</option>
                <option value="control">🎚️ Contrôle</option>
                <option value="bande">↩️ Bandes</option>
                <option value="strategy">🧠 Stratégie</option>
                <option value="mental">💪 Mental</option>
                <option value="match">🏆 Match</option>
              </select>
              <ChevronDown size={12} className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" />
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
                      <FavoriteButton
                        exerciseId={config.id}
                        exerciseName={config.name}
                        exerciseDescription={config.description}
                        exerciseDiscipline="pool"
                        size="sm"
                      />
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
              Avancé
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
