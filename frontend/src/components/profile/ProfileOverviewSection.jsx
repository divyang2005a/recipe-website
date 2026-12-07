import React from 'react';
import {
  User, Sparkles, Utensils, Clock, Heart, Flame, Award, Upload, Edit3, Dumbbell, Target, Salad, Calendar, Star, ChevronRight, Activity, Sun, Moon
} from 'lucide-react';
import { culinaryImageService } from '../../services/culinaryImageService';

export default function ProfileOverviewSection({ ctx }) {
  const {
    activeDietChoice,
    activeGoal,
    activityLevel,
    avatarUrl,
    calorieMatchedDishes,
    colors,
    cookedRecipes,
    cookingTime,
    dailyTimingMeals,
    dietChoice,
    difficulty,
    displayName,
    email,
    favoriteCuisines,
    favorites,
    gymStatus,
    handleSaveAll,
    isDark,
    mealsIPlan,
    memberSince,
    navigateToHome,
    nutritionFocus,
    personalizedMeals,
    preferredDishes,
    primaryGoal,
    profileCompletion,
    searchIntent,
    searchQuery,
    secondaryGoals,
    selectedAllergies,
    selectedDislikes,
    setAvatarUrl,
    setEditModal,
    setSelectedRecipe,
    setSidebarSection,
    spiceLevel,
    targetCalories,
    targetMacros,
    userAge,
    userHeight,
    userWeight,
    workoutDays,
    workoutTracker
  } = ctx;

  return (
              <>
                {/* Editorial Health Journey Banner (Template Reference) */}
                <div
                  className="rounded-2xl border overflow-hidden shadow-sm relative flex flex-col sm:flex-row items-center justify-between gap-5 p-6 sm:p-7"
                  style={{
                    background: isDark
                      ? 'linear-gradient(120deg, #1B0D11 0%, #2B161C 60%, #381E26 100%)'
                      : 'linear-gradient(120deg, #E2DDE3 0%, #D9D2DC 60%, #C9C0CC 100%)',
                    borderColor: colors.cardBorder
                  }}
                >
                  <div className="space-y-2 max-w-lg text-center sm:text-left">
                    <span className="text-[11px] font-semibold uppercase tracking-widest" style={{ color: colors.primary }}>
                      Personal Wellness Hub
                    </span>
                    <h2 className="font-serif text-xl sm:text-2xl font-semibold tracking-tight leading-snug" style={{ color: colors.text }}>
                      Your Health Journey<br />Stronger, Healthier, Happier!
                    </h2>
                    <p className="text-xs leading-relaxed" style={{ color: colors.secondaryText }}>
                      Track your nutrition, workouts, and daily habits in one calm place.
                    </p>
                    <div className="pt-1">
                      <button
                        type="button"
                        onClick={() => setSidebarSection('workout')}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-white shadow-sm transition-opacity hover:opacity-90"
                        style={{ backgroundColor: colors.primary }}
                      >
                        <span>View Progress</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Circular Profile Completion Ring */}
                  <div
                    className="flex flex-col items-center justify-center p-4 rounded-2xl border shrink-0 min-w-[140px] workout-glass"
                  >
                    <div className="relative w-20 h-20 flex items-center justify-center">
                      <svg className="w-20 h-20 -rotate-90" viewBox="0 0 80 80">
                        <circle cx="40" cy="40" r="32" fill="none" stroke={isDark ? '#462831' : '#D9D2DC'} strokeWidth="7" />
                        <circle
                          cx="40"
                          cy="40"
                          r="32"
                          fill="none"
                          stroke={colors.primary}
                          strokeWidth="7"
                          strokeLinecap="round"
                          strokeDasharray={2 * Math.PI * 32}
                          strokeDashoffset={2 * Math.PI * 32 * (1 - (profileCompletion || 0) / 100)}
                        />
                      </svg>
                      <span className="absolute text-base font-bold font-mono" style={{ color: colors.text }}>
                        {profileCompletion}%
                      </span>
                    </div>
                    <span className="text-[11px] font-medium mt-1.5" style={{ color: colors.secondaryText }}>
                      Profile Complete
                    </span>
                  </div>
                </div>

                {/* TOP HEADER: User Avatar, Name, Email, Completion Bar, Edit Button */}
                <div 
                  className="p-6 sm:p-8 rounded-2xl border shadow-md relative overflow-hidden workout-glass"
                >
                  <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
                    
                    {/* Left: Avatar + Details */}
                    <div className="flex flex-col sm:flex-row items-center gap-5 text-center sm:text-left">
                      <div className="relative">
                        <img
                          src={avatarUrl}
                          alt={displayName}
                          className="w-20 h-20 sm:w-24 sm:h-24 rounded-full object-cover border-4 shadow-md"
                          style={{ borderColor: colors.innerCard }}
                        />
                        <label 
                          className="absolute bottom-0 right-0 p-1.5 rounded-full cursor-pointer shadow-md transition-transform hover:scale-110"
                          style={{ backgroundColor: colors.primary, color: '#FFFFFF' }}
                          title="Update photo"
                        >
                          <Upload className="w-3 h-3 stroke-[2.5]" />
                          <input 
                            type="file" 
                            accept="image/*" 
                            className="hidden" 
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) {
                                const reader = new FileReader();
                                reader.onload = () => {
                                  setAvatarUrl(reader.result);
                                  handleSaveAll({ avatarUrl: reader.result });
                                };
                                reader.readAsDataURL(file);
                              }
                            }} 
                          />
                        </label>
                      </div>

                      <div className="space-y-1">
                        <div className="flex items-center justify-center sm:justify-start gap-2">
                          <h2 className="font-display text-xl sm:text-2xl font-black tracking-tight" style={{ color: colors.text }}>
                            {displayName}
                          </h2>
                          <div className="w-4 h-4 rounded-full bg-blue-500 text-white flex items-center justify-center text-[10px] font-bold">
                            ✓
                          </div>
                        </div>
                        <p className="text-xs font-medium" style={{ color: colors.secondaryText }}>
                          {email}
                        </p>
                        <p className="text-[11px] font-mono flex items-center justify-center sm:justify-start gap-1" style={{ color: colors.secondaryText }}>
                          <Calendar className="w-3 h-3" />
                          <span>Member since: {memberSince}</span>
                        </p>

                        {/* Dynamic Profile Completion Bar */}
                        <div className="pt-2 w-full max-w-xs">
                          <div className="flex items-center justify-between text-[11px] font-bold pb-1">
                            <span style={{ color: colors.text }}>Profile Completion</span>
                            <span style={{ color: colors.primary }}>{profileCompletion || 0}%</span>
                          </div>
                          <div className="w-full h-2 rounded-full overflow-hidden bg-[#C2D4D3]/40 dark:bg-[#7B9DA5]/60">
                            <div className="h-full rounded-full transition-all duration-500" style={{ width: `${profileCompletion || 0}%`, backgroundColor: colors.primary }} />
                          </div>
                        </div>

                        {/* Separate Live Activity Counts: Saved vs Cooked vs Workouts */}
                        <div className="flex flex-wrap gap-2 pt-2">
                          <span className="text-[10px] font-mono font-bold px-2.5 py-1 rounded-full bg-[#EAA52C]/10 dark:bg-[#EAA52C]/10 text-[#7B9DA5] dark:text-[#EAA52C]">
                            ❤️ {favorites?.length || 0} Saved
                          </span>
                          <span className="text-[10px] font-mono font-bold px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-500">
                            🍳 {cookedRecipes?.length || 0} Cooked
                          </span>
                          <span className="text-[10px] font-mono font-bold px-2.5 py-1 rounded-full bg-amber-500/10 text-amber-500">
                            🏋️ {Array.isArray(workoutTracker?.completedDays) ? workoutTracker.completedDays.length : Object.values(workoutTracker?.completedDays || {}).filter(d => d === true || d?.completed).length}/7 Workouts
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Right: Edit Profile Button */}
                    <button
                      type="button"
                      onClick={() => setEditModal('editProfile')}
                      className="px-5 py-2 rounded-full text-xs font-bold border transition-all active:scale-95 shadow-sm flex items-center gap-1.5 shrink-0 workout-glass-soft" style={{ borderColor: colors.cardBorder,
                        color: colors.primary 
                       }}
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Edit Profile</span>
                    </button>

                  </div>
                </div>

                {/* 6 PROFILE & FITNESS CARDS (2-Column Grid as shown in Reference Image) */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

                  {/* 1. My Fitness Lifestyle */}
                  <div 
                    className="p-5 sm:p-6 rounded-2xl border shadow-sm relative overflow-hidden flex flex-col justify-between workout-glass"
                  >
                    <div>
                      <div className="flex items-center justify-between pb-3 border-b" style={{ borderColor: colors.cardBorder }}>
                        <div className="flex items-center gap-2">
                          <Dumbbell className="w-4 h-4" style={{ color: colors.primary }} />
                          <h3 className="font-display font-black text-sm" style={{ color: colors.text }}>My Fitness Lifestyle</h3>
                        </div>
                        <button
                          onClick={() => setEditModal('fitnessLifestyle')}
                          className="px-3 py-1 rounded-full text-[11px] font-bold border transition-all hover:scale-105 active:scale-95 workout-glass-soft" style={{ borderColor: colors.cardBorder, color: colors.text  }}
                        >
                          Edit
                        </button>
                      </div>

                      <div className="py-3.5 space-y-3">
                        <div>
                          <p className="text-[10px] font-mono uppercase" style={{ color: colors.secondaryText }}>Gym Status</p>
                          <p className="text-xs font-bold flex items-center gap-1" style={{ color: colors.primary }}>
                            <Dumbbell className="w-3 h-3" />
                            <span>{gymStatus}</span>
                          </p>
                        </div>

                        <div>
                          <p className="text-[10px] font-mono uppercase" style={{ color: colors.secondaryText }}>Activity Level</p>
                          <p className="text-xs font-bold flex items-center gap-1" style={{ color: colors.text }}>
                            <Activity className="w-3 h-3 text-amber-500" />
                            <span>{activityLevel}</span>
                          </p>
                        </div>

                        <div>
                          <p className="text-[10px] font-mono uppercase" style={{ color: colors.secondaryText }}>Workout Days</p>
                          <p className="text-xs font-bold flex items-center gap-1" style={{ color: colors.text }}>
                            <Clock className="w-3 h-3 text-emerald-500" />
                            <span>{workoutDays}</span>
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="absolute bottom-2 right-3 opacity-15 pointer-events-none">
                      <Dumbbell className="w-20 h-20" style={{ color: colors.primary }} />
                    </div>
                  </div>

                  {/* 2. My Fitness Goals */}
                  <div 
                    className="p-5 sm:p-6 rounded-2xl border shadow-sm relative overflow-hidden flex flex-col justify-between workout-glass"
                  >
                    <div>
                      <div className="flex items-center justify-between pb-3 border-b" style={{ borderColor: colors.cardBorder }}>
                        <div className="flex items-center gap-2">
                          <Target className="w-4 h-4" style={{ color: colors.primary }} />
                          <h3 className="font-display font-black text-sm" style={{ color: colors.text }}>My Fitness Goals</h3>
                        </div>
                        <button
                          onClick={() => setEditModal('fitnessGoals')}
                          className="px-3 py-1 rounded-full text-[11px] font-bold border transition-all hover:scale-105 active:scale-95 workout-glass-soft" style={{ borderColor: colors.cardBorder, color: colors.text  }}
                        >
                          Edit
                        </button>
                      </div>

                      <div className="py-3.5 space-y-3">
                        <div>
                          <p className="text-[10px] font-mono uppercase" style={{ color: colors.secondaryText }}>Primary Goal</p>
                          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold text-white mt-1 shadow-sm" style={{ backgroundColor: colors.primary }}>
                            <Award className="w-3 h-3" />
                            <span>{primaryGoal}</span>
                          </div>
                        </div>

                        <div>
                          <p className="text-[10px] font-mono uppercase" style={{ color: colors.secondaryText }}>Secondary Goals</p>
                          <p className="text-xs font-semibold leading-relaxed mt-0.5" style={{ color: colors.text }}>
                            {secondaryGoals.join(', ')}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="absolute bottom-2 right-3 opacity-15 pointer-events-none">
                      <Target className="w-20 h-20" style={{ color: colors.primary }} />
                    </div>
                  </div>

                  {/* 3. My Food Preferences */}
                  <div 
                    className="p-5 sm:p-6 rounded-2xl border shadow-sm relative overflow-hidden flex flex-col justify-between workout-glass"
                  >
                    <div>
                      <div className="flex items-center justify-between pb-3 border-b" style={{ borderColor: colors.cardBorder }}>
                        <div className="flex items-center gap-2">
                          <Heart className="w-4 h-4 text-[#7B9DA5] dark:text-[#EAA52C] fill-[#651926] dark:fill-[#C85A6E]" />
                          <h3 className="font-display font-black text-sm" style={{ color: colors.text }}>My Food Preferences</h3>
                        </div>
                        <button
                          onClick={() => setEditModal('foodPreferences')}
                          className="px-3 py-1 rounded-full text-[11px] font-bold border transition-all hover:scale-105 active:scale-95 workout-glass-soft" style={{ borderColor: colors.cardBorder, color: colors.text  }}
                        >
                          Edit
                        </button>
                      </div>

                      <div className="py-3.5 space-y-2.5">
                        <div>
                          <p className="text-[10px] font-mono uppercase" style={{ color: colors.secondaryText }}>Allergies</p>
                          <div className="flex flex-wrap gap-1.5 mt-1">
                            {selectedAllergies.map(a => (
                              <span key={a} className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#EAA52C]/15 dark:bg-[#EAA52C]/15 text-[#7B9DA5] dark:text-[#EAA52C] border border-[#7B9DA5]/30 dark:border-[#EAA52C]/30">
                                {a} ✕
                              </span>
                            ))}
                          </div>
                        </div>

                        <div>
                          <p className="text-[10px] font-mono uppercase" style={{ color: colors.secondaryText }}>Dislikes</p>
                          <div className="flex flex-wrap gap-1.5 mt-1">
                            {selectedDislikes.map(d => (
                              <span key={d} className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#C2D4D3]/40 dark:bg-[#7B9DA5]/60 text-neutral-700 dark:text-neutral-300">
                                {d} ✕
                              </span>
                            ))}
                          </div>
                        </div>

                        <div>
                          <p className="text-[10px] font-mono uppercase" style={{ color: colors.secondaryText }}>Favorite Cuisines</p>
                          <div className="flex flex-wrap gap-1.5 mt-1">
                            {favoriteCuisines.map(c => (
                              <span key={c} className="px-2.5 py-0.5 rounded-full text-[10px] font-bold border" style={{ borderColor: colors.cardBorder, color: colors.text }}>
                                {c} ✕
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="absolute bottom-3 right-3 w-16 h-16 rounded-full overflow-hidden shadow-md border-2" style={{ borderColor: colors.innerCard }}>
                      <img src="https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=200&q=80" alt="Dish" className="w-full h-full object-cover" />
                    </div>
                  </div>

                  {/* 4. My Diet & Nutrition */}
                  <div 
                    className="p-5 sm:p-6 rounded-2xl border shadow-sm relative overflow-hidden flex flex-col justify-between workout-glass"
                  >
                    <div>
                      <div className="flex items-center justify-between pb-3 border-b" style={{ borderColor: colors.cardBorder }}>
                        <div className="flex items-center gap-2">
                          <Salad className="w-4 h-4 text-emerald-500" />
                          <h3 className="font-display font-black text-sm" style={{ color: colors.text }}>My Diet & Nutrition</h3>
                        </div>
                        <button
                          onClick={() => setEditModal('dietNutrition')}
                          className="px-3 py-1 rounded-full text-[11px] font-bold border transition-all hover:scale-105 active:scale-95 workout-glass-soft" style={{ borderColor: colors.cardBorder, color: colors.text  }}
                        >
                          Edit
                        </button>
                      </div>

                      <div className="py-3.5 space-y-3">
                        <div>
                          <p className="text-[10px] font-mono uppercase" style={{ color: colors.secondaryText }}>Diet Choice</p>
                          <p className="text-xs font-bold flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 mt-0.5">
                            <span className="w-2 h-2 rounded-full bg-emerald-500" />
                            <span>{dietChoice}</span>
                          </p>
                        </div>

                        <div>
                          <p className="text-[10px] font-mono uppercase" style={{ color: colors.secondaryText }}>Spice Level</p>
                          <p className="text-xs font-bold flex items-center gap-1 mt-0.5" style={{ color: colors.text }}>
                            <span>🌶️</span>
                            <span>{spiceLevel}</span>
                          </p>
                        </div>

                        <div>
                          <p className="text-[10px] font-mono uppercase" style={{ color: colors.secondaryText }}>Nutrition Focus</p>
                          <p className="text-xs font-semibold mt-0.5" style={{ color: colors.text }}>
                            🔥 {nutritionFocus.join(', ')}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="absolute bottom-3 right-3 w-16 h-16 rounded-full overflow-hidden shadow-md border-2" style={{ borderColor: colors.innerCard }}>
                      <img src="https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=200&q=80" alt="Salad" className="w-full h-full object-cover" />
                    </div>
                  </div>

                  {/* 5. My Meal Plan */}
                  <div 
                    className="p-5 sm:p-6 rounded-2xl border shadow-sm relative overflow-hidden flex flex-col justify-between workout-glass"
                  >
                    <div>
                      <div className="flex items-center justify-between pb-3 border-b" style={{ borderColor: colors.cardBorder }}>
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4 text-[#7B9DA5] dark:text-[#EAA52C]" />
                          <h3 className="font-display font-black text-sm" style={{ color: colors.text }}>My Meal Plan</h3>
                        </div>
                        <button
                          onClick={() => setEditModal('mealPlan')}
                          className="px-3 py-1 rounded-full text-[11px] font-bold border transition-all hover:scale-105 active:scale-95 workout-glass-soft" style={{ borderColor: colors.cardBorder, color: colors.text  }}
                        >
                          Edit
                        </button>
                      </div>

                      <div className="py-3.5 space-y-2">
                        <p className="text-[10px] font-mono uppercase" style={{ color: colors.secondaryText }}>Meals I Plan</p>
                        <div className="flex flex-wrap gap-2">
                          {mealsIPlan.map(m => (
                            <span key={m} className="px-3 py-1 rounded-xl text-xs font-bold text-white shadow-sm" style={{ backgroundColor: colors.primary }}>
                              {m}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="absolute bottom-3 right-3 w-16 h-16 rounded-full overflow-hidden shadow-md border-2" style={{ borderColor: colors.innerCard }}>
                      <img src="https://images.unsplash.com/photo-1525351484163-7529414344d8?auto=format&fit=crop&w=200&q=80" alt="Meal" className="w-full h-full object-cover" />
                    </div>
                  </div>

                  {/* 6. Recipe Preferences */}
                  <div 
                    className="p-5 sm:p-6 rounded-2xl border shadow-sm relative overflow-hidden flex flex-col justify-between workout-glass"
                  >
                    <div>
                      <div className="flex items-center justify-between pb-3 border-b" style={{ borderColor: colors.cardBorder }}>
                        <div className="flex items-center gap-2">
                          <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
                          <h3 className="font-display font-black text-sm" style={{ color: colors.text }}>Recipe Preferences</h3>
                        </div>
                        <button
                          onClick={() => setEditModal('recipePreferences')}
                          className="px-3 py-1 rounded-full text-[11px] font-bold border transition-all hover:scale-105 active:scale-95 workout-glass-soft" style={{ borderColor: colors.cardBorder, color: colors.text  }}
                        >
                          Edit
                        </button>
                      </div>

                      <div className="py-3.5 space-y-3">
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <p className="text-[10px] font-mono uppercase" style={{ color: colors.secondaryText }}>Cooking Time</p>
                            <p className="text-xs font-bold mt-0.5" style={{ color: colors.text }}>{cookingTime}</p>
                          </div>
                          <div>
                            <p className="text-[10px] font-mono uppercase" style={{ color: colors.secondaryText }}>Difficulty</p>
                            <p className="text-xs font-bold mt-0.5" style={{ color: colors.text }}>{difficulty}</p>
                          </div>
                        </div>

                        <div>
                          <p className="text-[10px] font-mono uppercase" style={{ color: colors.secondaryText }}>Preferred Foods</p>
                          <p className="text-xs font-semibold mt-0.5" style={{ color: colors.text }}>{preferredDishes}</p>
                        </div>
                      </div>
                    </div>

                    <div className="absolute bottom-3 right-3 w-16 h-16 rounded-full overflow-hidden shadow-md border-2" style={{ borderColor: colors.innerCard }}>
                      <img src="https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=200&q=80" alt="Pizza" className="w-full h-full object-cover" />
                    </div>
                  </div>

                </div>

                {/* YOUR PERSONALIZED DASHBOARD (Banner + 4 Key Stat Badges) */}
                <div 
                  className="rounded-2xl border shadow-lg overflow-hidden workout-glass"
                >
                  <div className="p-4 sm:p-5 flex items-center justify-between border-b" style={{ borderColor: colors.cardBorder }}>
                    <div className="flex items-center gap-2">
                      <Activity className="w-4 h-4" style={{ color: colors.primary }} />
                      <h3 className="font-display font-black text-sm sm:text-base tracking-tight" style={{ color: colors.text }}>
                        Your Personalized Dashboard
                      </h3>
                    </div>
                    <button
                      onClick={() => setEditModal('fitnessGoals')}
                      className="text-xs font-bold flex items-center gap-1"
                      style={{ color: colors.primary }}
                    >
                      <span>Update Goals</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* 4 Primary Highlight Badges Strip */}
                  <div 
                    className="grid grid-cols-2 md:grid-cols-4 divide-y md:divide-y-0 md:divide-x text-white p-2"
                    style={{ background: colors.bannerGradient }}
                  >
                    <div className="p-3 sm:p-4 flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
                        <Dumbbell className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <p className="text-sm font-black leading-tight">{primaryGoal}</p>
                        <p className="text-[10px] text-white/80 uppercase font-mono">Your Fitness Goal</p>
                      </div>
                    </div>

                    <div className="p-3 sm:p-4 flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
                        <Flame className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <p className="text-sm font-black leading-tight">{workoutDays}</p>
                        <p className="text-[10px] text-white/80 uppercase font-mono">Workout Frequency</p>
                      </div>
                    </div>

                    <div className="p-3 sm:p-4 flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
                        <Salad className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <p className="text-sm font-black leading-tight">{nutritionFocus[0] || 'High Protein'}</p>
                        <p className="text-[10px] text-white/80 uppercase font-mono">Diet Preference</p>
                      </div>
                    </div>

                    <div className="p-3 sm:p-4 flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
                        <Heart className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <p className="text-sm font-black leading-tight">{favoriteCuisines[0] || 'Italian'}</p>
                        <p className="text-[10px] text-white/80 uppercase font-mono">Favorite Cuisine</p>
                      </div>
                    </div>
                  </div>

                  {/* YOUR DAILY MEAL IDEAS */}
                  <div className="p-5 sm:p-6 space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Sparkles className="w-4 h-4 text-amber-400" />
                        <h4 className="font-display font-black text-sm" style={{ color: colors.text }}>
                          Your Daily Meal Ideas
                        </h4>
                      </div>
                      <button
                        type="button"
                        onClick={() => navigateToHome('/')}
                        className="text-xs font-bold"
                        style={{ color: colors.primary }}
                      >
                        See More →
                      </button>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5">
                      {personalizedMeals.map((meal) => {
                        const imgUrl = meal.image_url || culinaryImageService.getRealisticFoodImage(meal.title, meal.category, meal.cuisine);
                        return (
                          <div
                            key={meal.id}
                            onClick={() => setSelectedRecipe(meal)}
                            className="rounded-2xl border overflow-hidden cursor-pointer group transition-all hover:-translate-y-1 shadow-sm workout-glass-soft"
                          >
                            <div className="aspect-[4/3] w-full overflow-hidden bg-neutral-900 relative">
                              <img
                                src={imgUrl}
                                alt={meal.title}
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                onError={(e) => {
                                  const fallback = culinaryImageService.getRealisticFoodImage(meal.title, meal.category, meal.cuisine, true);
                                  if (e.target.src !== fallback) e.target.src = fallback;
                                }}
                              />
                              <div className="absolute top-2 right-2 w-6 h-6 rounded-full bg-black/60 backdrop-blur-sm flex items-center justify-center text-white">
                                <Heart className="w-3 h-3 text-[#7B9DA5] dark:text-[#EAA52C] fill-[#651926] dark:fill-[#C85A6E]" />
                              </div>
                            </div>

                            <div className="p-2.5 space-y-1">
                              <p className="text-xs font-bold truncate group-hover:text-primary transition-colors" style={{ color: colors.text }}>
                                {meal.title}
                              </p>
                              <div className="flex items-center justify-between text-[10px] font-mono" style={{ color: colors.secondaryText }}>
                                <span className="flex items-center gap-0.5 text-amber-500">
                                  <Star className="w-2.5 h-2.5 fill-current" />
                                  <span>{meal.rating || '4.8'}</span>
                                </span>
                                <span>• {meal.cook_time || 20} mins</span>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* SMART CALORIE CALCULATOR & MACRO TARGETS (Weight, Height, Age Personalized) */}
                  <div className="p-5 sm:p-6 space-y-5 border-t" style={{ borderColor: colors.cardBorder }}>
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Flame className="w-5 h-5 text-amber-500" />
                        <div>
                          <h4 className="font-display font-black text-sm sm:text-base" style={{ color: colors.text }}>
                            Smart Calorie & Macro Target Calculator
                          </h4>
                          <p className="text-[11px] font-medium" style={{ color: colors.secondaryText }}>
                            Personalized using Mifflin-St Jeor equation (Weight: {userWeight}kg, Height: {userHeight}cm, Age: {userAge}y)
                          </p>
                        </div>
                      </div>
                      <button
                        onClick={() => setEditModal('fitnessGoals')}
                        className="self-start sm:self-auto px-3 py-1 rounded-full text-xs font-bold border transition-all hover:scale-105 active:scale-95 workout-glass-soft" style={{ borderColor: colors.cardBorder, color: colors.primary  }}
                      >
                        Adjust Metrics
                      </button>
                    </div>

                    {/* Calorie & Macro Metric Cards */}
                    {searchIntent && (
                      <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-between text-xs">
                        <span className="font-semibold text-amber-600 dark:text-amber-400">
                          🔍 Live Search Adapted: "{searchQuery}" → Goal: {activeGoal}, Diet: {activeDietChoice}
                        </span>
                        <span className="font-mono text-[10px] font-bold text-[#1A3544] dark:text-[#C2D4D3]">
                          Auto-Calculated
                        </span>
                      </div>
                    )}

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      <div 
                        className="p-3.5 rounded-2xl border text-center transition-all hover:scale-[1.02] workout-glass-soft"
                      >
                        <p className="text-[10px] font-mono uppercase" style={{ color: colors.secondaryText }}>Daily Target</p>
                        <p className="text-lg sm:text-xl font-black mt-0.5" style={{ color: colors.primary }}>
                          {targetCalories} <span className="text-xs font-normal">kcal</span>
                        </p>
                        <span className="inline-block mt-1 text-[9px] font-mono px-2 py-0.5 rounded-full bg-[#EAA52C]/10 dark:bg-[#EAA52C]/10 text-[#7B9DA5] dark:text-[#EAA52C] font-bold">
                          {primaryGoal}
                        </span>
                      </div>

                      <div 
                        className="p-3.5 rounded-2xl border text-center transition-all hover:scale-[1.02] workout-glass-soft"
                      >
                        <p className="text-[10px] font-mono uppercase" style={{ color: colors.secondaryText }}>Protein Target</p>
                        <p className="text-lg sm:text-xl font-black mt-0.5 text-blue-500">
                          {targetMacros.proteinGrams}g
                        </p>
                        <span className="inline-block mt-1 text-[9px] font-mono px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-500 font-bold">
                          {targetMacros.proteinPercent}% Daily
                        </span>
                      </div>

                      <div 
                        className="p-3.5 rounded-2xl border text-center transition-all hover:scale-[1.02] workout-glass-soft"
                      >
                        <p className="text-[10px] font-mono uppercase" style={{ color: colors.secondaryText }}>Carbs Target</p>
                        <p className="text-lg sm:text-xl font-black mt-0.5 text-amber-500">
                          {targetMacros.carbGrams}g
                        </p>
                        <span className="inline-block mt-1 text-[9px] font-mono px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-500 font-bold">
                          {targetMacros.carbPercent}% Energy
                        </span>
                      </div>

                      <div 
                        className="p-3.5 rounded-2xl border text-center transition-all hover:scale-[1.02] workout-glass-soft"
                      >
                        <p className="text-[10px] font-mono uppercase" style={{ color: colors.secondaryText }}>Healthy Fats</p>
                        <p className="text-lg sm:text-xl font-black mt-0.5 text-emerald-500">
                          {targetMacros.fatGrams}g
                        </p>
                        <span className="inline-block mt-1 text-[9px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-500 font-bold">
                          {targetMacros.fatPercent}% Essential
                        </span>
                      </div>
                    </div>

                    {/* CALORIE & DIET TARGET MATCHED RECIPES */}
                    <div className="pt-3">
                      <div className="flex items-center justify-between pb-3">
                        <div className="flex items-center gap-2">
                          <Salad className="w-4 h-4 text-emerald-500" />
                          <h5 className="font-display font-bold text-xs sm:text-sm" style={{ color: colors.text }}>
                            Calorie & Diet Recommended Dishes
                          </h5>
                          <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 font-bold">
                            ~{Math.round(targetCalories * 0.35)} kcal/meal
                          </span>
                        </div>
                        <span className="text-[10px] font-mono" style={{ color: colors.secondaryText }}>
                          Diet: {dietChoice}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5">
                        {calorieMatchedDishes.map((meal) => {
                          const imgUrl = meal.image_url || culinaryImageService.getRealisticFoodImage(meal.title, meal.category, meal.cuisine);
                          return (
                            <div
                              key={meal.id}
                              onClick={() => setSelectedRecipe(meal)}
                              className="rounded-2xl border overflow-hidden cursor-pointer group transition-all hover:-translate-y-1 shadow-sm workout-glass-soft"
                            >
                              <div className="aspect-[4/3] w-full overflow-hidden bg-neutral-900 relative">
                                <img
                                  src={imgUrl}
                                  alt={meal.title}
                                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                  onError={(e) => {
                                    const fallback = culinaryImageService.getRealisticFoodImage(meal.title, meal.category, meal.cuisine, true);
                                    if (e.target.src !== fallback) e.target.src = fallback;
                                  }}
                                />
                                <div className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-black/70 backdrop-blur-sm text-[10px] font-bold text-amber-400">
                                  🔥 {meal.calories || 380} kcal
                                </div>
                                <div className="absolute top-2 right-2 w-6 h-6 rounded-full bg-black/60 backdrop-blur-sm flex items-center justify-center text-white">
                                  <Heart className="w-3 h-3 text-[#7B9DA5] dark:text-[#EAA52C] fill-[#651926] dark:fill-[#C85A6E]" />
                                </div>
                              </div>

                              <div className="p-2.5 space-y-1">
                                <p className="text-xs font-bold truncate group-hover:text-primary transition-colors" style={{ color: colors.text }}>
                                  {meal.title}
                                </p>
                                <div className="flex items-center justify-between text-[10px] font-mono" style={{ color: colors.secondaryText }}>
                                  <span className="text-blue-500 font-bold">
                                    {meal.protein || '22g'} Pro
                                  </span>
                                  <span>{meal.cook_time || 20}m</span>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* WHAT TO EAT: MORNING, LUNCH & DINNER SMART MEAL TIMING GUIDE */}
                    <div className="pt-6 border-t" style={{ borderColor: colors.cardBorder }}>
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 gap-1">
                        <div>
                          <div className="flex items-center gap-2">
                            <Clock className="w-4 h-4" style={{ color: colors.primary }} />
                            <h5 className="font-display font-black text-sm sm:text-base tracking-tight" style={{ color: colors.text }}>
                              Daily Meal Guide: Morning, Lunch & Dinner
                            </h5>
                          </div>
                          <p className="text-[11px]" style={{ color: colors.secondaryText }}>
                            Know exactly what to eat at each time of the day tailored to your {primaryGoal} goal
                          </p>
                        </div>
                        <span className="text-[10px] font-mono px-2.5 py-1 rounded-full border self-start sm:self-auto workout-glass-soft" style={{ borderColor: colors.cardBorder, color: colors.primary  }}>
                          Personalized Schedule
                        </span>
                      </div>

                      {/* 3 Columns: Morning, Lunch, Dinner */}
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        
                        {/* 1. MORNING BREAKFAST */}
                        <div 
                          className="p-4 rounded-2xl border flex flex-col justify-between transition-all hover:shadow-md workout-glass-soft"
                        >
                          <div>
                            <div className="flex items-center justify-between pb-2 border-b" style={{ borderColor: colors.cardBorder }}>
                              <div className="flex items-center gap-2">
                                <div className="w-7 h-7 rounded-lg bg-amber-500/10 flex items-center justify-center text-amber-500">
                                  <Sun className="w-4 h-4" />
                                </div>
                                <div>
                                  <h6 className="text-xs font-black" style={{ color: colors.text }}>{dailyTimingMeals.morning.title}</h6>
                                  <p className="text-[9px] font-mono text-amber-500">{dailyTimingMeals.morning.timing}</p>
                                </div>
                              </div>
                              <span className="text-[10px] font-bold font-mono px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-400">
                                ~{dailyTimingMeals.morning.targetCal} kcal
                              </span>
                            </div>

                            <p className="text-[10px] font-semibold py-2" style={{ color: colors.secondaryText }}>
                              ✨ {dailyTimingMeals.morning.badge}
                            </p>

                            {/* Morning Dishes List */}
                            <div className="space-y-2 mt-1">
                              {dailyTimingMeals.morning.dishes.map((dish) => {
                                const imgUrl = dish.image_url || culinaryImageService.getRealisticFoodImage(dish.title, dish.category, dish.cuisine);
                                return (
                                  <div
                                    key={dish.id}
                                    onClick={() => setSelectedRecipe(dish)}
                                    className="p-2 rounded-xl border flex items-center gap-2.5 cursor-pointer group transition-all hover:scale-[1.02] workout-glass"
                                  >
                                    <div className="w-11 h-11 rounded-lg overflow-hidden shrink-0 bg-neutral-900">
                                      <img src={imgUrl} alt={dish.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform" />
                                    </div>
                                    <div className="flex-grow min-w-0">
                                      <p className="text-xs font-bold truncate group-hover:text-primary transition-colors" style={{ color: colors.text }}>
                                        {dish.title}
                                      </p>
                                      <div className="flex items-center gap-2 text-[10px] font-mono" style={{ color: colors.secondaryText }}>
                                        <span className="text-amber-500 font-bold">{dish.calories || 320} kcal</span>
                                        <span>• {dish.protein || '18g'} pro</span>
                                      </div>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        </div>

                        {/* 2. AFTERNOON LUNCH */}
                        <div 
                          className="p-4 rounded-2xl border flex flex-col justify-between transition-all hover:shadow-md workout-glass-soft"
                        >
                          <div>
                            <div className="flex items-center justify-between pb-2 border-b" style={{ borderColor: colors.cardBorder }}>
                              <div className="flex items-center gap-2">
                                <div className="w-7 h-7 rounded-lg bg-orange-500/10 flex items-center justify-center text-orange-500">
                                  <Utensils className="w-4 h-4" />
                                </div>
                                <div>
                                  <h6 className="text-xs font-black" style={{ color: colors.text }}>{dailyTimingMeals.lunch.title}</h6>
                                  <p className="text-[9px] font-mono text-orange-500">{dailyTimingMeals.lunch.timing}</p>
                                </div>
                              </div>
                              <span className="text-[10px] font-bold font-mono px-2 py-0.5 rounded-full bg-orange-500/15 text-orange-600 dark:text-orange-400">
                                ~{dailyTimingMeals.lunch.targetCal} kcal
                              </span>
                            </div>

                            <p className="text-[10px] font-semibold py-2" style={{ color: colors.secondaryText }}>
                              ⚡ {dailyTimingMeals.lunch.badge}
                            </p>

                            {/* Lunch Dishes List */}
                            <div className="space-y-2 mt-1">
                              {dailyTimingMeals.lunch.dishes.map((dish) => {
                                const imgUrl = dish.image_url || culinaryImageService.getRealisticFoodImage(dish.title, dish.category, dish.cuisine);
                                return (
                                  <div
                                    key={dish.id}
                                    onClick={() => setSelectedRecipe(dish)}
                                    className="p-2 rounded-xl border flex items-center gap-2.5 cursor-pointer group transition-all hover:scale-[1.02] workout-glass"
                                  >
                                    <div className="w-11 h-11 rounded-lg overflow-hidden shrink-0 bg-neutral-900">
                                      <img src={imgUrl} alt={dish.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform" />
                                    </div>
                                    <div className="flex-grow min-w-0">
                                      <p className="text-xs font-bold truncate group-hover:text-primary transition-colors" style={{ color: colors.text }}>
                                        {dish.title}
                                      </p>
                                      <div className="flex items-center gap-2 text-[10px] font-mono" style={{ color: colors.secondaryText }}>
                                        <span className="text-orange-500 font-bold">{dish.calories || 480} kcal</span>
                                        <span>• {dish.protein || '26g'} pro</span>
                                      </div>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        </div>

                        {/* 3. EVENING DINNER */}
                        <div 
                          className="p-4 rounded-2xl border flex flex-col justify-between transition-all hover:shadow-md workout-glass-soft"
                        >
                          <div>
                            <div className="flex items-center justify-between pb-2 border-b" style={{ borderColor: colors.cardBorder }}>
                              <div className="flex items-center gap-2">
                                <div className="w-7 h-7 rounded-lg bg-indigo-500/10 flex items-center justify-center text-indigo-500">
                                  <Moon className="w-4 h-4" />
                                </div>
                                <div>
                                  <h6 className="text-xs font-black" style={{ color: colors.text }}>{dailyTimingMeals.dinner.title}</h6>
                                  <p className="text-[9px] font-mono text-indigo-500">{dailyTimingMeals.dinner.timing}</p>
                                </div>
                              </div>
                              <span className="text-[10px] font-bold font-mono px-2 py-0.5 rounded-full bg-indigo-500/15 text-indigo-600 dark:text-indigo-400">
                                ~{dailyTimingMeals.dinner.targetCal} kcal
                              </span>
                            </div>

                            <p className="text-[10px] font-semibold py-2" style={{ color: colors.secondaryText }}>
                              🌙 {dailyTimingMeals.dinner.badge}
                            </p>

                            {/* Dinner Dishes List */}
                            <div className="space-y-2 mt-1">
                              {dailyTimingMeals.dinner.dishes.map((dish) => {
                                const imgUrl = dish.image_url || culinaryImageService.getRealisticFoodImage(dish.title, dish.category, dish.cuisine);
                                return (
                                  <div
                                    key={dish.id}
                                    onClick={() => setSelectedRecipe(dish)}
                                    className="p-2 rounded-xl border flex items-center gap-2.5 cursor-pointer group transition-all hover:scale-[1.02] workout-glass"
                                  >
                                    <div className="w-11 h-11 rounded-lg overflow-hidden shrink-0 bg-neutral-900">
                                      <img src={imgUrl} alt={dish.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform" />
                                    </div>
                                    <div className="flex-grow min-w-0">
                                      <p className="text-xs font-bold truncate group-hover:text-primary transition-colors" style={{ color: colors.text }}>
                                        {dish.title}
                                      </p>
                                      <div className="flex items-center gap-2 text-[10px] font-mono" style={{ color: colors.secondaryText }}>
                                        <span className="text-indigo-500 font-bold">{dish.calories || 390} kcal</span>
                                        <span>• {dish.protein || '20g'} pro</span>
                                      </div>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        </div>

                      </div>
                    </div>
                  </div>

                </div>
              </>
  );
}
