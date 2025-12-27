import React from 'react';
import { Star } from 'lucide-react';
import { motion } from 'framer-motion';
import { useFavoritesStore } from '../stores/useFavoritesStore';

interface FavoriteButtonProps {
  exerciseId: string;
  exerciseName: string;
  exerciseDescription: string;
  exerciseDiscipline: string;
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
}

export const FavoriteButton: React.FC<FavoriteButtonProps> = ({
  exerciseId,
  exerciseName,
  exerciseDescription,
  exerciseDiscipline,
  size = 'md',
  showLabel = false
}) => {
  const { isFavorite, toggleFavorite } = useFavoritesStore();

  const isFav = isFavorite(exerciseId);

  const handleToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    toggleFavorite({
      id: exerciseId,
      name: exerciseName,
      description: exerciseDescription,
      discipline: exerciseDiscipline,
      tags: []
    });
  };

  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-5 h-5',
    lg: 'w-6 h-6'
  };

  return (
    <motion.button
      onClick={handleToggle}
      className={`flex items-center gap-1 p-1.5 rounded-lg transition-all ${
        isFav 
          ? 'text-yellow-400 hover:bg-yellow-400/10' 
          : 'text-slate-400 hover:text-yellow-300 hover:bg-yellow-400/5'
      }`}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      title={isFav ? 'Retirer des favoris' : 'Ajouter aux favoris'}
    >
      <Star 
        size={size === 'sm' ? 14 : size === 'lg' ? 20 : 16}
        className={sizeClasses[size]}
        fill={isFav ? 'currentColor' : 'none'}
      />
      {showLabel && (
        <span className="text-xs">
          {isFav ? 'Favori' : 'Favoriser'}
        </span>
      )}
    </motion.button>
  );
};
