import React, { useState } from 'react';
import { 
  Utensils, Coffee, Cake, Fish, Drumstick, Salad, Sparkles, 
  Clock, Flame, Heart, Filter, ChevronDown, X, Moon
} from 'lucide-react';
import { useRecipes } from '../context/RecipeContext';

const MEAL_CATEGORIES = [
  { id: 'All', label: 'All Dishes', icon: Utensils },
  { id: 'Breakfast', label: 'Breakfast', icon: Coffee },
  { id: 'Lunch', label: 'Lunch', icon: Utensils },
  { id: 'Dinner', label: 'Dinner', icon: Moon },
  { id: 'Vegetarian', label: 'Vegetarian', icon: Salad },
  { id: 'Chicken', label: 'Chicken', icon: Drumstick },
  { id: 'Pasta', label: 'Pasta', icon: Utensils },
  { id: 'Seafood', label: 'Seafood', icon: Fish },
  { id: 'Dessert', label: 'Dessert', icon: Cake },
];

const DIETARY_OPTIONS = [
  { id: 'All', label: 'All Diets' },
  { id: 'Vegetarian', label: 'Pure Veg', dotColor: 'bg-emerald-500' },
  { id: 'Non-Vegetarian', label: 'Non-Veg', dotColor: 'bg-rose-500' },
  { id: 'Vegan', label: 'Vegan', dotColor: 'bg-teal-500' },
];

const CUISINES = [
  'All', 'Indian', 'Italian', 'Mexican', 'Chinese', 'Asian', 'American'
];

export default function CategoryFilter() {
  const {
    selectedCategory,
    setSelectedCategory,
    selectedDietary,
    setSelectedDietary,
    selectedCuisine,
    setSelectedCuisine,
    selectedTime,
    setSelectedTime,
    selectedDifficulty,
    setSelectedDifficulty,
    isHealthyOnly,
    toggleHealthyOnly,
    clearAllFilters,
    searchQuery
  } = useRecipes();

  const hasActiveFilters = 
    selectedCategory !== 'All' || 
    selectedDietary !== 'All' || 
    selectedCuisine !== 'All' || 
    selectedTime !== 'All' || 
    selectedDifficulty !== 'All' || 
    isHealthyOnly || 
    !!searchQuery;

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 mb-6 sm:mb-8 space-y-3 sm:space-y-4">
      
      {/* Primary Category Pills & Dietary Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 sm:gap-4 border-b border-[#C2D4D3] dark:border-[#7B9DA5] pb-3 sm:pb-4 pt-6">
        
        {/* Categories Carousel */}
        <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto py-1 no-scrollbar scroll-smooth -mx-3 px-3 sm:mx-0 sm:px-0">
          {MEAL_CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            const isActive = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`flex items-center gap-1.5 sm:gap-2 px-3.5 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-medium whitespace-nowrap transition-all active:scale-95 shrink-0 border ${
                  isActive
                    ? 'bg-[#EAA52C] text-[#041A26] font-semibold border-transparent shadow-sm'
                    : 'bg-white dark:bg-[#092433] text-[#041A26] dark:text-white hover:bg-[#C2D4D3] dark:hover:bg-[#2E1B12] border-[#C2D4D3] dark:border-[#7B9DA5]'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0 ${isActive ? 'text-white' : 'text-[#274A59] dark:text-[#C2D4D3]'}`} />
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>

        {/* Dietary Filters */}
        <div className="flex flex-wrap items-center justify-center sm:justify-start gap-1 p-1 rounded-2xl border shadow-sm shrink-0 self-start sm:self-auto w-full sm:w-auto bg-white/65 dark:bg-[#092433]/65 backdrop-blur-md border-white/50 dark:border-[#C2D4D3]/15">
          {DIETARY_OPTIONS.map((opt) => {
            const isActive = selectedDietary === opt.id;
            return (
              <button
                key={opt.id}
                onClick={() => setSelectedDietary(opt.id)}
                className={`flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap transition-all active:scale-95 ${
                  isActive
                    ? 'bg-white dark:bg-[#2E1B12] text-[#041A26] dark:text-white shadow-sm font-semibold border border-[#C2D4D3] dark:border-[#7B9DA5]'
                    : 'text-[#274A59] dark:text-[#C2D4D3] hover:text-[#041A26] dark:hover:text-[#EDF3F3]'
                }`}
              >
                {opt.dotColor && <span className={`w-2 h-2 rounded-full shrink-0 ${opt.dotColor}`} />}
                <span>{opt.label}</span>
              </button>
            );
          })}
        </div>

      </div>

      {/* Secondary Quick Filter Pills */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          
          {/* Cuisines Pills */}
          <div className="flex items-center gap-1 p-1 rounded-xl border overflow-x-auto no-scrollbar bg-white/65 dark:bg-[#092433]/65 backdrop-blur-md border-white/50 dark:border-[#C2D4D3]/15">
            <span className="text-[10px] uppercase font-semibold text-[#274A59] dark:text-[#C2D4D3] px-2 shrink-0">Cuisine:</span>
            {CUISINES.map((cuis) => (
              <button
                key={cuis}
                onClick={() => setSelectedCuisine(cuis)}
                className={`px-2.5 py-1 rounded-lg font-medium text-[11px] whitespace-nowrap transition-all ${
                  selectedCuisine === cuis
                    ? 'bg-[#EAA52C] text-[#041A26] font-semibold'
                    : 'text-[#274A59] dark:text-[#C2D4D3] hover:text-[#041A26] dark:hover:text-[#EDF3F3]'
                }`}
              >
                {cuis}
              </button>
            ))}
          </div>

          {/* Quick Cooking Time Filter */}
          <button
            onClick={() => setSelectedTime(selectedTime === '<30m' ? 'All' : '<30m')}
            className={`flex items-center gap-1 px-3 py-1.5 rounded-xl font-medium transition-all border ${
              selectedTime === '<30m'
                ? 'bg-[#EAA52C]/20 text-[#274A59] dark:text-white border-[#EAA52C] font-semibold'
                : 'bg-white dark:bg-[#092433] text-[#1A3544] dark:text-[#C2D4D3] hover:text-[#041A26] dark:hover:text-white border-[#C2D4D3] dark:border-[#7B9DA5]'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>&lt; 30 Mins</span>
          </button>

          {/* Quick Easy Difficulty Filter */}
          <button
            onClick={() => setSelectedDifficulty(selectedDifficulty === 'Easy' ? 'All' : 'Easy')}
            className={`flex items-center gap-1 px-3 py-1.5 rounded-xl font-medium transition-all border ${
              selectedDifficulty === 'Easy'
                ? 'bg-[#4F8058]/20 text-[#4F8058] dark:text-[#71866A] border-[#4F8058] font-semibold'
                : 'bg-white dark:bg-[#092433] text-[#1A3544] dark:text-[#C2D4D3] hover:text-[#041A26] dark:hover:text-white border-[#C2D4D3] dark:border-[#7B9DA5]'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Easy Prep</span>
          </button>

          {/* Healthy Food Toggle */}
          <button
            onClick={toggleHealthyOnly}
            className={`flex items-center gap-1 px-3 py-1.5 rounded-xl font-medium transition-all border ${
              isHealthyOnly
                ? 'bg-[#4F8058]/20 text-[#4F8058] dark:text-[#71866A] border-[#4F8058] font-semibold'
                : 'bg-white dark:bg-[#092433] text-[#1A3544] dark:text-[#C2D4D3] hover:text-[#041A26] dark:hover:text-white border-[#C2D4D3] dark:border-[#7B9DA5]'
            }`}
          >
            <Salad className="w-3.5 h-3.5 text-[#4F8058]" />
            <span>Healthy Food</span>
          </button>

        </div>

        {/* Clear All Filters Button */}
        {hasActiveFilters && (
          <button
            onClick={clearAllFilters}
            className="flex items-center gap-1 text-[11px] font-semibold text-[#7B9DA5] dark:text-[#EAA52C] bg-[#C2D4D3] dark:bg-[#092433] px-3 py-1.5 rounded-xl border border-[#C2D4D3] dark:border-[#7B9DA5] transition-all active:scale-95 ml-auto"
          >
            <X className="w-3.5 h-3.5" />
            <span>Reset Filters</span>
          </button>
        )}

      </div>

    </div>
  );
}
