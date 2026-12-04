import React from 'react';
import { X, Heart, Clock, ArrowRight, Trash2, ChefHat } from 'lucide-react';
import { useRecipes } from '../context/RecipeContext';
import { culinaryImageService } from '../services/culinaryImageService';

export default function FavoritesModal() {
  const {
    isFavoritesModalOpen,
    setIsFavoritesModalOpen,
    favoriteRecipes,
    setSelectedRecipe,
    toggleFavorite
  } = useRecipes();

  if (!isFavoritesModalOpen) return null;

  return (
    <div 
      className="fixed inset-0 z-50 overflow-y-auto bg-[#092433]/50 dark:bg-black/70 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 animate-fade-in"
      onClick={() => setIsFavoritesModalOpen(false)}
    >
      <div 
        className="relative w-full max-w-2xl rounded-2xl shadow-2xl border overflow-hidden bg-white dark:bg-[#092433] border-[#C2D4D3] dark:border-[#7B9DA5] text-[#041A26] dark:text-white"
        onClick={(e) => e.stopPropagation()}
      >
        
        {/* Header */}
        <div className="flex items-center justify-between p-4 sm:p-6 border-b border-[#C2D4D3] dark:border-[#7B9DA5] bg-[#EDF3F3] dark:bg-[#041A26]">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[#C2D4D3] dark:bg-[#2E1B12] border border-[#C2D4D3] dark:border-[#7B9DA5] text-[#7B9DA5] dark:text-[#EAA52C] flex items-center justify-center shadow-sm shrink-0">
              <Heart className="w-5 h-5 fill-current" />
            </div>
            <div className="min-w-0">
              <h2 className="font-serif text-lg sm:text-xl font-semibold tracking-tight truncate">
                Saved Recipes
              </h2>
              <p className="text-xs text-[#274A59] dark:text-[#C2D4D3] font-mono truncate">
                {favoriteRecipes.length} dishes in your culinary library
              </p>
            </div>
          </div>

          <button
            onClick={() => setIsFavoritesModalOpen(false)}
            className="p-2 rounded-xl bg-white hover:bg-[#C2D4D3] dark:bg-[#2E1B12] dark:hover:bg-[#7B9DA5] text-[#274A59] dark:text-[#C2D4D3] hover:text-[#041A26] dark:hover:text-[#EDF3F3] transition-colors border border-[#C2D4D3] dark:border-[#7B9DA5] shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-3 sm:p-6 max-h-[70vh] sm:max-h-[60vh] overflow-y-auto space-y-2.5 sm:space-y-3 no-scrollbar">
          {favoriteRecipes.length === 0 ? (
            <div className="text-center py-10 sm:py-12 px-2 text-[#274A59] dark:text-[#C2D4D3]">
              <div className="w-14 h-14 rounded-2xl bg-[#C2D4D3] dark:bg-[#2E1B12] border border-[#C2D4D3] dark:border-[#7B9DA5] text-[#7B9DA5] dark:text-[#EAA52C] flex items-center justify-center mx-auto mb-3">
                <Heart className="w-7 h-7 stroke-[1.5]" />
              </div>
              <p className="font-semibold text-[#041A26] dark:text-white text-base">No saved recipes yet</p>
              <p className="text-xs mt-1 max-w-xs mx-auto">
                Click the heart icon on any recipe card to save it to your library.
              </p>
            </div>
          ) : (
            favoriteRecipes.map((recipe) => {
              const imageSrc = recipe.image_url || culinaryImageService.getRealisticFoodImage(recipe.title, recipe.category, recipe.cuisine);

              return (
                <div
                  key={recipe.id}
                  onClick={() => {
                    setSelectedRecipe(recipe);
                    setIsFavoritesModalOpen(false);
                  }}
                  className="group flex items-center gap-3 p-3 rounded-2xl border transition-all cursor-pointer bg-[#EDF3F3] dark:bg-[#041A26]/60 border-[#C2D4D3] dark:border-[#7B9DA5] hover:border-[#7B9DA5] dark:hover:border-[#EAA52C]"
                >
                  <div className="relative w-14 h-14 sm:w-16 sm:h-16 rounded-xl overflow-hidden bg-[#C2D4D3] dark:bg-[#041A26] shrink-0 border border-[#C2D4D3] dark:border-[#7B9DA5]">
                    <img
                      src={imageSrc}
                      alt={recipe.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                      onError={(e) => {
                        const fallback = culinaryImageService.getRealisticFoodImage(recipe.title, recipe.category, recipe.cuisine, true);
                        if (e.target.src !== fallback) e.target.src = fallback;
                      }}
                    />
                  </div>

                  <div className="flex-grow min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] font-mono font-semibold uppercase tracking-wider text-[#7B9DA5] dark:text-[#EAA52C]">
                        {recipe.category}
                      </span>
                      <span className="text-[10px] text-[#274A59] dark:text-[#C2D4D3] font-medium truncate">
                        • {recipe.cuisine}
                      </span>
                    </div>
                    <h4 className="font-semibold text-xs sm:text-sm truncate group-hover:text-[#7B9DA5] dark:group-hover:text-[#EAA52C] transition-colors mt-0.5 text-[#041A26] dark:text-white">
                      {recipe.title}
                    </h4>
                    <div className="flex items-center gap-2 text-[10px] sm:text-xs text-[#274A59] dark:text-[#C2D4D3] font-mono mt-0.5">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3 text-[#B98235] dark:text-[#EAA52C]" />
                        {recipe.total_time || (recipe.prep_time + recipe.cook_time)}m
                      </span>
                      <span>•</span>
                      <span>{recipe.dietary}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 sm:gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleFavorite(recipe.id);
                      }}
                      className="p-2 text-[#7B9DA5] dark:text-[#EAA52C] rounded-xl hover:bg-[#C2D4D3] dark:hover:bg-[#2E1B12] transition-colors"
                      title="Remove from favorites"
                    >
                      <Heart className="w-4 h-4 fill-current" />
                    </button>

                    <div className="p-2 text-[#274A59] dark:text-[#C2D4D3] group-hover:text-[#7B9DA5] dark:group-hover:text-[#EAA52C] group-hover:translate-x-0.5 transition-all">
                      <ArrowRight className="w-4 h-4" />
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

      </div>
    </div>
  );
}
