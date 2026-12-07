# 🍲 NutriNest — AI Culinary, Nutrition & Personalized Gym Platform

Built with **React 18, Vite 6, Tailwind CSS, Firebase Auth & Cloud Firestore**, and **Vercel Serverless AI Functions** (`/api/*`).

---

## ✨ Key Features

1. **Global Recipes & Authentic Dietary Intelligence**:
   - 850+ curated & global recipes (`masterRecipes500.js`) with search, category/cuisine/time/difficulty filters, servings scaler, cooking timers, focus cooking mode, and 3D dish viewer.
   - **Centralized Ingredient-Level Validation** (`personalizationEngine.js`): Checks hidden animal/seafood/gluten/dairy/Jain ingredients across sauces, broths, and seasonings (`fish sauce`, `oyster sauce`, `bonito`, `gelatin`, `honey`, regular `soy sauce`, root vegetables) and creates clearly labeled authentic international adaptations (e.g., Vegetarian Japanese Ramen, Vegan Italian Carbonara, Gluten-Free Chinese Noodles).

2. **USDA-Backed Calorie & Nutrition Engine**:
   - **Ingredient-Based Calculations** (`calorieCalculatorService.js`): Per-100g USDA FoodData Central values with raw/cooked/grilled/boiled/roasted/fried variations and food-specific g/ml density conversions (`olive oil: 0.91 g/ml`, `honey: 1.42 g/ml`, etc.).
   - **Personalized Targets**: Mifflin-St Jeor BMR, TDEE, safe calorie targets, and macro targets (`Protein`, `Carbs`, `Fat`, `Fiber`, `Sugar`, `Sodium`).
   - **Food Diary & Water Tracker** (`foodDiaryService.js`, `NutritionDiarySection.jsx`): Auto-calculates USDA nutrition from quantity/unit, supports inline quantity adjustments, water goal tracking, and Firestore sync.

3. **Personalized Gym Workout & Training System**:
   - **7-Step Gym Assessment Wizard**: Tailors plans for new gym members (Week 1 Adaptation), returning lifters (Gradual Re-Entry), and regular lifters (`Full Body`, `Upper / Lower`, `PPL`, `Bro Split`, `Arnold Split`, `PPL + Upper Lower`, `Custom Split`).
   - **Strict Fitness-Level Exercise Counts**: Beginner (`3–6`), Intermediate (`6–7`), and Advanced (`7–8`) exercises per session without duplicates.
   - **Visual Exercise Demonstrations** (`ExerciseDemoMedia.jsx`): 47 locally stored exercise Start/Peak posture pairs (`/public/images/exercises/`), click-to-enlarge demo modal with posture & breathing cues, and equipment-filtered **Alternative Exercises**.
   - **Horizontal Weekly Timeline & Tracking**: Set checkboxes, weight/rep logging, Personal Records, progressive overload & recovery/pain guardrails, and split progression recommendations.

4. **Meal Planner, Smart Pantry, Community & AI Chef**:
   - Weekly Mon–Sun Meal Planner with completion tracking, Smart Pantry with expiry/low-stock alerts & grocery budget, AI Food Scanner, Streak & Habit Checklist, and Vercel Serverless AI endpoints (`/api/generate-recipe`, `/api/recipe-chat`, `/api/generate-workout`, `/api/fitness-coach`) powered by `server/aiService.js`.

5. **Firebase Auth & Cloud Firestore Persistence**:
   - Email/Password and Google Sign-In (`AuthContext.jsx`).
   - Per-user isolated Firestore persistence under `users/{uid}/{subcollection}/{docId}` and `user_data/user_{uid}_favorites` (`firestoreService.js`, `firestore.rules`).

---

## 🚀 How to Run Locally

```bash
# Development (frontend + Vite AI dev middleware on port 3000)
npm run dev

# Production build
cd frontend && npm run build

# Optional standalone Express AI server (port 5000)
npm run server
```

---

## 📁 Project Structure

```
recipe-website/
├── api/                          # Vercel Serverless Functions (/api/generate-recipe, recipe-chat, generate-workout, fitness-coach, health)
├── server/
│   ├── aiService.js              # Shared AI service (Ollama Cloud / Local / Smart Synthesizer)
│   └── index.js                  # Standalone Express server
├── frontend/
│   ├── public/images/exercises/  # 92 locally cached exercise demonstration images
│   ├── src/
│   │   ├── components/
│   │   │   ├── profile/          # WorkoutSection, ExerciseDemoMedia, NutritionDiarySection, MealPlannerSection, GroceryPantrySection, etc.
│   │   │   ├── Navbar.jsx, Sidebar.jsx, Footer.jsx, Hero.jsx, PersonalizedFeed.jsx
│   │   │   ├── RecipeDetailModal.jsx, AuthModal.jsx, FavoritesModal.jsx, ProfilePage.jsx
│   │   ├── context/              # AuthContext, ProfileContext, RecipeContext, ThemeContext
│   │   ├── services/             # firestoreService, calorieCalculatorService, personalizationEngine, workoutPlannerService, foodDiaryService, chefAiService, etc.
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── vite.config.js
│   └── package.json
├── firestore.rules               # Per-user Firestore security rules
├── vercel.json                   # Vercel build, serverless duration & SPA rewrite config
├── .env.example                  # Server environment variable template
└── README.md
```
