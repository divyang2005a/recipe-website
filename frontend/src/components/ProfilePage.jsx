import React, { useState, useEffect } from 'react';
import { 
  User, Check, Sparkles, ChefHat, Utensils, Clock, Heart, 
  ShieldAlert, ThumbsDown, ArrowLeft, Save, LogOut, Flame, Award, Zap,
  Upload, Phone, Mail, CheckCircle, ChevronDown, RefreshCw, X, Edit3, 
  Dumbbell, Target, Salad, Calendar, Settings, Bookmark, Star, ChevronRight, Activity,
  Sun, Sunset, Moon, Coffee, ShoppingBag, Droplets, Plus, Trash2,
  Bell, Camera, Trophy, Watch, Shield, Users, Flag, Download
} from 'lucide-react';
import { useProfile } from '../context/ProfileContext';
import { useAuth } from '../context/AuthContext';
import { useRecipes } from '../context/RecipeContext';
import { useTheme } from '../context/ThemeContext';
import { fitnessRecommendationService } from '../services/fitnessRecommendationService';
import { culinaryImageService } from '../services/culinaryImageService';
import { calorieCalculatorService } from '../services/calorieCalculatorService';
import { groceryPantryService } from '../services/groceryPantryService';
import { foodDiaryService } from '../services/foodDiaryService';
import { workoutPlannerService } from '../services/workoutPlannerService';
import { firestoreService } from '../services/firestoreService';
import { advancedFeaturesService } from '../services/advancedFeaturesService';
import { personalizationEngine } from '../services/personalizationEngine';
import { userStreakService } from '../services/userStreakService';
import ProfileOverviewSection from './profile/ProfileOverviewSection';
import WorkoutSection from './profile/WorkoutSection';
import MealPlannerSection from './profile/MealPlannerSection';
import GroceryPantrySection from './profile/GroceryPantrySection';
import NutritionDiarySection from './profile/NutritionDiarySection';
import AiScannerSection from './profile/AiScannerSection';
import CommunitySection from './profile/CommunitySection';
import NotificationsSection from './profile/NotificationsSection';
import SettingsSection from './profile/SettingsSection';

/* Options & Data */
const GYM_STATUS_OPTIONS = [
  'Yes, Regularly',
  'Sometimes',
  'No, I work out at home',
  "No, I don't exercise"
];

const ACTIVITY_LEVEL_OPTIONS = [
  'Sedentary (mostly sitting)',
  'Lightly Active',
  'Moderately Active',
  'Very Active',
  'Extremely Active'
];

const WORKOUT_DAYS_OPTIONS = [
  '1–2 Days/Week',
  '3–4 Days/Week',
  '4 Days/Week',
  '5–6 Days/Week',
  'Every day',
  'No regular workout'
];

const FITNESS_GOALS_OPTIONS = [
  'Muscle Gain',
  'Fat Loss',
  'Weight Loss',
  'Lean Muscle Building',
  'Weight Gain',
  'Weight Maintenance',
  'Body Recomposition',
  'Improve Strength',
  'Improve Stamina',
  'General Fitness',
  'Improve Athletic Performance'
];

const FITNESS_DIET_OPTIONS = [
  'Non-Vegetarian (All Food)',
  'High Protein Non-Veg Diet',
  'Chicken & Fish Fitness Diet',
  'Eggetarian Diet',
  'High Protein Diet',
  'Balanced Diet',
  'Low Carb Diet',
  'Calorie Controlled Diet',
  'Muscle Building Diet',
  'Fat Loss Diet',
  'Vegetarian Fitness Diet',
  'Pure Vegetarian (No Egg)',
  'Vegan Fitness Diet',
  'Jain Diet (No Onion/Garlic/Root)',
  'Swaminarayan Diet',
  'Pescatarian (Fish & Seafood)',
  'Keto Diet',
  'Intermittent Fasting',
  'No Specific Diet'
];

const NUTRITION_PRIORITIES = [
  'High Protein',
  'Moderate Carbohydrates',
  'Low Sugar',
  'Healthy Fats',
  'High Fiber',
  'Low Sodium',
  'Low Carb',
  'Balanced Nutrition'
];

const ALLERGIES_LIST = [
  'Peanuts', 'Milk', 'Dairy', 'Tree Nuts', 'Eggs', 'Soy', 'Gluten', 'Fish', 'Shellfish', 'Sesame', 'Mustard'
];

const DISLIKES_LIST = [
  'Onion', 'Mushroom', 'Garlic', 'Tomato', 'Capsicum', 'Broccoli', 'Spinach', 'Coriander', 'Coconut', 'Paneer', 'Cheese'
];

const CUISINES_LIST = [
  'Italian', 'Indian', 'Mexican', 'Chinese', 'Thai', 'Asian', 'Continental'
];

const MEALS_TO_PLAN = [
  'Breakfast', 'Pre-Workout', 'Post-Workout', 'Lunch', 'Snacks', 'Dinner', 'Bedtime'
];

export default function ProfilePage() {
  const { profile, updateProfile, navigateToHome, profileCompletion, activeProfileTab, setActiveProfileTab } = useProfile();
  const { user, loading: authLoading, logout } = useAuth();
  const { recipes, favorites, cookedRecipes, setSelectedRecipe, setIsFavoritesModalOpen, searchQuery } = useRecipes();
  const { theme, isDark } = useTheme();
  const [isCloudSyncing, setIsCloudSyncing] = useState(false);
  const [syncError, setSyncError] = useState('');

  // Sidebar navigation selection (synced with ProfileContext)
  const sidebarSection = activeProfileTab || 'profile';
  const setSidebarSection = setActiveProfileTab;

  // My Custom Created Recipes state
  const [myRecipesList, setMyRecipesList] = useState(() => {
    try {
      const customKey = user?.uid ? `user_custom_recipes_${user.uid}` : 'user_custom_recipes';
      const saved = localStorage.getItem(customKey) || localStorage.getItem('user_custom_recipes');
      return saved ? JSON.parse(saved) : [
        {
          id: 'custom-1',
          title: 'High-Protein Paneer Scramble',
          category: 'Breakfast',
          dietary: 'Vegetarian',
          cuisine: 'Indian',
          cook_time: 15,
          calories: 340,
          protein: '24g',
          rating: '4.9',
          image_url: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=400&q=80',
          description: 'Quick morning paneer bhurji with bell peppers and microgreens.'
        },
        {
          id: 'custom-2',
          title: 'Mediterranean Quinoa Protein Salad',
          category: 'Lunch',
          dietary: 'Vegetarian',
          cuisine: 'Mediterranean',
          cook_time: 20,
          calories: 380,
          protein: '18g',
          rating: '4.8',
          image_url: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=400&q=80',
          description: 'Fresh cucumbers, kalamata olives, organic feta and lemon-herb vinaigrette.'
        }
      ];
    } catch (_) {
      return [];
    }
  });

  const [isAddingRecipe, setIsAddingRecipe] = useState(false);
  const [newRecipeTitle, setNewRecipeTitle] = useState('');
  const [newRecipeCategory, setNewRecipeCategory] = useState('Breakfast');
  const [newRecipeDiet, setNewRecipeDiet] = useState('Vegetarian');
  const [newRecipeCuisine, setNewRecipeCuisine] = useState('Indian');
  const [newRecipeTime, setNewRecipeTime] = useState('20');
  const [newRecipeDesc, setNewRecipeDesc] = useState('');

  // Weekly Meal Planner state
  const [mealPlanWeek, setMealPlanWeek] = useState(() => {
    try {
      const planKey = user?.uid ? `user_meal_planner_week_${user.uid}` : 'user_meal_planner_week';
      const saved = localStorage.getItem(planKey) || localStorage.getItem('user_meal_planner_week');
      return saved ? JSON.parse(saved) : {
        Monday: {
          Breakfast: 'Protein Oats with Berries & Almonds',
          Lunch: 'Paneer Protein Bowl with Brown Rice',
          Dinner: 'Mixed Vegetable Khichdi with Curd',
          Snacks: 'Roasted Makhana & Green Tea'
        },
        Tuesday: {
          Breakfast: 'Avocado Whole Wheat Toast',
          Lunch: 'High-Protein Chickpea Salad',
          Dinner: 'Grilled Cottage Cheese with Steamed Veggies',
          Snacks: 'Sprouted Moong Chaat'
        },
        Wednesday: {
          Breakfast: 'Spiced Poha with Peanuts',
          Lunch: 'Dal Palak with Quinoa',
          Dinner: 'Vegetable Clear Soup & Paneer Tikka',
          Snacks: 'Chia Seed Pudding'
        },
        Thursday: {
          Breakfast: 'Tofu Bhurji with Multigrain Roti',
          Lunch: 'Mediterranean Salad Bowl',
          Dinner: 'Methi Thepla with Low-Fat Curd',
          Snacks: 'Handful of Mixed Nuts'
        },
        Friday: {
          Breakfast: 'Fruit Smoothie with Chia & Whey',
          Lunch: 'Lentil Buddha Bowl',
          Dinner: 'Healthy Pizza Margherita (Whole Wheat Crust)',
          Snacks: 'Hummus with Carrot Sticks'
        },
        Saturday: {
          Breakfast: 'Besan Chilla with Mint Chutney',
          Lunch: 'Vegetable Biryani with Cucumber Raita',
          Dinner: 'Italian Pasta Primavera with Herbs',
          Snacks: 'Fruit Chaat'
        },
        Sunday: {
          Breakfast: 'South Indian Idli with Sambar',
          Lunch: 'Chef Special Paneer Butter Masala & Naan',
          Dinner: 'Warm Minestrone Soup with Toast',
          Snacks: 'Air-Fried Sweet Potato Wedges'
        }
      };
    } catch (_) {
      return {};
    }
  });

  const [selectedDay, setSelectedDay] = useState('Monday');

  // Meal Plan Completion Checklist (Done / Completed status per day & meal)
  const [completedMeals, setCompletedMeals] = useState(() => {
    try {
      const compKey = user?.uid ? `user_completed_meals_${user.uid}` : 'user_completed_meals';
      const saved = localStorage.getItem(compKey) || localStorage.getItem('user_completed_meals');
      return saved ? JSON.parse(saved) : {};
    } catch (_) {
      return {};
    }
  });

  const handleToggleMealDone = (day, mealType) => {
    setCompletedMeals(prev => {
      const dayMeals = prev[day] || {};
      const nextDayMeals = {
        ...dayMeals,
        [mealType]: !dayMeals[mealType]
      };
      const updated = {
        ...prev,
        [day]: nextDayMeals
      };
      try {
        const compKey = user?.uid ? `user_completed_meals_${user.uid}` : 'user_completed_meals';
        localStorage.setItem(compKey, JSON.stringify(updated));
      } catch (_) {}
      if (user?.uid) {
        firestoreService.saveUserSubDoc(user.uid, 'mealPlans', 'weekly', { week: mealPlanWeek, completed: updated });
      }
      return updated;
    });
  };

  // Grocery & Pantry State
  const [groceryItems, setGroceryItems] = useState(() => groceryPantryService.getGroceryList(user?.uid));
  const [pantryItems, setPantryItems] = useState(() => groceryPantryService.getPantryItems(user?.uid));
  const [newGroceryName, setNewGroceryName] = useState('');
  const [newGroceryQty, setNewGroceryQty] = useState('');
  const [newPantryName, setNewPantryName] = useState('');
  const [newPantryQty, setNewPantryQty] = useState('');
  const [newPantryCategory, setNewPantryCategory] = useState('Vegetables');
  const [newPantryExpiry, setNewPantryExpiry] = useState('');
  const [pantrySearch, setPantrySearch] = useState('');
  const [budgetConfig, setBudgetConfig] = useState(() => groceryPantryService.getBudgetConfig(user?.uid));

  // AI Food Scanner State
  const [scanHint, setScanHint] = useState('');
  const [scanPreviewUrl, setScanPreviewUrl] = useState('');
  const [currentScanResult, setCurrentScanResult] = useState(null);
  const [scanHistory, setScanHistory] = useState(() => advancedFeaturesService.getScanHistory(user?.uid));
  const [isScanningFood, setIsScanningFood] = useState(false);

  // Community, Challenges, Notifications & Wearables State
  const [communityPosts, setCommunityPosts] = useState(() => advancedFeaturesService.getCommunityPosts());
  const [newPostTitle, setNewPostTitle] = useState('');
  const [notifPrefs, setNotifPrefs] = useState(() => advancedFeaturesService.getNotificationPrefs(user?.uid));
  const [wearableState, setWearableState] = useState(() => advancedFeaturesService.getWearableState(user?.uid));

  // Water & Food Diary State
  const [waterData, setWaterData] = useState(() => foodDiaryService.getWaterIntake(user?.uid));
  const [foodDiaryEntries, setFoodDiaryEntries] = useState(() => foodDiaryService.getFoodDiary(user?.uid));
  const [newDiaryMeal, setNewDiaryMeal] = useState('Breakfast');
  const [newDiaryDish, setNewDiaryDish] = useState('');
  const [newDiaryQty, setNewDiaryQty] = useState('1');
  const [newDiaryUnit, setNewDiaryUnit] = useState('serving');
  const [newDiaryCal, setNewDiaryCal] = useState('');
  const [newDiaryProtein, setNewDiaryProtein] = useState('');
  const [newDiaryCarbs, setNewDiaryCarbs] = useState('');
  const [newDiaryFat, setNewDiaryFat] = useState('');
  const [newDiaryFiber, setNewDiaryFiber] = useState('');
  const [copiedGroceryExport, setCopiedGroceryExport] = useState(false);

  // Workout Tracker, Onboarding, Exercise Library, Progress & AI Coach State
  const [workoutSubTab, setWorkoutSubTab] = useState('plan'); // 'plan' | 'library' | 'progress'
  const [workoutOnboarding, setWorkoutOnboarding] = useState(() => workoutPlannerService.getOnboardingConfig(user?.uid));
  const [selectedWorkoutDay, setSelectedWorkoutDay] = useState(() => {
    const names = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    return names[new Date().getDay()] || 'Monday';
  });
  const [workoutTracker, setWorkoutTracker] = useState(() => workoutPlannerService.getWorkoutTracker(user?.uid));
  const [exerciseWeights, setExerciseWeights] = useState({});
  const [libraryFilter, setLibraryFilter] = useState('All');
  const [progressWellness, setProgressWellness] = useState(() => workoutPlannerService.getProgressAndWellness(user?.uid, 70));
  const [newWeightInput, setNewWeightInput] = useState('');
  const [coachQuestion, setCoachQuestion] = useState('');
  const [coachReplies, setCoachReplies] = useState([
    { role: 'ai', text: 'Hi! I am your AI Fitness & Diet Coach. Ask me about pre-workout meals, progressive overload, or your weekly progress!' }
  ]);
  const [isCoachLoading, setIsCoachLoading] = useState(false);

  const handleToggleExercise = (day, exerciseName, setsReps) => {
    const w = exerciseWeights[`${day}_${exerciseName}`] || '';
    const updated = workoutPlannerService.toggleExerciseTracked(user?.uid, day, exerciseName, w, setsReps);
    setWorkoutTracker({ ...updated });
    if (user?.uid) firestoreService.saveUserSubDoc(user.uid, 'workoutLogs', 'tracker', updated);
  };

  const handleCompleteWorkoutDay = (day, muscleGroup) => {
    const updated = workoutPlannerService.markDayWorkoutCompleted(user?.uid, day, muscleGroup, 45);
    setWorkoutTracker({ ...updated });
    if (user?.uid) firestoreService.saveUserSubDoc(user.uid, 'workoutLogs', 'tracker', updated);
  };

  const handleLogWeight = (e) => {
    e.preventDefault();
    if (!newWeightInput) return;
    const updated = workoutPlannerService.logWeightProgress(user?.uid, newWeightInput);
    if (updated) {
      setProgressWellness({ ...updated });
      setNewWeightInput('');
      if (user?.uid) firestoreService.saveUserSubDoc(user.uid, 'fitness', 'wellness', updated);
    }
  };

  const handleSaveWorkoutOnboarding = (nextConfig, resetAi = true) => {
    const saved = workoutPlannerService.saveOnboardingConfig(user?.uid, nextConfig);
    setWorkoutOnboarding(saved);
    if (resetAi) {
      setCustomAiRoutine(null);
      setAiWorkoutProvider(null);
    }
    if (user?.uid) {
      firestoreService.saveUserSubDoc(user.uid, 'workoutOnboarding', 'config', saved);
      if (resetAi) {
        firestoreService.saveUserSubDoc(user.uid, 'aiWorkouts', 'latest', { routine: null, provider: null });
      }
    }
    return saved;
  };

  const handleSelectAlternative = (day, originalName, alternativeName) => {
    const updated = workoutPlannerService.selectExerciseAlternative(user?.uid, day, originalName, alternativeName);
    setWorkoutTracker({ ...updated });
    if (user?.uid) firestoreService.saveUserSubDoc(user.uid, 'workoutLogs', 'tracker', updated);
  };

  const handleToggleSet = (day, exerciseName, setIdx, totalSets) => {
    const updated = workoutPlannerService.toggleSetCompleted(user?.uid, day, exerciseName, setIdx, totalSets);
    setWorkoutTracker({ ...updated });
    if (user?.uid) firestoreService.saveUserSubDoc(user.uid, 'workoutLogs', 'tracker', updated);
  };

  const handleLogExercisePerformance = (day, exerciseName, payload) => {
    const updated = workoutPlannerService.logExercisePerformance(user?.uid, day, exerciseName, payload);
    setWorkoutTracker({ ...updated });
    if (user?.uid) firestoreService.saveUserSubDoc(user.uid, 'workoutLogs', 'tracker', updated);
  };

  const handleSaveSessionNote = (day, note) => {
    const updated = workoutPlannerService.saveSessionNote(user?.uid, day, note);
    setWorkoutTracker({ ...updated });
    if (user?.uid) firestoreService.saveUserSubDoc(user.uid, 'workoutLogs', 'tracker', updated);
  };

  const handleAcceptSplitRecommendation = (recommendedSplit) => {
    handleSaveWorkoutOnboarding({
      ...workoutOnboarding,
      gymSituation: workoutOnboarding.gymSituation === 'new' ? 'regular' : workoutOnboarding.gymSituation,
      currentSplit: recommendedSplit,
      dismissedSplitRecommendation: null
    }, true);
  };

  const handleRejectSplitRecommendation = (recommendedSplit) => {
    handleSaveWorkoutOnboarding({
      ...workoutOnboarding,
      dismissedSplitRecommendation: recommendedSplit
    }, false);
  };

  const handleUpdateWellness = (updates) => {
    const updated = workoutPlannerService.updateWellness(user?.uid, updates);
    setProgressWellness({ ...updated });
    if (user?.uid) firestoreService.saveUserSubDoc(user.uid, 'fitness', 'wellness', updated);
  };

  const handleAskCoach = async (e) => {
    e.preventDefault();
    if (!coachQuestion.trim() || isCoachLoading) return;
    const q = coachQuestion.trim();
    setCoachReplies(prev => [...prev, { role: 'user', text: q }]);
    setCoachQuestion('');
    setIsCoachLoading(true);
    try {
      const resp = await workoutPlannerService.askAiFitnessCoach({
        question: q,
        goal: activeGoal,
        diet: activeDietChoice,
        weightKg: userWeight,
        targetWeightKg,
        sleepHours: progressWellness.sleepHours,
        sorenessLevel: progressWellness.sorenessLevel
      });
      setCoachReplies(prev => [...prev, { role: 'ai', text: resp.reply, provider: resp.provider }]);
    } finally {
      setIsCoachLoading(false);
    }
  };

  const handleAddGrocery = (e) => {
    e.preventDefault();
    if (!newGroceryName.trim()) return;
    const updated = groceryPantryService.addGroceryItem(user?.uid, newGroceryName, newGroceryQty || '1 pack');
    setGroceryItems(updated);
    setNewGroceryName('');
    setNewGroceryQty('');
    if (user?.uid) firestoreService.saveUserSubDoc(user.uid, 'groceryList', 'items', { items: updated });
  };

  const handleToggleGrocery = (id) => {
    const updated = groceryPantryService.toggleGroceryItem(user?.uid, id);
    setGroceryItems(updated);
    if (user?.uid) firestoreService.saveUserSubDoc(user.uid, 'groceryList', 'items', { items: updated });
  };

  const handleDeleteGrocery = (id) => {
    const updated = groceryPantryService.deleteGroceryItem(user?.uid, id);
    setGroceryItems(updated);
    if (user?.uid) firestoreService.saveUserSubDoc(user.uid, 'groceryList', 'items', { items: updated });
  };

  const handleAutoGenerateGrocery = () => {
    const dayMeals = mealPlanWeek[selectedDay] || {};
    const updated = groceryPantryService.generateFromMealPlan(user?.uid, dayMeals);
    setGroceryItems([...updated]);
    if (user?.uid) firestoreService.saveUserSubDoc(user.uid, 'groceryList', 'items', { items: updated });
  };

  const handleExportGrocery = () => {
    const text = groceryPantryService.exportShoppingListText(groceryItems);
    navigator.clipboard?.writeText(text);
    setCopiedGroceryExport(true);
    setTimeout(() => setCopiedGroceryExport(false), 2500);
  };

  const handleAddPantry = (e) => {
    e.preventDefault();
    if (!newPantryName.trim()) return;
    const updated = groceryPantryService.addPantryItem(
      user?.uid,
      newPantryName,
      newPantryQty || 'In Stock',
      'In Stock',
      newPantryCategory,
      '',
      newPantryExpiry
    );
    setPantryItems(updated);
    setNewPantryName('');
    setNewPantryQty('');
    setNewPantryExpiry('');
    if (user?.uid) firestoreService.saveUserSubDoc(user.uid, 'pantry', 'items', { items: updated });
  };

  const handleFoodImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setScanPreviewUrl(reader.result);
    reader.readAsDataURL(file);
    setIsScanningFood(true);
    try {
      const res = await advancedFeaturesService.scanFoodImage({
        fileName: file.name,
        dishHint: scanHint,
        recipes
      });
      setCurrentScanResult(res);
    } finally {
      setIsScanningFood(false);
    }
  };

  const handleScanWithHint = async (e) => {
    e.preventDefault();
    if (!scanHint.trim()) return;
    setIsScanningFood(true);
    try {
      const res = await advancedFeaturesService.scanFoodImage({
        dishHint: scanHint,
        recipes
      });
      setCurrentScanResult(res);
    } finally {
      setIsScanningFood(false);
    }
  };

  const handleSaveScanResult = () => {
    if (!currentScanResult) return;
    const updated = advancedFeaturesService.saveScanResult(user?.uid, currentScanResult);
    setScanHistory(updated);
    if (user?.uid) firestoreService.saveUserSubDoc(user.uid, 'foodScans', 'history', { history: updated });
  };

  const handleDeletePantry = (id) => {
    const updated = groceryPantryService.deletePantryItem(user?.uid, id);
    setPantryItems(updated);
    if (user?.uid) firestoreService.saveUserSubDoc(user.uid, 'pantry', 'items', { items: updated });
  };

  const handleAddWater = () => {
    const updated = foodDiaryService.addWaterGlass(user?.uid);
    setWaterData({ ...updated });
    if (user?.uid) firestoreService.saveUserSubDoc(user.uid, 'waterIntake', 'today', updated);
  };

  const handleRemoveWater = () => {
    const updated = foodDiaryService.removeWaterGlass(user?.uid);
    setWaterData({ ...updated });
    if (user?.uid) firestoreService.saveUserSubDoc(user.uid, 'waterIntake', 'today', updated);
  };

  const handleSetWaterGoal = (glasses) => {
    const updated = foodDiaryService.setWaterGoal(user?.uid, glasses);
    setWaterData({ ...updated });
    if (user?.uid) firestoreService.saveUserSubDoc(user.uid, 'waterIntake', 'today', updated);
  };

  const handleAddDiaryEntry = (e) => {
    e.preventDefault();
    if (!newDiaryDish.trim()) return;
    const updated = foodDiaryService.logMeal(
      user?.uid,
      newDiaryMeal,
      newDiaryDish,
      newDiaryCal,
      newDiaryProtein,
      newDiaryCarbs,
      newDiaryFat,
      newDiaryFiber,
      parseFloat(newDiaryQty) || 1,
      newDiaryUnit || 'serving'
    );
    if (!updated) return;
    setFoodDiaryEntries(updated);
    setNewDiaryDish('');
    setNewDiaryQty('1');
    setNewDiaryUnit('serving');
    setNewDiaryCal('');
    setNewDiaryProtein('');
    setNewDiaryCarbs('');
    setNewDiaryFat('');
    setNewDiaryFiber('');
    if (user?.uid) firestoreService.saveUserSubDoc(user.uid, 'foodDiary', 'today', { entries: updated });
  };

  const handleUpdateDiaryEntryQty = (id, newQty) => {
    const updated = foodDiaryService.updateMealEntryQuantity(user?.uid, id, newQty);
    setFoodDiaryEntries(updated);
    if (user?.uid) firestoreService.saveUserSubDoc(user.uid, 'foodDiary', 'today', { entries: updated });
  };

  const handleDeleteDiaryEntry = (id) => {
    const updated = foodDiaryService.deleteMealEntry(user?.uid, id);
    setFoodDiaryEntries(updated);
    if (user?.uid) firestoreService.saveUserSubDoc(user.uid, 'foodDiary', 'today', { entries: updated });
  };

  const handleCreateRecipe = (e) => {
    e.preventDefault();
    if (!newRecipeTitle.trim()) return;

    const newDish = {
      id: `custom-${Date.now()}`,
      title: newRecipeTitle.trim(),
      category: newRecipeCategory,
      dietary: newRecipeDiet,
      cuisine: newRecipeCuisine,
      cook_time: parseInt(newRecipeTime) || 20,
      calories: 350,
      protein: '20g',
      rating: '5.0',
      description: newRecipeDesc.trim() || 'Delicious homemade recipe customized to personal taste.',
      image_url: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=400&q=80'
    };

    const updated = [newDish, ...myRecipesList];
    setMyRecipesList(updated);
    try {
      const customKey = user?.uid ? `user_custom_recipes_${user.uid}` : 'user_custom_recipes';
      localStorage.setItem(customKey, JSON.stringify(updated));
    } catch (_) {}
    if (user?.uid) {
      firestoreService.saveUserSubDoc(user.uid, 'customRecipes', 'list', { recipes: updated });
    }

    setNewRecipeTitle('');
    setNewRecipeDesc('');
    setIsAddingRecipe(false);
  };

  const handleUpdateMeal = (day, mealType, text) => {
    setMealPlanWeek(prev => {
      const nextPlan = {
        ...prev,
        [day]: {
          ...(prev[day] || {}),
          [mealType]: text
        }
      };
      try {
        const planKey = user?.uid ? `user_meal_planner_week_${user.uid}` : 'user_meal_planner_week';
        localStorage.setItem(planKey, JSON.stringify(nextPlan));
      } catch (_) {}
      if (user?.uid) {
        firestoreService.saveUserSubDoc(user.uid, 'mealPlans', 'weekly', { week: nextPlan, completed: completedMeals });
      }
      return nextPlan;
    });
  };

  // Modal editor state: null or section name ('fitnessLifestyle' | 'fitnessGoals' | 'foodPreferences' | 'dietNutrition' | 'mealPlan' | 'recipePreferences' | 'editProfile')
  const [editModal, setEditModal] = useState(null);

  // Profile data states (Dynamic per authenticated user, no hardcoded personal details)
  const [displayName, setDisplayName] = useState(user?.displayName || 'NutriNest Chef');
  const [email, setEmail] = useState(user?.email || '');
  const [avatarUrl, setAvatarUrl] = useState('https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80');
  const [memberSince, setMemberSince] = useState('Nov 2025');

  // Fitness Lifestyle
  const [gymStatus, setGymStatus] = useState('Yes, Regularly');
  const [activityLevel, setActivityLevel] = useState('Moderately Active');
  const [workoutDays, setWorkoutDays] = useState('4 Days/Week');
  const [preferredWorkout, setPreferredWorkout] = useState('Weight Training');
  const [workoutTime, setWorkoutTime] = useState('Morning');

  // Fitness Goals
  const [primaryGoal, setPrimaryGoal] = useState('Muscle Gain');
  const [secondaryGoals, setSecondaryGoals] = useState(['Improve Strength', 'Better Endurance']);

  // Body Information (Optional)
  const [age, setAge] = useState('');
  const [heightCm, setHeightCm] = useState('');
  const [weightKg, setWeightKg] = useState('');
  const [targetWeightKg, setTargetWeightKg] = useState('');
  const [gender, setGender] = useState('');

  // Food Preferences
  const [selectedAllergies, setSelectedAllergies] = useState(['Peanuts', 'Milk']);
  const [selectedDislikes, setSelectedDislikes] = useState(['Onion', 'Mushroom']);
  const [favoriteCuisines, setFavoriteCuisines] = useState(['Italian', 'Indian']);

  // Diet & Nutrition
  const [dietChoice, setDietChoice] = useState('High Protein Diet');
  const [spiceLevel, setSpiceLevel] = useState('Medium');
  const [nutritionFocus, setNutritionFocus] = useState(['High Protein', 'Low Carb']);

  // Meal Plan
  const [mealsIPlan, setMealsIPlan] = useState(['Breakfast', 'Lunch', 'Dinner']);

  // Recipe Preferences
  const [cookingTime, setCookingTime] = useState('15 – 30 mins');
  const [difficulty, setDifficulty] = useState('Easy – Medium');
  const [preferredDishes, setPreferredDishes] = useState('Pizza, Pasta, Salads');

  const [isSaving, setIsSaving] = useState(false);

  // Sync all user sub-collections & community posts from Firebase Cloud Firestore on login
  useEffect(() => {
    let isMounted = true;
    firestoreService.getCommunityPostsFromFirestore().then(posts => {
      if (isMounted && Array.isArray(posts) && posts.length > 0) {
        setCommunityPosts(posts);
        try { localStorage.setItem('recipehub_community_posts', JSON.stringify(posts)); } catch (_) {}
      }
    });

    if (authLoading || !user?.uid) return () => { isMounted = false; };

    // Immediately re-hydrate UID-scoped local caches when user UID becomes available after refresh
    setWorkoutTracker(workoutPlannerService.getWorkoutTracker(user.uid));
    setWorkoutOnboarding(workoutPlannerService.getOnboardingConfig(user.uid));
    setProgressWellness(workoutPlannerService.getProgressAndWellness(user.uid, userWeight));
    setGroceryItems(groceryPantryService.getGroceryList(user.uid));
    setPantryItems(groceryPantryService.getPantryItems(user.uid));
    setBudgetConfig(groceryPantryService.getBudgetConfig(user.uid));
    setWaterData(foodDiaryService.getWaterIntake(user.uid));
    setFoodDiaryEntries(foodDiaryService.getFoodDiary(user.uid));
    setScanHistory(advancedFeaturesService.getScanHistory(user.uid));
    setNotifPrefs(advancedFeaturesService.getNotificationPrefs(user.uid));
    setWearableState(advancedFeaturesService.getWearableState(user.uid));

    setIsCloudSyncing(true);
    firestoreService.loadAllUserSubData(user.uid).then(cloud => {
      if (!isMounted) return;
      setIsCloudSyncing(false);
      if (!cloud) return;

      if (cloud.mealPlans?.week) {
        setMealPlanWeek(cloud.mealPlans.week);
        try { localStorage.setItem(`user_meal_planner_week_${user.uid}`, JSON.stringify(cloud.mealPlans.week)); } catch (_) {}
      }
      if (cloud.mealPlans?.completed) {
        setCompletedMeals(cloud.mealPlans.completed);
        try { localStorage.setItem(`user_completed_meals_${user.uid}`, JSON.stringify(cloud.mealPlans.completed)); } catch (_) {}
      }
      if (cloud.workoutLogs) {
        const mergedTracker = {
          ...workoutPlannerService.getWorkoutTracker(user.uid),
          ...cloud.workoutLogs,
          completedDays: workoutPlannerService.normalizeCompletedDays(cloud.workoutLogs.completedDays)
        };
        setWorkoutTracker(mergedTracker);
        workoutPlannerService.saveWorkoutTracker(user.uid, mergedTracker);
      }
      if (cloud.fitness?.weightHistory) {
        setProgressWellness(cloud.fitness);
        workoutPlannerService.updateWellness(user.uid, cloud.fitness);
      }
      if (Array.isArray(cloud.groceryList?.items)) {
        setGroceryItems(cloud.groceryList.items);
        try { localStorage.setItem(`user_grocery_${user.uid}`, JSON.stringify(cloud.groceryList.items)); } catch (_) {}
      }
      if (Array.isArray(cloud.pantry?.items)) {
        setPantryItems(cloud.pantry.items);
        try { localStorage.setItem(`user_pantry_${user.uid}`, JSON.stringify(cloud.pantry.items)); } catch (_) {}
      }
      if (cloud.groceryBudget?.weeklyBudget) {
        setBudgetConfig(cloud.groceryBudget);
        try { localStorage.setItem(`user_grocery_budget_${user.uid}`, JSON.stringify(cloud.groceryBudget)); } catch (_) {}
      }
      if (cloud.waterIntake?.volumeMl !== undefined) {
        setWaterData(cloud.waterIntake);
        const d = new Date();
        const today = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
        try { localStorage.setItem(`user_water_${user.uid}_${today}`, JSON.stringify(cloud.waterIntake)); } catch (_) {}
      }
      if (Array.isArray(cloud.foodDiary?.entries)) {
        setFoodDiaryEntries(cloud.foodDiary.entries);
        const d = new Date();
        const today = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
        try { localStorage.setItem(`user_food_diary_${user.uid}_${today}`, JSON.stringify(cloud.foodDiary.entries)); } catch (_) {}
      }
      if (Array.isArray(cloud.foodScans?.history)) setScanHistory(cloud.foodScans.history);
      if (cloud.notifications?.mealReminders !== undefined) setNotifPrefs(cloud.notifications);
      if (cloud.wearables?.supportedPlatforms) setWearableState(cloud.wearables);
      if (cloud.aiWorkouts?.routine) setCustomAiRoutine(cloud.aiWorkouts.routine);
      if (cloud.workoutOnboarding?.completed !== undefined) {
        const mergedOnb = workoutPlannerService.saveOnboardingConfig(user.uid, cloud.workoutOnboarding);
        setWorkoutOnboarding(mergedOnb);
      }
      if (Array.isArray(cloud.customRecipes?.recipes)) {
        setMyRecipesList(cloud.customRecipes.recipes);
        try { localStorage.setItem(`user_custom_recipes_${user.uid}`, JSON.stringify(cloud.customRecipes.recipes)); } catch (_) {}
      }
      if (cloud.streak?.streakData) {
        try { localStorage.setItem(`nutrinest_streak_${user.uid}`, JSON.stringify(cloud.streak.streakData)); } catch (_) {}
      }
      if (Array.isArray(cloud.streak?.tasks)) {
        const today = new Date().toISOString().split('T')[0];
        try { localStorage.setItem(`nutrinest_tasks_${user.uid}_${today}`, JSON.stringify(cloud.streak.tasks)); } catch (_) {}
      }
    }).catch((err) => {
      if (isMounted) {
        setIsCloudSyncing(false);
        setSyncError(err?.message || 'Unable to sync with Firebase Cloud Firestore.');
      }
    });

    // Real-time Firestore listeners (auto-cleaned up on unmount or user switch)
    const unsubWorkout = firestoreService.subscribeUserSubDoc(user.uid, 'workoutLogs', 'tracker', (data) => {
      if (isMounted && data) {
        const merged = {
          ...workoutPlannerService.getWorkoutTracker(user.uid),
          ...data,
          completedDays: workoutPlannerService.normalizeCompletedDays(data.completedDays)
        };
        setWorkoutTracker(merged);
        workoutPlannerService.saveWorkoutTracker(user.uid, merged);
      }
    });
    const unsubWater = firestoreService.subscribeUserSubDoc(user.uid, 'waterIntake', 'today', (data) => {
      if (isMounted && data.volumeMl !== undefined) {
        setWaterData(data);
        const d = new Date();
        const today = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
        try { localStorage.setItem(`user_water_${user.uid}_${today}`, JSON.stringify(data)); } catch (_) {}
      }
    });
    const unsubDiary = firestoreService.subscribeUserSubDoc(user.uid, 'foodDiary', 'today', (data) => {
      if (isMounted && Array.isArray(data.entries)) {
        setFoodDiaryEntries(data.entries);
        const d = new Date();
        const today = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
        try { localStorage.setItem(`user_food_diary_${user.uid}_${today}`, JSON.stringify(data.entries)); } catch (_) {}
      }
    });

    return () => {
      isMounted = false;
      unsubWorkout();
      unsubWater();
      unsubDiary();
    };
  }, [user?.uid, authLoading]);

  // Sync with stored user profile
  useEffect(() => {
    if (profile) {
      setDisplayName(profile.displayName || user?.displayName || 'NutriNest Chef');
      setEmail(profile.email || user?.email || '');
      if (profile.avatarUrl) setAvatarUrl(profile.avatarUrl);
      if (profile.gymStatus) setGymStatus(profile.gymStatus);
      if (profile.activityLevel) setActivityLevel(profile.activityLevel);
      if (profile.workoutDays) setWorkoutDays(profile.workoutDays);
      if (profile.preferredWorkout) setPreferredWorkout(profile.preferredWorkout);
      if (profile.workoutTime) setWorkoutTime(profile.workoutTime);
      if (profile.fitnessGoal) setPrimaryGoal(profile.fitnessGoal);
      if (profile.secondaryGoals) setSecondaryGoals(profile.secondaryGoals);
      if (profile.age) setAge(profile.age);
      if (profile.heightCm) setHeightCm(profile.heightCm);
      if (profile.weightKg) setWeightKg(profile.weightKg);
      if (profile.targetWeightKg) setTargetWeightKg(profile.targetWeightKg);
      if (profile.gender) setGender(profile.gender);
      if (profile.selectedAllergies) setSelectedAllergies(profile.selectedAllergies);
      if (profile.selectedDislikes) setSelectedDislikes(profile.selectedDislikes);
      if (profile.favoriteCuisines) setFavoriteCuisines(profile.favoriteCuisines);
      if (profile.dietPlan || profile.dietary) setDietChoice(profile.dietPlan || profile.dietary || 'High Protein Diet');
      if (profile.spiceLevel) setSpiceLevel(profile.spiceLevel);
      if (profile.nutritionPriorities) setNutritionFocus(profile.nutritionPriorities);
      if (profile.mealTypes) setMealsIPlan(profile.mealTypes);
      if (profile.cookTimePref) setCookingTime(profile.cookTimePref);
      if (profile.cookingLevel) setDifficulty(profile.cookingLevel);
      if (profile.preferredDishes) setPreferredDishes(profile.preferredDishes);
    } else if (user) {
      setDisplayName(user.displayName || 'NutriNest Chef');
      setEmail(user.email || '');
    }
  }, [profile, user]);

  const handleSaveAll = async (updates = {}) => {
    setIsSaving(true);
    try {
      const merged = {
        displayName,
        email,
        avatarUrl,
        gymStatus,
        activityLevel,
        workoutDays,
        preferredWorkout,
        workoutTime,
        fitnessGoal: primaryGoal,
        secondaryGoals,
        age,
        heightCm,
        weightKg,
        targetWeightKg,
        gender,
        selectedAllergies,
        selectedDislikes,
        favoriteCuisines,
        dietPlan: dietChoice,
        dietary: (dietChoice.toLowerCase().includes('non-veg') || dietChoice.toLowerCase().includes('chicken') || dietChoice.toLowerCase().includes('fish') || dietChoice.toLowerCase().includes('pescatarian'))
          ? 'Non-Vegetarian'
          : (dietChoice.toLowerCase().includes('vegan')
            ? 'Vegan'
            : (dietChoice.toLowerCase().includes('jain')
              ? 'Jain'
              : (dietChoice.toLowerCase().includes('swaminarayan')
                ? 'Swaminarayan'
                : (dietChoice.toLowerCase().includes('veg')
                  ? 'Vegetarian'
                  : 'All')))),
        spiceLevel,
        nutritionPriorities: nutritionFocus,
        mealTypes: mealsIPlan,
        cookTimePref: cookingTime,
        cookingLevel: difficulty,
        preferredDishes,
        ...updates
      };
      await updateProfile(merged);
    } catch (e) {
      console.error(e);
    } finally {
      setIsSaving(false);
      setEditModal(null);
    }
  };

  const toggleItem = (list, setList, item) => {
    if (list.includes(item)) {
      setList(list.filter(x => x !== item));
    } else {
      setList([...list, item]);
    }
  };

  // Dynamic Search-Intent Intelligence: If user searched for specific diet/fitness goals, adapt real-time
  const searchIntent = calorieCalculatorService.detectSearchDietaryIntent(searchQuery);
  const activeDietChoice = searchIntent?.detectedDiet || dietChoice;
  const activeGoal = searchIntent?.detectedGoal || primaryGoal;

  // Personalized meals dynamically calculated using the fitness recommendation engine
  const personalizedMeals = fitnessRecommendationService.getPersonalizedMeals(recipes, {
    selectedAllergies,
    selectedDislikes,
    dietary: activeDietChoice,
    fitnessGoal: activeGoal,
    dietPlan: activeDietChoice,
    nutritionPriorities: nutritionFocus,
    favoriteCuisines
  }).slice(0, 4);

  // Dynamic Calorie & Macro Target Calculations based on Body Metrics & Fitness Goal
  const userWeight = parseFloat(weightKg) || 70;
  const userHeight = parseFloat(heightCm) || 172;
  const userAge = parseFloat(age) || 24;
  const userGender = gender || 'male';

  const userBmr = calorieCalculatorService.calculateBMR(userWeight, userHeight, userAge, userGender);
  const userTdee = calorieCalculatorService.calculateTDEE(userBmr, activityLevel);
  const baseTargetCalories = calorieCalculatorService.calculateTargetCalories(userTdee, activeGoal, userGender);
  const targetCalories = baseTargetCalories + (searchIntent?.calorieModifier || 0);
  const targetMacros = calorieCalculatorService.calculateMacros(targetCalories, userWeight, activeGoal);
  const missingProfileFields = calorieCalculatorService.getMissingProfileFields(profile);

  // Calorie & Diet Target Matched Dishes (Weight, Height, Age, Fitness Goal personalized)
  const calorieMatchedDishes = calorieCalculatorService.getCalorieMatchedDishes(recipes, targetCalories, activeGoal, {
    selectedAllergies,
    selectedDislikes,
    dietary: activeDietChoice
  }).slice(0, 4);

  // Daily Meal Schedule: Morning (Breakfast), Lunch, and Dinner personalized dishes
  const dailyTimingMeals = calorieCalculatorService.getDailyTimingMealPlan(recipes, targetCalories, activeGoal, {
    selectedAllergies,
    selectedDislikes,
    dietary: activeDietChoice
  });

  // Dynamic Workout & Muscle Training Plan (Diet, Onboarding & Fitness Goal Synchronized)
  const defaultRoutine = workoutPlannerService.getWeeklyWorkoutRoutine(
    activeGoal,
    activeDietChoice,
    workoutDays,
    preferredWorkout,
    workoutOnboarding,
    { ...profile, dietPlan: activeDietChoice, selectedAllergies, selectedDislikes },
    workoutTracker,
    progressWellness
  );
  const splitProgression = workoutPlannerService.evaluateSplitProgression(
    workoutOnboarding,
    workoutTracker,
    progressWellness
  );
  const [customAiRoutine, setCustomAiRoutine] = useState(null);
  const [isGeneratingAiWorkout, setIsGeneratingAiWorkout] = useState(false);
  const [aiWorkoutProvider, setAiWorkoutProvider] = useState(null);

  const workoutRoutine = customAiRoutine || defaultRoutine;

  const handleGenerateAiWorkout = async () => {
    setIsGeneratingAiWorkout(true);
    try {
      const result = await workoutPlannerService.generateAiWorkoutPlan({
        goal: activeGoal,
        diet: activeDietChoice,
        workoutDays,
        preferredWorkout,
        weightKg: userWeight,
        heightCm: userHeight,
        onboarding: workoutOnboarding,
        profile: { ...profile, dietPlan: activeDietChoice, selectedAllergies, selectedDislikes },
        tracker: workoutTracker,
        wellness: progressWellness
      });
      if (result?.routine) {
        setCustomAiRoutine(result.routine);
        setAiWorkoutProvider(result.provider);
        if (user?.uid) {
          firestoreService.saveUserSubDoc(user.uid, 'aiWorkouts', 'latest', { routine: result.routine, provider: result.provider });
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsGeneratingAiWorkout(false);
    }
  };

  // Rustic Tomato Design System Tokens (High-Contrast Text)
  const colors = isDark ? {
    bg: '#041A26',
    card: '#092433',
    cardBorder: '#7B9DA5',
    text: '#FFFFFF',
    secondaryText: '#C2D4D3',
    primary: '#EAA52C',
    primaryHover: '#EAA52C',
    accent: '#EAA52C',
    innerCard: '#2E1B12',
    pillSelected: '#EAA52C',
    pillBg: 'rgba(217, 138, 98, 0.16)',
    activeSidebar: '#EAA52C',
    bannerGradient: 'linear-gradient(90deg, #EAA52C 0%, #7B9DA5 100%)'
  } : {
    bg: '#EDF3F3',
    card: '#FFFFFF',
    cardBorder: '#C2D4D3',
    text: '#041A26',
    secondaryText: '#1A3544',
    primary: '#EAA52C',
    primaryHover: '#7B9DA5',
    accent: '#041A26',
    innerCard: '#E3ECEC',
    pillSelected: '#EAA52C',
    pillBg: '#C2D4D3',
    activeSidebar: '#EAA52C',
    bannerGradient: 'linear-gradient(90deg, #EAA52C 0%, #7B9DA5 100%)'
  };

  const sectionCtx = {
    activeDietChoice,
    activeGoal,
    activityLevel,
    avatarUrl,
    budgetConfig,
    calorieMatchedDishes,
    coachQuestion,
    coachReplies,
    colors,
    communityPosts,
    completedMeals,
    cookedRecipes,
    cookingTime,
    copiedGroceryExport,
    currentScanResult,
    dailyTimingMeals,
    dietChoice,
    difficulty,
    displayName,
    email,
    exerciseWeights,
    favoriteCuisines,
    favorites,
    foodDiaryEntries,
    groceryItems,
    gymStatus,
    handleAcceptSplitRecommendation,
    handleAddDiaryEntry,
    handleLogExercisePerformance,
    handleRejectSplitRecommendation,
    handleSaveSessionNote,
    handleSaveWorkoutOnboarding,
    handleSelectAlternative,
    handleToggleSet,
    selectedWorkoutDay,
    setSelectedWorkoutDay,
    splitProgression,
    workoutOnboarding,
    handleAddGrocery,
    handleAddPantry,
    handleAddWater,
    handleAskCoach,
    handleAutoGenerateGrocery,
    handleCompleteWorkoutDay,
    handleDeleteDiaryEntry,
    handleDeleteGrocery,
    handleDeletePantry,
    handleExportGrocery,
    handleFoodImageUpload,
    handleGenerateAiWorkout,
    handleLogWeight,
    handleRemoveWater,
    handleSaveAll,
    handleSaveScanResult,
    handleScanWithHint,
    handleSetWaterGoal,
    handleToggleExercise,
    handleToggleGrocery,
    handleToggleMealDone,
    handleUpdateDiaryEntryQty,
    handleUpdateMeal,
    missingProfileFields,
    newDiaryQty,
    newDiaryUnit,
    setNewDiaryQty,
    setNewDiaryUnit,
    handleUpdateWellness,
    isCoachLoading,
    isDark,
    isGeneratingAiWorkout,
    isScanningFood,
    libraryFilter,
    logout,
    mealPlanWeek,
    mealsIPlan,
    memberSince,
    navigateToHome,
    newDiaryCal,
    newDiaryCarbs,
    newDiaryDish,
    newDiaryMeal,
    newDiaryProtein,
    newGroceryName,
    newGroceryQty,
    newPantryCategory,
    newPantryExpiry,
    newPantryName,
    newPantryQty,
    newPostTitle,
    newWeightInput,
    notifPrefs,
    nutritionFocus,
    pantryItems,
    pantrySearch,
    personalizedMeals,
    preferredDishes,
    primaryGoal,
    profile,
    profileCompletion,
    progressWellness,
    recipes,
    scanHint,
    scanHistory,
    scanPreviewUrl,
    searchIntent,
    searchQuery,
    secondaryGoals,
    selectedAllergies,
    selectedDay,
    selectedDislikes,
    setAvatarUrl,
    setBudgetConfig,
    setCoachQuestion,
    setCommunityPosts,
    setDisplayName,
    setEditModal,
    setEmail,
    setExerciseWeights,
    setGroceryItems,
    setLibraryFilter,
    setNewDiaryCal,
    setNewDiaryCarbs,
    setNewDiaryDish,
    setNewDiaryMeal,
    setNewDiaryProtein,
    setNewGroceryName,
    setNewGroceryQty,
    setNewPantryCategory,
    setNewPantryExpiry,
    setNewPantryName,
    setNewPantryQty,
    setNewPostTitle,
    setNewWeightInput,
    setNotifPrefs,
    setPantryItems,
    setPantrySearch,
    setScanHint,
    setSelectedDay,
    setSelectedRecipe,
    setSidebarSection,
    setWearableState,
    setWorkoutSubTab,
    spiceLevel,
    targetCalories,
    targetMacros,
    targetWeightKg,
    user,
    userAge,
    userHeight,
    userWeight,
    waterData,
    wearableState,
    weightKg,
    workoutDays,
    workoutRoutine,
    workoutSubTab,
    workoutTracker
  };

  const PAGE_THEMES = {
    workout: {
      img: '/images/gym-bg.jpg',
      overlay: 'bg-[#EDF3F3]/72 dark:bg-[#160B09]/76',
    },
    diary: {
      img: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=1800&q=80',
      overlay: 'bg-[#F4F5EF]/76 dark:bg-[#111914]/78',
    },
    planner: {
      img: 'https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=1800&q=80',
      overlay: 'bg-[#EDF3F3]/76 dark:bg-[#1A0E0B]/76',
    },
    grocery: {
      img: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1800&q=80',
      overlay: 'bg-[#F5F2EB]/76 dark:bg-[#141712]/78',
    },
    scanner: {
      img: 'https://images.unsplash.com/photo-1556910103-1c02745aae4d?auto=format&fit=crop&w=1800&q=80',
      overlay: 'bg-[#EDF3F3]/76 dark:bg-[#180E0C]/78',
    },
    community: {
      img: 'https://images.unsplash.com/photo-1528605248644-14dd04022da1?auto=format&fit=crop&w=1800&q=80',
      overlay: 'bg-[#F6F0EA]/76 dark:bg-[#1C100D]/76',
    },
    notifications: {
      img: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=1800&q=80',
      overlay: 'bg-[#F2F4F6]/76 dark:bg-[#12161A]/78',
    },
    profile: {
      img: 'https://images.unsplash.com/photo-1495195134817-aeb325a55b65?auto=format&fit=crop&w=1800&q=80',
      overlay: 'bg-[#EDF3F3]/76 dark:bg-[#041A26]/76',
    },
    settings: {
      img: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1800&q=80',
      overlay: 'bg-[#F5F1EC]/76 dark:bg-[#171110]/78',
    },
  };

  const activeTheme = PAGE_THEMES[sidebarSection] || PAGE_THEMES.profile;

  return (
    <div 
      className="relative isolate min-h-screen py-6 sm:py-8 px-3 sm:px-6 lg:px-8 transition-colors duration-200 overflow-x-hidden"
      style={{
        backgroundColor: 'transparent',
        color: colors.text
      }}
    >
      {/* Full-Page Blurred Themed Background (applies to all non-Home pages) */}
      <div
        aria-hidden="true"
        className="fixed inset-0 z-0 pointer-events-none overflow-hidden"
      >
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat blur-[5px] scale-105 transition-all duration-500"
          style={{ backgroundImage: `url('${activeTheme.img}')` }}
        />
        <div className={`absolute inset-0 ${activeTheme.overlay} transition-colors duration-200`} />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto">

        {/* Top Breadcrumb & Back action */}
        <div className="flex items-center justify-between gap-3 pb-4 mb-6 border-b" style={{ borderColor: colors.cardBorder }}>
          <button
            type="button"
            onClick={() => navigateToHome('/')}
            className="flex items-center gap-2 text-xs font-semibold px-3.5 py-2 rounded-xl border transition-colors bg-[#EAA52C] hover:bg-[#7B9DA5] border-[#EAA52C] text-white shadow-sm"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Home</span>
          </button>
          {(authLoading || isCloudSyncing) && (
            <span className="text-xs font-semibold" style={{ color: colors.secondaryText }}>
              Syncing your Firebase data...
            </span>
          )}
        </div>

        {syncError && (
          <div className="mb-4 flex items-center justify-between gap-3 rounded-xl border border-[#EAA52C] bg-[#EAA52C]/15 px-4 py-2.5 text-xs">
            <span>{syncError}</span>
            <button type="button" onClick={() => setSyncError('')} className="font-bold underline">Dismiss</button>
          </div>
        )}

        {/* FULL-WIDTH MAIN WORKSPACE (Single Sidebar from App.jsx) */}
        <div className="space-y-6 profile-glass-scope">

            {/* Dedicated Glass Hero Section for Sub-Pages without their own Hero */}
            {(() => {
              const PAGE_HEROES = {
                grocery: {
                  eyebrow: 'Kitchen & Inventory',
                  title: 'Smart Grocery & Pantry',
                  subtitle: 'Organize your weekly shopping list, track pantry stock & expiry alerts, and discover safe recipes from what you already have.',
                  icon: ShoppingBag,
                  stats: [
                    { label: 'Shopping List', value: `${groceryItems.length} items` },
                    { label: 'Pantry Stock', value: `${pantryItems.length} items` },
                    { label: 'Weekly Budget', value: `₹${budgetConfig?.weeklyBudget || 1500}` },
                  ],
                },
                diary: {
                  eyebrow: 'Daily Hydration & Macros',
                  title: 'Nutrition & Food Diary',
                  subtitle: 'Log your daily meals, monitor calorie & macro targets, and keep your hydration streak on track.',
                  icon: Droplets,
                  stats: [
                    { label: 'Calorie Target', value: `${targetCalories} kcal` },
                    { label: 'Meals Logged', value: `${foodDiaryEntries.length} entries` },
                    { label: 'Water Intake', value: `${waterData?.glasses || 0}/${waterData?.targetGlasses || 8} glasses` },
                  ],
                },
                planner: {
                  eyebrow: '7-Day Meal Schedule',
                  title: 'Weekly Meal Planner',
                  subtitle: 'Plan breakfast, lunch, dinner and snacks for every day of the week and auto-generate your grocery list in one click.',
                  icon: Calendar,
                  stats: [
                    { label: 'Selected Day', value: selectedDay },
                    { label: 'Diet Focus', value: activeDietChoice },
                    { label: 'Daily Target', value: `${targetCalories} kcal` },
                  ],
                },
                scanner: {
                  eyebrow: 'AI Vision Kitchen',
                  title: 'AI Food Scanner & Chef',
                  subtitle: 'Upload any dish photo or describe your meal to estimate calories, protein, carbs and nutrition insights instantly.',
                  icon: Camera,
                  stats: [
                    { label: 'Saved Scans', value: `${scanHistory.length} scans` },
                    { label: 'Diet Mode', value: activeDietChoice },
                    { label: 'Target', value: `${targetCalories} kcal` },
                  ],
                },
                community: {
                  eyebrow: 'Challenges & Sharing',
                  title: 'NutriNest Community',
                  subtitle: 'Join weekly healthy cooking challenges, unlock culinary badges, and share your favorite dishes with fellow home cooks.',
                  icon: Users,
                  stats: [
                    { label: 'Community Posts', value: `${communityPosts.length} shared` },
                    { label: 'Goal', value: activeGoal },
                    { label: 'Cooked Recipes', value: `${cookedRecipes?.length || 0}` },
                  ],
                },
                notifications: {
                  eyebrow: 'Reminders & Sync',
                  title: 'Alerts & Wearables',
                  subtitle: 'Stay on top of meal reminders, hydration nudges, pantry expiry alerts and connected fitness wearable sync.',
                  icon: Bell,
                  stats: [
                    { label: 'Pantry Items', value: `${pantryItems.length} tracked` },
                    { label: 'Water Goal', value: `${waterData?.targetGlasses || 8} glasses` },
                    { label: 'Active Plan', value: selectedDay },
                  ],
                },
                settings: {
                  eyebrow: 'Account & Preferences',
                  title: 'Settings & Privacy',
                  subtitle: 'Manage your account preferences, data export, privacy controls and community moderation settings.',
                  icon: Settings,
                  stats: [
                    { label: 'Profile Status', value: `${profileCompletion}% complete` },
                    { label: 'Diet', value: activeDietChoice },
                    { label: 'Goal', value: activeGoal },
                  ],
                },
              };

              const hero = PAGE_HEROES[sidebarSection];
              if (!hero) return null;
              const HeroIcon = hero.icon;

              return (
                <section className="workout-glass relative overflow-hidden rounded-3xl border p-7 sm:p-10 lg:p-12 min-h-[230px] sm:min-h-[260px] flex flex-col justify-center">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-br from-[#EAA52C]/10 via-transparent to-[#EAA52C]/10"
                  />
                  <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-7">
                    <div className="space-y-3.5 max-w-2xl">
                      <span
                        className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.2em] px-3.5 py-1.5 rounded-full border"
                        style={{
                          borderColor: colors.cardBorder,
                          color: colors.accent,
                          backgroundColor: isDark ? 'rgba(217,138,98,0.14)' : 'rgba(185,74,52,0.09)',
                        }}
                      >
                        <HeroIcon className="w-4 h-4" />
                        {hero.eyebrow}
                      </span>

                      <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight leading-[1.1]" style={{ color: colors.text }}>
                        {hero.title}
                      </h1>

                      <p className="text-sm sm:text-base leading-relaxed" style={{ color: colors.secondaryText }}>
                        {hero.subtitle}
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 w-full lg:w-auto shrink-0">
                      {hero.stats.map((st) => (
                        <div key={st.label} className="workout-glass-soft rounded-2xl border px-4 py-4 sm:px-5 sm:py-4 text-left min-w-0">
                          <p className="text-[11px] font-bold uppercase tracking-wider truncate" style={{ color: colors.secondaryText }}>
                            {st.label}
                          </p>
                          <p className="text-base sm:text-lg font-extrabold mt-1.5 truncate" style={{ color: colors.text }}>
                            {st.value}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                </section>
              );
            })()}

            {sidebarSection === 'profile' && <ProfileOverviewSection ctx={sectionCtx} />}
            {sidebarSection === 'workout' && <WorkoutSection ctx={sectionCtx} />}
            {sidebarSection === 'planner' && <MealPlannerSection ctx={sectionCtx} />}
            {sidebarSection === 'grocery' && <GroceryPantrySection ctx={sectionCtx} />}
            {sidebarSection === 'diary' && <NutritionDiarySection ctx={sectionCtx} />}
            {sidebarSection === 'scanner' && <AiScannerSection ctx={sectionCtx} />}
            {sidebarSection === 'community' && <CommunitySection ctx={sectionCtx} />}
            {sidebarSection === 'notifications' && <NotificationsSection ctx={sectionCtx} />}
            {sidebarSection === 'settings' && <SettingsSection ctx={sectionCtx} />}
        </div>

      </div>

      {/* ============================================================== */}
      {/* INTERACTIVE EDIT MODAL (Pops up when clicking "Edit" on any section) */}
      {/* ============================================================== */}
      {editModal && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/70 backdrop-blur-sm animate-fade-in"
          onClick={() => setEditModal(null)}
        >
          <div 
            className="relative w-full max-w-lg rounded-2xl border shadow-2xl overflow-hidden p-6 max-h-[85vh] overflow-y-auto no-scrollbar"
            style={{ backgroundColor: colors.card, borderColor: colors.cardBorder, color: colors.text }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-3 border-b mb-4" style={{ borderColor: colors.cardBorder }}>
              <h3 className="font-display font-black text-lg tracking-tight">
                {editModal === 'fitnessLifestyle' && 'Edit Fitness Lifestyle'}
                {editModal === 'fitnessGoals' && 'Edit Fitness & Body Goals'}
                {editModal === 'foodPreferences' && 'Edit Food Preferences & Allergies'}
                {editModal === 'dietNutrition' && 'Edit Diet & Nutrition'}
                {editModal === 'mealPlan' && 'Edit Meal Planning'}
                {editModal === 'recipePreferences' && 'Edit Recipe Preferences'}
                {editModal === 'editProfile' && 'Edit Profile Information'}
              </h3>
              <button 
                onClick={() => setEditModal(null)}
                className="p-1.5 rounded-full hover:bg-neutral-200 dark:hover:bg-white/10"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Content Sections */}
            <div className="space-y-4">
              
              {/* 1. Fitness Lifestyle Modal */}
              {editModal === 'fitnessLifestyle' && (
                <div className="space-y-3.5">
                  <div>
                    <label className="text-xs font-bold block mb-1">Do you go to the gym?</label>
                    <div className="grid grid-cols-2 gap-2">
                      {GYM_STATUS_OPTIONS.map(opt => (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => setGymStatus(opt)}
                          className={`p-2.5 rounded-xl text-xs font-semibold border transition-all text-left ${
                            gymStatus === opt ? 'bg-[#EAA52C] text-[#041A26] border-transparent' : 'border-neutral-200 dark:border-white/10'
                          }`}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-bold block mb-1">Activity Level</label>
                    <select
                      value={activityLevel}
                      onChange={(e) => setActivityLevel(e.target.value)}
                      className="w-full p-2.5 rounded-xl text-xs border focus:outline-none"
                      style={{ backgroundColor: colors.innerCard, borderColor: colors.cardBorder, color: colors.text }}
                    >
                      {ACTIVITY_LEVEL_OPTIONS.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-bold block mb-1">Workout Days Per Week</label>
                    <select
                      value={workoutDays}
                      onChange={(e) => setWorkoutDays(e.target.value)}
                      className="w-full p-2.5 rounded-xl text-xs border focus:outline-none"
                      style={{ backgroundColor: colors.innerCard, borderColor: colors.cardBorder, color: colors.text }}
                    >
                      {WORKOUT_DAYS_OPTIONS.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                    </select>
                  </div>
                </div>
              )}

              {/* 2. Fitness Goals & Optional Body Info */}
              {editModal === 'fitnessGoals' && (
                <div className="space-y-3.5">
                  <div>
                    <label className="text-xs font-bold block mb-1">Primary Fitness Goal</label>
                    <select
                      value={primaryGoal}
                      onChange={(e) => setPrimaryGoal(e.target.value)}
                      className="w-full p-2.5 rounded-xl text-xs border focus:outline-none"
                      style={{ backgroundColor: colors.innerCard, borderColor: colors.cardBorder, color: colors.text }}
                    >
                      {FITNESS_GOALS_OPTIONS.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-bold block mb-1">Secondary Goals (Multiple)</label>
                    <div className="flex flex-wrap gap-1.5">
                      {FITNESS_GOALS_OPTIONS.filter(g => g !== primaryGoal).map(opt => {
                        const isSelected = secondaryGoals.includes(opt);
                        return (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => toggleItem(secondaryGoals, setSecondaryGoals, opt)}
                            className={`px-3 py-1 rounded-full text-xs font-bold border ${
                              isSelected ? 'bg-[#EAA52C] text-[#041A26] border-transparent' : 'border-neutral-200 dark:border-white/10'
                            }`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="pt-2 border-t" style={{ borderColor: colors.cardBorder }}>
                    <p className="text-xs font-bold mb-2">Body Information (Optional)</p>
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <input 
                        type="number" 
                        placeholder="Age" 
                        value={age} 
                        onChange={e => setAge(e.target.value)}
                        className="p-2 rounded-xl border focus:outline-none"
                        style={{ backgroundColor: colors.innerCard, borderColor: colors.cardBorder, color: colors.text }}
                      />
                      <input 
                        type="number" 
                        placeholder="Height (cm)" 
                        value={heightCm} 
                        onChange={e => setHeightCm(e.target.value)}
                        className="p-2 rounded-xl border focus:outline-none"
                        style={{ backgroundColor: colors.innerCard, borderColor: colors.cardBorder, color: colors.text }}
                      />
                      <input 
                        type="number" 
                        placeholder="Current Weight (kg)" 
                        value={weightKg} 
                        onChange={e => setWeightKg(e.target.value)}
                        className="p-2 rounded-xl border focus:outline-none"
                        style={{ backgroundColor: colors.innerCard, borderColor: colors.cardBorder, color: colors.text }}
                      />
                      <input 
                        type="number" 
                        placeholder="Target Weight (kg)" 
                        value={targetWeightKg} 
                        onChange={e => setTargetWeightKg(e.target.value)}
                        className="p-2 rounded-xl border focus:outline-none"
                        style={{ backgroundColor: colors.innerCard, borderColor: colors.cardBorder, color: colors.text }}
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* 3. Food Preferences & Allergies */}
              {editModal === 'foodPreferences' && (
                <div className="space-y-3.5">
                  <div>
                    <label className="text-xs font-bold block mb-1">Known Allergies (Strictly Excluded)</label>
                    <div className="flex flex-wrap gap-1.5">
                      {ALLERGIES_LIST.map(a => {
                        const isSelected = selectedAllergies.includes(a);
                        return (
                          <button
                            key={a}
                            type="button"
                            onClick={() => toggleItem(selectedAllergies, setSelectedAllergies, a)}
                            className={`px-3 py-1 rounded-full text-xs font-bold border ${
                              isSelected ? 'bg-[#EAA52C] text-[#041A26] border-transparent' : 'border-neutral-200 dark:border-white/10'
                            }`}
                          >
                            {a}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-bold block mb-1">Disliked Ingredients</label>
                    <div className="flex flex-wrap gap-1.5">
                      {DISLIKES_LIST.map(d => {
                        const isSelected = selectedDislikes.includes(d);
                        return (
                          <button
                            key={d}
                            type="button"
                            onClick={() => toggleItem(selectedDislikes, setSelectedDislikes, d)}
                            className={`px-3 py-1 rounded-full text-xs font-bold border ${
                              isSelected ? 'bg-neutral-800 text-white border-transparent' : 'border-neutral-200 dark:border-white/10'
                            }`}
                          >
                            {d}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-bold block mb-1">Favorite Cuisines</label>
                    <div className="flex flex-wrap gap-1.5">
                      {CUISINES_LIST.map(c => {
                        const isSelected = favoriteCuisines.includes(c);
                        return (
                          <button
                            key={c}
                            type="button"
                            onClick={() => toggleItem(favoriteCuisines, setFavoriteCuisines, c)}
                            className={`px-3 py-1 rounded-full text-xs font-bold border ${
                              isSelected ? 'bg-amber-500 text-neutral-950 border-transparent' : 'border-neutral-200 dark:border-white/10'
                            }`}
                          >
                            {c}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {/* 4. Diet & Nutrition */}
              {editModal === 'dietNutrition' && (
                <div className="space-y-4">
                  <div>
                    <label className="text-xs font-bold block mb-1.5">Diet Choice</label>
                    
                    {/* Visual Diet Category Pills */}
                    <div className="grid grid-cols-2 gap-1.5 mb-2.5">
                      {[
                        { label: '🍗 Non-Vegetarian', val: 'Non-Vegetarian (All Food)' },
                        { label: '🥩 High Protein Non-Veg', val: 'High Protein Non-Veg Diet' },
                        { label: '🐟 Fish & Chicken Diet', val: 'Chicken & Fish Fitness Diet' },
                        { label: '🍳 Eggetarian', val: 'Eggetarian Diet' },
                        { label: '🥦 Vegetarian', val: 'Vegetarian Fitness Diet' },
                        { label: '🌱 Pure Vegan', val: 'Vegan Fitness Diet' },
                        { label: '🙏 Jain (No Root/Garlic)', val: 'Jain Diet (No Onion/Garlic/Root)' },
                        { label: '🥑 Keto Diet', val: 'Keto Diet' }
                      ].map(item => (
                        <button
                          key={item.val}
                          type="button"
                          onClick={() => setDietChoice(item.val)}
                          className={`p-2 rounded-xl text-[11px] font-bold border text-left transition-all ${
                            dietChoice === item.val
                              ? 'bg-[#EAA52C] text-[#041A26] border-transparent shadow-sm'
                              : 'bg-neutral-50 dark:bg-white/[0.04] border-neutral-200 dark:border-white/10 hover:border-[#7B9DA5] dark:hover:border-[#EAA52C]'
                          }`}
                        >
                          {item.label}
                        </button>
                      ))}
                    </div>

                    <label className="text-[10px] font-mono uppercase text-neutral-400 block mb-1">Or choose all diet types:</label>
                    <select
                      value={dietChoice}
                      onChange={(e) => setDietChoice(e.target.value)}
                      className="w-full p-2.5 rounded-xl text-xs border focus:outline-none"
                      style={{ backgroundColor: colors.innerCard, borderColor: colors.cardBorder, color: colors.text }}
                    >
                      {FITNESS_DIET_OPTIONS.map(d => <option key={d} value={d}>{d}</option>)}
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-bold block mb-1">Nutrition Priorities (Select Multiple)</label>
                    <div className="flex flex-wrap gap-1.5">
                      {NUTRITION_PRIORITIES.map(n => {
                        const isSelected = nutritionFocus.includes(n);
                        return (
                          <button
                            key={n}
                            type="button"
                            onClick={() => toggleItem(nutritionFocus, setNutritionFocus, n)}
                            className={`px-3 py-1 rounded-full text-xs font-bold border ${
                              isSelected ? 'bg-emerald-600 text-white border-transparent' : 'border-neutral-200 dark:border-white/10'
                            }`}
                          >
                            {n}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {/* 5. Meal Plan */}
              {editModal === 'mealPlan' && (
                <div className="space-y-3.5">
                  <label className="text-xs font-bold block mb-1">Meals I Want to Plan</label>
                  <div className="flex flex-wrap gap-2">
                    {MEALS_TO_PLAN.map(m => {
                      const isSelected = mealsIPlan.includes(m);
                      return (
                        <button
                          key={m}
                          type="button"
                          onClick={() => toggleItem(mealsIPlan, setMealsIPlan, m)}
                          className={`px-3.5 py-1.5 rounded-xl text-xs font-bold border ${
                            isSelected ? 'bg-[#EAA52C] text-[#041A26] border-transparent' : 'border-neutral-200 dark:border-white/10'
                          }`}
                        >
                          {m}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* 6. Recipe Preferences */}
              {editModal === 'recipePreferences' && (
                <div className="space-y-3.5">
                  <div>
                    <label className="text-xs font-bold block mb-1">Cooking Time</label>
                    <input
                      type="text"
                      value={cookingTime}
                      onChange={e => setCookingTime(e.target.value)}
                      placeholder="e.g. 15 – 30 mins"
                      className="w-full p-2 rounded-xl text-xs border focus:outline-none"
                      style={{ backgroundColor: colors.innerCard, borderColor: colors.cardBorder, color: colors.text }}
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold block mb-1">Difficulty</label>
                    <input
                      type="text"
                      value={difficulty}
                      onChange={e => setDifficulty(e.target.value)}
                      placeholder="e.g. Easy – Medium"
                      className="w-full p-2 rounded-xl text-xs border focus:outline-none"
                      style={{ backgroundColor: colors.innerCard, borderColor: colors.cardBorder, color: colors.text }}
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold block mb-1">Preferred Foods</label>
                    <input
                      type="text"
                      value={preferredDishes}
                      onChange={e => setPreferredDishes(e.target.value)}
                      placeholder="e.g. Pizza, Pasta, Salads"
                      className="w-full p-2 rounded-xl text-xs border focus:outline-none"
                      style={{ backgroundColor: colors.innerCard, borderColor: colors.cardBorder, color: colors.text }}
                    />
                  </div>
                </div>
              )}

              {/* 7. Edit Profile */}
              {editModal === 'editProfile' && (
                <div className="space-y-3.5">
                  <div>
                    <label className="text-xs font-bold block mb-1">Full Name</label>
                    <input
                      type="text"
                      value={displayName}
                      onChange={e => setDisplayName(e.target.value)}
                      className="w-full p-2 rounded-xl text-xs border focus:outline-none"
                      style={{ backgroundColor: colors.innerCard, borderColor: colors.cardBorder, color: colors.text }}
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold block mb-1">Email</label>
                    <input
                      type="email"
                      value={email}
                      onChange={e => setEmail(e.target.value)}
                      className="w-full p-2 rounded-xl text-xs border focus:outline-none"
                      style={{ backgroundColor: colors.innerCard, borderColor: colors.cardBorder, color: colors.text }}
                    />
                  </div>
                </div>
              )}

            </div>

            {/* Modal Action Buttons */}
            <div className="flex items-center justify-end gap-2 pt-4 border-t mt-5" style={{ borderColor: colors.cardBorder }}>
              <button
                type="button"
                onClick={() => setEditModal(null)}
                className="px-4 py-2 rounded-xl text-xs font-bold border"
                style={{ borderColor: colors.cardBorder, color: colors.secondaryText }}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleSaveAll()}
                disabled={isSaving}
                className="px-5 py-2 rounded-xl text-xs font-bold text-white transition-all shadow-md active:scale-95"
                style={{ backgroundColor: colors.primary }}
              >
                {isSaving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
