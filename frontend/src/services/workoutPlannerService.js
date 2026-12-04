/**
 * workoutPlannerService.js
 * Generates dynamic, personalized 7-day workout routines based on:
 * - Fitness Goal (Muscle Gain, Fat Loss, Weight Loss, Lean Muscle, Strength)
 * - Diet & Nutrition (High Protein, Calorie Deficit, Keto, Balanced)
 * - Workout Days Frequency & Preferred Workout Type
 * 
 * Provides:
 * - Specific body muscle group per day (Chest & Triceps, Back & Biceps, Legs, Shoulders & Abs, Rest/Active Recovery)
 * - Exercise list with Sets & Reps
 * - Pre-workout & Post-workout meal sync with Diet
 */

export const workoutPlannerService = {
  /**
   * Request connected AI (Ollama deepseek/llama) to generate custom workout
   */
  async generateAiWorkoutPlan({ goal, diet, workoutDays, preferredWorkout, weightKg, heightCm }) {
    try {
      const res = await fetch('/api/generate-workout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ goal, diet, workoutDays, preferredWorkout, weightKg, heightCm })
      });
      if (res.ok) {
        const data = await res.json();
        if (data.routine && data.routine.days) {
          return { routine: data.routine, provider: data.provider || 'Connected AI' };
        }
      }
    } catch (e) {
      console.warn('Backend AI workout notice, fallback to local sports synthesizer:', e.message);
    }
    // Instant fallback synthesizer
    return {
      routine: this.getWeeklyWorkoutRoutine(goal, diet, workoutDays, preferredWorkout),
      provider: 'Culinary Fitness Synthesizer'
    };
  },

  getWeeklyWorkoutRoutine(goal = 'Muscle Gain', diet = 'High Protein Diet', workoutDays = '4–5 Days/Week', preferredWorkout = 'Weight Training') {
    const g = (goal || '').toLowerCase();
    const d = (diet || '').toLowerCase();
    const isMuscle = g.includes('muscle') || g.includes('strength') || g.includes('gain');
    const isFatLoss = g.includes('fat') || g.includes('weight loss') || g.includes('lean');

    // Muscle Gain / Strength Split (Push - Pull - Legs - Upper / Hypertrophy - 45 Mins, 6+ Exercises/Day)
    if (isMuscle) {
      return {
        routineName: '45-Min Hypertrophy & Muscle Split',
        duration: '45 Mins / Session',
        focus: 'Progressive Overload & High-Protein Muscle Synthesis',
        dietSyncTip: 'Eat high protein meals 45-60 min before workout and within 2 hours post-workout.',
        days: {
          Monday: {
            muscleGroup: 'Chest, Shoulders & Triceps (Push Day)',
            duration: '45 Mins',
            intensity: 'High Intensity',
            icon: 'Dumbbell',
            exercises: [
              { name: 'Barbell / Dumbbell Flat Bench Press', sets: '4 sets x 8-10 reps', target: 'Mid Chest (Pectorals)' },
              { name: 'Incline Dumbbell Press', sets: '3 sets x 10-12 reps', target: 'Upper Chest' },
              { name: 'Cable Chest Flyes / Pec Deck', sets: '3 sets x 12-15 reps', target: 'Inner Chest' },
              { name: 'Overhead Dumbbell Shoulder Press', sets: '3 sets x 10-12 reps', target: 'Front Deltoids' },
              { name: 'Dumbbell Lateral Raises', sets: '3 sets x 15 reps', target: 'Side Deltoids' },
              { name: 'Triceps Rope Pushdowns', sets: '3 sets x 12-15 reps', target: 'Triceps Lateral Head' },
              { name: 'Overhead Tricep Dumbbell Extension', sets: '3 sets x 12 reps', target: 'Triceps Long Head' }
            ],
            suggestedMeal: 'High-Protein Breakfast / Pre-Workout Shake'
          },
          Tuesday: {
            muscleGroup: 'Back, Biceps & Rear Delts (Pull Day)',
            duration: '45 Mins',
            intensity: 'High Intensity',
            icon: 'Activity',
            exercises: [
              { name: 'Wide-Grip Lat Pulldowns / Pull-ups', sets: '4 sets x 8-10 reps', target: 'Latissimus Dorsi' },
              { name: 'Barbell / Bent-Over Dumbbell Rows', sets: '4 sets x 8-10 reps', target: 'Mid Back & Thickness' },
              { name: 'Seated Cable V-Bar Rows', sets: '3 sets x 10-12 reps', target: 'Rhomboids & Lats' },
              { name: 'Face Pulls (Rope)', sets: '3 sets x 15 reps', target: 'Rear Deltoids & Traps' },
              { name: 'Barbell / EZ-Bar Bicep Curls', sets: '3 sets x 10-12 reps', target: 'Biceps Brachii' },
              { name: 'Dumbbell Hammer Curls', sets: '3 sets x 12 reps', target: 'Brachialis & Forearms' }
            ],
            suggestedMeal: 'Paneer / Chicken Protein Bowl post-workout'
          },
          Wednesday: {
            muscleGroup: 'Active Recovery, Core & Cardio (45 Min)',
            duration: '45 Mins',
            intensity: 'Moderate Recovery',
            icon: 'Heart',
            exercises: [
              { name: 'Incline Treadmill Brisk Walk', sets: '20 mins', target: 'Cardiovascular Endurance' },
              { name: 'Hanging Leg Raises', sets: '3 sets x 15 reps', target: 'Lower Abs' },
              { name: 'Russian Twists', sets: '3 sets x 20 reps', target: 'Obliques' },
              { name: 'Plank Hold', sets: '3 sets x 60 seconds', target: 'Deep Core' },
              { name: 'Cat-Cow & Cobra Stretches', sets: '5 mins', target: 'Spine Mobility' },
              { name: 'Foam Rolling Quads & Back', sets: '10 mins', target: 'Myofascial Release' }
            ],
            suggestedMeal: 'Hydrating Fruit Smoothie & Green Tea'
          },
          Thursday: {
            muscleGroup: 'Legs, Quads, Hamstrings & Calves',
            duration: '45 Mins',
            intensity: 'Maximum Intensity',
            icon: 'Flame',
            exercises: [
              { name: 'Barbell Squats / Hack Squats', sets: '4 sets x 8-10 reps', target: 'Quadriceps & Glutes' },
              { name: 'Leg Press Machine', sets: '3 sets x 12 reps', target: 'Overall Leg Mass' },
              { name: 'Romanian Deadlifts (RDL)', sets: '4 sets x 10 reps', target: 'Hamstrings & Glutes' },
              { name: 'Seated Leg Extensions', sets: '3 sets x 15 reps', target: 'Quad Sweep' },
              { name: 'Lying Leg Curls', sets: '3 sets x 12-15 reps', target: 'Hamstring Isolation' },
              { name: 'Standing Calf Raises', sets: '4 sets x 15-20 reps', target: 'Calves (Gastrocnemius)' }
            ],
            suggestedMeal: 'Carb-Rich Energy Lunch with Protein'
          },
          Friday: {
            muscleGroup: 'Arms, Shoulders & Core Hypertrophy',
            duration: '45 Mins',
            intensity: 'Moderate-High Intensity',
            icon: 'Zap',
            exercises: [
              { name: 'Seated Arnold Shoulder Press', sets: '3 sets x 10-12 reps', target: 'All 3 Shoulder Heads' },
              { name: 'Preacher Bicep Curls', sets: '3 sets x 12 reps', target: 'Biceps Short Head' },
              { name: 'Incline Dumbbell Curls', sets: '3 sets x 12 reps', target: 'Biceps Peak' },
              { name: 'Skull Crushers (EZ Bar)', sets: '3 sets x 12 reps', target: 'Triceps' },
              { name: 'Dumbbell Shrugs', sets: '3 sets x 15 reps', target: 'Upper Trapezius' },
              { name: 'Cable Woodchoppers / Crunches', sets: '3 sets x 15 reps', target: 'Abs & Obliques' }
            ],
            suggestedMeal: 'Post-Workout High-Protein Meal'
          },
          Saturday: {
            muscleGroup: 'Full Upper Body Power & Conditioning',
            duration: '45 Mins',
            intensity: 'Moderate-High Intensity',
            icon: 'Dumbbell',
            exercises: [
              { name: 'Weighted Push-ups / Chest Dips', sets: '3 sets x 12-15 reps', target: 'Lower Chest & Triceps' },
              { name: 'Assisted Pull-ups / Chin-ups', sets: '3 sets x 10 reps', target: 'Back & Biceps' },
              { name: 'Single-Arm Dumbbell Rows', sets: '3 sets x 12 reps/arm', target: 'Unilateral Back' },
              { name: 'Cable Lateral Raises', sets: '3 sets x 15 reps', target: 'Side Deltoids' },
              { name: 'Farmer Walk (Heavy Dumbbells)', sets: '3 sets x 40 meters', target: 'Forearms, Traps & Core' },
              { name: 'Battle Ropes / Rowing Finisher', sets: '5 mins intervals', target: 'Upper Body Conditioning' }
            ],
            suggestedMeal: 'Nutrient-Dense Dinner with Healthy Fats'
          },
          Sunday: {
            muscleGroup: 'Full Rest & Tissue Repair Day',
            duration: 'Recovery Day',
            intensity: 'Rest & Repair',
            icon: 'Moon',
            exercises: [
              { name: 'Complete Rest & 8 Hours Quality Sleep', sets: 'All day', target: 'Muscle Protein Synthesis' },
              { name: 'Light Morning Sunlight Walk', sets: '20 mins', target: 'Vitamin D & Recovery' }
            ],
            suggestedMeal: 'Balanced Macro Recovery Diet'
          }
        }
      };
    }

    // Fat Loss / Lean Conditioning Split (45 Mins, 6+ Exercises/Day)
    return {
      routineName: '45-Min Fat Loss & Calorie Burn',
      duration: '45 Mins / Session',
      focus: 'High Metabolism, Lean Muscle Retention & Fat Deficit',
      dietSyncTip: 'Stay in your planned calorie deficit and drink plenty of water around workouts.',
      days: {
        Monday: {
          muscleGroup: 'Full Body HIIT & Core Burn',
          duration: '45 Mins',
          intensity: 'High Heart Rate',
          icon: 'Flame',
          exercises: [
            { name: 'Jump Rope / High Knees Warmup', sets: '4 rounds x 60s', target: 'Full Body Cardiovascular' },
            { name: 'Goblet Squats to Press (Thrusters)', sets: '4 sets x 15 reps', target: 'Quads & Shoulders' },
            { name: 'Kettlebell / Dumbbell Swings', sets: '4 sets x 20 reps', target: 'Posterior Chain & Glutes' },
            { name: 'Mountain Climbers', sets: '4 rounds x 45s', target: 'Core & Fat Burn' },
            { name: 'Push-up to Renegade Row', sets: '3 sets x 12 reps', target: 'Chest, Back & Core' },
            { name: 'Plank with Shoulder Taps', sets: '3 sets x 45 seconds', target: 'Core Stability' }
          ],
          suggestedMeal: 'Light Protein Oatmeal / Black Coffee pre-workout'
        },
        Tuesday: {
          muscleGroup: 'Upper Body Sculpt & Metabolic Resistance',
          duration: '45 Mins',
          intensity: 'Moderate-High',
          icon: 'Dumbbell',
          exercises: [
            { name: 'Dumbbell Chest Press', sets: '3 sets x 12-15 reps', target: 'Chest & Front Delts' },
            { name: 'Bent-Over Dumbbell Rows', sets: '3 sets x 12-15 reps', target: 'Back & Posture' },
            { name: 'Dumbbell Shoulder Press', sets: '3 sets x 12 reps', target: 'Shoulders' },
            { name: 'Lateral Shoulder Raises', sets: '3 sets x 15 reps', target: 'Side Deltoids' },
            { name: 'Bicep Curls to Tricep Kickback Superset', sets: '3 sets x 12 reps', target: 'Arms Toning' },
            { name: 'Incline Treadmill Power Walk', sets: '15 mins @ 10% incline', target: 'Fat Burning Zone' }
          ],
          suggestedMeal: 'Grilled Tofu / Chicken Breast Salad'
        },
        Wednesday: {
          muscleGroup: 'Core, Abs & Cardio Intervals',
          duration: '45 Mins',
          intensity: 'High Cardio',
          icon: 'Zap',
          exercises: [
            { name: 'Bicycle Crunches', sets: '4 sets x 20 reps', target: 'Upper Abs & Obliques' },
            { name: 'Hanging Knee Tucks / Reverse Crunch', sets: '3 sets x 15 reps', target: 'Lower Abs' },
            { name: 'Flutter Kicks', sets: '3 sets x 45s', target: 'Lower Core' },
            { name: 'Side Plank Dips', sets: '3 sets x 15/side', target: 'Side Obliques' },
            { name: 'Burpees (Step-back or Full)', sets: '3 sets x 12 reps', target: 'Metabolic Spike' },
            { name: 'Sprint Interval Training (30s fast, 60s walk)', sets: '15 mins total', target: 'EPOC Afterburn' }
          ],
          suggestedMeal: 'Low Sugar Green Protein Smoothie'
        },
        Thursday: {
          muscleGroup: 'Lower Body Tone, Legs & Glutes',
          duration: '45 Mins',
          intensity: 'High Intensity',
          icon: 'Activity',
          exercises: [
            { name: 'Dumbbell Sumo Squats', sets: '4 sets x 15 reps', target: 'Inner Thighs & Glutes' },
            { name: 'Glute Bridges / Hip Thrusts', sets: '4 sets x 15 reps', target: 'Glutes' },
            { name: 'Step-ups with Dumbbells', sets: '3 sets x 12 reps/leg', target: 'Legs & Balance' },
            { name: 'Reverse Lunges', sets: '3 sets x 12/leg', target: 'Quads & Hamstrings' },
            { name: 'Wall Sit Hold', sets: '3 sets x 45s', target: 'Quad Endurance' },
            { name: 'Stationary Bike Sprints', sets: '12 mins intervals', target: 'Leg Conditioning' }
          ],
          suggestedMeal: 'Quinoa & Mixed Veggie Protein Bowl'
        },
        Friday: {
          muscleGroup: 'Full Body Tabata Circuit (45 Min)',
          duration: '45 Mins',
          intensity: 'Maximum Calorie Burn',
          icon: 'Flame',
          exercises: [
            { name: 'Jumping Jacks', sets: '4 rounds x 45s', target: 'Full Body Warmup' },
            { name: 'Burpees with Push-up', sets: '4 rounds x 30s', target: 'Full Body Explosive' },
            { name: 'Dumbbell Clean and Press', sets: '3 sets x 12 reps', target: 'Total Body Power' },
            { name: 'Box Jumps / Squat Jumps', sets: '3 sets x 15 reps', target: 'Lower Body Power' },
            { name: 'Russian Twists with Weight', sets: '3 sets x 20 reps', target: 'Core' },
            { name: 'High Knees Finisher', sets: '4 rounds x 45s', target: 'Cardio Peak' }
          ],
          suggestedMeal: 'High Fiber Dinner & Warm Turmeric Milk'
        },
        Saturday: {
          muscleGroup: 'Outdoor Cardio & Aerobic Endurance',
          duration: '45 Mins',
          intensity: 'Moderate Aerobic',
          icon: 'Heart',
          exercises: [
            { name: 'Outdoor Jogging or Fast Cycling', sets: '25 mins steady', target: 'Aerobic Stamina' },
            { name: 'Shadow Boxing / Agility Drills', sets: '10 mins', target: 'Upper Body Endurance' },
            { name: 'Sun Salutations (Surya Namaskar)', sets: '5 rounds', target: 'Full Body Flow' },
            { name: 'Deep Hamstring & Hip Flexor Stretches', sets: '10 mins', target: 'Flexibility' }
          ],
          suggestedMeal: 'Hydrating Coconut Water & Sprouts Salad'
        },
        Sunday: {
          muscleGroup: 'Active Recovery & Mindful Rest',
          duration: 'Recovery Day',
          intensity: 'Rest & Reset',
          icon: 'Moon',
          exercises: [
            { name: 'Leisurely Walk in Nature', sets: '30 mins', target: 'Stress Reduction' },
            { name: 'Deep Restorative Sleep', sets: '8+ Hours', target: 'Hormonal Balance' }
          ],
          suggestedMeal: 'Nutritious Vegetable Clear Soup'
        }
      }
    };
  },

  /**
   * Comprehensive Exercise Library grouped by Muscle Group
   */
  getExerciseLibrary(muscleFilter = 'All') {
    const library = [
      // Chest
      { id: 'ex-c1', name: 'Flat Barbell Bench Press', muscleGroup: 'Chest', target: 'Mid Pectorals, Triceps, Front Delts', difficulty: 'Intermediate', instructions: 'Lie flat on bench, grip bar slightly wider than shoulders, lower controlled to mid-chest, press explosively up.' },
      { id: 'ex-c2', name: 'Incline Dumbbell Press', muscleGroup: 'Chest', target: 'Upper Chest, Front Deltoids', difficulty: 'Intermediate', instructions: 'Set bench to 30-45 degrees, press dumbbells upward in a slight arc, squeeze upper chest at top.' },
      { id: 'ex-c3', name: 'Push-Ups (Standard / Weighted)', muscleGroup: 'Chest', target: 'Chest, Core, Triceps', difficulty: 'Beginner', instructions: 'Keep body in a straight plank line, lower chest until 1 inch above floor, push back up smoothly.' },
      // Back
      { id: 'ex-b1', name: 'Wide-Grip Lat Pulldown', muscleGroup: 'Back', target: 'Latissimus Dorsi, Biceps', difficulty: 'Beginner', instructions: 'Grip bar wide, pull down toward upper chest while squeezing shoulder blades together.' },
      { id: 'ex-b2', name: 'Bent-Over Barbell / Dumbbell Row', muscleGroup: 'Back', target: 'Mid Back, Rhomboids, Lats', difficulty: 'Intermediate', instructions: 'Hinge at hips with flat back, pull weights toward lower ribcage, lower with control.' },
      { id: 'ex-b3', name: 'Romanian Deadlift (RDL)', muscleGroup: 'Back', target: 'Lower Back, Hamstrings, Glutes', difficulty: 'Intermediate', instructions: 'Keep slight knee bend, hinge hips back while keeping bar close to shins, drive hips forward.' },
      // Shoulders
      { id: 'ex-s1', name: 'Overhead Dumbbell Shoulder Press', muscleGroup: 'Shoulders', target: 'Anterior & Lateral Deltoids', difficulty: 'Intermediate', instructions: 'Brace core, press dumbbells overhead without arching lower back, lower to ear level.' },
      { id: 'ex-s2', name: 'Dumbbell Lateral Raises', muscleGroup: 'Shoulders', target: 'Lateral Deltoids (Width)', difficulty: 'Beginner', instructions: 'Raise dumbbells out to sides with slight elbow bend until shoulder height, control descent.' },
      { id: 'ex-s3', name: 'Rope Face Pulls', muscleGroup: 'Shoulders', target: 'Rear Delts, Upper Traps, Rotator Cuff', difficulty: 'Beginner', instructions: 'Pull rope toward forehead while externally rotating hands, squeeze rear shoulders.' },
      // Arms
      { id: 'ex-a1', name: 'EZ-Bar / Dumbbell Bicep Curls', muscleGroup: 'Arms', target: 'Biceps Brachii', difficulty: 'Beginner', instructions: 'Keep elbows pinned to sides, curl weights up without swinging torso, squeeze at top.' },
      { id: 'ex-a2', name: 'Triceps Rope Pushdowns', muscleGroup: 'Arms', target: 'Triceps Lateral & Medial Heads', difficulty: 'Beginner', instructions: 'Keep elbows tucked at sides, extend forearms fully downward and spread rope at bottom.' },
      { id: 'ex-a3', name: 'Dumbbell Hammer Curls', muscleGroup: 'Arms', target: 'Brachialis, Forearms', difficulty: 'Beginner', instructions: 'Hold dumbbells with neutral palms-in grip, curl smoothly up to shoulder level.' },
      // Legs
      { id: 'ex-l1', name: 'Barbell Back Squats', muscleGroup: 'Legs', target: 'Quadriceps, Glutes, Core', difficulty: 'Advanced', instructions: 'Keep chest up and core braced, sit hips back and down until thighs are parallel, drive through heels.' },
      { id: 'ex-l2', name: 'Walking Dumbbell Lunges', muscleGroup: 'Legs', target: 'Quads, Glutes, Hamstrings', difficulty: 'Intermediate', instructions: 'Step forward, lower back knee toward floor, push off front heel into next step.' },
      { id: 'ex-l3', name: 'Standing Calf Raises', muscleGroup: 'Legs', target: 'Calves (Gastrocnemius & Soleus)', difficulty: 'Beginner', instructions: 'Rise onto balls of feet with full pause at peak contraction, lower slowly for deep stretch.' },
      // Abs
      { id: 'ex-ab1', name: 'Hanging Leg Raises', muscleGroup: 'Abs', target: 'Lower Abdominals, Hip Flexors', difficulty: 'Intermediate', instructions: 'Hang from bar, raise straight or bent legs up toward chest by curling pelvis.' },
      { id: 'ex-ab2', name: 'Forearm Plank Hold', muscleGroup: 'Abs', target: 'Transverse Abdominis, Deep Core', difficulty: 'Beginner', instructions: 'Hold straight body line from head to heels, brace abs and glutes tightly.' },
      // Cardio
      { id: 'ex-ca1', name: 'Incline Treadmill Power Walk', muscleGroup: 'Cardio', target: 'Cardiovascular Endurance, Fat Burn', difficulty: 'Beginner', instructions: 'Set incline to 8-12% and brisk pace (5-6 km/h) for 20-30 minutes without holding rails.' },
      { id: 'ex-ca2', name: 'HIIT Sprint Intervals / Burpees', muscleGroup: 'Cardio', target: 'Full Body Conditioning, VO2 Max', difficulty: 'Advanced', instructions: 'Alternate 30 seconds maximum effort with 60 seconds active rest for 15 minutes.' }
    ];

    if (!muscleFilter || muscleFilter === 'All') return library;
    return library.filter(ex => ex.muscleGroup.toLowerCase() === muscleFilter.toLowerCase());
  },

  /**
   * Workout Tracker: Get & Save completed exercises, weights used, PRs, and completed days
   */
  getWorkoutTracker(uid = 'guest') {
    const key = `user_workout_tracker_${uid || 'guest'}`;
    try {
      const stored = localStorage.getItem(key);
      if (stored) return JSON.parse(stored);
      return {
        completedExercises: {}, // { "Monday_Flat Bench Press": { done: true, weightKg: 40, reps: "4x10", date: "..." } }
        completedDays: {},      // { "Monday": { completed: true, durationMins: 45, date: "..." } }
        personalRecords: {},    // { "Flat Bench Press": { maxWeightKg: 60, date: "..." } }
        history: []             // [{ day: "Monday", muscleGroup: "...", durationMins: 45, date: "..." }]
      };
    } catch (_) {
      return { completedExercises: {}, completedDays: {}, personalRecords: {}, history: [] };
    }
  },

  saveWorkoutTracker(uid = 'guest', trackerData) {
    const key = `user_workout_tracker_${uid || 'guest'}`;
    try {
      localStorage.setItem(key, JSON.stringify(trackerData));
    } catch (_) {}
    return trackerData;
  },

  toggleExerciseTracked(uid = 'guest', day, exerciseName, weightKg = '', setsReps = '') {
    const data = this.getWorkoutTracker(uid);
    const exKey = `${day}_${exerciseName}`;
    const existing = data.completedExercises[exKey];
    const nextDone = !(existing && existing.done);
    const today = new Date().toISOString().split('T')[0];

    data.completedExercises[exKey] = {
      done: nextDone,
      weightKg: weightKg !== '' ? Number(weightKg) : (existing?.weightKg || 0),
      setsReps: setsReps || existing?.setsReps || '',
      date: today
    };

    // Update Personal Record (PR) if weight entered is higher
    const numericWeight = Number(weightKg);
    if (nextDone && numericWeight > 0) {
      const prevPR = data.personalRecords[exerciseName]?.maxWeightKg || 0;
      if (numericWeight > prevPR) {
        data.personalRecords[exerciseName] = { maxWeightKg: numericWeight, date: today };
      }
    }

    return this.saveWorkoutTracker(uid, data);
  },

  markDayWorkoutCompleted(uid = 'guest', day, muscleGroup = '', durationMins = 45) {
    const data = this.getWorkoutTracker(uid);
    const today = new Date().toISOString().split('T')[0];
    const isNowDone = !data.completedDays[day]?.completed;

    data.completedDays[day] = {
      completed: isNowDone,
      durationMins: Number(durationMins) || 45,
      date: today
    };

    // Prevent duplicate entries for the same (day, date); remove if toggled undone
    const filteredHistory = (data.history || []).filter(h => !(h.day === day && h.date === today));
    if (isNowDone) {
      data.history = [
        { id: `wh-${day}-${today}`, day, muscleGroup, durationMins: Number(durationMins) || 45, date: today },
        ...filteredHistory.slice(0, 29)
      ];
    } else {
      data.history = filteredHistory;
    }

    return this.saveWorkoutTracker(uid, data);
  },

  /**
   * Fitness Progress & Recovery/Wellness (Weight History, Sleep, Stretching)
   */
  getProgressAndWellness(uid = 'guest', currentWeight = 70) {
    const key = `user_progress_wellness_${uid || 'guest'}`;
    try {
      const stored = localStorage.getItem(key);
      if (stored) return JSON.parse(stored);
      const today = new Date().toISOString().split('T')[0];
      const initial = {
        weightHistory: [{ date: today, weightKg: Number(currentWeight) || 70 }],
        sleepHours: 7.5,
        stretchingDone: false,
        restDayLogged: false,
        energyLevel: 'High'
      };
      localStorage.setItem(key, JSON.stringify(initial));
      return initial;
    } catch (_) {
      return { weightHistory: [], sleepHours: 7.5, stretchingDone: false, restDayLogged: false, energyLevel: 'High' };
    }
  },

  logWeightProgress(uid = 'guest', weightKg) {
    const w = parseFloat(weightKg);
    if (!w || w <= 0) return null;
    const data = this.getProgressAndWellness(uid, w);
    const today = new Date().toISOString().split('T')[0];
    data.weightHistory = [{ date: today, weightKg: w }, ...(data.weightHistory || []).filter(e => e.date !== today)].slice(0, 30);
    const key = `user_progress_wellness_${uid || 'guest'}`;
    try { localStorage.setItem(key, JSON.stringify(data)); } catch (_) {}
    return data;
  },

  updateWellness(uid = 'guest', updates = {}) {
    const data = this.getProgressAndWellness(uid);
    const updated = { ...data, ...updates };
    const key = `user_progress_wellness_${uid || 'guest'}`;
    try { localStorage.setItem(key, JSON.stringify(updated)); } catch (_) {}
    return updated;
  },

  /**
   * Ask Connected AI Fitness & Diet Coach
   */
  async askAiFitnessCoach(message, profileSummary = {}) {
    try {
      const res = await fetch('/api/fitness-coach', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message, profileSummary })
      });
      if (res.ok) {
        const data = await res.json();
        if (data.reply) return { reply: data.reply, provider: data.provider || 'AI Coach' };
      }
    } catch (e) {
      console.warn('AI Coach local fallback:', e.message);
    }
    return {
      reply: `Based on your ${profileSummary.goal || 'Fitness'} goal and ${profileSummary.diet || 'Balanced'} diet, focus on hitting your ${profileSummary.targetCalories || 2200} kcal target, completing your 45-minute workouts, and logging your weights for progressive overload!`,
      provider: 'Local Fitness Coach'
    };
  }
};
