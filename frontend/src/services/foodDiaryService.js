/**
 * foodDiaryService.js
 * Tracks daily water intake (ml & glasses) and meal logs for nutrition history.
 */

const getTodayKey = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

export const foodDiaryService = {
  /**
   * Get Water Intake for today
   */
  getWaterIntake(userId = 'guest') {
    const today = getTodayKey();
    const key = `user_water_${userId}_${today}`;
    try {
      const stored = localStorage.getItem(key);
      if (stored) return JSON.parse(stored);
      const defaultState = {
        date: today,
        glasses: 0,
        targetGlasses: 10,
        volumeMl: 0,
        targetMl: 2500
      };
      localStorage.setItem(key, JSON.stringify(defaultState));
      return defaultState;
    } catch (_) {
      return { glasses: 0, targetGlasses: 10, volumeMl: 0, targetMl: 2500 };
    }
  },

  /**
   * Add a glass of water (250 ml)
   */
  addWaterGlass(userId = 'guest') {
    const today = getTodayKey();
    const key = `user_water_${userId}_${today}`;
    const data = this.getWaterIntake(userId);
    data.glasses = Math.min(20, data.glasses + 1);
    data.volumeMl = data.glasses * 250;
    localStorage.setItem(key, JSON.stringify(data));
    window.dispatchEvent(new Event('user_water_updated'));
    return data;
  },

  /**
   * Subtract a glass of water
   */
  removeWaterGlass(userId = 'guest') {
    const today = getTodayKey();
    const key = `user_water_${userId}_${today}`;
    const data = this.getWaterIntake(userId);
    data.glasses = Math.max(0, data.glasses - 1);
    data.volumeMl = data.glasses * 250;
    localStorage.setItem(key, JSON.stringify(data));
    window.dispatchEvent(new Event('user_water_updated'));
    return data;
  },

  /**
   * Get logged food entries for today
   */
  getFoodDiary(userId = 'guest') {
    const today = getTodayKey();
    const key = `user_food_diary_${userId}_${today}`;
    try {
      const stored = localStorage.getItem(key);
      if (stored) return JSON.parse(stored);
      return [];
    } catch (_) {
      return [];
    }
  },

  /**
   * Set custom water goal (glasses)
   */
  setWaterGoal(userId = 'guest', targetGlasses = 10) {
    const today = getTodayKey();
    const key = `user_water_${userId}_${today}`;
    const data = this.getWaterIntake(userId);
    const glasses = Math.max(4, Math.min(20, parseInt(targetGlasses) || 10));
    data.targetGlasses = glasses;
    data.targetMl = glasses * 250;
    localStorage.setItem(key, JSON.stringify(data));
    window.dispatchEvent(new Event('user_water_updated'));
    return data;
  },

  /**
   * Add meal log entry with full macros (Protein, Carbs, Fat, Fiber) & portion
   */
  logMeal(userId = 'guest', mealType, dishName, calories = 350, protein = 20, carbs = 40, fat = 12, fiber = 5, portion = '1 serving') {
    if (!dishName?.trim()) return null;
    const today = getTodayKey();
    const key = `user_food_diary_${userId}_${today}`;
    const entries = this.getFoodDiary(userId);
    const newEntry = {
      id: `entry-${Date.now()}`,
      meal: mealType || 'Snack',
      dishName: dishName.trim(),
      calories: parseInt(calories) || 350,
      protein: `${parseInt(protein) || 20}g`,
      carbs: `${parseInt(carbs) || 40}g`,
      fat: `${parseInt(fat) || 12}g`,
      fiber: `${parseInt(fiber) || 5}g`,
      portion: portion || '1 serving',
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    const updated = [newEntry, ...entries];
    localStorage.setItem(key, JSON.stringify(updated));
    window.dispatchEvent(new Event('user_diary_updated'));
    return updated;
  },

  /**
   * Delete meal log entry
   */
  deleteMealEntry(userId = 'guest', entryId) {
    const today = getTodayKey();
    const key = `user_food_diary_${userId}_${today}`;
    const entries = this.getFoodDiary(userId).filter(e => e.id !== entryId);
    localStorage.setItem(key, JSON.stringify(entries));
    window.dispatchEvent(new Event('user_diary_updated'));
    return entries;
  },

  /**
   * Calculate total consumed macros for today
   */
  getDailyMacroSummary(entries = []) {
    return entries.reduce(
      (acc, item) => ({
        calories: acc.calories + (parseInt(item.calories) || 0),
        protein: acc.protein + (parseInt(item.protein) || 0),
        carbs: acc.carbs + (parseInt(item.carbs) || 0),
        fat: acc.fat + (parseInt(item.fat) || 0),
        fiber: acc.fiber + (parseInt(item.fiber) || 0)
      }),
      { calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0 }
    );
  }
};

