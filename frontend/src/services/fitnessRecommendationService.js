/**
 * Fitness & Diet Smart Recommendation Service
 * 
 * Strict Priority Order:
 * 1. Food allergies and food safety (Strict Exclusion)
 * 2. Dietary restrictions (Veg, Non-Veg, Vegan, Jain, etc.)
 * 3. Foods user dislikes (Strict Exclusion)
 * 4. Fitness goals (Muscle Gain, Fat Loss, Weight Loss, Strength, etc.)
 * 5. Nutrition preferences (High Protein, Low Carb, Low Sugar, High Fiber)
 * 6. Favorite cuisines and dishes
 * 7. Cooking time and difficulty
 */

export const fitnessRecommendationService = {
  /**
   * Filter and score recipes based on full fitness and diet profile
   */
  getPersonalizedMeals(recipes = [], profile = {}) {
    if (!recipes || recipes.length === 0) return [];

    const allergies = (profile.selectedAllergies || []).map(a => a.toLowerCase().trim());
    if (profile.customAllergies) {
      profile.customAllergies.split(',').forEach(c => {
        if (c.trim()) allergies.push(c.trim().toLowerCase());
      });
    }

    const dislikes = (profile.selectedDislikes || []).map(d => d.toLowerCase().trim());
    if (profile.customDislikes) {
      profile.customDislikes.split(',').forEach(c => {
        if (c.trim()) dislikes.push(c.trim().toLowerCase());
      });
    }

    const dietChoice = (profile.dietary || '').toLowerCase().trim();
    const fitnessGoal = profile.fitnessGoal || 'Muscle Gain';
    const dietPlan = profile.dietPlan || profile.dietChoice || 'High Protein Diet';
    const nutritionPriorities = profile.nutritionPriorities || [];
    const favoriteCuisines = (profile.favoriteCuisines || []).map(c => c.toLowerCase());

    // 1. Hard Filter: Allergies, Dietary Restrictions, Dislikes
    const safeRecipes = recipes.filter(recipe => {
      const titleLower = (recipe.title || '').toLowerCase();
      const descLower = (recipe.description || '').toLowerCase();
      const ingredientsLower = (recipe.ingredients || []).map(i => (i.item || '').toLowerCase()).join(' ');
      const fullText = `${titleLower} ${descLower} ${ingredientsLower}`;

      // 1. Allergies: MUST NOT CONTAIN ANY ALLERGEN
      for (const allergy of allergies) {
        if (allergy && (fullText.includes(allergy) || (allergy === 'dairy' && (fullText.includes('milk') || fullText.includes('paneer') || fullText.includes('cheese') || fullText.includes('butter'))))) {
          return false;
        }
      }

      // 2. Dietary restrictions: Veg / Non-Veg
      const recipeDiet = (recipe.dietary || '').toLowerCase();
      const isRecipeNonVeg = recipeDiet.includes('non-veg') || fullText.includes('chicken') || fullText.includes('mutton') || fullText.includes('fish') || fullText.includes('prawn') || fullText.includes('egg');
      const isUserNonVeg = dietChoice.includes('non-veg') || dietChoice.includes('chicken') || dietChoice.includes('fish') || dietChoice.includes('pescatarian');

      if (isUserNonVeg) {
        if (!isRecipeNonVeg) return false;
      } else if (['vegetarian', 'vegan', 'jain', 'swaminarayan', 'pure veg', 'veg'].some(v => dietChoice.includes(v))) {
        if (isRecipeNonVeg) return false;
      }

      // 3. Dislikes: Filter out disliked ingredients
      for (const dislike of dislikes) {
        if (dislike && fullText.includes(dislike)) {
          return false;
        }
      }

      return true;
    });

    // 2. Score remaining safe recipes based on Fitness Goals & Nutrition Preferences
    const scoredRecipes = safeRecipes.map(recipe => {
      let score = 50;
      const titleLower = (recipe.title || '').toLowerCase();
      const calories = Number(recipe.calories) || 400;
      const protein = Number(recipe.nutrition?.protein_g || recipe.protein || 15);
      const carbs = Number(recipe.nutrition?.carbs_g || 30);
      const fiber = Number(recipe.nutrition?.fiber_g || 4);

      // Fitness Goal Scoring
      if (fitnessGoal.includes('Muscle') || fitnessGoal.includes('Strength') || dietPlan.includes('High Protein')) {
        if (protein >= 20 || titleLower.includes('protein') || titleLower.includes('paneer') || titleLower.includes('chicken') || titleLower.includes('egg') || titleLower.includes('chickpea')) {
          score += 40;
        }
        if (calories >= 350 && calories <= 650) {
          score += 15;
        }
      } else if (fitnessGoal.includes('Fat Loss') || fitnessGoal.includes('Weight Loss') || dietPlan.includes('Fat Loss') || dietPlan.includes('Low Carb')) {
        if (calories <= 450) {
          score += 35;
        }
        if (titleLower.includes('salad') || titleLower.includes('soup') || titleLower.includes('grilled') || titleLower.includes('bowl')) {
          score += 25;
        }
        if (protein >= 15) {
          score += 20;
        }
      } else {
        // General Fitness / Maintenance
        if (calories >= 300 && calories <= 550) {
          score += 25;
        }
        if (protein >= 15) {
          score += 20;
        }
      }

      // Nutrition Priorities scoring
      if (nutritionPriorities.includes('High Protein') && protein >= 20) score += 20;
      if (nutritionPriorities.includes('Low Sugar') || nutritionPriorities.includes('Low Carb')) {
        if (carbs <= 30) score += 15;
      }
      if (nutritionPriorities.includes('High Fiber') && fiber >= 5) score += 15;

      // Favorite Cuisines
      const recipeCuisine = (recipe.cuisine || '').toLowerCase();
      if (favoriteCuisines.some(c => recipeCuisine.includes(c) || titleLower.includes(c))) {
        score += 20;
      }

      // High Rating bonus
      const rating = Number(recipe.rating) || 4.5;
      score += Math.round(rating * 5);

      return { ...recipe, matchScore: score };
    });

    // Sort by highest match score
    scoredRecipes.sort((a, b) => b.matchScore - a.matchScore);
    return scoredRecipes;
  }
};

