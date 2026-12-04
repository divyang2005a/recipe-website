
import React, { useEffect } from 'react';
import '../../index.css';
import {
  Check,
  Sparkles,
  Dumbbell,
  Target,
  CalendarDays,
  BookOpen,
  TrendingUp,
  Clock3,
  Trophy,
  Moon,
  Plus,
  Minus,
  Activity,
  Utensils,
  Scale,
  Send,
  HeartPulse,
  ChevronRight
} from 'lucide-react';

import { workoutPlannerService } from '../../services/workoutPlannerService';

export default function WorkoutSection({ ctx }) {
  const {
    activeDietChoice,
    activeGoal,
    coachQuestion,
    coachReplies,
    colors,
    exerciseWeights,
    handleAskCoach,
    handleCompleteWorkoutDay,
    handleGenerateAiWorkout,
    handleLogWeight,
    handleToggleExercise,
    handleUpdateWellness,
    isCoachLoading,
    isGeneratingAiWorkout,
    libraryFilter,
    newWeightInput,
    progressWellness,
    setCoachQuestion,
    setExerciseWeights,
    setLibraryFilter,
    setNewWeightInput,
    setWorkoutSubTab,
    targetWeightKg,
    userWeight,
    workoutDays,
    workoutRoutine,
    workoutSubTab,
    workoutTracker
  } = ctx;

  // Apply background to the complete browser page, including areas
  // outside this component. Remove it when leaving the workout page.
  useEffect(() => {
    if (typeof document === 'undefined') return;

    document.body.classList.add('workout-page-active');

    return () => {
      document.body.classList.remove('workout-page-active');
    };
  }, []);

  const tabs = [
    { id: 'plan', label: 'Weekly Plan', icon: CalendarDays },
    { id: 'library', label: 'Exercise Library', icon: BookOpen },
    { id: 'progress', label: 'Progress & Recovery', icon: TrendingUp }
  ];

  const exerciseGroups = [
    'All',
    'Chest',
    'Back',
    'Shoulders',
    'Arms',
    'Legs',
    'Abs',
    'Cardio'
  ];

  const completedDays = Object.values(
    workoutTracker.completedDays || {}
  ).filter(day => day.completed).length;

  const totalDays = Object.keys(workoutRoutine.days || {}).length;

  const completedExercises = Object.values(
    workoutTracker.completedExercises || {}
  ).filter(exercise => exercise.done).length;

  const weightHistory = progressWellness.weightHistory || [];

  const currentWeight = weightHistory[0]?.weightKg || userWeight;

  const completionPercentage = totalDays
    ? Math.min(100, (completedDays / totalDays) * 100)
    : 0;

  const cardStyle = {
    backgroundColor: colors.innerCard,
    borderColor: colors.cardBorder
  };

  const inputStyle = {
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    borderColor: colors.cardBorder,
    color: colors.text,
    backdropFilter: 'blur(10px)',
    WebkitBackdropFilter: 'blur(10px)',
  };

  const mutedText = {
    color: colors.secondaryText
  };

  const primaryText = {
    color: colors.accent
  };

  const glassCard =
    'workout-glass rounded-2xl border transition-all duration-300';

  const glassSoft =
    'workout-glass-soft rounded-xl border transition-all duration-300';

  const smallLabel =
    'text-[10px] font-bold uppercase tracking-[0.14em]';

  const iconBox = {
    backgroundColor: `${colors.accent}24`,
    color: colors.accent
  };

  const stats = [
    {
      label: 'Training Days',
      value: `${completedDays}/${totalDays}`,
      description: 'Completed sessions',
      icon: CalendarDays
    },
    {
      label: 'Exercises Done',
      value: completedExercises,
      description: 'Tracked exercises',
      icon: Check
    },
    {
      label: 'Current Weight',
      value: `${currentWeight || '--'} kg`,
      description: 'Latest weight log',
      icon: Scale
    },
    {
      label: 'Target Weight',
      value: `${targetWeightKg || userWeight || '--'} kg`,
      description: 'Your fitness target',
      icon: Target
    }
  ];

  return (
    <section
      className="workout-page-shell relative isolate space-y-6 sm:space-y-8"
      style={{ color: colors.text }}
    >
      {/* =========================================
          WORKOUT HERO
      ========================================= */}
      <div
        className={`${glassCard} relative overflow-hidden p-5 sm:p-7 lg:p-8`}
      >
        <div
          className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full opacity-20 blur-3xl"
          style={{ backgroundColor: colors.primary }}
        />

        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex min-w-0 items-start gap-4">
            <div
              className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl shadow-lg"
              style={{
                backgroundColor: colors.primary,
                color: '#FFFFFF'
              }}
            >
              <Dumbbell size={25} />
            </div>

            <div className="min-w-0">
              <p className={smallLabel} style={primaryText}>
                YOUR FITNESS JOURNEY
              </p>

              <h2 className="mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl">
                Workout & Training
              </h2>

              <p
                className="mt-2 max-w-2xl text-xs leading-relaxed sm:text-sm"
                style={mutedText}
              >
                Your personalized training plan, muscle development
                and fitness progress.
              </p>

              <div className="mt-4 flex flex-wrap gap-2">
                <span className="workout-glass-soft rounded-full px-3 py-1.5 text-[11px] font-semibold">
                  Goal: {activeGoal}
                </span>

                <span className="workout-glass-soft rounded-full px-3 py-1.5 text-[11px] font-semibold">
                  Diet: {activeDietChoice}
                </span>
              </div>
            </div>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <div className="workout-glass-soft flex items-center gap-2 rounded-xl px-4 py-3">
              <CalendarDays size={16} style={primaryText} />
              <span className="text-xs font-bold">{workoutDays}</span>
            </div>

            <button
              type="button"
              onClick={handleGenerateAiWorkout}
              disabled={isGeneratingAiWorkout}
              className="flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-xs font-bold text-white shadow-lg transition-all hover:-translate-y-0.5 hover:opacity-90 active:scale-95 disabled:cursor-not-allowed disabled:opacity-50"
              style={{ backgroundColor: colors.primary }}
            >
              <Sparkles
                size={16}
                className={isGeneratingAiWorkout ? 'animate-spin' : ''}
              />
              {isGeneratingAiWorkout ? 'Generating...' : 'Generate with AI'}
            </button>
          </div>
        </div>
      </div>

      {/* =========================================
          OVERVIEW STATS
      ========================================= */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map((stat, index) => {
          const Icon = stat.icon;

          return (
            <div
              key={index}
              className={`${glassCard} p-4 sm:p-5`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className={smallLabel} style={mutedText}>
                  {stat.label}
                </span>

                <div
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl"
                  style={iconBox}
                >
                  <Icon size={17} />
                </div>
              </div>

              <p className="mt-4 text-xl font-extrabold tracking-tight sm:text-2xl">
                {stat.value}
              </p>

              <p className="mt-1 text-[10px]" style={mutedText}>
                {stat.description}
              </p>
            </div>
          );
        })}
      </div>

      {/* =========================================
          TAB NAVIGATION
      ========================================= */}
      <div className="workout-glass flex gap-1 overflow-x-auto rounded-2xl border p-1.5">
        {tabs.map(tab => {
          const Icon = tab.icon;
          const isActive = workoutSubTab === tab.id;

          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setWorkoutSubTab(tab.id)}
              className="flex min-w-fit flex-1 items-center justify-center gap-2 rounded-xl px-3 py-3 text-xs font-bold transition-all duration-200"
              style={{
                backgroundColor: isActive
                  ? colors.primary
                  : 'transparent',
                color: isActive ? '#FFFFFF' : colors.secondaryText,
                boxShadow: isActive
                  ? '0 5px 18px rgba(0,0,0,0.16)'
                  : 'none'
              }}
            >
              <Icon size={15} />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* =========================================
          TAB 1: WEEKLY PLAN
      ========================================= */}
      {workoutSubTab === 'plan' && (
        <div className="space-y-6">

          {/* ROUTINE SUMMARY */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {[
              {
                label: 'Routine Strategy',
                value: workoutRoutine.routineName,
                icon: Activity
              },
              {
                label: 'Training Focus',
                value: workoutRoutine.focus,
                icon: Target
              },
              {
                label: 'Weekly Completion',
                value: `${completedDays} of ${totalDays} days`,
                icon: Trophy
              }
            ].map((item, index) => {
              const Icon = item.icon;

              return (
                <div
                  key={index}
                  className={`${glassCard} flex min-w-0 items-center gap-3 p-4`}
                >
                  <div
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl"
                    style={iconBox}
                  >
                    <Icon size={19} />
                  </div>

                  <div className="min-w-0">
                    <p className={smallLabel} style={mutedText}>
                      {item.label}
                    </p>

                    <p className="mt-1 truncate text-sm font-bold">
                      {item.value}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* WEEKLY PROGRESS */}
          <div className={`${glassCard} p-5 sm:p-6`}>
            <div className="flex items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-extrabold">
                  Weekly training progress
                </h3>

                <p className="mt-1 text-xs" style={mutedText}>
                  Your completed workout sessions
                </p>
              </div>

              <span className="text-xl font-extrabold" style={primaryText}>
                {Math.round(completionPercentage)}%
              </span>
            </div>

            <div
              className="mt-5 h-2.5 overflow-hidden rounded-full"
              style={{ backgroundColor: `${colors.primary}25` }}
            >
              <div
                className="h-full rounded-full transition-all duration-700"
                style={{
                  width: `${completionPercentage}%`,
                  backgroundColor: colors.primary
                }}
              />
            </div>

            <div className="mt-3 flex items-center justify-between text-[10px] font-medium">
              <span style={mutedText}>
                {completedDays} sessions completed
              </span>

              <span style={mutedText}>
                {Math.max(0, totalDays - completedDays)} remaining
              </span>
            </div>
          </div>

          {/* WEEKLY SCHEDULE */}
          <div className="space-y-4">
            <div className="flex items-end justify-between gap-3">
              <div>
                <h3 className="text-base font-extrabold sm:text-lg">
                  Your weekly schedule
                </h3>

                <p className="mt-1 text-xs" style={mutedText}>
                  Follow your personalized training routine
                </p>
              </div>

              <span className={smallLabel} style={mutedText}>
                {totalDays} SESSIONS
              </span>
            </div>

            <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
              {Object.entries(workoutRoutine.days || {}).map(
                ([dayName, dayPlan], dayIndex) => {
                  const isDayDone = !!workoutTracker.completedDays?.[dayName]?.completed;

                  return (
                    <div
                      key={dayName}
                      className={`${glassCard} overflow-hidden`}
                      style={{
                        borderColor: isDayDone
                          ? '#3F7D5880'
                          : colors.cardBorder
                      }}
                    >
                      {/* DAY HEADER */}
                      <div
                        className="flex flex-wrap items-center justify-between gap-3 border-b p-4 sm:p-5"
                        style={{ borderColor: colors.cardBorder }}
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <div
                            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-xs font-extrabold"
                            style={{
                              backgroundColor: isDayDone
                                ? '#3F7D58'
                                : `${colors.primary}20`,
                              color: isDayDone
                                ? '#FFFFFF'
                                : colors.primary
                            }}
                          >
                            {isDayDone
                              ? <Check size={19} />
                              : String(dayIndex + 1).padStart(2, '0')}
                          </div>

                          <div className="min-w-0">
                            <h4 className="text-sm font-extrabold">
                              {dayName}
                            </h4>

                            <p
                              className="mt-0.5 truncate text-xs font-semibold"
                              style={primaryText}
                            >
                              {dayPlan.muscleGroup}
                            </p>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <span className="workout-glass-soft flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-[10px] font-bold">
                            <Clock3 size={12} />
                            {dayPlan.duration || '45 Mins'}
                          </span>

                          <button
                            type="button"
                            onClick={() =>
                              handleCompleteWorkoutDay(
                                dayName,
                                dayPlan.muscleGroup
                              )
                            }
                            className="rounded-lg px-3 py-2 text-[10px] font-bold text-white transition-all hover:opacity-90 active:scale-95"
                            style={{
                              backgroundColor: isDayDone
                                ? '#3F7D58'
                                : colors.primary
                            }}
                          >
                            {isDayDone ? 'Completed ✓' : 'Complete Day'}
                          </button>
                        </div>
                      </div>

                      {/* EXERCISES */}
                      <div className="space-y-3 p-4 sm:p-5">
                        <div className="flex items-center justify-between">
                          <p className={smallLabel} style={mutedText}>
                            Exercise checklist
                          </p>

                          <span className="text-[10px]" style={mutedText}>
                            Weight in kg
                          </span>
                        </div>

                        <div className="space-y-2">
                          {(dayPlan.exercises || []).map((ex, idx) => {
                            const exKey = `${dayName}_${ex.name}`;
                            const tracked =
                              workoutTracker.completedExercises?.[exKey];

                            const isExDone = !!tracked?.done;

                            return (
                              <div
                                key={idx}
                                className={`${glassSoft} flex items-center justify-between gap-3 p-3`}
                                style={{
                                  backgroundColor: isExDone
                                    ? 'rgba(63,125,88,0.12)'
                                    : undefined,
                                  borderColor: isExDone
                                    ? '#3F7D5870'
                                    : colors.cardBorder
                                }}
                              >
                                <div className="flex min-w-0 flex-1 items-center gap-3">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleToggleExercise(
                                        dayName,
                                        ex.name,
                                        ex.sets
                                      )
                                    }
                                    aria-label={`Toggle ${ex.name}`}
                                    className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-all"
                                    style={{
                                      backgroundColor: isExDone
                                        ? '#3F7D58'
                                        : 'transparent',
                                      borderColor: isExDone
                                        ? '#3F7D58'
                                        : colors.cardBorder,
                                      color: '#FFFFFF'
                                    }}
                                  >
                                    {isExDone && (
                                      <Check size={13} strokeWidth={3} />
                                    )}
                                  </button>

                                  <div className="min-w-0">
                                    <p
                                      className={`truncate text-xs font-bold ${isExDone ? 'line-through opacity-60' : ''
                                        }`}
                                    >
                                      {ex.name}
                                    </p>

                                    <p className="mt-1 text-[10px]" style={mutedText}>
                                      {ex.target} · {ex.sets}
                                    </p>
                                  </div>
                                </div>

                                <div className="flex shrink-0 items-center gap-1.5">
                                  <input
                                    type="number"
                                    min="0"
                                    step="0.5"
                                    placeholder="kg"
                                    value={
                                      exerciseWeights[exKey] ??
                                      (tracked?.weightKg || '')
                                    }
                                    onChange={e =>
                                      setExerciseWeights(prev => ({
                                        ...prev,
                                        [exKey]: e.target.value
                                      }))
                                    }
                                    className="w-16 rounded-lg border px-2 py-2 text-center text-xs font-bold outline-none focus:ring-1"
                                    style={inputStyle}
                                    title="Weight used in kg"
                                  />

                                  <span className="text-[10px]" style={mutedText}>
                                    kg
                                  </span>
                                </div>
                              </div>
                            );
                          })}
                        </div>

                        {/* SUGGESTED NUTRITION */}
                        <div
                          className="workout-glass-soft flex items-start gap-3 rounded-xl border p-3"
                          style={{ borderColor: `${colors.primary}45` }}
                        >
                          <div
                            className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg"
                            style={iconBox}
                          >
                            <Utensils size={15} />
                          </div>

                          <div className="min-w-0">
                            <p className={smallLabel} style={primaryText}>
                              Suggested nutrition
                            </p>

                            <p className="mt-1 text-xs font-semibold">
                              {dayPlan.suggestedMeal}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                }
              )}
            </div>
          </div>
        </div>
      )}

      {/* =========================================
          TAB 2: EXERCISE LIBRARY
      ========================================= */}
      {workoutSubTab === 'library' && (
        <div className="space-y-5">
          <div>
            <h3 className="text-base font-extrabold sm:text-lg">
              Exercise Library
            </h3>

            <p className="mt-1 text-xs" style={mutedText}>
              Explore exercises and learn the correct training technique.
            </p>
          </div>

          {/* FILTERS */}
          <div className="workout-glass flex gap-2 overflow-x-auto rounded-2xl border p-3">
            {exerciseGroups.map(group => {
              const active = libraryFilter === group;

              return (
                <button
                  key={group}
                  type="button"
                  onClick={() => setLibraryFilter(group)}
                  className="shrink-0 rounded-xl border px-4 py-2.5 text-xs font-bold transition-all"
                  style={{
                    backgroundColor: active
                      ? colors.primary
                      : 'transparent',
                    color: active ? '#FFFFFF' : colors.secondaryText,
                    borderColor: active
                      ? colors.primary
                      : colors.cardBorder
                  }}
                >
                  {group}
                </button>
              );
            })}
          </div>

          {/* EXERCISE CARDS */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {workoutPlannerService
              .getExerciseLibrary(libraryFilter)
              .map(ex => (
                <div
                  key={ex.id}
                  className={`${glassCard} p-5`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-start gap-3">
                      <div
                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl"
                        style={iconBox}
                      >
                        <Dumbbell size={19} />
                      </div>

                      <div className="min-w-0">
                        <h4 className="text-sm font-extrabold">
                          {ex.name}
                        </h4>

                        <p className="mt-1 text-[10px] font-semibold" style={primaryText}>
                          {ex.muscleGroup}
                        </p>
                      </div>
                    </div>

                    <span
                      className="shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold"
                      style={{
                        backgroundColor: `${colors.primary}20`,
                        color: colors.primary
                      }}
                    >
                      {ex.difficulty}
                    </span>
                  </div>

                  <div className="workout-glass-soft mt-4 rounded-xl p-3">
                    <p className={smallLabel} style={mutedText}>
                      Training target
                    </p>

                    <p className="mt-1 text-xs font-bold">
                      {ex.target}
                    </p>
                  </div>

                  <p className="mt-3 text-xs leading-relaxed" style={mutedText}>
                    {ex.instructions}
                  </p>
                </div>
              ))}
          </div>
        </div>
      )}

      {/* =========================================
          TAB 3: PROGRESS & RECOVERY
      ========================================= */}
      {workoutSubTab === 'progress' && (
        <div className="space-y-5">
          <div>
            <h3 className="text-base font-extrabold sm:text-lg">
              Progress & Recovery
            </h3>

            <p className="mt-1 text-xs" style={mutedText}>
              Monitor your physical progress and daily recovery habits.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">

            {/* WEIGHT HISTORY */}
            <div className={`${glassCard} space-y-4 p-5`}>
              <div className="flex items-center gap-3">
                <div
                  className="flex h-11 w-11 items-center justify-center rounded-xl"
                  style={iconBox}
                >
                  <Scale size={19} />
                </div>

                <div>
                  <h4 className="text-sm font-extrabold">
                    Weight Progress
                  </h4>

                  <p className="mt-0.5 text-[10px]" style={mutedText}>
                    Track your weight history
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="workout-glass-soft rounded-xl p-3">
                  <p className={smallLabel} style={mutedText}>
                    Current
                  </p>

                  <p className="mt-2 text-xl font-extrabold">
                    {currentWeight || '--'}
                    <span className="ml-1 text-xs font-medium">kg</span>
                  </p>
                </div>

                <div className="workout-glass-soft rounded-xl p-3">
                  <p className={smallLabel} style={mutedText}>
                    Target
                  </p>

                  <p className="mt-2 text-xl font-extrabold" style={primaryText}>
                    {targetWeightKg || userWeight || '--'}
                    <span className="ml-1 text-xs font-medium">kg</span>
                  </p>
                </div>
              </div>

              <form onSubmit={handleLogWeight} className="flex gap-2">
                <input
                  type="number"
                  step="0.1"
                  min="1"
                  value={newWeightInput}
                  onChange={e => setNewWeightInput(e.target.value)}
                  placeholder="Enter today's weight"
                  className="min-w-0 flex-1 rounded-xl border px-3 py-3 text-xs outline-none focus:ring-1"
                  style={inputStyle}
                />

                <button
                  type="submit"
                  className="flex items-center gap-2 rounded-xl px-4 py-3 text-xs font-bold text-white transition-all hover:opacity-90 active:scale-95"
                  style={{ backgroundColor: colors.primary }}
                >
                  <Plus size={14} />
                  Log
                </button>
              </form>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <p className={smallLabel} style={mutedText}>
                    Weight history
                  </p>

                  <span className="text-[10px]" style={mutedText}>
                    {weightHistory.length} records
                  </span>
                </div>

                <div className="max-h-48 space-y-2 overflow-y-auto pr-1">
                  {weightHistory.length === 0 ? (
                    <p className="workout-glass-soft rounded-xl p-4 text-center text-xs" style={mutedText}>
                      No weight records yet. Log your first entry.
                    </p>
                  ) : (
                    weightHistory.map((entry, idx) => (
                      <div
                        key={idx}
                        className="workout-glass-soft flex items-center justify-between rounded-xl px-3 py-2.5"
                      >
                        <span className="text-xs" style={mutedText}>
                          {entry.date}
                        </span>

                        <span className="text-xs font-bold">
                          {entry.weightKg} kg
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

            {/* RECOVERY */}
            <div className={`${glassCard} space-y-4 p-5`}>
              <div className="flex items-center gap-3">
                <div
                  className="flex h-11 w-11 items-center justify-center rounded-xl"
                  style={iconBox}
                >
                  <Moon size={19} />
                </div>

                <div>
                  <h4 className="text-sm font-extrabold">
                    Recovery & Wellness
                  </h4>

                  <p className="mt-0.5 text-[10px]" style={mutedText}>
                    Maintain your daily recovery routine
                  </p>
                </div>
              </div>

              {/* SLEEP */}
              <div className="workout-glass-soft rounded-xl p-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className={smallLabel} style={mutedText}>
                      Sleep duration
                    </p>

                    <p className="mt-2 text-2xl font-extrabold">
                      {progressWellness.sleepHours}
                      <span className="ml-1 text-xs font-medium">hrs</span>
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      aria-label="Decrease sleep duration"
                      onClick={() =>
                        handleUpdateWellness({
                          sleepHours: Math.max(
                            4,
                            progressWellness.sleepHours - 0.5
                          )
                        })
                      }
                      className="flex h-9 w-9 items-center justify-center rounded-xl border transition-colors hover:opacity-70"
                      style={{
                        borderColor: colors.cardBorder,
                        color: colors.text
                      }}
                    >
                      <Minus size={15} />
                    </button>

                    <button
                      type="button"
                      aria-label="Increase sleep duration"
                      onClick={() =>
                        handleUpdateWellness({
                          sleepHours: Math.min(
                            12,
                            progressWellness.sleepHours + 0.5
                          )
                        })
                      }
                      className="flex h-9 w-9 items-center justify-center rounded-xl border transition-colors hover:opacity-70"
                      style={{
                        borderColor: colors.cardBorder,
                        color: colors.text
                      }}
                    >
                      <Plus size={15} />
                    </button>
                  </div>
                </div>
              </div>

              {/* STRETCHING */}
              <button
                type="button"
                onClick={() =>
                  handleUpdateWellness({
                    stretchingDone: !progressWellness.stretchingDone
                  })
                }
                className="flex w-full items-center justify-between gap-3 rounded-xl border p-4 text-left transition-all"
                style={{
                  backgroundColor: progressWellness.stretchingDone
                    ? 'rgba(63,125,88,0.12)'
                    : undefined,
                  borderColor: progressWellness.stretchingDone
                    ? '#3F7D5870'
                    : colors.cardBorder
                }}
              >
                <div className="flex items-center gap-3">
                  <div
                    className="flex h-10 w-10 items-center justify-center rounded-xl"
                    style={{
                      backgroundColor: progressWellness.stretchingDone
                        ? '#3F7D58'
                        : `${colors.primary}20`,
                      color: progressWellness.stretchingDone
                        ? '#FFFFFF'
                        : colors.primary
                    }}
                  >
                    <HeartPulse size={18} />
                  </div>

                  <div>
                    <p className="text-xs font-bold">
                      Stretching & Mobility
                    </p>

                    <p className="mt-1 text-[10px]" style={mutedText}>
                      {progressWellness.stretchingDone
                        ? 'Completed today'
                        : 'Mark your daily activity'}
                    </p>
                  </div>
                </div>

                <div
                  className="flex h-6 w-6 items-center justify-center rounded-full"
                  style={{
                    backgroundColor: progressWellness.stretchingDone
                      ? '#3F7D58'
                      : colors.innerCard,
                    color: '#FFFFFF'
                  }}
                >
                  {progressWellness.stretchingDone && <Check size={14} />}
                </div>
              </button>

              {/* PERSONAL RECORDS */}
              <div
                className="border-t pt-4"
                style={{ borderColor: colors.cardBorder }}
              >
                <div className="mb-3 flex items-center gap-2">
                  <Trophy size={15} style={primaryText} />

                  <p className={smallLabel} style={mutedText}>
                    Personal records
                  </p>
                </div>

                {Object.keys(workoutTracker.personalRecords || {}).length === 0 ? (
                  <p className="workout-glass-soft rounded-xl p-3 text-xs" style={mutedText}>
                    Your personal records will appear here when you log exercise weights.
                  </p>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {Object.entries(workoutTracker.personalRecords || {}).map(
                      ([name, pr]) => (
                        <div
                          key={name}
                          className="workout-glass-soft rounded-xl border px-3 py-2"
                          style={{ borderColor: colors.cardBorder }}
                        >
                          <p className="text-[10px] font-semibold" style={mutedText}>
                            {name}
                          </p>

                          <p className="mt-1 text-xs font-extrabold" style={primaryText}>
                            {pr.maxWeightKg} kg
                          </p>
                        </div>
                      )
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* =========================================
              AI FITNESS COACH
          ========================================= */}
          <div className={`${glassCard} overflow-hidden`}>
            <div
              className="flex flex-wrap items-center justify-between gap-3 border-b p-5"
              style={{ borderColor: colors.cardBorder }}
            >
              <div className="flex items-center gap-3">
                <div
                  className="flex h-11 w-11 items-center justify-center rounded-xl"
                  style={{
                    backgroundColor: colors.primary,
                    color: '#FFFFFF'
                  }}
                >
                  <Sparkles size={19} />
                </div>

                <div>
                  <h4 className="text-sm font-extrabold">
                    AI Fitness & Diet Coach
                  </h4>

                  <p className="mt-1 text-[10px]" style={mutedText}>
                    Personalized guidance based on your goals and diet.
                  </p>
                </div>
              </div>

              <span
                className="rounded-full px-3 py-1.5 text-[10px] font-bold"
                style={{
                  backgroundColor: `${colors.primary}20`,
                  color: colors.primary
                }}
              >
                AI ASSISTANT
              </span>
            </div>

            <div className="space-y-3 p-4 sm:p-5">
              <div className="max-h-72 space-y-3 overflow-y-auto pr-1">
                {coachReplies.length === 0 ? (
                  <div className="py-8 text-center">
                    <div
                      className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl"
                      style={iconBox}
                    >
                      <Sparkles size={22} />
                    </div>

                    <p className="mt-3 text-sm font-bold">
                      How can I help you today?
                    </p>

                    <p className="mt-1 text-xs" style={mutedText}>
                      Ask about workouts, nutrition, recovery or fitness goals.
                    </p>
                  </div>
                ) : (
                  coachReplies.map((msg, i) => (
                    <div
                      key={i}
                      className={`flex ${msg.role === 'user'
                          ? 'justify-end'
                          : 'justify-start'
                        }`}
                    >
                      <div
                        className="max-w-[88%] rounded-2xl border p-3 sm:max-w-[80%]"
                        style={{
                          backgroundColor: msg.role === 'user'
                            ? colors.primary
                            : 'rgba(255, 255, 255, 0.08)',
                          borderColor: msg.role === 'user'
                            ? colors.primary
                            : colors.cardBorder,
                          color: msg.role === 'user'
                            ? '#FFFFFF'
                            : colors.text,
                          backdropFilter: 'blur(10px)'
                        }}
                      >
                        <p className="whitespace-pre-wrap text-xs leading-relaxed">
                          {msg.text}
                        </p>

                        {msg.provider && (
                          <p className="mt-2 text-[9px] font-semibold opacity-75">
                            AI · {msg.provider}
                          </p>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* ASK COACH */}
              <form
                onSubmit={handleAskCoach}
                className="workout-glass-soft flex items-center gap-2 rounded-xl border p-2"
                style={{ borderColor: colors.cardBorder }}
              >
                <input
                  type="text"
                  value={coachQuestion}
                  onChange={e => setCoachQuestion(e.target.value)}
                  placeholder="Ask your fitness coach..."
                  className="min-w-0 flex-1 bg-transparent px-2 py-2 text-xs outline-none"
                  style={{ color: colors.text }}
                />

                <button
                  type="submit"
                  disabled={isCoachLoading}
                  aria-label="Send message"
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white transition-all hover:opacity-90 disabled:opacity-50"
                  style={{ backgroundColor: colors.primary }}
                >
                  {isCoachLoading
                    ? <Sparkles size={16} className="animate-spin" />
                    : <Send size={16} />}
                </button>
              </form>

              <p className="text-[10px]" style={mutedText}>
                AI-generated fitness guidance is informational. Adjust training
                to your ability and seek professional advice when needed.
              </p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
