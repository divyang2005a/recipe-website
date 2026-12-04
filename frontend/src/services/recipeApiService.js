import { masterRecipes500 } from '../data/masterRecipes500';
import { chefAiService } from './chefAiService';

export const PAGE_SIZE = 24;

export const recipeApiService = {
  // Returns all master recipes
  async getInitialRecipes() {
    return masterRecipes500;
  },

  /**
   * Paginated recipe query engine with smart filters and direct AI search.
   * Unlimited search capabilities powered by Ollama & Chef AI Engine.
   */
  async getRecipePage({
    page = 1,
    category = 'All',
    dietary = 'All',
    cuisine = 'All',
    time = 'All',
    difficulty = 'All',
    healthyOnly = false,
    search = ''
  } = {}) {
    let filtered = [...masterRecipes500];

    // DIRECT AI SEARCH INTEGRATION
    if (search && search.trim()) {
      const q = search.trim();
      const qLow = q.toLowerCase();

      // Filter existing catalog for keyword matches
      const catalogMatches = filtered.filter(r =>
        r.title.toLowerCase().includes(qLow) ||
        r.description?.toLowerCase().includes(qLow) ||
        r.cuisine?.toLowerCase().includes(qLow) ||
        r.category?.toLowerCase().includes(qLow) ||
        r.ingredients?.some(i => i.item.toLowerCase().includes(qLow))
      );

      // AI RECIPE GENERATION: Synthesize recipe directly with Ollama / Chef AI
      try {
        const aiRecipe = await chefAiService.generateRecipeWithAI(q, {
          dietary: dietary !== 'All' ? dietary : undefined,
          cuisine: cuisine !== 'All' ? cuisine : undefined
        });

        if (aiRecipe) {
          // Check if AI recipe title isn't already duplicated
          const exists = catalogMatches.some(m => m.title.toLowerCase() === aiRecipe.title.toLowerCase());
          if (!exists) {
            filtered = [aiRecipe, ...catalogMatches];
          } else {
            filtered = [aiRecipe, ...catalogMatches.filter(m => m.title.toLowerCase() !== aiRecipe.title.toLowerCase())];
          }
        } else {
          filtered = catalogMatches;
        }
      } catch (err) {
        console.warn('Chef AI search notice:', err);
        filtered = catalogMatches;
      }
    }

    // Filter by Category (Breakfast, Lunch, Dinner, Dessert, Snack, etc.)
    if (category && category !== 'All') {
      const catLow = category.toLowerCase();
      filtered = filtered.filter(r => {
        const rCat = (r.category || '').toLowerCase();
        if (catLow === 'breakfast') return rCat === 'breakfast' || r.title.toLowerCase().includes('breakfast');
        if (catLow === 'lunch') return rCat === 'lunch' || rCat === 'main course' || rCat === 'curry';
        if (catLow === 'dinner') return rCat === 'dinner' || rCat === 'main course' || rCat === 'pasta';
        if (catLow === 'dessert') return rCat === 'dessert' || rCat.includes('sweet') || rCat.includes('cake');
        if (catLow === 'snack') return rCat === 'snack' || rCat === 'appetizer';
        if (catLow === 'pasta') return rCat.includes('pasta') || r.title.toLowerCase().includes('pasta');
        if (catLow === 'seafood') return rCat.includes('seafood') || r.title.toLowerCase().includes('fish') || r.title.toLowerCase().includes('prawn');
        if (catLow === 'chicken') return rCat.includes('chicken') || r.title.toLowerCase().includes('chicken');
        if (catLow === 'vegetarian') return r.dietary?.toLowerCase() === 'vegetarian' || r.dietary?.toLowerCase() === 'vegan';
        if (catLow === 'healthy') return (r.calories && r.calories <= 450) || rCat.includes('salad') || rCat.includes('healthy');
        return rCat === catLow;
      });
    }

    // Filter by Dietary (Vegetarian / Non-Vegetarian / Vegan)
    if (dietary && dietary !== 'All') {
      const dietLow = dietary.toLowerCase();
      filtered = filtered.filter(r => {
        const rDiet = (r.dietary || '').toLowerCase();
        if (dietLow === 'vegetarian') {
          return rDiet === 'vegetarian' || rDiet === 'vegan';
        }
        if (dietLow === 'vegan') {
          return rDiet === 'vegan' || (!r.ingredients?.some(i => /meat|chicken|fish|egg|paneer|milk|ghee|butter|cheese/i.test(i.item)));
        }
        if (dietLow === 'non-vegetarian') {
          return rDiet === 'non-vegetarian' || rDiet === 'non-veg';
        }
        return rDiet === dietLow;
      });
    }

    // Filter by Cuisine (Indian, Italian, Mexican, Chinese, Asian, American, etc.)
    if (cuisine && cuisine !== 'All') {
      const cuisLow = cuisine.toLowerCase();
      filtered = filtered.filter(r => {
        const rCuis = (r.cuisine || '').toLowerCase();
        if (cuisLow === 'chinese') return rCuis === 'chinese' || rCuis === 'asian';
        return rCuis.includes(cuisLow);
      });
    }

    // Filter by Cooking Time
    if (time && time !== 'All') {
      filtered = filtered.filter(r => {
        const total = Number(r.total_time) || ((Number(r.prep_time) || 15) + (Number(r.cook_time) || 20));
        if (time === '<30m' || time === 'quick') return total <= 30;
        if (time === '<45m' || time === 'medium') return total <= 45;
        if (time === '45m+' || time === 'long') return total > 45;
        return true;
      });
    }

    // Filter by Difficulty (Easy, Medium, Hard)
    if (difficulty && difficulty !== 'All') {
      const diffLow = difficulty.toLowerCase();
      filtered = filtered.filter(r => (r.difficulty || 'medium').toLowerCase() === diffLow);
    }

    // Filter by Healthy Food (low cal or high protein)
    if (healthyOnly) {
      filtered = filtered.filter(r => {
        const cal = Number(r.calories) || 500;
        const protein = Number(r.nutrition?.protein_g) || 10;
        return cal <= 450 || protein >= 20;
      });
    }

    const start = (page - 1) * PAGE_SIZE;
    return {
      recipes: filtered.slice(start, start + PAGE_SIZE),
      total: filtered.length,
      totalPages: Math.max(1, Math.ceil(filtered.length / PAGE_SIZE)),
      page,
      hasMore: start + PAGE_SIZE < filtered.length
    };
  },

  // Direct AI Recipe Generation for any custom prompt
  async generateWithAI(prompt, options = {}) {
    return chefAiService.generateRecipeWithAI(prompt, options);
  },

  // Search recipes by keyword
  async searchRecipes(query) {
    const result = await this.getRecipePage({ page: 1, search: query });
    return result.recipes;
  },

  // Get single recipe by ID
  async getRecipeById(id) {
    return masterRecipes500.find(r => String(r.id) === String(id)) || null;
  },

  // Get surprise random recipe (respects dietary preference: Veg, Non-Veg, Vegan, Jain, etc.)
  async getRandomRecipe(dietaryPref = null) {
    let pool = masterRecipes500;

    if (dietaryPref && dietaryPref !== 'All') {
      const prefLower = dietaryPref.toLowerCase();

      if (['vegetarian', 'vegan', 'jain', 'swaminarayan'].includes(prefLower)) {
        // Pure vegetarian pool: excludes non-vegetarian dishes
        pool = masterRecipes500.filter(r => {
          const d = (r.dietary || '').toLowerCase();
          return d === 'vegetarian' || d === 'vegan';
        });
      } else if (['non-vegetarian', 'non-veg'].includes(prefLower)) {
        // Non-vegetarian pool
        pool = masterRecipes500.filter(r => {
          const d = (r.dietary || '').toLowerCase();
          return d === 'non-vegetarian';
        });
      } else {
        // Specific dietary match fallback
        const specificMatch = masterRecipes500.filter(r => (r.dietary || '').toLowerCase() === prefLower);
        if (specificMatch.length > 0) {
          pool = specificMatch;
        }
      }
    }

    if (!pool || pool.length === 0) {
      pool = masterRecipes500;
    }

    const idx = Math.floor(Math.random() * pool.length);
    return pool[idx];
  }
};
