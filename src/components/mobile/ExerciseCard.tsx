import { motion } from 'framer-motion';
import { ChevronRight, Clock, Target, Star } from 'lucide-react';

interface ExerciseCardProps {
  title: string;
  description: string;
  category: string;
  level: string;
  duration: string;
  difficulty: number;
  ballsCount: number;
  isCompleted?: boolean;
  isInProgress?: boolean;
  onLoad: () => void;
}

export function ExerciseCard({
  title,
  description,
  category,
  level,
  duration,
  difficulty,
  ballsCount,
  isCompleted = false,
  isInProgress = false,
  onLoad
}: ExerciseCardProps) {
  const getLevelColor = (level: string) => {
    switch(level) {
      case 'beginner': return 'text-green-400 bg-green-400/10';
      case 'intermediate': return 'text-yellow-400 bg-yellow-400/10';
      case 'advanced': return 'text-blue-400 bg-blue-400/10';
      case 'expert': return 'text-purple-400 bg-purple-400/10';
      case 'pro': return 'text-red-400 bg-red-400/10';
      default: return 'text-slate-400 bg-slate-400/10';
    }
  };

  const getLevelLabel = (level: string) => {
    switch(level) {
      case 'beginner': return 'Débutant';
      case 'intermediate': return 'Intermédiaire';
      case 'advanced': return 'Avancé';
      case 'expert': return 'Expert';
      case 'pro': return 'Pro';
      default: return 'Tous';
    }
  };

  const getCategoryIcon = (category: string) => {
    switch(category) {
      case 'positioning': return '🎯';
      case 'technique': return '⚡';
      case 'game': return '🎮';
      case 'drill': return '🏃';
      case 'control': return '🎚️';
      case 'bande': return '↩️';
      case 'strategy': return '🧠';
      case 'mental': return '💪';
      case 'match': return '🏆';
      default: return '📋';
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-slate-800/50 rounded-xl p-4 border border-slate-700/50 hover:border-slate-600/50 transition-all active:scale-[0.98]"
    >
      {/* En-tête avec statut */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-semibold text-slate-200 truncate mb-1">
            {title}
          </h3>
          <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
            {description}
          </p>
        </div>
        
        {/* Indicateur de progression */}
        <div className="ml-3 flex-shrink-0">
          {isCompleted && (
            <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
              <span className="text-xs">✓</span>
            </div>
          )}
          {isInProgress && !isCompleted && (
            <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center">
              <span className="text-xs">⟳</span>
            </div>
          )}
        </div>
      </div>

      {/* Tags */}
      <div className="flex flex-wrap items-center gap-2 mb-3">
        {/* Catégorie */}
        <div className="flex items-center gap-1 px-2 py-1 bg-slate-700/50 rounded-full">
          <span className="text-xs">{getCategoryIcon(category)}</span>
          <span className="text-xs text-slate-300 capitalize">{category}</span>
        </div>
        
        {/* Niveau */}
        <div className={`flex items-center gap-1 px-2 py-1 rounded-full ${getLevelColor(level)}`}>
          <span className="text-xs font-medium">{getLevelLabel(level)}</span>
        </div>
        
        {/* Durée */}
        <div className="flex items-center gap-1 text-xs text-slate-400">
          <Clock size={10} />
          <span>{duration}</span>
        </div>
      </div>

      {/* Difficulté et infos */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-3 text-xs text-slate-400">
          <div className="flex items-center gap-1">
            <Target size={10} />
            <span>{ballsCount} billes</span>
          </div>
          
          {/* Étoiles de difficulté */}
          <div className="flex gap-0.5">
            {Array.from({ length: 5 }, (_, i) => (
              <Star
                key={i}
                size={10}
                className={i < difficulty ? 'text-yellow-400 fill-yellow-400' : 'text-slate-600'}
              />
            ))}
          </div>
        </div>
      </div>

      {/* CTA */}
      <button
        onClick={onLoad}
        className="w-full flex items-center justify-between gap-2 px-3 py-2.5 bg-blue-500/20 hover:bg-blue-500/30 text-blue-400 rounded-lg transition-colors min-h-[44px]"
      >
        <span className="text-sm font-medium">Lancer l'exercice</span>
        <ChevronRight size={16} />
      </button>
    </motion.div>
  );
}
