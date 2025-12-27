import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Star, Clock, Tag, Download, Upload, Trash2, X } from 'lucide-react';
import { useFavoritesStore, type FavoriteExercise } from '../stores/useFavoritesStore';
import { DISCIPLINES } from '../config/constants';

interface FavoritesSectionProps {
  onSelectExercise: (exerciseId: string) => void;
}

export const FavoritesSection: React.FC<FavoritesSectionProps> = ({ onSelectExercise }) => {
  const {
    favoriteExercises,
    recentExercises,
    removeFavorite,
    addToRecent,
    clearRecent,
    getAllTags,
    getFavoritesByTag,
    exportFavorites,
    importFavorites
  } = useFavoritesStore();

  const [activeTab, setActiveTab] = useState<'favorites' | 'recent'>('favorites');
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [showTagFilter, setShowTagFilter] = useState(false);

  const allTags = getAllTags();
  const filteredFavorites = selectedTag ? getFavoritesByTag(selectedTag) : favoriteExercises;

  const handleExerciseClick = (exercise: FavoriteExercise | { id: string; name: string; discipline: string }) => {
    addToRecent({
      id: exercise.id,
      name: exercise.name,
      discipline: exercise.discipline
    });
    onSelectExercise(exercise.id);
  };

  const handleExport = () => {
    const data = exportFavorites();
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `poolstory-favorites-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (e) => {
          const content = e.target?.result as string;
          importFavorites(content);
        };
        reader.readAsText(file);
      }
    };
    input.click();
  };

  return (
    <div className="space-y-4">
      {/* Tabs */}
      <div className="flex gap-2 p-1 bg-slate-800/30 rounded-lg">
        <button
          onClick={() => setActiveTab('favorites')}
          className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-md text-sm font-medium transition-all ${
            activeTab === 'favorites'
              ? 'bg-purple-500/20 text-purple-400'
              : 'text-slate-400 hover:text-slate-300'
          }`}
        >
          <Star size={16} />
          <span>Favoris</span>
          <span className="text-xs bg-slate-700/50 px-2 py-0.5 rounded-full">
            {favoriteExercises.length}
          </span>
        </button>
        <button
          onClick={() => setActiveTab('recent')}
          className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-md text-sm font-medium transition-all ${
            activeTab === 'recent'
              ? 'bg-blue-500/20 text-blue-400'
              : 'text-slate-400 hover:text-slate-300'
          }`}
        >
          <Clock size={16} />
          <span>Récents</span>
          <span className="text-xs bg-slate-700/50 px-2 py-0.5 rounded-full">
            {recentExercises.length}
          </span>
        </button>
      </div>

      <AnimatePresence mode="wait">
        {activeTab === 'favorites' ? (
          <motion.div
            key="favorites"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            className="space-y-3"
          >
            {/* Actions */}
            <div className="flex gap-2">
              {allTags.length > 0 && (
                <button
                  onClick={() => setShowTagFilter(!showTagFilter)}
                  className="flex items-center gap-2 px-3 py-1.5 text-xs bg-slate-800/50 hover:bg-slate-800/70 text-slate-300 rounded-md transition-all"
                >
                  <Tag size={14} />
                  <span>Filtrer</span>
                </button>
              )}
              <button
                onClick={handleExport}
                disabled={favoriteExercises.length === 0}
                className="flex items-center gap-2 px-3 py-1.5 text-xs bg-slate-800/50 hover:bg-slate-800/70 text-slate-300 rounded-md transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Download size={14} />
                <span>Exporter</span>
              </button>
              <button
                onClick={handleImport}
                className="flex items-center gap-2 px-3 py-1.5 text-xs bg-slate-800/50 hover:bg-slate-800/70 text-slate-300 rounded-md transition-all"
              >
                <Upload size={14} />
                <span>Importer</span>
              </button>
            </div>

            {/* Tag Filter */}
            <AnimatePresence>
              {showTagFilter && allTags.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="flex flex-wrap gap-2 p-2 bg-slate-800/30 rounded-md"
                >
                  <button
                    onClick={() => setSelectedTag(null)}
                    className={`px-2 py-1 text-xs rounded-full transition-all ${
                      selectedTag === null
                        ? 'bg-purple-500/20 text-purple-300'
                        : 'bg-slate-700/50 text-slate-400 hover:bg-slate-700'
                    }`}
                  >
                    Tous
                  </button>
                  {allTags.map(tag => (
                    <button
                      key={tag}
                      onClick={() => setSelectedTag(tag)}
                      className={`px-2 py-1 text-xs rounded-full transition-all ${
                        selectedTag === tag
                          ? 'bg-purple-500/20 text-purple-300'
                          : 'bg-slate-700/50 text-slate-400 hover:bg-slate-700'
                      }`}
                    >
                      {tag}
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>

            {/* Favorites List */}
            {filteredFavorites.length === 0 ? (
              <div className="text-center py-8 text-slate-500">
                <Star size={48} className="mx-auto mb-2 opacity-20" />
                <p className="text-sm">
                  {selectedTag ? 'Aucun favori avec ce tag' : 'Aucun favori encore'}
                </p>
                <p className="text-xs mt-1">
                  Cliquez sur l'étoile pour ajouter un exercice
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                {filteredFavorites.map((exercise) => (
                  <motion.div
                    key={exercise.id}
                    layout
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="group p-3 bg-slate-800/30 hover:bg-slate-800/50 rounded-lg transition-all cursor-pointer"
                    onClick={() => handleExerciseClick(exercise)}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1 min-w-0">
                        <h4 className="text-sm font-medium text-slate-200 truncate">
                          {exercise.name}
                        </h4>
                        <p className="text-xs text-slate-400 mt-0.5 line-clamp-2">
                          {exercise.description}
                        </p>
                        <div className="flex items-center gap-3 mt-2">
                          <span className="text-xs text-slate-500">
                            {DISCIPLINES[exercise.discipline as keyof typeof DISCIPLINES]?.name || exercise.discipline}
                          </span>
                          {exercise.tags.length > 0 && (
                            <div className="flex gap-1">
                              {exercise.tags.slice(0, 2).map(tag => (
                                <span
                                  key={tag}
                                  className="px-1.5 py-0.5 text-xs bg-purple-500/10 text-purple-400 rounded"
                                >
                                  {tag}
                                </span>
                              ))}
                              {exercise.tags.length > 2 && (
                                <span className="text-xs text-slate-500">
                                  +{exercise.tags.length - 2}
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          removeFavorite(exercise.id);
                        }}
                        className="opacity-0 group-hover:opacity-100 transition-opacity p-1 hover:bg-red-500/10 rounded"
                      >
                        <X size={16} className="text-red-400" />
                      </button>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </motion.div>
        ) : (
          <motion.div
            key="recent"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-3"
          >
            {/* Clear History */}
            {recentExercises.length > 0 && (
              <div className="flex justify-end">
                <button
                  onClick={clearRecent}
                  className="flex items-center gap-2 px-3 py-1.5 text-xs text-slate-400 hover:text-red-400 transition-all"
                >
                  <Trash2 size={14} />
                  <span>Vider</span>
                </button>
              </div>
            )}

            {/* Recent List */}
            {recentExercises.length === 0 ? (
              <div className="text-center py-8 text-slate-500">
                <Clock size={48} className="mx-auto mb-2 opacity-20" />
                <p className="text-sm">Aucun exercice récent</p>
                <p className="text-xs mt-1">
                  Les exercices chargés apparaîtront ici
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                {recentExercises.map((exercise, index) => (
                  <motion.div
                    key={`${exercise.id}-${index}`}
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="p-3 bg-slate-800/30 hover:bg-slate-800/50 rounded-lg transition-all cursor-pointer"
                    onClick={() => handleExerciseClick(exercise)}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="text-sm font-medium text-slate-200">
                          {exercise.name}
                        </h4>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {DISCIPLINES[exercise.discipline as keyof typeof DISCIPLINES]?.name || exercise.discipline}
                        </p>
                      </div>
                      <span className="text-xs text-slate-600">
                        {new Date(exercise.accessedAt).toLocaleDateString()}
                      </span>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
