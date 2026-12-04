/**
 * personalizationEngine.js
 * Centralized Intelligence & Recommendation Engine for RecipeHub
 * 
 * Strict Priority Order:
 * 1. Food Allergies & Food Safety (Strict Exclusions & Incomplete Ingredient Flags)
 * 2. Dietary Restrictions (Non-Veg, Veg, Vegan, Jain, Swaminarayan, etc.)
 * 3. Food Dislikes (Strict Exclusions)
 * 4. Fitness Goals (Muscle Gain, Fat Loss, Weight Loss, Lean Muscle, Strength)
 * 5. Nutrition Preferences (High Protein, Low Carb, Low Sugar, High Fiber)
 * 6. Favorite Cuisines & Dish Types
 * 7. Cooking Time & Difficulty
 */

export const personalizationEngine = {
  /**
   * Evaluates if a recipe is safe based on user allergies, diet, and dislikes
   */
  evaluateRecipeSafety(recipe, profile = {}) {
    if (!recipe) return { isSafe: false, reason: 'Invalid recipe' };

    const allergies = (profile.selectedAllergies || []).map(a => a.toLowerCase().trim());
    const dislikes = (profile.selectedDislikes || []).map(d => d.toLowerCase().trim());
    const userDiet = (profile.dietPlan || profile.dietary || '').toLowerCase().trim();

    const titleLower = (recipe.title || '').toLowerCase();
    const descLower = (recipe.description || '').toLowerCase();
    const ingredients = (recipe.ingredients || []).map(i => (typeof i === 'string' ? i : i.item || '').toLowerCase());
    const ingredientsText = ingredients.join(' ');
    const fullText = `${titleLower} ${descLower} ${ingredientsText}`;

    // 1. ALLERGY CHECKS (Strict zero-tolerance)
    for (const allergy of allergies) {
      if (!allergy) continue;

      if (allergy === 'dairy' || allergy === 'milk') {
        if (fullText.includes('milk') || fullText.includes('paneer') || fullText.includes('cheese') || fullText.includes('butter') || fullText.includes('ghee') || fullText.includes('cream')) {
          return { isSafe: false, conflict: 'dairy', reason: `Contains dairy allergen: ${allergy}` };
        }
      } else if (allergy === 'peanuts' || allergy === 'peanut') {
        if (fullText.includes('peanut') || fullText.includes('groundnut')) {
          return { isSafe: false, conflict: 'peanut', reason: `Contains peanut allergen` };
        }
      } else if (allergy === 'tree nuts' || allergy === 'nuts') {
        if (fullText.includes('almond') || fullText.includes('cashew') || fullText.includes('walnut') || fullText.includes('pistachio')) {
          return { isSafe: false, conflict: 'tree nuts', reason: `Contains tree nut allergen` };
        }
      } else if (allergy === 'gluten' || allergy === 'wheat') {
        if (fullText.includes('wheat') || fullText.includes('maida') || fullText.includes('gluten') || fullText.includes('roti') || fullText.includes('naan')) {
          return { isSafe: false, conflict: 'gluten', reason: `Contains gluten/wheat allergen` };
        }
      } else if (allergy === 'egg' || allergy === 'eggs') {
        if (fullText.includes('egg') || fullText.includes('omelet')) {
          return { isSafe: false, conflict: 'egg', reason: `Contains egg allergen` };
        }
      } else if (fullText.includes(allergy)) {
        return { isSafe: false, conflict: allergy, reason: `Contains allergen: ${allergy}` };
      }
    }

    // 2. DIETARY RESTRICTIONS
    const recipeDiet = (recipe.dietary || '').toLowerCase();
    const isRecipeNonVeg = recipeDiet.includes('non-veg') || fullText.includes('chicken') || fullText.includes('mutton') || fullText.includes('fish') || fullText.includes('prawn') || fullText.includes('egg');
    const isUserNonVeg = userDiet.includes('non-veg') || userDiet.includes('chicken') || userDiet.includes('fish') || userDiet.includes('pescatarian');

    // Strict Non-Veg requirement: If user is Non-Veg, exclude pure vegetarian dishes from their personalized recommendations
    if (isUserNonVeg) {
      if (!isRecipeNonVeg) {
        return { isSafe: false, conflict: 'non-vegetarian-required', reason: 'User preferred non-vegetarian meals only' };
      }
    } else if (userDiet.includes('vegan')) {
      if (isRecipeNonVeg || fullText.includes('milk') || fullText.includes('paneer') || fullText.includes('cheese') || fullText.includes('ghee') || fullText.includes('butter') || fullText.includes('honey')) {
        return { isSafe: false, conflict: 'vegan', reason: 'Not compatible with Vegan diet' };
      }
    } else if (userDiet.includes('jain')) {
      if (isRecipeNonVeg || fullText.includes('onion') || fullText.includes('garlic') || fullText.includes('potato') || fullText.includes('carrot') || fullText.includes('radish') || fullText.includes('beetroot')) {
        return { isSafe: false, conflict: 'jain', reason: 'Contains root vegetables or non-Jain ingredients' };
      }
    } else if (userDiet.includes('swaminarayan')) {
      if (isRecipeNonVeg || fullText.includes('onion') || fullText.includes('garlic')) {
        return { isSafe: false, conflict: 'swaminarayan', reason: 'Contains onion or garlic' };
      }
    } else if (userDiet.includes('vegetarian') || userDiet.includes('pure veg') || userDiet.includes('veg')) {
      if (isRecipeNonVeg) {
        return { isSafe: false, conflict: 'vegetarian', reason: 'Contains non-vegetarian ingredients' };
      }
    }

    // 3. FOOD DISLIKES
    for (const dislike of dislikes) {
      if (dislike && fullText.includes(dislike)) {
        return { isSafe: false, conflict: dislike, reason: `Contains disliked ingredient: ${dislike}` };
      }
    }

    return { isSafe: true };
  },

  /**
   * Score and personalize the entire recipe catalog for a user
   */
  getRankedPersonalizedRecipes(recipes = [], profile = {}) {
    const fitnessGoal = (profile.fitnessGoal || 'General Fitness').toLowerCase();
    const dietPlan = (profile.dietPlan || '').toLowerCase();
    const nutritionPriorities = (profile.nutritionPriorities || []).map(p => p.toLowerCase());
    const favoriteCuisines = (profile.favoriteCuisines || []).map(c => c.toLowerCase());
    const preferredCookingTime = profile.cookTimePref || profile.cookingTime || 'All';
    const isNonVegUser = dietPlan.includes('non-veg') || (profile.dietary || '').toLowerCase().includes('non-veg');

    // Filter safe recipes first
    const safeRecipes = recipes.filter(recipe => {
      const evaluation = this.evaluateRecipeSafety(recipe, profile);
      return evaluation.isSafe;
    });

    // Score safe recipes
    return safeRecipes.map(recipe => {
      let score = 50;
      const titleLower = (recipe.title || '').toLowerCase();
      const cuisineLower = (recipe.cuisine || '').toLowerCase();
      const calories = Number(recipe.calories) || 380;
      const cookTime = Number(recipe.cook_time) || 25;
      const proteinGrams = Number(parseInt(recipe.protein)) || 15;
      const isNonVegRecipe = (recipe.dietary || '').toLowerCase().includes('non-veg') || titleLower.includes('chicken') || titleLower.includes('fish') || titleLower.includes('egg');

      // 4. Fitness Goal Matching
      if (fitnessGoal.includes('muscle') || fitnessGoal.includes('strength') || dietPlan.includes('high protein')) {
        if (proteinGrams >= 20 || titleLower.includes('protein') || titleLower.includes('paneer') || titleLower.includes('chicken') || titleLower.includes('dal')) {
          score += 35;
        }
        if (calories >= 350 && calories <= 650) score += 15;
      } else if (fitnessGoal.includes('fat loss') || fitnessGoal.includes('weight loss')) {
        if (calories <= 420) score += 30;
        if (titleLower.includes('salad') || titleLower.includes('soup') || titleLower.includes('bowl')) score += 20;
      }

      // If user wants Non-Veg, boost non-veg recipes so they receive what they requested
      if (isNonVegUser && isNonVegRecipe) {
        score += 40;
      }

      // 5. Nutrition Priorities
      if (nutritionPriorities.some(p => p.includes('protein')) && proteinGrams >= 22) score += 20;
      if (nutritionPriorities.some(p => p.includes('low carb')) && calories <= 380) score += 15;
      if (nutritionPriorities.some(p => p.includes('low sugar')) && !titleLower.includes('sweet') && !titleLower.includes('dessert')) score += 10;

      // 6. Favorite Cuisines
      if (favoriteCuisines.some(c => cuisineLower.includes(c) || titleLower.includes(c))) {
        score += 25;
      }

      // 7. Cooking Time Preferences
      if (preferredCookingTime.includes('15') && cookTime <= 15) score += 15;
      if (preferredCookingTime.includes('30') && cookTime <= 30) score += 10;

      return {
        ...recipe,
        matchScore: score
      };
    }).sort((a, b) => b.matchScore - a.matchScore);
  },

  /**
   * Get dynamic personalized categories for the Homepage
   */
  getHomepageSections(recipes = [], profile = {}) {
    const ranked = this.getRankedPersonalizedRecipes(recipes, profile);

    return {
      topPicks: ranked.slice(0, 6),
      highProtein: ranked.filter(r => (parseInt(r.protein) || 0) >= 18 || (r.title || '').toLowerCase().includes('protein')).slice(0, 6),
      quickMeals: ranked.filter(r => (Number(r.cook_time) || 30) <= 20).slice(0, 6),
      dietaryMatches: ranked.filter(r => {
        const d = (profile.dietPlan || profile.dietary || '').toLowerCase();
        if (d.includes('non-veg')) return (r.dietary || '').toLowerCase().includes('non-veg');
        if (d.includes('veg')) return (r.dietary || '').toLowerCase().includes('veg');
        return true;
      }).slice(0, 6)
    };
  }
};

