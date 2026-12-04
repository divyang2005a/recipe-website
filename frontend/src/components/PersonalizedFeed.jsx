import React from 'react';
import { Sparkles, Dumbbell, Award, Flame, Heart, ArrowRight, Salad } from 'lucide-react';
import { useRecipes } from '../context/RecipeContext';
import { useProfile } from '../context/ProfileContext';
import { useAuth } from '../context/AuthContext';
import { personalizationEngine } from '../services/personalizationEngine';
import { culinaryImageService } from '../services/culinaryImageService';

export default function PersonalizedFeed() {
  const { allRecipes, setSelectedRecipe } = useRecipes();
  const { profile, openProfileModal } = useProfile();
  const { user } = useAuth();

  if (!profile && !user) return null;

  const sections = personalizationEngine.getHomepageSections(allRecipes || [], profile || {});
  const userGoal = profile?.fitnessGoal || 'General Fitness';
  const userDiet = profile?.dietPlan || profile?.dietary || 'Healthy Food';
  const userName = profile?.displayName || user?.displayName || 'Chef';

  if (!sections.topPicks || sections.topPicks.length === 0) return null;

  return (
    <div className="py-6 space-y-8 animate-fade-in">
      
      {/* Personalized Welcome Strip */}
      <div className="p-4 sm:p-5 rounded-2xl border border-white/55 dark:border-[#C2D4D3]/15 bg-white/75 dark:bg-[#092433]/70 backdrop-blur-md flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-full bg-[#EAA52C] text-[#041A26] flex items-center justify-center shrink-0 shadow-sm font-bold text-sm">
            {userName.charAt(0).toUpperCase()}
          </div>
          <div>
            <h2 className="font-serif font-semibold text-base sm:text-lg text-[#041A26] dark:text-white">
              Welcome back, {userName}!
            </h2>
            <p className="text-xs text-[#274A59] dark:text-[#C2D4D3]">
              Your Goal: <span className="font-semibold text-[#7B9DA5] dark:text-[#EAA52C]">{userGoal}</span> • <span className="font-semibold text-[#B98235] dark:text-[#EAA52C]">{userDiet}</span>
            </p>
          </div>
        </div>

        <button
          onClick={openProfileModal}
          className="self-start sm:self-auto px-4 py-2 rounded-xl text-xs font-semibold border border-[#C2D4D3] dark:border-[#7B9DA5] bg-[#EDF3F3] dark:bg-[#2E1B12] text-[#7B9DA5] dark:text-[#EAA52C] hover:border-[#7B9DA5] dark:hover:border-[#EAA52C] transition-colors"
        >
          Update Preferences →
        </button>
      </div>

      {/* Side-by-Side 2-Column Section (matches template) */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* 1. Recommended For You Section */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Award className="w-4 h-4 text-[#7B9DA5] dark:text-[#EAA52C]" />
              <h3 className="font-serif font-semibold text-base sm:text-lg text-[#041A26] dark:text-white">
                Recommended For You
              </h3>
            </div>
            <span className="text-xs font-mono font-medium text-[#274A59] dark:text-[#C2D4D3]">
              {sections.topPicks.length} tailored
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {sections.topPicks.slice(0, 3).map(recipe => {
              const imgUrl = recipe.image_url || culinaryImageService.getRealisticFoodImage(recipe.title, recipe.category, recipe.cuisine);
              return (
                <div
                  key={recipe.id}
                  onClick={() => setSelectedRecipe(recipe)}
                  className="group rounded-2xl border border-[#C2D4D3] dark:border-[#7B9DA5] overflow-hidden cursor-pointer bg-white dark:bg-[#092433] hover:-translate-y-0.5 hover:shadow-md transition-all shadow-sm"
                >
                  <div className="aspect-[4/3] w-full overflow-hidden bg-[#C2D4D3] dark:bg-[#041A26] relative">
                    <img
                      src={imgUrl}
                      alt={recipe.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      onError={(e) => {
                        const fallback = culinaryImageService.getRealisticFoodImage(recipe.title, recipe.category, recipe.cuisine, true);
                        if (e.target.src !== fallback) e.target.src = fallback;
                      }}
                    />
                  </div>

                  <div className="p-2.5 space-y-1">
                    <p className="text-xs font-semibold truncate group-hover:text-[#7B9DA5] dark:group-hover:text-[#EAA52C] transition-colors text-[#041A26] dark:text-white">
                      {recipe.title}
                    </p>
                    <div className="flex items-center justify-between text-[10px] font-mono text-[#274A59] dark:text-[#C2D4D3]">
                      <span>{recipe.calories || 380} cal</span>
                      <span>{recipe.cook_time || 20} min</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* 2. High Protein / Fitness Matches */}
        {sections.highProtein && sections.highProtein.length > 0 && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Dumbbell className="w-4 h-4 text-[#71866A] dark:text-[#8FA887]" />
                <h3 className="font-serif font-semibold text-base sm:text-lg text-[#041A26] dark:text-white">
                  High Protein & Muscle Building
                </h3>
              </div>
              <span className="text-xs font-mono font-medium text-[#71866A] dark:text-[#8FA887]">
                Protein Rich
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {sections.highProtein.slice(0, 3).map(recipe => {
                const imgUrl = recipe.image_url || culinaryImageService.getRealisticFoodImage(recipe.title, recipe.category, recipe.cuisine);
                return (
                  <div
                    key={recipe.id}
                    onClick={() => setSelectedRecipe(recipe)}
                    className="group rounded-2xl border border-[#C2D4D3] dark:border-[#7B9DA5] overflow-hidden cursor-pointer bg-white dark:bg-[#092433] hover:-translate-y-0.5 hover:shadow-md transition-all shadow-sm"
                  >
                    <div className="aspect-[4/3] w-full overflow-hidden bg-[#C2D4D3] dark:bg-[#041A26] relative">
                      <img
                        src={imgUrl}
                        alt={recipe.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <div className="absolute top-2 right-2 px-2 py-0.5 rounded-full bg-[#71866A] text-[10px] font-semibold text-white shadow-sm">
                        {recipe.protein || '24g'}
                      </div>
                    </div>

                    <div className="p-2.5 space-y-1">
                      <p className="text-xs font-semibold truncate group-hover:text-[#7B9DA5] dark:group-hover:text-[#EAA52C] transition-colors text-[#041A26] dark:text-white">
                        {recipe.title}
                      </p>
                      <div className="flex items-center justify-between text-[10px] font-mono text-[#274A59] dark:text-[#C2D4D3]">
                        <span>{recipe.calories || 420} cal</span>
                        <span>{recipe.cook_time || 25} min</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

    </div>
  );
}

