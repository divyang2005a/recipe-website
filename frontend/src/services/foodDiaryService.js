/**
 * foodDiaryService.js
 * Tracks daily water intake (ml & glasses) and meal logs using unified USDA nutrition calculations.
 */
import { calorieCalculatorService } from './calorieCalculatorService';

const getTodayKey = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

export const foodDiaryService = {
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
   * Add meal log entry using real USDA database lookup when macros aren't manually provided.
   * Never replaces empty inputs with fake hardcoded defaults.
   */
  logMeal(
    userId = 'guest',
    mealType,
    dishName,
    calories = '',
    protein = '',
    carbs = '',
    fat = '',
    fiber = '',
    quantity = 1,
    unit = 'serving'
  ) {
    if (!dishName?.trim()) return null;
    const today = getTodayKey();
    const key = `user_food_diary_${userId}_${today}`;
    const entries = this.getFoodDiary(userId);

    const parsed = calorieCalculatorService.parseIngredientText(dishName.trim());
    const effectiveQty = Number(quantity) > 0 && unit !== 'serving' ? Number(quantity) : parsed.quantity;
    const effectiveUnit = unit !== 'serving' ? unit : parsed.unit;
    const lookup = calorieCalculatorService.calculateFoodItemNutrition(parsed.name || dishName.trim(), effectiveQty, effectiveUnit);

    const hasManualCal = calories !== '' && calories !== null && calories !== undefined && !isNaN(Number(calories));
    const calVal = hasManualCal ? Math.max(0, Math.round(Number(calories))) : lookup.calories;
    const proVal = protein !== '' && !isNaN(Number(protein)) ? +Number(protein).toFixed(1) : lookup.protein;
    const carbVal = carbs !== '' && !isNaN(Number(carbs)) ? +Number(carbs).toFixed(1) : lookup.carbs;
    const fatVal = fat !== '' && !isNaN(Number(fat)) ? +Number(fat).toFixed(1) : lookup.fat;
    const fiberVal = fiber !== '' && !isNaN(Number(fiber)) ? +Number(fiber).toFixed(1) : lookup.fiber;

    const newEntry = {
      id: `entry-${Date.now()}`,
      meal: mealType || 'Snack',
      dishName: dishName.trim(),
      quantity: effectiveQty,
      unit: effectiveUnit,
      calories: calVal,
      protein: proVal,
      carbs: carbVal,
      fat: fatVal,
      saturatedFat: hasManualCal ? 0 : lookup.saturatedFat,
      fiber: fiberVal,
      sugar: hasManualCal ? 0 : lookup.sugar,
      sodiumMg: hasManualCal ? 0 : lookup.sodiumMg,
      portion: `${effectiveQty} ${effectiveUnit}`,
      nutritionSource: hasManualCal ? 'manual' : lookup.verification,
      sourceLabel: hasManualCal ? 'Manual Entry' : lookup.source,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    const updated = [newEntry, ...entries];
    localStorage.setItem(key, JSON.stringify(updated));
    window.dispatchEvent(new Event('user_diary_updated'));
    return updated;
  },

  /**
   * Update an existing meal entry's quantity/servings and recalculate calories & macros proportionally
   */
  updateMealEntryQuantity(userId = 'guest', entryId, newQuantity) {
    const qty = Math.max(0.25, parseFloat(newQuantity) || 1);
    const today = getTodayKey();
    const key = `user_food_diary_${userId}_${today}`;
    const entries = this.getFoodDiary(userId).map((e) => {
      if (e.id !== entryId) return e;
      const oldQty = Math.max(0.25, parseFloat(e.quantity) || 1);
      const ratio = qty / oldQty;
      return {
        ...e,
        quantity: qty,
        portion: `${qty} ${e.unit || 'serving'}`,
        calories: Math.round((parseFloat(e.calories) || 0) * ratio),
        protein: +((parseFloat(e.protein) || 0) * ratio).toFixed(1),
        carbs: +((parseFloat(e.carbs) || 0) * ratio).toFixed(1),
        fat: +((parseFloat(e.fat) || 0) * ratio).toFixed(1),
        saturatedFat: +((parseFloat(e.saturatedFat) || 0) * ratio).toFixed(1),
        fiber: +((parseFloat(e.fiber) || 0) * ratio).toFixed(1),
        sugar: +((parseFloat(e.sugar) || 0) * ratio).toFixed(1),
        sodiumMg: Math.round((parseFloat(e.sodiumMg) || 0) * ratio)
      };
    });
    localStorage.setItem(key, JSON.stringify(entries));
    window.dispatchEvent(new Event('user_diary_updated'));
    return entries;
  },

  deleteMealEntry(userId = 'guest', entryId) {
    const today = getTodayKey();
    const key = `user_food_diary_${userId}_${today}`;
    const entries = this.getFoodDiary(userId).filter(e => e.id !== entryId);
    localStorage.setItem(key, JSON.stringify(entries));
    window.dispatchEvent(new Event('user_diary_updated'));
    return entries;
  },

  getDailyMacroSummary(entries = []) {
    const raw = entries.reduce(
      (acc, item) => ({
        calories: acc.calories + (parseFloat(item.calories) || 0),
        protein: acc.protein + (parseFloat(item.protein) || 0),
        carbs: acc.carbs + (parseFloat(item.carbs) || 0),
        fat: acc.fat + (parseFloat(item.fat) || 0),
        saturatedFat: acc.saturatedFat + (parseFloat(item.saturatedFat) || 0),
        fiber: acc.fiber + (parseFloat(item.fiber) || 0),
        sugar: acc.sugar + (parseFloat(item.sugar) || 0),
        sodiumMg: acc.sodiumMg + (parseFloat(item.sodiumMg) || 0)
      }),
      { calories: 0, protein: 0, carbs: 0, fat: 0, saturatedFat: 0, fiber: 0, sugar: 0, sodiumMg: 0 }
    );
    return {
      calories: Math.round(raw.calories),
      protein: +raw.protein.toFixed(1),
      carbs: +raw.carbs.toFixed(1),
      fat: +raw.fat.toFixed(1),
      saturatedFat: +raw.saturatedFat.toFixed(1),
      fiber: +raw.fiber.toFixed(1),
      sugar: +raw.sugar.toFixed(1),
      sodiumMg: Math.round(raw.sodiumMg)
    };
  }
};
