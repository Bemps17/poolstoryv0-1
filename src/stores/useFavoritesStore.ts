import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

// Types pour les favoris
export interface FavoriteExercise {
  id: string;
  name: string;
  description: string;
  discipline: string;
  tags: string[];
  addedAt: Date;
}

export interface RecentExercise {
  id: string;
  name: string;
  discipline: string;
  accessedAt: Date;
}

interface FavoritesState {
  // État
  favorites: Set<string>;
  favoriteExercises: FavoriteExercise[];
  recentExercises: RecentExercise[];
  
  // Actions - Favoris
  addFavorite: (exercise: Omit<FavoriteExercise, 'addedAt'>) => void;
  removeFavorite: (exerciseId: string) => void;
  isFavorite: (exerciseId: string) => boolean;
  toggleFavorite: (exercise: Omit<FavoriteExercise, 'addedAt'>) => void;
  
  // Actions - Historique
  addToRecent: (exercise: Omit<RecentExercise, 'accessedAt'>) => void;
  clearRecent: () => void;
  
  // Actions - Tags
  updateTags: (exerciseId: string, tags: string[]) => void;
  getFavoritesByTag: (tag: string) => FavoriteExercise[];
  getAllTags: () => string[];
  
  // Actions - Utilitaires
  exportFavorites: () => string;
  importFavorites: (json: string) => void;
}

export const useFavoritesStore = create<FavoritesState>()(
  persist(
    (set, get) => ({
      // État initial
      favorites: new Set(),
      favoriteExercises: [],
      recentExercises: [],
      
      // Ajouter un favori
      addFavorite: (exercise) => {
        const favorites = new Set(get().favorites);
        favorites.add(exercise.id);
        
        const favoriteExercise: FavoriteExercise = {
          ...exercise,
          addedAt: new Date(),
        };
        
        const existingIndex = get().favoriteExercises.findIndex(f => f.id === exercise.id);
        let updatedFavorites;
        
        if (existingIndex >= 0) {
          updatedFavorites = [...get().favoriteExercises];
          updatedFavorites[existingIndex] = favoriteExercise;
        } else {
          updatedFavorites = [...get().favoriteExercises, favoriteExercise];
        }
        
        set({ 
          favorites, 
          favoriteExercises: updatedFavorites.sort((a, b) => 
            b.addedAt.getTime() - a.addedAt.getTime()
          )
        });
      },
      
      // Supprimer un favori
      removeFavorite: (exerciseId) => {
        const favorites = new Set(get().favorites);
        favorites.delete(exerciseId);
        
        set({
          favorites,
          favoriteExercises: get().favoriteExercises.filter(f => f.id !== exerciseId)
        });
      },
      
      // Vérifier si un exercice est en favori
      isFavorite: (exerciseId) => {
        return get().favorites.has(exerciseId);
      },
      
      // Basculer le statut de favori
      toggleFavorite: (exercise) => {
        const isFav = get().isFavorite(exercise.id);
        if (isFav) {
          get().removeFavorite(exercise.id);
        } else {
          get().addFavorite(exercise);
        }
      },
      
      // Ajouter aux exercices récents
      addToRecent: (exercise) => {
        const recentExercise: RecentExercise = {
          ...exercise,
          accessedAt: new Date(),
        };
        
        const recent = get().recentExercises;
        const filtered = recent.filter(r => r.id !== exercise.id);
        const updated = [recentExercise, ...filtered].slice(0, 10); // Garder seulement les 10 derniers
        
        set({ recentExercises: updated });
      },
      
      // Vider l'historique
      clearRecent: () => {
        set({ recentExercises: [] });
      },
      
      // Mettre à jour les tags
      updateTags: (exerciseId, tags) => {
        const updated = get().favoriteExercises.map(f => 
          f.id === exerciseId ? { ...f, tags } : f
        );
        set({ favoriteExercises: updated });
      },
      
      // Filtrer par tag
      getFavoritesByTag: (tag) => {
        return get().favoriteExercises.filter(f => f.tags.includes(tag));
      },
      
      // Obtenir tous les tags
      getAllTags: () => {
        const tags = new Set<string>();
        get().favoriteExercises.forEach(f => f.tags.forEach(t => tags.add(t)));
        return Array.from(tags).sort();
      },
      
      // Exporter les favoris
      exportFavorites: () => {
        const exportData = {
          version: '1.0',
          exportedAt: new Date().toISOString(),
          favorites: get().favoriteExercises
        };
        return JSON.stringify(exportData, null, 2);
      },
      
      // Importer les favoris
      importFavorites: (json) => {
        try {
          const data = JSON.parse(json) as { favorites?: unknown[]; version?: string };
          if (data.favorites && Array.isArray(data.favorites)) {
            const favorites = new Set<string>();
            const favoriteExercises: FavoriteExercise[] = (data.favorites as unknown[]).map((f: unknown) => {
              const fav = f as Record<string, unknown>;
              return {
                ...fav as Omit<FavoriteExercise, 'addedAt'>,
                addedAt: new Date(fav.addedAt as string)
              };
            });
            
            favoriteExercises.forEach(f => favorites.add(f.id));
            
            set({ 
              favorites, 
              favoriteExercises: favoriteExercises.sort((a, b) => 
                b.addedAt.getTime() - a.addedAt.getTime()
              )
            });
          }
        } catch (error: unknown) {
          console.error('Erreur lors de l\'import des favoris:', error);
        }
      }
    }),
    {
      name: 'poolstory-favorites',
      storage: createJSONStorage(() => localStorage),
      // Sérialisation personnalisée pour les Sets
      partialize: (state) => ({
        ...state,
        favorites: Array.from(state.favorites)
      }),
    }
  )
);
