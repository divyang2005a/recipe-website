# NUTRINEST – FITNESS, WORKOUT, NUTRITION & AI AUDIT REPORT

**Final Audit Date:** 2026-12-07  
**Project:** NutriNest (`frontend/` + `api/` + `server/`)  
**Stack:** React 18, Vite 6, TailwindCSS, Firebase Auth & Cloud Firestore, Vercel Serverless AI Functions

---

## 1. WORKOUT & GYM TRAINING SYSTEM (`workoutPlannerService.js`, `WorkoutSection.jsx`, `ExerciseDemoMedia.jsx`)
- **7-Step Gym Assessment Onboarding Wizard**: Captures gym situation (`new`, `returning`, `regular`), experience level, break duration & comfortable equipment (for returning lifters), preferred/custom split (for regular lifters), weekly availability (`2–6` days) + session duration, fitness goal (auto-synced from profile), and safety/injury limitations.
- **Special Plans**:
  - **Week 1 Beginner Adaptation**: Controlled machine/dumbbell focus, per-exercise *"Why included"* rationale, and safety exclusions (no 1RM/failure/excess volume).
  - **Gradual Return-to-Gym Plan**: Volume & RPE scaled by break duration with recovery guardrails.
- **Strict Fitness-Level Exercise Counts**:
  - **Beginner**: `3–6` exercises/session
  - **Intermediate**: `6–7` exercises/session
  - **Advanced**: `7–8` exercises/session
  - Enforced by `validateSessionExercises()` across both generated splits and `/api/generate-workout` without duplicate exercises.
- **Visual Exercise Demonstrations & Equipment Alternatives**:
  - 47 mapped exercises & alternatives backed by 92 local Start/Peak images under `frontend/public/images/exercises/`.
  - Click-to-enlarge `ExerciseDemoModal` with Start ↔ Peak movement playback, posture & breathing cues, common mistakes, and safety tips.
  - Equipment-filtered **Alternative Exercises** modal (`All`, `No Cable Machine`, `Dumbbells`, `Machines`, `Bodyweight / Minimal`).
- **Horizontal Weekly Timeline & Session Tracking**:
  - `[MON] — [TUE] — ... — [SUN]` timeline, set checkboxes, weight/rep logging, Personal Records, progressive overload & sleep/soreness/pain guardrails, split progression recommendations (Accept/Keep), and Firestore sync (`workoutOnboarding/config`, `workoutLogs/tracker`, `fitness/wellness`, `aiWorkouts/latest`).

---

## 2. NUTRITION & CALORIE ENGINE (`calorieCalculatorService.js`, `foodDiaryService.js`, `NutritionDiarySection.jsx`)
- **Verified Per-100g USDA Database**: Supports raw vs cooked/boiled/grilled/roasted/fried variations and food-specific g/ml densities & piece weights.
- **Ingredient-Based Recipe Nutrition**: Sums all ingredients (including oils, ghee, butter, dairy, sugar, and sauces) and scales dynamically by servings in `RecipeDetailModal.jsx`, clearly labeling `USDA Verified` vs `Estimated`.
- **Food Diary & Daily Targets**: Auto-calculates macros when logging foods by quantity & unit, supports inline quantity adjustments (`updateMealEntryQuantity`), tracks `Fiber`, `Sugar`, `Sodium`, `Saturated Fat`, and Water Goals, and uses Mifflin-St Jeor BMR/TDEE with safe calorie floors.

---

## 3. VERIFICATION & PENDING DEPLOYMENT
- **Tests Run**:
  - Node ESM tests for Beginner (`3–6`), Intermediate (`6–7`), Advanced (`7–8`) exercise counts across `Full Body`, `Upper / Lower`, `PPL`, `Arnold Split`, and `Bro Split` — **PASSED** (0 duplicates).
  - Node ESM tests for `calorieCalculatorService` (raw vs cooked, density conversions, recipe scaling, Mifflin-St Jeor) — **PASSED**.
  - `cd frontend && npm run build` (`vite build`, 1637 modules transformed) — **PASSED** (0 errors).
- **Pending Manual Steps**: Push changes to `origin/main` for Vercel deployment and publish `firestore.rules`.
