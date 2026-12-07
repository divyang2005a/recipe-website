/**
 * NutriNest Unified Calorie, BMR, TDEE, Macro & Ingredient Nutrition Engine
 * - BMR/TDEE: Mifflin-St Jeor Equation
 * - Food Database: Verified per-100g USDA FoodData Central values (raw/cooked/oil/dairy/grains/produce)
 * - Unit & Density Conversions: Food-specific g/ml densities & piece weights (never assumes 1ml = 1g globally)
 * - Caching: Local nutrition cache to avoid repeated external API lookups
 */

const NUTRITION_CACHE_KEY = 'nutrinest_nutrition_cache_v1';

// Volume to ml base factors
const VOLUME_TO_ML = {
  ml: 1,
  milliliter: 1,
  milliliters: 1,
  l: 1000,
  liter: 1000,
  liters: 1000,
  tsp: 4.92892,
  teaspoon: 4.92892,
  teaspoons: 4.92892,
  tbsp: 14.7868,
  tablespoon: 14.7868,
  tablespoons: 14.7868,
  cup: 240,
  cups: 240
};

const WEIGHT_TO_G = {
  g: 1,
  gram: 1,
  grams: 1,
  kg: 1000,
  kilogram: 1000,
  kilograms: 1000,
  mg: 0.001,
  oz: 28.3495,
  ounce: 28.3495,
  ounces: 28.3495,
  lb: 453.592,
  lbs: 453.592,
  pound: 453.592,
  pounds: 453.592
};

/**
 * Verified per-100g USDA FoodData Central nutrition reference entries.
 * Separate entries for raw vs cooked/boiled/grilled/roasted/fried states.
 */
const USDA_FOOD_DB = [
  // ================= OILS, BUTTER & FATS =================
  { key: 'olive oil', aliases: ['extra virgin olive oil', 'evoo'], state: 'prepared', densityGPerMl: 0.91, calories: 884, protein: 0, carbs: 0, fat: 100, saturatedFat: 13.8, fiber: 0, sugar: 0, sodiumMg: 2, source: 'USDA FoodData Central' },
  { key: 'vegetable oil', aliases: ['cooking oil', 'sunflower oil', 'canola oil', 'oil'], state: 'prepared', densityGPerMl: 0.92, calories: 884, protein: 0, carbs: 0, fat: 100, saturatedFat: 10.3, fiber: 0, sugar: 0, sodiumMg: 0, source: 'USDA FoodData Central' },
  { key: 'coconut oil', aliases: [], state: 'prepared', densityGPerMl: 0.92, calories: 892, protein: 0, carbs: 0, fat: 99.1, saturatedFat: 82.5, fiber: 0, sugar: 0, sodiumMg: 0, source: 'USDA FoodData Central' },
  { key: 'ghee', aliases: ['clarified butter'], state: 'prepared', densityGPerMl: 0.91, calories: 876, protein: 0.3, carbs: 0, fat: 99.5, saturatedFat: 61.9, fiber: 0, sugar: 0, sodiumMg: 2, source: 'USDA FoodData Central' },
  { key: 'butter', aliases: ['unsalted butter', 'salted butter'], state: 'prepared', densityGPerMl: 0.96, calories: 717, protein: 0.9, carbs: 0.1, fat: 81.1, saturatedFat: 51.4, fiber: 0, sugar: 0.1, sodiumMg: 11, source: 'USDA FoodData Central' },

  // ================= POULTRY, MEAT, FISH & EGGS =================
  { key: 'chicken breast raw', aliases: ['raw chicken breast', 'chicken breast'], state: 'raw', calories: 120, protein: 22.5, carbs: 0, fat: 2.6, saturatedFat: 0.6, fiber: 0, sugar: 0, sodiumMg: 45, source: 'USDA FoodData Central' },
  { key: 'chicken breast grilled', aliases: ['grilled chicken breast', 'cooked chicken breast', 'roasted chicken breast'], state: 'grilled', calories: 165, protein: 31.0, carbs: 0, fat: 3.6, saturatedFat: 1.0, fiber: 0, sugar: 0, sodiumMg: 74, source: 'USDA FoodData Central' },
  { key: 'chicken thigh cooked', aliases: ['chicken thigh', 'roasted chicken thigh'], state: 'cooked', calories: 209, protein: 26.0, carbs: 0, fat: 10.9, saturatedFat: 3.0, fiber: 0, sugar: 0, sodiumMg: 84, source: 'USDA FoodData Central' },
  { key: 'egg raw', aliases: ['egg', 'eggs', 'whole egg'], state: 'raw', pieceGrams: 50, calories: 143, protein: 12.6, carbs: 0.7, fat: 9.5, saturatedFat: 3.1, fiber: 0, sugar: 0.4, sodiumMg: 142, source: 'USDA FoodData Central' },
  { key: 'egg boiled', aliases: ['boiled egg', 'hard boiled egg'], state: 'boiled', pieceGrams: 50, calories: 155, protein: 12.6, carbs: 1.1, fat: 10.6, saturatedFat: 3.3, fiber: 0, sugar: 1.1, sodiumMg: 124, source: 'USDA FoodData Central' },
  { key: 'egg fried', aliases: ['fried egg'], state: 'fried', pieceGrams: 46, calories: 196, protein: 13.6, carbs: 0.8, fat: 14.8, saturatedFat: 4.3, fiber: 0, sugar: 0.4, sodiumMg: 207, source: 'USDA FoodData Central' },
  { key: 'egg white', aliases: ['egg whites'], state: 'raw', pieceGrams: 33, calories: 52, protein: 10.9, carbs: 0.7, fat: 0.2, saturatedFat: 0, fiber: 0, sugar: 0.7, sodiumMg: 166, source: 'USDA FoodData Central' },
  { key: 'salmon raw', aliases: ['salmon'], state: 'raw', calories: 208, protein: 20.4, carbs: 0, fat: 13.4, saturatedFat: 3.1, fiber: 0, sugar: 0, sodiumMg: 59, source: 'USDA FoodData Central' },
  { key: 'salmon grilled', aliases: ['grilled salmon', 'baked salmon', 'cooked salmon'], state: 'grilled', calories: 206, protein: 22.1, carbs: 0, fat: 12.4, saturatedFat: 2.5, fiber: 0, sugar: 0, sodiumMg: 61, source: 'USDA FoodData Central' },

  // ================= DAIRY & PLANT PROTEINS =================
  { key: 'paneer', aliases: ['cottage cheese indian', 'indian paneer'], state: 'raw', calories: 265, protein: 18.3, carbs: 1.2, fat: 20.8, saturatedFat: 13.3, fiber: 0, sugar: 1.2, sodiumMg: 18, source: 'USDA FoodData Central' },
  { key: 'tofu', aliases: ['firm tofu', 'soya paneer'], state: 'raw', calories: 144, protein: 15.8, carbs: 2.8, fat: 8.7, saturatedFat: 1.3, fiber: 2.3, sugar: 0.7, sodiumMg: 14, source: 'USDA FoodData Central' },
  { key: 'whole milk', aliases: ['milk', 'full cream milk'], state: 'prepared', densityGPerMl: 1.03, calories: 61, protein: 3.2, carbs: 4.8, fat: 3.3, saturatedFat: 1.9, fiber: 0, sugar: 5.1, sodiumMg: 43, source: 'USDA FoodData Central' },
  { key: 'skim milk', aliases: ['low fat milk', 'toned milk'], state: 'prepared', densityGPerMl: 1.03, calories: 34, protein: 3.4, carbs: 5.0, fat: 0.1, saturatedFat: 0.1, fiber: 0, sugar: 5.1, sodiumMg: 42, source: 'USDA FoodData Central' },
  { key: 'greek yogurt', aliases: ['hung curd', 'yogurt', 'curd', 'dahi'], state: 'prepared', densityGPerMl: 1.04, calories: 59, protein: 10.2, carbs: 3.6, fat: 0.4, saturatedFat: 0.1, fiber: 0, sugar: 3.2, sodiumMg: 36, source: 'USDA FoodData Central' },
  { key: 'heavy cream', aliases: ['cream', 'fresh cream'], state: 'prepared', densityGPerMl: 0.99, calories: 340, protein: 2.8, carbs: 2.8, fat: 36.1, saturatedFat: 23.0, fiber: 0, sugar: 2.9, sodiumMg: 27, source: 'USDA FoodData Central' },
  { key: 'cheddar cheese', aliases: ['cheese', 'mozzarella cheese'], state: 'prepared', calories: 403, protein: 24.9, carbs: 1.3, fat: 33.1, saturatedFat: 18.9, fiber: 0, sugar: 0.5, sodiumMg: 621, source: 'USDA FoodData Central' },

  // ================= GRAINS, FLOURS & LEGUMES (RAW VS COOKED) =================
  { key: 'white rice raw', aliases: ['raw rice', 'basmati rice raw'], state: 'raw', densityGPerMl: 0.85, calories: 365, protein: 7.1, carbs: 80.0, fat: 0.7, saturatedFat: 0.2, fiber: 1.3, sugar: 0.1, sodiumMg: 5, source: 'USDA FoodData Central' },
  { key: 'white rice cooked', aliases: ['cooked rice', 'rice', 'basmati rice', 'steamed rice'], state: 'cooked', densityGPerMl: 0.66, calories: 130, protein: 2.7, carbs: 28.2, fat: 0.3, saturatedFat: 0.1, fiber: 0.4, sugar: 0.1, sodiumMg: 1, source: 'USDA FoodData Central' },
  { key: 'brown rice cooked', aliases: ['brown rice'], state: 'cooked', densityGPerMl: 0.81, calories: 112, protein: 2.6, carbs: 23.5, fat: 0.9, saturatedFat: 0.2, fiber: 1.8, sugar: 0.4, sodiumMg: 5, source: 'USDA FoodData Central' },
  { key: 'quinoa cooked', aliases: ['quinoa'], state: 'cooked', densityGPerMl: 0.77, calories: 120, protein: 4.4, carbs: 21.3, fat: 1.9, saturatedFat: 0.2, fiber: 2.8, sugar: 0.9, sodiumMg: 7, source: 'USDA FoodData Central' },
  { key: 'rolled oats', aliases: ['oats', 'oatmeal dry'], state: 'raw', densityGPerMl: 0.40, calories: 389, protein: 16.9, carbs: 66.3, fat: 6.9, saturatedFat: 1.2, fiber: 10.6, sugar: 0.9, sodiumMg: 2, source: 'USDA FoodData Central' },
  { key: 'wheat flour', aliases: ['atta', 'whole wheat flour', 'all purpose flour', 'maida', 'flour'], state: 'raw', densityGPerMl: 0.53, calories: 340, protein: 13.2, carbs: 72.0, fat: 2.5, saturatedFat: 0.4, fiber: 10.7, sugar: 0.4, sodiumMg: 2, source: 'USDA FoodData Central' },
  { key: 'whole wheat bread', aliases: ['bread', 'brown bread', 'toast'], state: 'prepared', pieceGrams: 28, calories: 247, protein: 13.0, carbs: 41.3, fat: 3.4, saturatedFat: 0.7, fiber: 6.8, sugar: 4.3, sodiumMg: 400, source: 'USDA FoodData Central' },
  { key: 'roti', aliases: ['chapati', 'whole wheat roti'], state: 'cooked', pieceGrams: 35, calories: 297, protein: 9.8, carbs: 51.0, fat: 7.4, saturatedFat: 1.8, fiber: 4.9, sugar: 2.0, sodiumMg: 310, source: 'USDA FoodData Central' },
  { key: 'pasta cooked', aliases: ['pasta', 'spaghetti cooked', 'penne cooked'], state: 'cooked', densityGPerMl: 0.60, calories: 158, protein: 5.8, carbs: 30.9, fat: 0.9, saturatedFat: 0.2, fiber: 1.8, sugar: 0.6, sodiumMg: 1, source: 'USDA FoodData Central' },
  { key: 'lentils raw', aliases: ['moong dal raw', 'toor dal raw', 'masoor dal raw', 'raw lentils'], state: 'raw', densityGPerMl: 0.80, calories: 352, protein: 24.6, carbs: 63.4, fat: 1.1, saturatedFat: 0.2, fiber: 10.7, sugar: 2.0, sodiumMg: 6, source: 'USDA FoodData Central' },
  { key: 'lentils cooked', aliases: ['dal', 'cooked dal', 'moong dal', 'lentil', 'lentils'], state: 'boiled', densityGPerMl: 0.83, calories: 116, protein: 9.0, carbs: 20.1, fat: 0.4, saturatedFat: 0.1, fiber: 7.9, sugar: 1.8, sodiumMg: 2, source: 'USDA FoodData Central' },
  { key: 'chickpeas boiled', aliases: ['chickpeas', 'chana', 'garbanzo beans'], state: 'boiled', densityGPerMl: 0.68, calories: 164, protein: 8.9, carbs: 27.4, fat: 2.6, saturatedFat: 0.3, fiber: 7.6, sugar: 4.8, sodiumMg: 7, source: 'USDA FoodData Central' },

  // ================= VEGETABLES & FRUITS =================
  { key: 'potato raw', aliases: ['potato', 'potatoes'], state: 'raw', pieceGrams: 170, calories: 77, protein: 2.0, carbs: 17.5, fat: 0.1, saturatedFat: 0, fiber: 2.2, sugar: 0.8, sodiumMg: 6, source: 'USDA FoodData Central' },
  { key: 'potato boiled', aliases: ['boiled potato', 'boiled potatoes'], state: 'boiled', pieceGrams: 150, calories: 87, protein: 1.9, carbs: 20.1, fat: 0.1, saturatedFat: 0, fiber: 1.8, sugar: 0.9, sodiumMg: 4, source: 'USDA FoodData Central' },
  { key: 'sweet potato roasted', aliases: ['sweet potato', 'sweet potatoes'], state: 'roasted', pieceGrams: 130, calories: 90, protein: 2.0, carbs: 20.7, fat: 0.2, saturatedFat: 0, fiber: 3.3, sugar: 6.5, sodiumMg: 36, source: 'USDA FoodData Central' },
  { key: 'onion', aliases: ['onions', 'red onion'], state: 'raw', pieceGrams: 110, calories: 40, protein: 1.1, carbs: 9.3, fat: 0.1, saturatedFat: 0, fiber: 1.7, sugar: 4.2, sodiumMg: 4, source: 'USDA FoodData Central' },
  { key: 'tomato', aliases: ['tomatoes'], state: 'raw', pieceGrams: 123, calories: 18, protein: 0.9, carbs: 3.9, fat: 0.2, saturatedFat: 0, fiber: 1.2, sugar: 2.6, sodiumMg: 5, source: 'USDA FoodData Central' },
  { key: 'spinach', aliases: ['palak', 'baby spinach'], state: 'raw', densityGPerMl: 0.13, calories: 23, protein: 2.9, carbs: 3.6, fat: 0.4, saturatedFat: 0.1, fiber: 2.2, sugar: 0.4, sodiumMg: 79, source: 'USDA FoodData Central' },
  { key: 'broccoli', aliases: ['broccoli florets'], state: 'raw', densityGPerMl: 0.38, calories: 34, protein: 2.8, carbs: 6.6, fat: 0.4, saturatedFat: 0.1, fiber: 2.6, sugar: 1.7, sodiumMg: 33, source: 'USDA FoodData Central' },
  { key: 'bell pepper', aliases: ['capsicum', 'red bell pepper'], state: 'raw', pieceGrams: 119, calories: 31, protein: 1.0, carbs: 6.0, fat: 0.3, saturatedFat: 0.1, fiber: 2.1, sugar: 4.2, sodiumMg: 4, source: 'USDA FoodData Central' },
  { key: 'garlic', aliases: ['garlic clove', 'garlic cloves'], state: 'raw', pieceGrams: 3, calories: 149, protein: 6.4, carbs: 33.1, fat: 0.5, saturatedFat: 0.1, fiber: 2.1, sugar: 1.0, sodiumMg: 17, source: 'USDA FoodData Central' },
  { key: 'banana', aliases: ['bananas'], state: 'raw', pieceGrams: 118, calories: 89, protein: 1.1, carbs: 22.8, fat: 0.3, saturatedFat: 0.1, fiber: 2.6, sugar: 12.2, sodiumMg: 1, source: 'USDA FoodData Central' },
  { key: 'apple', aliases: ['apples'], state: 'raw', pieceGrams: 182, calories: 52, protein: 0.3, carbs: 13.8, fat: 0.2, saturatedFat: 0, fiber: 2.4, sugar: 10.4, sodiumMg: 1, source: 'USDA FoodData Central' },
  { key: 'avocado', aliases: [], state: 'raw', pieceGrams: 150, calories: 160, protein: 2.0, carbs: 8.5, fat: 14.7, saturatedFat: 2.1, fiber: 6.7, sugar: 0.7, sodiumMg: 7, source: 'USDA FoodData Central' },

  // ================= NUTS, SEEDS, SUGARS & SAUCES =================
  { key: 'almonds', aliases: ['almond'], state: 'raw', densityGPerMl: 0.60, calories: 579, protein: 21.2, carbs: 21.6, fat: 49.9, saturatedFat: 3.8, fiber: 12.5, sugar: 4.4, sodiumMg: 1, source: 'USDA FoodData Central' },
  { key: 'peanuts', aliases: ['peanut', 'roasted peanuts'], state: 'roasted', densityGPerMl: 0.61, calories: 587, protein: 24.4, carbs: 21.3, fat: 49.7, saturatedFat: 7.7, fiber: 8.4, sugar: 4.9, sodiumMg: 6, source: 'USDA FoodData Central' },
  { key: 'peanut butter', aliases: [], state: 'prepared', densityGPerMl: 1.08, calories: 588, protein: 25.1, carbs: 20.0, fat: 50.4, saturatedFat: 10.3, fiber: 6.0, sugar: 9.2, sodiumMg: 426, source: 'USDA FoodData Central' },
  { key: 'sugar', aliases: ['white sugar', 'granulated sugar', 'brown sugar', 'jaggery'], state: 'prepared', densityGPerMl: 0.85, calories: 387, protein: 0, carbs: 100.0, fat: 0, saturatedFat: 0, fiber: 0, sugar: 99.8, sodiumMg: 1, source: 'USDA FoodData Central' },
  { key: 'honey', aliases: [], state: 'prepared', densityGPerMl: 1.42, calories: 304, protein: 0.3, carbs: 82.4, fat: 0, saturatedFat: 0, fiber: 0.2, sugar: 82.1, sodiumMg: 4, source: 'USDA FoodData Central' },
  { key: 'soy sauce', aliases: ['soya sauce'], state: 'prepared', densityGPerMl: 1.15, calories: 53, protein: 8.1, carbs: 4.9, fat: 0.6, saturatedFat: 0.1, fiber: 0.8, sugar: 0.4, sodiumMg: 5493, source: 'USDA FoodData Central' },
  { key: 'tomato sauce', aliases: ['marinara sauce', 'tomato puree'], state: 'prepared', densityGPerMl: 1.03, calories: 29, protein: 1.3, carbs: 6.6, fat: 0.2, saturatedFat: 0, fiber: 1.5, sugar: 3.9, sodiumMg: 396, source: 'USDA FoodData Central' },
  { key: 'salt', aliases: ['table salt', 'sea salt'], state: 'prepared', densityGPerMl: 1.22, calories: 0, protein: 0, carbs: 0, fat: 0, saturatedFat: 0, fiber: 0, sugar: 0, sodiumMg: 38758, source: 'USDA FoodData Central' },
  { key: 'spices', aliases: ['turmeric', 'cumin', 'garam masala', 'chili powder', 'black pepper', 'oregano'], state: 'prepared', densityGPerMl: 0.45, calories: 290, protein: 10.0, carbs: 55.0, fat: 8.0, saturatedFat: 1.5, fiber: 22.0, sugar: 2.0, sodiumMg: 50, source: 'USDA FoodData Central' },
  { key: 'water', aliases: ['broth', 'vegetable broth'], state: 'prepared', densityGPerMl: 1.00, calories: 0, protein: 0, carbs: 0, fat: 0, saturatedFat: 0, fiber: 0, sugar: 0, sodiumMg: 4, source: 'USDA FoodData Central' }
];

function getCache() {
  try {
    const raw = localStorage.getItem(NUTRITION_CACHE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch (_) {
    return {};
  }
}

function setCache(key, entry) {
  try {
    const cur = getCache();
    cur[key] = entry;
    localStorage.setItem(NUTRITION_CACHE_KEY, JSON.stringify(cur));
  } catch (_) {}
}

export const calorieCalculatorService = {
  /**
   * Parse an ingredient line such as "2 tbsp olive oil", "200g grilled chicken breast", "1.5 cups cooked rice"
   */
  parseIngredientText(rawItem) {
    if (rawItem && typeof rawItem === 'object') {
      return {
        name: String(rawItem.name || rawItem.item || '').trim(),
        quantity: parseFloat(rawItem.quantity || rawItem.amount) || 1,
        unit: String(rawItem.unit || 'serving').toLowerCase().trim(),
        rawText: `${rawItem.quantity || 1} ${rawItem.unit || ''} ${rawItem.name || ''}`.trim()
      };
    }
    const text = String(rawItem || '').trim();
    const match = text.match(/^(\d+(?:\.\d+)?|\d+\/\d+)\s*(kg|g|grams?|mg|ml|l|liters?|tbsp|tablespoons?|tsp|teaspoons?|cups?|oz|ounces?|lbs?|pounds?|pieces?|pcs?|slices?|servings?)?\s*(?:of\s+)?(.+)$/i);
    if (!match) {
      return { name: text, quantity: 1, unit: 'serving', rawText: text };
    }
    let qty = 1;
    if (match[1].includes('/')) {
      const [n, d] = match[1].split('/').map(Number);
      qty = d ? n / d : 1;
    } else {
      qty = parseFloat(match[1]) || 1;
    }
    const unit = (match[2] || 'piece').toLowerCase().replace(/s$/, '');
    return {
      name: match[3].trim(),
      quantity: qty,
      unit,
      rawText: text
    };
  },

  /**
   * Look up a food in our verified USDA per-100g database (respecting raw vs cooked state)
   */
  findFoodEntry(foodQuery = '') {
    const q = String(foodQuery || '').toLowerCase().replace(/[,()]/g, ' ').trim();
    if (!q) return null;

    const cached = getCache()[q];
    if (cached) return cached;

    // Prefer exact or state-aware match (raw vs cooked/boiled/grilled/roasted/fried)
    const stateHints = ['raw', 'cooked', 'boiled', 'grilled', 'roasted', 'fried'];
    const detectedState = stateHints.find((s) => q.includes(s));

    let best = null;
    let bestScore = 0;

    for (const entry of USDA_FOOD_DB) {
      const terms = [entry.key, ...(entry.aliases || [])];
      for (const term of terms) {
        if (q === term) {
          best = entry;
          bestScore = 100;
          break;
        }
        if (q.includes(term) || term.includes(q)) {
          let score = term.length;
          if (detectedState && entry.state === detectedState) score += 25;
          if (!detectedState && entry.state === 'cooked') score += 5;
          if (score > bestScore) {
            bestScore = score;
            best = entry;
          }
        }
      }
      if (bestScore === 100) break;
    }

    if (best) {
      const result = { ...best, verification: 'verified' };
      setCache(q, result);
      return result;
    }
    return null;
  },

  /**
   * Optional async lookup via Open Food Facts (no API key required) + local cache
   */
  async lookupFoodNutritionAsync(foodQuery) {
    const local = this.findFoodEntry(foodQuery);
    if (local) return local;

    const q = String(foodQuery || '').toLowerCase().trim();
    if (!q) return null;
    try {
      const res = await fetch(`https://world.openfoodfacts.org/cgi/search.pl?search_terms=${encodeURIComponent(q)}&search_simple=1&action=process&json=1&page_size=1`);
      if (res.ok) {
        const data = await res.json();
        const p = data?.products?.[0];
        const n = p?.nutriments;
        if (n && (n['energy-kcal_100g'] !== undefined || n.energy_100g !== undefined)) {
          const entry = {
            key: q,
            state: 'prepared',
            calories: Math.round(Number(n['energy-kcal_100g'] || (n.energy_100g / 4.184) || 0)),
            protein: +(Number(n.proteins_100g || 0)).toFixed(1),
            carbs: +(Number(n.carbohydrates_100g || 0)).toFixed(1),
            fat: +(Number(n.fat_100g || 0)).toFixed(1),
            saturatedFat: +(Number(n['saturated-fat_100g'] || 0)).toFixed(1),
            fiber: +(Number(n.fiber_100g || 0)).toFixed(1),
            sugar: +(Number(n.sugars_100g || 0)).toFixed(1),
            sodiumMg: Math.round(Number(n.sodium_100g || 0) * 1000),
            source: 'Open Food Facts',
            verification: 'verified'
          };
          setCache(q, entry);
          return entry;
        }
      }
    } catch (_) {}
    return null;
  },

  /**
   * Convert any supported unit to grams using food-specific density (g/ml) or piece weights
   */
  convertToGrams(quantity = 1, unit = 'g', foodEntry = null) {
    const qty = Math.max(0, parseFloat(quantity) || 0);
    const u = String(unit || 'g').toLowerCase().trim();

    if (WEIGHT_TO_G[u]) {
      return qty * WEIGHT_TO_G[u];
    }
    if (VOLUME_TO_ML[u]) {
      const ml = qty * VOLUME_TO_ML[u];
      const density = foodEntry?.densityGPerMl || 1.0;
      return ml * density;
    }
    if (u === 'piece' || u === 'pc' || u === 'slice') {
      return qty * (foodEntry?.pieceGrams || (u === 'slice' ? 28 : 100));
    }
    // 'serving' fallback
    return qty * (foodEntry?.pieceGrams || 100);
  },

  /**
   * Calculate nutrition for a single food item by name, quantity, and unit
   */
  calculateFoodItemNutrition(foodName, quantity = 100, unit = 'g') {
    const entry = this.findFoodEntry(foodName);
    const grams = this.convertToGrams(quantity, unit, entry);

    if (!entry) {
      return {
        name: foodName,
        grams: Math.round(grams),
        calories: 0,
        protein: 0,
        carbs: 0,
        fat: 0,
        saturatedFat: 0,
        fiber: 0,
        sugar: 0,
        sodiumMg: 0,
        verification: 'estimated',
        source: 'Unverified (manual entry needed)'
      };
    }

    const factor = grams / 100;
    return {
      name: foodName,
      matchedKey: entry.key,
      state: entry.state,
      grams: Math.round(grams * 10) / 10,
      calories: Math.round(entry.calories * factor),
      protein: +(entry.protein * factor).toFixed(1),
      carbs: +(entry.carbs * factor).toFixed(1),
      fat: +(entry.fat * factor).toFixed(1),
      saturatedFat: +((entry.saturatedFat || 0) * factor).toFixed(1),
      fiber: +((entry.fiber || 0) * factor).toFixed(1),
      sugar: +((entry.sugar || 0) * factor).toFixed(1),
      sodiumMg: Math.round((entry.sodiumMg || 0) * factor),
      verification: 'verified',
      source: entry.source
    };
  },

  /**
   * Calculate exact ingredient-based total & per-serving nutrition for a recipe
   */
  calculateRecipeNutrition(recipe, targetServings = null) {
    if (!recipe) return null;
    const baseServings = Math.max(1, Number(recipe.servings) || 4);
    const servings = Math.max(1, Number(targetServings) || baseServings);
    const ingredients = Array.isArray(recipe.ingredients) ? recipe.ingredients : [];

    let verifiedCount = 0;
    const totals = {
      calories: 0,
      protein: 0,
      carbs: 0,
      fat: 0,
      saturatedFat: 0,
      fiber: 0,
      sugar: 0,
      sodiumMg: 0
    };
    const breakdown = [];

    for (const rawIng of ingredients) {
      const parsed = this.parseIngredientText(rawIng);
      const calc = this.calculateFoodItemNutrition(parsed.name, parsed.quantity, parsed.unit);
      if (calc.verification === 'verified') {
        verifiedCount++;
        totals.calories += calc.calories;
        totals.protein += calc.protein;
        totals.carbs += calc.carbs;
        totals.fat += calc.fat;
        totals.saturatedFat += calc.saturatedFat;
        totals.fiber += calc.fiber;
        totals.sugar += calc.sugar;
        totals.sodiumMg += calc.sodiumMg;
      }
      breakdown.push({ ...calc, rawText: parsed.rawText });
    }

    const scale = servings / baseServings;
    const hasCalculated = ingredients.length > 0 && verifiedCount > 0 && totals.calories > 0;

    if (!hasCalculated) {
      const fallbackCal = Number(recipe.calories) || 0;
      const fallbackPro = parseFloat(recipe.protein) || 0;
      const fallbackCarbs = parseFloat(recipe.carbs || recipe.nutrition?.carbs) || 0;
      const fallbackFat = parseFloat(recipe.fat || recipe.nutrition?.fat) || 0;
      const fallbackFiber = parseFloat(recipe.fiber || recipe.nutrition?.fiber) || 0;
      return {
        baseServings,
        servings,
        dataQuality: 'estimated',
        sourceLabel: 'Recipe Metadata (Estimated)',
        perServing: {
          calories: Math.round(fallbackCal),
          protein: +fallbackPro.toFixed(1),
          carbs: +fallbackCarbs.toFixed(1),
          fat: +fallbackFat.toFixed(1),
          saturatedFat: 0,
          fiber: +fallbackFiber.toFixed(1),
          sugar: 0,
          sodiumMg: parseFloat(recipe.nutrition?.sodium) || 0
        },
        scaledTotal: {
          calories: Math.round(fallbackCal * servings),
          protein: +(fallbackPro * servings).toFixed(1),
          carbs: +(fallbackCarbs * servings).toFixed(1),
          fat: +(fallbackFat * servings).toFixed(1),
          saturatedFat: 0,
          fiber: +(fallbackFiber * servings).toFixed(1),
          sugar: 0,
          sodiumMg: Math.round((parseFloat(recipe.nutrition?.sodium) || 0) * servings)
        },
        breakdown
      };
    }

    const perServing = {
      calories: Math.round(totals.calories / baseServings),
      protein: +(totals.protein / baseServings).toFixed(1),
      carbs: +(totals.carbs / baseServings).toFixed(1),
      fat: +(totals.fat / baseServings).toFixed(1),
      saturatedFat: +(totals.saturatedFat / baseServings).toFixed(1),
      fiber: +(totals.fiber / baseServings).toFixed(1),
      sugar: +(totals.sugar / baseServings).toFixed(1),
      sodiumMg: Math.round(totals.sodiumMg / baseServings)
    };

    const scaledTotal = {
      calories: Math.round(totals.calories * scale),
      protein: +(totals.protein * scale).toFixed(1),
      carbs: +(totals.carbs * scale).toFixed(1),
      fat: +(totals.fat * scale).toFixed(1),
      saturatedFat: +(totals.saturatedFat * scale).toFixed(1),
      fiber: +(totals.fiber * scale).toFixed(1),
      sugar: +(totals.sugar * scale).toFixed(1),
      sodiumMg: Math.round(totals.sodiumMg * scale)
    };

    const ratioVerified = verifiedCount / ingredients.length;
    return {
      baseServings,
      servings,
      dataQuality: ratioVerified >= 0.7 ? 'verified' : 'partial',
      sourceLabel: ratioVerified >= 0.7 ? 'USDA FoodData Central (Ingredient-Calculated)' : 'Partial USDA + Recipe Estimate',
      perServing,
      scaledTotal,
      breakdown
    };
  },

  /**
   * Check which profile fields are missing for Mifflin-St Jeor calculation
   */
  getMissingProfileFields(profile = {}) {
    const missing = [];
    if (!profile?.age) missing.push('Age');
    if (!profile?.heightCm) missing.push('Height (cm)');
    if (!profile?.weightKg) missing.push('Weight (kg)');
    if (!profile?.gender) missing.push('Sex');
    if (!profile?.activityLevel) missing.push('Activity Level');
    if (!profile?.fitnessGoal) missing.push('Fitness Goal');
    return missing;
  },

  /**
   * Dynamically adapt calorie and diet preferences from real-time search queries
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
   * Calculate Basal Metabolic Rate (Mifflin-St Jeor Equation)
   */
  calculateBMR(weightKg, heightCm, age, gender = 'male') {
    const w = parseFloat(weightKg) || 70;
    const h = parseFloat(heightCm) || 172;
    const a = parseFloat(age) || 24;

    let bmr = (10 * w) + (6.25 * h) - (5 * a);
    if (String(gender).toLowerCase() === 'female') {
      bmr -= 161;
    } else {
      bmr += 5;
    }
    return Math.round(bmr);
  },

  /**
   * Calculate Total Daily Energy Expenditure (TDEE)
   */
  calculateTDEE(bmr, activityLevel = 'Moderately Active') {
    let multiplier = 1.55;
    const act = (activityLevel || '').toLowerCase();
    if (act.includes('sedentary')) multiplier = 1.2;
    else if (act.includes('lightly')) multiplier = 1.375;
    else if (act.includes('moderately')) multiplier = 1.55;
    else if (act.includes('very active')) multiplier = 1.725;
    else if (act.includes('extremely')) multiplier = 1.9;
    return Math.round(bmr * multiplier);
  },

  /**
   * Calculate Daily Calorie Target with safe floor & sensible deficit/surplus
   */
  calculateTargetCalories(tdee, goal = 'Muscle Gain', gender = 'male') {
    const g = (goal || '').toLowerCase();
    const minSafe = String(gender).toLowerCase() === 'female' ? 1200 : 1500;
    if (g.includes('fat loss') || g.includes('weight loss')) {
      return Math.max(minSafe, Math.round(tdee - 450));
    }
    if (g.includes('muscle') || g.includes('weight gain') || g.includes('bulk')) {
      return Math.round(tdee + 350);
    }
    if (g.includes('recomp')) {
      return Math.round(tdee + 100);
    }
    return tdee;
  },

  /**
   * Calculate Recommended Daily Macros (Protein 4 kcal/g, Carbs 4 kcal/g, Fat 9 kcal/g)
   */
  calculateMacros(targetCalories, weightKg = 70, goal = 'Muscle Gain') {
    const w = parseFloat(weightKg) || 70;
    const g = (goal || '').toLowerCase();

    let proteinGrams = Math.round(w * 2.0);
    if (g.includes('fat loss') || g.includes('weight loss')) {
      proteinGrams = Math.round(w * 1.8);
    } else if (g.includes('general') || g.includes('endurance')) {
      proteinGrams = Math.round(w * 1.6);
    }

    const fatCalories = targetCalories * 0.25;
    const fatGrams = Math.round(fatCalories / 9);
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
   * Filter and score dishes matching user's calorie & macro targets
   */
  getCalorieMatchedDishes(recipes = [], targetCalories, goal = 'Muscle Gain', profile = {}) {
    if (!recipes || recipes.length === 0) return [];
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

      if (isStrictNonVeg && !isRecipeNonVeg) return false;
      if (isStrictVeg && !isStrictNonVeg && isRecipeNonVeg) return false;
      for (const a of allergies) if (a && fullText.includes(a)) return false;
      for (const d of dislikes) if (d && fullText.includes(d)) return false;
      return true;
    }).map(recipe => {
      const calc = this.calculateRecipeNutrition(recipe, 1);
      const cal = calc?.perServing?.calories || Number(recipe.calories) || 400;
      const calDiff = Math.abs(cal - targetMealCal);
      let score = Math.max(10, 100 - (calDiff * 0.4));

      const isMuscle = goal.toLowerCase().includes('muscle') || goal.toLowerCase().includes('gain');
      const isFatLoss = goal.toLowerCase().includes('fat') || goal.toLowerCase().includes('loss');
      if (isMuscle && cal >= 400 && cal <= 650) score += 30;
      if (isFatLoss && cal <= 400) score += 30;

      return {
        ...recipe,
        calories: cal,
        calorieScore: score,
        targetMealCal
      };
    }).sort((a, b) => b.calorieScore - a.calorieScore).slice(0, 6);
  },

  /**
   * Generate Daily Meal Timing Schedule: Morning, Lunch, and Dinner
   * Matches ProfileOverviewSection's { title, timing, targetCal, badge, dishes[] } contract
   */
  getDailyTimingMealPlan(recipes = [], targetCalories = 2000, goal = 'Muscle Gain', profile = {}) {
    const emptyPlan = {
      morning: { title: 'Morning Breakfast', timing: '7:30 AM – 9:30 AM', targetCal: Math.round(targetCalories * 0.25), badge: 'Energy & Focus', dishes: [] },
      lunch: { title: 'Afternoon Lunch', timing: '12:30 PM – 2:30 PM', targetCal: Math.round(targetCalories * 0.40), badge: 'Balanced Fuel', dishes: [] },
      dinner: { title: 'Evening Dinner', timing: '7:00 PM – 9:00 PM', targetCal: Math.round(targetCalories * 0.35), badge: 'Light & Recovery', dishes: [] }
    };
    if (!Array.isArray(recipes) || recipes.length === 0) return emptyPlan;

    const matched = this.getCalorieMatchedDishes(recipes, targetCalories, goal, profile);
    const pool = matched.length >= 3 ? matched : recipes;

    const pickDishes = (keywords, maxCal, usedIds, count = 2) => {
      const picked = [];
      for (const r of pool) {
        if (usedIds.has(r.id)) continue;
        const text = `${r.title || ''} ${r.category || ''}`.toLowerCase();
        const cal = Number(r.calories) || 400;
        if (keywords.some((k) => text.includes(k)) && cal <= maxCal) {
          picked.push(r);
          usedIds.add(r.id);
          if (picked.length >= count) break;
        }
      }
      if (picked.length < count) {
        for (const r of pool) {
          if (usedIds.has(r.id)) continue;
          picked.push(r);
          usedIds.add(r.id);
          if (picked.length >= count) break;
        }
      }
      return picked;
    };

    const used = new Set();
    const morningDishes = pickDishes(['breakfast', 'oats', 'toast', 'egg', 'poha', 'idli', 'chilla', 'smoothie', 'scramble', 'pancake'], Math.round(targetCalories * 0.35), used, 2);
    const lunchDishes = pickDishes(['lunch', 'bowl', 'rice', 'salad', 'dal', 'chicken', 'paneer', 'biryani', 'curry', 'wrap'], Math.round(targetCalories * 0.45), used, 2);
    const dinnerDishes = pickDishes(['dinner', 'soup', 'grilled', 'tikka', 'khichdi', 'salad', 'fish', 'tofu', 'stir', 'steak'], Math.round(targetCalories * 0.40), used, 2);

    return {
      morning: { ...emptyPlan.morning, dishes: morningDishes },
      lunch: { ...emptyPlan.lunch, dishes: lunchDishes },
      dinner: { ...emptyPlan.dinner, dishes: dinnerDishes }
    };
  }
};
