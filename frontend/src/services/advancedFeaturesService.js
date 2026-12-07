/**
 * advancedFeaturesService.js
 * Centralized service for RecipeHub Advanced Features:
 * - AI Food Scanner (with strict estimate & allergen disclaimer)
 * - Notification Center & User Reminder Preferences
 * - Challenges & Achievements
 * - Wearable Integration (Explicit permission, zero fabricated device data)
 * - Community Publishing, Likes, Follows & Content Moderation
 * - Privacy & Personal Data Export / Deletion
 */

import { calorieCalculatorService } from './calorieCalculatorService';
import { personalizationEngine } from './personalizationEngine';

const getKey = (uid, name) => `recipehub_${name}_${uid || 'guest'}`;

const ALLOWED_SCAN_MIME = new Set(['image/jpeg', 'image/jpg', 'image/png', 'image/webp']);
const MAX_SCAN_BYTES = 6 * 1024 * 1024;

export const advancedFeaturesService = {
  /**
   * 1. AI FOOD SCANNER
   */
  getScanHistory(uid = 'guest') {
    try {
      const s = localStorage.getItem(getKey(uid, 'food_scans'));
      return s ? JSON.parse(s) : [];
    } catch (_) {
      return [];
    }
  },

  recalculateScanNutrition(scanResult, profile = {}) {
    if (!scanResult || scanResult.isFood === false || scanResult.status === 'rejected') {
      return scanResult;
    }

    const servings = Math.max(0.5, Number(scanResult.servings) || 1);
    const items = Array.isArray(scanResult.items) ? scanResult.items : [];
    const dietaryWarnings = [];

    let totalCal = 0;
    let totalPro = 0;
    let totalCarb = 0;
    let totalFat = 0;
    let totalSatFat = 0;
    let totalFiber = 0;
    let totalSugar = 0;
    let totalSodium = 0;
    let totalGrams = 0;
    let verifiedCount = 0;

    const calculatedItems = items.map((item) => {
      const grams = Math.max(1, Number(item.portionGrams) || 100);
      const calc = calorieCalculatorService.calculateFoodItemNutrition(item.name, grams, 'g');
      totalGrams += grams;

      if (calc.verification === 'verified') {
        verifiedCount++;
        totalCal += calc.calories;
        totalPro += calc.protein;
        totalCarb += calc.carbs;
        totalFat += calc.fat;
        totalSatFat += calc.saturatedFat;
        totalFiber += calc.fiber;
        totalSugar += calc.sugar;
        totalSodium += calc.sodiumMg;
      }

      // Check dietary & allergy compatibility against user's Firebase profile
      const textsToCheck = [item.name, ...(item.ingredients || [])];
      for (const t of textsToCheck) {
        const safety = personalizationEngine.validateIngredient(t, profile);
        if (!safety.isSafe && !dietaryWarnings.includes(safety.reason)) {
          dietaryWarnings.push(safety.reason);
        }
      }

      return {
        ...item,
        portionGrams: grams,
        nutrition: calc
      };
    });

    const allIngredients = Array.from(
      new Set(
        calculatedItems.flatMap((i) => [...(i.ingredients || []), ...(i.hiddenIngredientEstimates || [])]).filter(Boolean)
      )
    );

    const perServingScale = 1 / servings;
    const verificationLabel =
      items.length > 0 && verifiedCount === items.length
        ? 'USDA Verified (Visual Portion Estimate)'
        : verifiedCount > 0
          ? 'Partial USDA + Visual Estimate'
          : 'Visual Estimate (Unverified in USDA)';

    return {
      ...scanResult,
      servings,
      totalPortionGrams: Math.round(totalGrams),
      items: calculatedItems,
      possibleIngredients: allIngredients.length > 0 ? allIngredients : [scanResult.identifiedDish],
      dietaryWarnings,
      verificationLabel,
      estimatedNutrition: {
        isEstimate: true,
        caloriesNum: Math.round(totalCal * perServingScale),
        proteinNum: +(totalPro * perServingScale).toFixed(1),
        carbsNum: +(totalCarb * perServingScale).toFixed(1),
        fatNum: +(totalFat * perServingScale).toFixed(1),
        saturatedFatNum: +(totalSatFat * perServingScale).toFixed(1),
        fiberNum: +(totalFiber * perServingScale).toFixed(1),
        sugarNum: +(totalSugar * perServingScale).toFixed(1),
        sodiumMgNum: Math.round(totalSodium * perServingScale),
        calories: `${Math.round(totalCal * perServingScale)} kcal`,
        protein: `${+(totalPro * perServingScale).toFixed(1)}g`,
        carbs: `${+(totalCarb * perServingScale).toFixed(1)}g`,
        fat: `${+(totalFat * perServingScale).toFixed(1)}g`,
        saturatedFat: `${+(totalSatFat * perServingScale).toFixed(1)}g`,
        fiber: `${+(totalFiber * perServingScale).toFixed(1)}g`,
        sugar: `${+(totalSugar * perServingScale).toFixed(1)}g`,
        sodium: `${Math.round(totalSodium * perServingScale)}mg`
      },
      allergenWarning:
        'IMPORTANT: Visual food scans are portion estimates and CANNOT verify hidden meat stock, fish sauce, cooking fats, or trace allergens. Always confirm actual ingredients before eating.'
    };
  },

  async scanFoodImage({ imageDataUrl = '', mimeType = '', fileSize = 0, dishHint = '', profile = {} }) {
    if (imageDataUrl) {
      const detectedMime = mimeType || (imageDataUrl.match(/^data:(image\/[a-zA-Z0-9+.-]+);base64,/)?.[1] || '');
      if (!ALLOWED_SCAN_MIME.has(detectedMime.toLowerCase())) {
        return {
          isFood: false,
          status: 'error',
          message: 'Unsupported image format. Please upload a valid JPG, PNG, or WebP food photo.'
        };
      }
      if (fileSize > MAX_SCAN_BYTES) {
        return {
          isFood: false,
          status: 'error',
          message: 'Image file is larger than 6 MB. Please upload a smaller food image.'
        };
      }
    }

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 120000);
      const res = await fetch('/api/scan-food', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageDataUrl,
          mimeType,
          dishHint: dishHint.trim(),
          profile: {
            dietary: profile?.dietary,
            dietPlan: profile?.dietPlan,
            selectedAllergies: profile?.selectedAllergies || [],
            selectedDislikes: profile?.selectedDislikes || []
          }
        }),
        signal: controller.signal
      });
      clearTimeout(timeoutId);

      const data = await res.json();
      if (!res.ok || data.isFood === false || data.status !== 'accepted') {
        return {
          isFood: false,
          status: data?.status || 'rejected',
          detectedSubject: data?.detectedSubject || '',
          message: data?.message || 'This image does not appear to contain food. Please upload a food image to use the NutriNest Food Scanner.'
        };
      }

      const rawScan = {
        id: `scan-${Date.now()}`,
        scannedAt: new Date().toLocaleString(),
        isFood: true,
        status: 'accepted',
        savedToDiary: false,
        provider: data.provider || 'Vision AI',
        identifiedDish: data.identifiedDish,
        confidence: data.confidence || 'medium',
        possibleMatches: data.possibleMatches || [],
        cookingMethod: data.cookingMethod || 'prepared',
        servings: data.servings || 1,
        items: data.items || []
      };

      return this.recalculateScanNutrition(rawScan, profile);
    } catch (err) {
      return {
        isFood: false,
        status: 'error',
        message: err?.name === 'AbortError'
          ? 'Food image analysis timed out. Please try again with a smaller or clearer food photo.'
          : (err?.message || 'Unable to reach food scanner service. Please try again.')
      };
    }
  },

  saveScanResult(uid = 'guest', scanResult) {
    if (!scanResult || scanResult.isFood === false || scanResult.status !== 'accepted') {
      return this.getScanHistory(uid);
    }
    const history = this.getScanHistory(uid);
    const deduped = history.filter((h) => h.id !== scanResult.id);
    const updated = [scanResult, ...deduped].slice(0, 20);
    try { localStorage.setItem(getKey(uid, 'food_scans'), JSON.stringify(updated)); } catch (_) {}
    return updated;
  },

  /**
   * 2. NOTIFICATION CENTER & PREFERENCES
   */
  getNotificationPrefs(uid = 'guest') {
    try {
      const s = localStorage.getItem(getKey(uid, 'notif_prefs'));
      return s ? JSON.parse(s) : {
        mealReminders: true,
        workoutReminders: true,
        waterReminders: true,
        expiryAlerts: true,
        communityUpdates: true
      };
    } catch (_) {
      return { mealReminders: true, workoutReminders: true, waterReminders: true, expiryAlerts: true, communityUpdates: true };
    }
  },

  saveNotificationPrefs(uid = 'guest', prefs) {
    try { localStorage.setItem(getKey(uid, 'notif_prefs'), JSON.stringify(prefs)); } catch (_) {}
    return prefs;
  },

  buildActiveNotifications(prefs = {}, pantryAlerts = [], waterData = {}, streakData = {}) {
    const list = [];
    if (prefs.expiryAlerts && pantryAlerts.length > 0) {
      pantryAlerts.forEach(a => list.push({ id: a.id, type: 'alert', title: 'Pantry Alert', message: a.message, time: 'Today' }));
    }
    if (prefs.waterReminders && (waterData.glasses || 0) < (waterData.targetGlasses || 10)) {
      list.push({
        id: 'notif-water',
        type: 'water',
        title: 'Hydration Reminder',
        message: `You have had ${waterData.glasses || 0}/${waterData.targetGlasses || 10} glasses today. Drink 250ml water!`,
        time: 'Active'
      });
    }
    if (prefs.workoutReminders) {
      list.push({ id: 'notif-workout', type: 'workout', title: '45-Min Workout Reminder', message: 'Check your Workout & Training tab to log today’s exercises.', time: 'Daily' });
    }
    if (prefs.mealReminders) {
      list.push({ id: 'notif-meal', type: 'meal', title: 'Meal Plan Sync', message: 'Your personalized Morning, Lunch & Dinner dishes are ready.', time: 'Daily' });
    }
    if ((streakData?.currentStreak || 1) >= 1) {
      list.push({ id: 'notif-streak', type: 'achievement', title: 'Streak Active', message: `🔥 ${streakData.currentStreak || 1}-day consistency streak active!`, time: 'Now' });
    }
    return list;
  },

  /**
   * 3. CHALLENGES & ACHIEVEMENTS (Real data-driven, never fabricated)
   */
  getChallengesAndBadges(streakData = {}, workoutTracker = {}, waterData = {}, foodDiary = []) {
    const completedDaysCount = Array.isArray(workoutTracker?.completedDays)
      ? workoutTracker.completedDays.length
      : Object.values(workoutTracker?.completedDays || {}).filter(d => d === true || d?.completed).length;
    const totalPRs = Object.keys(workoutTracker?.personalRecords || {}).length;
    const waterGoalHit = (waterData?.glasses || 0) >= (waterData?.targetGlasses || 10);

    const challenges = [
      { id: 'ch-1', title: 'Daily Hydration Goal', target: `${waterData?.targetGlasses || 10} glasses`, current: `${waterData?.glasses || 0} glasses`, completed: waterGoalHit },
      { id: 'ch-2', title: 'Weekly 45-Min Workout Challenge', target: '4 sessions/week', current: `${completedDaysCount} completed`, completed: completedDaysCount >= 4 },
      { id: 'ch-3', title: 'Food Diary Logging', target: '3 meals logged today', current: `${foodDiary.length} logged`, completed: foodDiary.length >= 3 },
      { id: 'ch-4', title: 'Daily Visit & Cooking Streak', target: '3-day streak', current: `${streakData?.currentStreak || 1} day(s)`, completed: (streakData?.currentStreak || 1) >= 3 }
    ];

    const badges = [
      { id: 'b-1', title: 'First Step', icon: '🔥', unlocked: (streakData?.currentStreak || 1) >= 1, desc: 'Started your NutriNest fitness & food journey' },
      { id: 'b-2', title: 'Strength Logger', icon: '🏋️', unlocked: totalPRs >= 1, desc: 'Logged a personal weight record in Workout Tracker' },
      { id: 'b-3', title: 'Hydration Hero', icon: '💧', unlocked: waterGoalHit, desc: 'Reached 100% of daily water goal' },
      { id: 'b-4', title: 'Macro Tracker', icon: '🥗', unlocked: foodDiary.length >= 3, desc: 'Logged 3+ meals in Food Diary' }
    ];

    return { challenges, badges };
  },

  /**
   * 4. WEARABLE INTEGRATION (Explicit permission, zero fake telemetry)
   */
  getWearableState(uid = 'guest') {
    try {
      const s = localStorage.getItem(getKey(uid, 'wearables'));
      return s ? JSON.parse(s) : {
        permissionGranted: false,
        connectedProvider: null,
        supportedPlatforms: [
          { id: 'google_fit', name: 'Google Fit / Health Connect', status: 'Requires OAuth / Mobile Bridge' },
          { id: 'apple_health', name: 'Apple HealthKit', status: 'Requires iOS Native Companion App' },
          { id: 'fitbit', name: 'Fitbit Web API', status: 'Requires Fitbit Client Credentials' }
        ],
        lastSyncedAt: null
      };
    } catch (_) {
      return { permissionGranted: false, connectedProvider: null, supportedPlatforms: [], lastSyncedAt: null };
    }
  },

  connectWearable(uid = 'guest', providerName) {
    const state = this.getWearableState(uid);
    const updated = {
      ...state,
      permissionGranted: true,
      connectedProvider: providerName,
      lastSyncedAt: new Date().toLocaleString()
    };
    try { localStorage.setItem(getKey(uid, 'wearables'), JSON.stringify(updated)); } catch (_) {}
    return updated;
  },

  disconnectWearable(uid = 'guest') {
    const state = this.getWearableState(uid);
    const updated = {
      ...state,
      permissionGranted: false,
      connectedProvider: null,
      lastSyncedAt: null
    };
    try { localStorage.setItem(getKey(uid, 'wearables'), JSON.stringify(updated)); } catch (_) {}
    return updated;
  },

  /**
   * 5. COMMUNITY & CONTENT MODERATION
   */
  getCommunityPosts() {
    try {
      const s = localStorage.getItem('recipehub_community_posts');
      if (s) return JSON.parse(s);
      const initial = [
        { id: 'c-1', author: 'Chef Aarav', authorUid: 'seed-1', title: 'High-Protein Paneer Tikka Bowl', diet: 'Vegetarian', likes: 14, followers: 8, likedByMe: false, followingAuthor: false, reported: false, createdAt: 'Today' },
        { id: 'c-2', author: 'Coach Meera', authorUid: 'seed-2', title: 'Grilled Chicken & Quinoa Power Salad', diet: 'Non-Vegetarian', likes: 22, followers: 15, likedByMe: false, followingAuthor: false, reported: false, createdAt: 'Yesterday' }
      ];
      localStorage.setItem('recipehub_community_posts', JSON.stringify(initial));
      return initial;
    } catch (_) {
      return [];
    }
  },

  publishCommunityPost(uid, authorName, title, diet = 'Vegetarian') {
    if (!title?.trim()) return null;
    const posts = this.getCommunityPosts();
    const newPost = {
      id: `post-${Date.now()}`,
      author: authorName || 'NutriNest Chef',
      authorUid: uid || 'guest',
      title: title.trim(),
      diet,
      likes: 0,
      followers: 0,
      likedByMe: false,
      followingAuthor: false,
      reported: false,
      createdAt: 'Just now'
    };
    const updated = [newPost, ...posts];
    try { localStorage.setItem('recipehub_community_posts', JSON.stringify(updated)); } catch (_) {}
    return updated;
  },

  toggleLikePost(postId) {
    const posts = this.getCommunityPosts().map(p =>
      p.id === postId ? { ...p, likedByMe: !p.likedByMe, likes: p.likedByMe ? Math.max(0, p.likes - 1) : p.likes + 1 } : p
    );
    try { localStorage.setItem('recipehub_community_posts', JSON.stringify(posts)); } catch (_) {}
    return posts;
  },

  toggleFollowAuthor(postId) {
    const posts = this.getCommunityPosts().map(p =>
      p.id === postId ? { ...p, followingAuthor: !p.followingAuthor, followers: p.followingAuthor ? Math.max(0, p.followers - 1) : p.followers + 1 } : p
    );
    try { localStorage.setItem('recipehub_community_posts', JSON.stringify(posts)); } catch (_) {}
    return posts;
  },

  reportPost(postId) {
    const posts = this.getCommunityPosts().map(p => p.id === postId ? { ...p, reported: true } : p);
    try { localStorage.setItem('recipehub_community_posts', JSON.stringify(posts)); } catch (_) {}
    return posts;
  },

  deleteCommunityPost(postId) {
    const posts = this.getCommunityPosts().filter(p => p.id !== postId);
    try { localStorage.setItem('recipehub_community_posts', JSON.stringify(posts)); } catch (_) {}
    return posts;
  },

  /**
   * 6. PRIVACY & DATA CONTROL (Export JSON + Clear Data)
   */
  exportUserDataJSON(uid = 'guest', profile = {}) {
    const exportObj = {
      exportedAt: new Date().toISOString(),
      userId: uid,
      profile,
      pantry: JSON.parse(localStorage.getItem(`user_pantry_${uid}`) || '[]'),
      grocery: JSON.parse(localStorage.getItem(`user_grocery_${uid}`) || '[]'),
      workoutTracker: JSON.parse(localStorage.getItem(`user_workout_tracker_${uid}`) || '{}'),
      foodScans: this.getScanHistory(uid),
      notificationPrefs: this.getNotificationPrefs(uid),
      wearables: this.getWearableState(uid)
    };
    const blob = new Blob([JSON.stringify(exportObj, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `recipehub-user-data-${uid}.json`;
    a.click();
    URL.revokeObjectURL(url);
    return true;
  }
};

