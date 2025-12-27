import { useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { MobileHeader, Drawer } from './MobileLayout';
import { FilterSheet } from './BottomSheet';
import { DisciplineSheet } from './DisciplineSheet';
import { ExerciseCard } from './ExerciseCard';
import { Dumbbell, BookOpen, Settings, Filter, Play, TrendingUp, ChevronRight } from 'lucide-react';
import { useBallsStore } from '../../stores/useBallsStore';
import { TRAINING_CONFIGS } from '../../data/trainingConfigs';
import { ADVANCED_TRAINING_CONFIGS } from '../../data/advancedTrainingConfigs';
import { BillardGuideModern } from '../BillardGuideModern';

import type { Ball } from '../../types';

interface UnifiedConfig {
  id: string;
  name: string;
  description: string;
  type: 'basic' | 'advanced';
  level?: string;
  category?: string;
  balls: Ball[];
  difficulty?: number;
  tags: string[];
}

export function MobileTraining() {
  const { setBalls } = useBallsStore();
  
  // États UI
  const [activeSection, setActiveSection] = useState<'exercises' | 'guides' | 'settings'>('exercises');
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [isDisciplineOpen, setIsDisciplineOpen] = useState(false);
  
  // Filtres
  const [selectedType, setSelectedType] = useState<'all' | 'basic' | 'advanced'>('all');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedLevel, setSelectedLevel] = useState('all');

  // Combiner les configurations
  const allConfigs: UnifiedConfig[] = [
    ...TRAINING_CONFIGS.map(config => ({
      ...config,
      type: 'basic' as const,
      level: config.difficulty,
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

  // Compter les filtres actifs
  const activeFilters = [
    selectedType !== 'all',
    selectedCategory !== 'all',
    selectedLevel !== 'all'
  ].filter(Boolean).length;

  // Charger une configuration
  const loadConfig = (config: UnifiedConfig) => {
    setBalls(config.balls);
    // Navigation vers la table après chargement
  };

  // Réinitialiser les filtres
  const resetFilters = () => {
    setSelectedType('all');
    setSelectedCategory('all');
    setSelectedLevel('all');
  };

  // Rendre le contenu de la section active
  const renderContent = () => {
    switch (activeSection) {
      case 'exercises':
        return (
          <div className="space-y-4">
            {/* Intro compacte */}
            <div className="px-4 py-3 bg-slate-800/30 rounded-lg border border-slate-700/50">
              <p className="text-sm text-slate-300">
                🎯 Choisissez vos exercices et générez une session adaptée à votre niveau.
              </p>
              <button 
                onClick={() => {/* Ouvrir les guides */}}
                className="text-xs text-blue-400 hover:text-blue-300 mt-1"
              >
                En savoir plus →
              </button>
            </div>

            {/* Bouton filtres */}
            <div className="px-4">
              <button
                onClick={() => setIsFilterOpen(true)}
                className="w-full flex items-center justify-between gap-2 px-4 py-3 bg-slate-800/50 border border-slate-700/50 rounded-lg hover:bg-slate-800 transition-colors"
              >
                <div className="flex items-center gap-2">
                  <Filter size={16} className="text-slate-400" />
                  <span className="text-sm text-slate-300">Filtres</span>
                </div>
                {activeFilters > 0 && (
                  <span className="px-2 py-0.5 bg-blue-500 text-white text-xs rounded-full">
                    {activeFilters}
                  </span>
                )}
              </button>
            </div>

            {/* Liste des exercices */}
            <div className="px-4 space-y-3 pb-4">
              <AnimatePresence>
                {filteredConfigs.map((config) => (
                  <ExerciseCard
                    key={config.id}
                    title={config.name}
                    description={config.description}
                    category={config.category || 'general'}
                    level={config.level || 'beginner'}
                    duration={config.difficulty && config.difficulty <= 3 ? '5-10 min' : '10-15 min'}
                    difficulty={config.difficulty || 1}
                    ballsCount={config.balls.length}
                    onLoad={() => loadConfig(config)}
                  />
                ))}
              </AnimatePresence>
            </div>

            {/* CTA principal collant en bas */}
            <div className="sticky bottom-0 px-4 py-3 bg-slate-900/95 backdrop-blur-md border-t border-slate-700/50">
              <button
                onClick={() => {
                  /* Lancer la session avec les filtres actuels */
                }}
                className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-green-500 hover:bg-green-600 text-white font-semibold rounded-lg transition-colors min-h-[48px]"
              >
                <Play size={20} />
                <span>Lancer ma session</span>
                {filteredConfigs.length > 0 && (
                  <span className="px-2 py-0.5 bg-white/20 rounded-full text-xs">
                    {filteredConfigs.length}
                  </span>
                )}
              </button>
            </div>
          </div>
        );

      case 'guides':
        return (
          <div className="px-4 py-4">
            <BillardGuideModern />
          </div>
        );

      case 'settings':
        return (
          <div className="px-4 py-4 space-y-4">
            <h3 className="text-lg font-semibold text-slate-200">Paramètres</h3>
            {/* Contenu des paramètres à implémenter */}
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="h-full bg-slate-950 overflow-hidden flex flex-col">
      {/* Header mobile */}
      <MobileHeader 
        onMenuOpen={() => setIsDrawerOpen(true)}
        onDisciplineChange={() => setIsDisciplineOpen(true)}
      />

      {/* Contenu principal - scrollable */}
      <main className="flex-1 overflow-y-auto pb-20">
        {renderContent()}
      </main>

      {/* Drawer de navigation */}
      <Drawer isOpen={isDrawerOpen} onClose={() => setIsDrawerOpen(false)}>
        <nav className="space-y-2">
          {[
            { id: 'exercises', label: 'Exercices', icon: <Dumbbell size={20} /> },
            { id: 'guides', label: 'Guides', icon: <BookOpen size={20} /> },
            { id: 'settings', label: 'Paramètres', icon: <Settings size={20} /> }
          ].map((section) => (
            <button
              key={section.id}
              onClick={() => {
                setActiveSection(section.id as 'exercises' | 'guides' | 'settings');
                setIsDrawerOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${
                activeSection === section.id
                  ? 'bg-blue-500/20 text-blue-400'
                  : 'text-slate-300 hover:bg-slate-800/50'
              }`}
            >
              {section.icon}
              <span className="font-medium">{section.label}</span>
            </button>
          ))}
        </nav>

        {/* Progression dans le drawer */}
        <div className="mt-6 pt-6 border-t border-slate-700/50">
          <button
            onClick={() => {
              setIsDrawerOpen(false);
            }}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-slate-300 hover:bg-slate-800/50 transition-colors"
          >
            <TrendingUp size={20} />
            <span className="font-medium">Progression</span>
            <ChevronRight size={16} className="ml-auto" />
          </button>
        </div>
      </Drawer>

      {/* Sheet des filtres */}
      <FilterSheet
        isOpen={isFilterOpen}
        onClose={() => setIsFilterOpen(false)}
        onApply={() => {}}
        onReset={resetFilters}
        selectedType={selectedType}
        setSelectedType={setSelectedType}
        selectedCategory={selectedCategory}
        setSelectedCategory={setSelectedCategory}
        selectedLevel={selectedLevel}
        setSelectedLevel={setSelectedLevel}
        activeFilters={activeFilters}
      />

      {/* Sheet de sélection de discipline */}
      <DisciplineSheet
        isOpen={isDisciplineOpen}
        onClose={() => setIsDisciplineOpen(false)}
      />
    </div>
  );
}
