/**
 * Calorie, BMR, TDEE & Macro Calculator Service
 * Based on the scientifically validated Mifflin-St Jeor Equation
 */

export const calorieCalculatorService = {
  /**
   * Dynamically adapt calorie and diet preferences from real-time search queries
   * e.g., if user searches "keto dinner", "high protein chicken", "low calorie soup", "muscle gain", etc.
   */
  detectSearchDietaryIntent(searchQuery = '') {
    if (!searchQuery?.trim()) return null;
    const query = searchQuery.toLowerCase().trim();

    const intent = {
      detectedGoal: null,
      detectedDiet: null,
      calorieModifier: 0,
      proteinBoost: false
    };

    if (query.includes('keto')) {
      intent.detectedDiet = 'Keto Diet';
      intent.calorieModifier = -100;
    } else if (query.includes('vegan')) {
      intent.detectedDiet = 'Vegan Fitness Diet';
    } else if (query.includes('jain')) {
      intent.detectedDiet = 'Jain Diet (No Onion/Garlic/Root)';
    } else if (query.includes('non veg') || query.includes('chicken') || query.includes('mutton') || query.includes('fish') || query.includes('egg')) {
      intent.detectedDiet = 'Non-Vegetarian (All Food)';
      intent.proteinBoost = true;
    } else if (query.includes('veg') || query.includes('paneer') || query.includes('dal')) {
      intent.detectedDiet = 'Vegetarian Fitness Diet';
    }

    if (query.includes('muscle') || query.includes('high protein') || query.includes('protein')) {
      intent.detectedGoal = 'Muscle Gain';
      intent.proteinBoost = true;
      intent.calorieModifier = 250;
    } else if (query.includes('fat loss') || query.includes('weight loss') || query.includes('low cal') || query.includes('diet')) {
      intent.detectedGoal = 'Fat Loss';
      intent.calorieModifier = -300;
    } else if (query.includes('bulk') || query.includes('weight gain')) {
      intent.detectedGoal = 'Weight Gain';
      intent.calorieModifier = 400;
    }

    return intent;
  },

  /**
   * Calculate Basal Metabolic Rate (BMR)
   * Weight in kg, Height in cm, Age in years, Gender ('male' | 'female')
   */
  calculateBMR(weightKg, heightCm, age, gender = 'male') {
    const w = parseFloat(weightKg) || 70;
    const h = parseFloat(heightCm) || 172;
    const a = parseFloat(age) || 24;

    // Mifflin-St Jeor Equation
    let bmr = (10 * w) + (6.25 * h) - (5 * a);
    if (gender.toLowerCase() === 'female') {
      bmr -= 161;
    } else {
      bmr += 5;
    }
    return Math.round(bmr);
  },

  /**
   * Calculate Total Daily Energy Expenditure (TDEE) based on activity level
   */
  calculateTDEE(bmr, activityLevel = 'Moderately Active') {
    let multiplier = 1.55; // Default moderate

    const act = (activityLevel || '').toLowerCase();
    if (act.includes('sedentary')) {
      multiplier = 1.2;
    } else if (act.includes('lightly')) {
      multiplier = 1.375;
    } else if (act.includes('moderately')) {
      multiplier = 1.55;
    } else if (act.includes('very active')) {
      multiplier = 1.725;
    } else if (act.includes('extremely')) {
      multiplier = 1.9;
    }

    return Math.round(bmr * multiplier);
  },

  /**
   * Calculate Daily Calorie Target based on fitness goal
   */
  calculateTargetCalories(tdee, goal = 'Muscle Gain') {
    const g = (goal || '').toLowerCase();
    if (g.includes('fat loss') || g.includes('weight loss')) {
      // 400 - 500 kcal deficit
      return Math.round(tdee - 450);
    } else if (g.includes('muscle gain') || g.includes('weight gain')) {
      // 300 - 400 kcal surplus
      return Math.round(tdee + 350);
    } else if (g.includes('lean muscle') || g.includes('recomposition')) {
      // slight surplus / maintenance
      return Math.round(tdee + 150);
    }
    // Maintenance / General Fitness
    return tdee;
  },

  /**
   * Calculate Recommended Daily Macros (Protein, Carbs, Fats)
   */
  calculateMacros(targetCalories, weightKg = 70, goal = 'Muscle Gain') {
    const w = parseFloat(weightKg) || 70;
    const g = (goal || '').toLowerCase();

    // Protein: ~1.8g to 2.2g per kg for muscle, 1.6g for fat loss
    let proteinGrams = Math.round(w * 2.0);
    if (g.includes('fat loss') || g.includes('weight loss')) {
      proteinGrams = Math.round(w * 1.8);
    }

    // Fat: ~25% to 30% of total calories (9 kcal/g)
    const fatCalories = targetCalories * 0.25;
    const fatGrams = Math.round(fatCalories / 9);

    // Carbs: Remaining calories (4 kcal/g)
    const proteinCalories = proteinGrams * 4;
    const remainingCalories = Math.max(0, targetCalories - (proteinCalories + fatCalories));
    const carbGrams = Math.round(remainingCalories / 4);

    return {
      proteinGrams,
      carbGrams,
      fatGrams
    };
  },

  /**
   * Filter and score dishes specifically matching the user's calorie & macro targets
   */
  getCalorieMatchedDishes(recipes = [], targetCalories, goal = 'Muscle Gain', profile = {}) {
    if (!recipes || recipes.length === 0) return [];

    // Target per meal: ~35% for lunch/dinner, ~25% breakfast, ~15% snack
    const targetMealCal = Math.round(targetCalories * 0.35);

    const allergies = (profile.selectedAllergies || []).map(a => a.toLowerCase().trim());
    const dislikes = (profile.selectedDislikes || []).map(d => d.toLowerCase().trim());
    const dietChoice = (profile.dietPlan || profile.dietary || '').toLowerCase().trim();
    const isStrictNonVeg = dietChoice.includes('non-veg') || dietChoice.includes('chicken') || dietChoice.includes('fish') || dietChoice.includes('pescatarian');
    const isStrictVeg = dietChoice.includes('veg') || dietChoice.includes('vegan') || dietChoice.includes('jain') || dietChoice.includes('swaminarayan');

    return recipes.filter(recipe => {
      const fullText = `${recipe.title} ${recipe.category || ''} ${recipe.description || ''}`.toLowerCase();
      const rDiet = (recipe.dietary || '').toLowerCase();
      const isRecipeNonVeg = rDiet.includes('non-veg') || fullText.includes('chicken') || fullText.includes('mutton') || fullText.includes('fish') || fullText.includes('prawn') || fullText.includes('egg');

      // 1. Strict Non-Veg: If user is Non-Veg, must only be Non-Veg dishes
      if (isStrictNonVeg) {
        if (!isRecipeNonVeg) return false;
      }

      // 2. Strict Veg: If user is Veg, must never contain Non-Veg
      if (isStrictVeg && !isStrictNonVeg) {
        if (isRecipeNonVeg) return false;
      }

      // Allergies
      for (const a of allergies) {
        if (a && fullText.includes(a)) return false;
      }
      // Dislikes
      for (const d of dislikes) {
        if (d && fullText.includes(d)) return false;
      }

      return true;
    }).map(recipe => {
      const cal = Number(recipe.calories) || 400;
      const calDiff = Math.abs(cal - targetMealCal);
      // Closer to target meal calorie = higher match
      let score = Math.max(10, 100 - (calDiff * 0.4));

      const isMuscle = goal.toLowerCase().includes('muscle') || goal.toLowerCase().includes('gain');
      const isFatLoss = goal.toLowerCase().includes('fat') || goal.toLowerCase().includes('loss');

      if (isMuscle && cal >= 400 && cal <= 650) score += 30;
      if (isFatLoss && cal <= 400) score += 30;

      return {
        ...recipe,
        calorieScore: score,
        targetMealCal
      };
    }).sort((a, b) => b.calorieScore - a.calorieScore).slice(0, 6);
  },

  /**
   * Get specific recommendations for Morning (Breakfast), Lunch, and Dinner
   * with target calories per meal and tailored dish suggestions.
   */
  getDailyTimingMealPlan(recipes = [], targetCalories = 2200, goal = 'Muscle Gain', preferences = {}) {
    const allergies = (preferences.selectedAllergies || []).map(a => a.toLowerCase());
    const dislikes = (preferences.selectedDislikes || []).map(d => d.toLowerCase());
    const dietChoice = (preferences.dietPlan || preferences.dietary || '').toLowerCase();
    const isStrictNonVeg = dietChoice.includes('non-veg') || dietChoice.includes('chicken') || dietChoice.includes('fish') || dietChoice.includes('pescatarian');
    const isStrictVeg = dietChoice.includes('veg') || dietChoice.includes('vegan') || dietChoice.includes('jain') || dietChoice.includes('swaminarayan');

    // Meal calorie distribution:
    // Breakfast: ~25%
    // Lunch: ~40%
    // Dinner: ~35%
    const breakfastTarget = Math.round(targetCalories * 0.25);
    const lunchTarget = Math.round(targetCalories * 0.40);
    const dinnerTarget = Math.round(targetCalories * 0.35);

    // Filter safe recipes
    const safeRecipes = (recipes || []).filter(recipe => {
      if (!recipe) return false;
      const fullText = `${recipe.title} ${recipe.category || ''} ${recipe.description || ''}`.toLowerCase();
      const rDiet = (recipe.dietary || '').toLowerCase();
      const isRecipeNonVeg = rDiet.includes('non-veg') || fullText.includes('chicken') || fullText.includes('mutton') || fullText.includes('fish') || fullText.includes('prawn') || fullText.includes('egg');

      // 1. Non-Veg user must get Non-Veg
      if (isStrictNonVeg && !isRecipeNonVeg) {
        return false;
      }

      // 2. Veg user must get Veg only
      if (isStrictVeg && !isStrictNonVeg && isRecipeNonVeg) {
        return false;
      }

      // Allergies
      for (const a of allergies) {
        if (a && fullText.includes(a)) return false;
      }
      // Dislikes
      for (const d of dislikes) {
        if (d && fullText.includes(d)) return false;
      }
      return true;
    });

    const rankForMeal = (mealType, targetCal, categoryKeywords) => {
      return safeRecipes.map(recipe => {
        const cat = (recipe.category || '').toLowerCase();
        const title = (recipe.title || '').toLowerCase();
        const cal = Number(recipe.calories) || targetCal;
        let score = 50;

        // Match category keywords
        const isCatMatch = categoryKeywords.some(kw => cat.includes(kw) || title.includes(kw));
        if (isCatMatch) score += 40;

        // Proximity to meal calorie target
        const diff = Math.abs(cal - targetCal);
        score += Math.max(0, 40 - (diff * 0.15));

        // High protein boost for muscle gain
        if (goal.toLowerCase().includes('muscle') || goal.toLowerCase().includes('gain')) {
          const pro = parseInt(recipe.protein) || 0;
          if (pro >= 20) score += 20;
        }

        return { ...recipe, score, mealTargetCal: targetCal };
      }).sort((a, b) => b.score - a.score).slice(0, 3);
    };

    return {
      morning: {
        title: 'Morning Breakfast',
        timing: '7:30 AM – 9:30 AM',
        targetCal: breakfastTarget,
        badge: 'Energy & Metabolism Boost',
        dishes: rankForMeal('breakfast', breakfastTarget, ['breakfast', 'morning', 'oats', 'pancake', 'smoothie', 'toast', 'egg', 'chilla', 'poha', 'idli'])
      },
      lunch: {
        title: 'Afternoon Lunch',
        timing: '12:30 PM – 2:30 PM',
        targetCal: lunchTarget,
        badge: 'Peak Energy & Macro Fuel',
        dishes: rankForMeal('lunch', lunchTarget, ['lunch', 'bowl', 'curry', 'rice', 'dal', 'paneer', 'chicken', 'salad', 'roti', 'khichdi', 'biryani'])
      },
      dinner: {
        title: 'Evening Dinner',
        timing: '7:30 PM – 9:00 PM',
        targetCal: dinnerTarget,
        badge: 'Lean & Easy Digestion',
        dishes: rankForMeal('dinner', dinnerTarget, ['dinner', 'soup', 'salad', 'light', 'stir fry', 'vegetable', 'tikka', 'pasta', 'grill', 'curd'])
      }
    };
  }
};

