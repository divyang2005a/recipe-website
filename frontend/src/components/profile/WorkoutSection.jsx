import React, { useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Award,
  BookOpen,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Clock,
  Droplets,
  Dumbbell,
  Edit3,
  Flame,
  HeartPulse,
  Info,
  Moon,
  Plus,
  RefreshCw,
  Scale,
  Search,
  Send,
  ShieldAlert,
  Sparkles,
  Target,
  TrendingUp,
  Trophy,
  Utensils,
  X
} from 'lucide-react';
import { workoutPlannerService } from '../../services/workoutPlannerService';
import { ExerciseDemoModal, ExerciseDemoThumb } from './ExerciseDemoMedia';

const SITUATION_OPTIONS = [
  { id: 'new', title: 'I am completely new to the gym', desc: 'Get a safe Week-1 adaptation plan focused on form, machines, and building consistency.' },
  { id: 'returning', title: 'I am returning to the gym after a break', desc: 'Gradual re-entry plan scaled to how long you were away so you avoid burnout or soreness spikes.' },
  { id: 'regular', title: 'I am already going to the gym regularly', desc: 'Keep your preferred split or get an intelligent split tailored to your days and recovery.' }
];

const EXPERIENCE_OPTIONS = ['Beginner', 'Intermediate', 'Advanced'];
const BREAK_OPTIONS = [
  { id: '<2w', label: 'Less than 2 weeks' },
  { id: '2-4w', label: '2–4 weeks' },
  { id: '1-3m', label: '1–3 months' },
  { id: '3-6m', label: '3–6 months' },
  { id: '6m+', label: 'More than 6 months' }
];
const SPLIT_OPTIONS = [
  { id: 'Bro Split', label: 'Bro Split' },
  { id: 'PPL', label: 'Push Pull Legs (PPL)' },
  { id: 'Upper / Lower', label: 'Upper / Lower Split' },
  { id: 'Full Body', label: 'Full Body' },
  { id: 'Arnold Split', label: 'Arnold Split' },
  { id: 'PPL + Upper Lower', label: 'Push Pull Legs + Upper Lower' },
  { id: 'Custom Split', label: 'Custom Split' },
  { id: 'Auto', label: 'Not sure – Recommend the best split for me' }
];
const EQUIPMENT_OPTIONS = ['Machines', 'Dumbbells', 'Cables', 'Barbell', 'Bodyweight'];
const GOAL_OPTIONS = ['Fat Loss', 'Muscle Building', 'Strength', 'Body Recomposition', 'General Fitness', 'Endurance'];
const CUSTOM_MUSCLE_CHOICES = [
  'Rest', 'Chest & Triceps', 'Back & Biceps', 'Shoulders & Core',
  'Legs', 'Push', 'Pull', 'Upper Body', 'Lower Body', 'Full Body', 'Arms & Forearms'
];

export default function WorkoutSection({ ctx }) {
  const {
    activeDietChoice,
    activeGoal,
    coachQuestion,
    coachReplies,
    colors,
    exerciseWeights,
    handleAcceptSplitRecommendation,
    handleAskCoach,
    handleCompleteWorkoutDay,
    handleGenerateAiWorkout,
    handleLogExercisePerformance,
    handleLogWeight,
    handleRejectSplitRecommendation,
    handleSaveSessionNote,
    handleSaveWorkoutOnboarding,
    handleSelectAlternative,
    handleToggleExercise,
    handleToggleSet,
    handleUpdateWellness,
    isCoachLoading,
    isGeneratingAiWorkout,
    libraryFilter,
    newWeightInput,
    profile,
    progressWellness,
    selectedWorkoutDay,
    setCoachQuestion,
    setExerciseWeights,
    setLibraryFilter,
    setNewWeightInput,
    setSelectedWorkoutDay,
    setWorkoutSubTab,
    splitProgression,
    targetWeightKg,
    userWeight,
    workoutOnboarding,
    workoutRoutine,
    workoutSubTab,
    workoutTracker
  } = ctx;

  // Local UI states
  const [showWizard, setShowWizard] = useState(false);
  const [wizardStep, setWizardStep] = useState(1);
  const [draftOnboarding, setDraftOnboarding] = useState(() => ({
    ...workoutPlannerService.DEFAULT_ONBOARDING_CONFIG,
    ...(workoutOnboarding || {}),
    fitnessGoal: workoutOnboarding?.fitnessGoal || profile?.fitnessGoal || activeGoal || 'Muscle Building'
  }));
  const [altPickerModal, setAltPickerModal] = useState(null); // { day, exercise }
  const [expandedForm, setExpandedForm] = useState({});
  const [exerciseRepsInputs, setExerciseRepsInputs] = useState({});
  const [confirmRegenModal, setConfirmRegenModal] = useState(null); // { type: 'ai' | 'edit', payload?: any }
  const [librarySearch, setLibrarySearch] = useState('');
  const [noteDraft, setNoteDraft] = useState('');
  const [editingNoteDay, setEditingNoteDay] = useState(null);
  const [demoModalExercise, setDemoModalExercise] = useState(null);
  const [altEquipFilter, setAltEquipFilter] = useState('All');

  const isOnboardingRequired = !workoutOnboarding?.completed || showWizard;
  const profileHasGoal = Boolean(profile?.fitnessGoal);

  const schedule = workoutRoutine?.schedule || [];
  const trainingDays = schedule.filter((d) => d.status === 'training');
  const totalDays = trainingDays.length || 1;
  const completedDaysList = workoutPlannerService.normalizeCompletedDays(workoutTracker?.completedDays);
  const completedDaysCount = completedDaysList.filter((d) =>
    trainingDays.some((td) => td.day === d)
  ).length;
  const completedExercisesCount = Object.keys(workoutTracker?.completedExercises || {}).length;
  const completionPct = Math.min(100, Math.round((completedDaysCount / totalDays) * 100));

  const weightHistory = progressWellness?.weightHistory || [];
  const currentWeight =
    weightHistory.length > 0 ? weightHistory[weightHistory.length - 1].weightKg : userWeight;

  const activeDayObj =
    schedule.find((d) => d.day === selectedWorkoutDay) || schedule[0] || null;

  const libraryExercises = useMemo(() => {
    const all = workoutPlannerService.getExerciseLibrary();
    return all.filter((ex) => {
      const matchesGroup = libraryFilter === 'All' || ex.muscleGroup === libraryFilter;
      const q = librarySearch.trim().toLowerCase();
      const matchesSearch =
        !q ||
        ex.name.toLowerCase().includes(q) ||
        ex.targetMuscle.toLowerCase().includes(q) ||
        ex.equipment.toLowerCase().includes(q);
      return matchesGroup && matchesSearch;
    });
  }, [libraryFilter, librarySearch]);

  const cardStyle = {
    backgroundColor: colors.card,
    borderColor: colors.cardBorder,
    color: colors.text
  };
  const softCardStyle = {
    backgroundColor: colors.innerCard,
    borderColor: colors.cardBorder,
    color: colors.text
  };
  const mutedText = { color: colors.secondaryText };
  const inputStyle = {
    backgroundColor: colors.bg,
    borderColor: colors.cardBorder,
    color: colors.text
  };

  // =========================================================
  // WIZARD NAVIGATION HELPERS
  // =========================================================
  const openAssessmentWizard = () => {
    setDraftOnboarding({
      ...workoutPlannerService.DEFAULT_ONBOARDING_CONFIG,
      ...(workoutOnboarding || {}),
      fitnessGoal: workoutOnboarding?.fitnessGoal || profile?.fitnessGoal || activeGoal || 'Muscle Building'
    });
    setWizardStep(1);
    setShowWizard(true);
  };

  const getNextStep = (step) => {
    if (step === 2 && draftOnboarding.gymSituation === 'new') return 4; // New users skip Q3/Q4 break/split
    if (step === 4 && profileHasGoal) return 6; // Skip Q6 if goal already exists in NutriNest profile
    return step + 1;
  };

  const getPrevStep = (step) => {
    if (step === 4 && draftOnboarding.gymSituation === 'new') return 2;
    if (step === 6 && profileHasGoal) return 4;
    return Math.max(1, step - 1);
  };

  const finishWizard = (skipLimitations = false) => {
    const finalConfig = {
      ...draftOnboarding,
      fitnessGoal: profile?.fitnessGoal || draftOnboarding.fitnessGoal || activeGoal || 'Muscle Building',
      limitations: skipLimitations ? '' : draftOnboarding.limitations,
      completed: true
    };
    if (workoutOnboarding?.completed) {
      setConfirmRegenModal({ type: 'wizard', payload: finalConfig });
    } else {
      handleSaveWorkoutOnboarding(finalConfig, true);
      setShowWizard(false);
    }
  };

  const handleConfirmedRegen = async () => {
    if (!confirmRegenModal) return;
    if (confirmRegenModal.type === 'wizard' && confirmRegenModal.payload) {
      handleSaveWorkoutOnboarding(confirmRegenModal.payload, true);
      setShowWizard(false);
    } else if (confirmRegenModal.type === 'ai') {
      await handleGenerateAiWorkout();
    }
    setConfirmRegenModal(null);
  };

  // =========================================================
  // RENDER: GYM ASSESSMENT WIZARD
  // =========================================================
  if (isOnboardingRequired) {
    const totalSteps = 6;
    const progressPct = Math.round((wizardStep / totalSteps) * 100);

    return (
      <section className="space-y-6" style={{ color: colors.text }}>
        <div className="rounded-2xl border p-5 sm:p-8" style={cardStyle}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div
                className="flex h-12 w-12 items-center justify-center rounded-xl text-white"
                style={{ backgroundColor: colors.primary }}
              >
                <Dumbbell size={22} />
              </div>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider" style={{ color: colors.primary }}>
                  Personalized Gym Assessment
                </p>
                <h2 className="text-xl font-extrabold sm:text-2xl">
                  Build Your Tailored Gym Plan
                </h2>
              </div>
            </div>

            {workoutOnboarding?.completed && (
              <button
                type="button"
                onClick={() => setShowWizard(false)}
                className="flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition-opacity hover:opacity-80"
                style={softCardStyle}
              >
                <X size={14} /> Cancel
              </button>
            )}
          </div>

          {/* Progress Bar */}
          <div className="mt-5">
            <div className="flex items-center justify-between text-xs font-semibold" style={mutedText}>
              <span>Step {wizardStep} of {totalSteps}</span>
              <span>{progressPct}%</span>
            </div>
            <div className="mt-2 h-2 overflow-hidden rounded-full" style={{ backgroundColor: `${colors.primary}25` }}>
              <div className="h-full rounded-full transition-all duration-300" style={{ width: `${progressPct}%`, backgroundColor: colors.primary }} />
            </div>
          </div>

          {/* Step 1: Current Gym Situation */}
          {wizardStep === 1 && (
            <div className="mt-6 space-y-4">
              <h3 className="text-lg font-bold">1. What is your current gym situation?</h3>
              <div className="grid grid-cols-1 gap-3">
                {SITUATION_OPTIONS.map((opt) => {
                  const selected = draftOnboarding.gymSituation === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setDraftOnboarding({ ...draftOnboarding, gymSituation: opt.id })}
                      className="flex items-start justify-between gap-3 rounded-xl border p-4 text-left transition-all"
                      style={{
                        backgroundColor: selected ? `${colors.primary}18` : colors.innerCard,
                        borderColor: selected ? colors.primary : colors.cardBorder
                      }}
                    >
                      <div>
                        <p className="text-sm font-bold">{opt.title}</p>
                        <p className="mt-1 text-xs" style={mutedText}>{opt.desc}</p>
                      </div>
                      <div
                        className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border"
                        style={{
                          borderColor: selected ? colors.primary : colors.cardBorder,
                          backgroundColor: selected ? colors.primary : 'transparent',
                          color: '#FFFFFF'
                        }}
                      >
                        {selected && <Check size={12} />}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Step 2: Experience Level */}
          {wizardStep === 2 && (
            <div className="mt-6 space-y-4">
              <h3 className="text-lg font-bold">2. What is your training experience level?</h3>
              {completedDaysList.length > 0 && (
                <div className="flex items-center gap-2 rounded-xl border px-3 py-2 text-xs" style={softCardStyle}>
                  <Info size={14} style={{ color: colors.primary }} />
                  <span>
                    We see <strong>{completedDaysList.length}</strong> completed sessions in your training history — we will factor this in automatically.
                  </span>
                </div>
              )}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                {EXPERIENCE_OPTIONS.map((lvl) => {
                  const selected = draftOnboarding.experienceLevel === lvl;
                  return (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => setDraftOnboarding({ ...draftOnboarding, experienceLevel: lvl })}
                      className="rounded-xl border p-4 text-left transition-all"
                      style={{
                        backgroundColor: selected ? `${colors.primary}18` : colors.innerCard,
                        borderColor: selected ? colors.primary : colors.cardBorder
                      }}
                    >
                      <p className="text-sm font-bold">{lvl}</p>
                      <p className="mt-1 text-xs" style={mutedText}>
                        {lvl === 'Beginner' && '0–6 months consistent lifting'}
                        {lvl === 'Intermediate' && '6 months – 2 years structured training'}
                        {lvl === 'Advanced' && '2+ years tracking progressive overload'}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Step 3: Returning Details OR Regular Split Selection */}
          {wizardStep === 3 && draftOnboarding.gymSituation === 'returning' && (
            <div className="mt-6 space-y-5">
              <div>
                <h3 className="text-lg font-bold">3. Tell us about your break</h3>
                <p className="mt-1 text-xs" style={mutedText}>
                  We will gradually ramp your volume and resistance so you return safely without extreme soreness.
                </p>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold">How long have you been away from the gym?</label>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                  {BREAK_OPTIONS.map((b) => {
                    const selected = draftOnboarding.breakDuration === b.id;
                    return (
                      <button
                        key={b.id}
                        type="button"
                        onClick={() => setDraftOnboarding({ ...draftOnboarding, breakDuration: b.id })}
                        className="rounded-xl border px-3 py-2.5 text-xs font-bold text-left"
                        style={{
                          backgroundColor: selected ? `${colors.primary}18` : colors.innerCard,
                          borderColor: selected ? colors.primary : colors.cardBorder
                        }}
                      >
                        {b.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold">Equipment you were previously comfortable with</label>
                <div className="flex flex-wrap gap-2">
                  {EQUIPMENT_OPTIONS.map((eq) => {
                    const active = (draftOnboarding.comfortableEquipment || []).includes(eq);
                    return (
                      <button
                        key={eq}
                        type="button"
                        onClick={() => {
                          const cur = draftOnboarding.comfortableEquipment || [];
                          const next = active ? cur.filter((x) => x !== eq) : [...cur, eq];
                          setDraftOnboarding({ ...draftOnboarding, comfortableEquipment: next });
                        }}
                        className="rounded-full border px-3 py-1.5 text-xs font-semibold"
                        style={{
                          backgroundColor: active ? colors.primary : colors.innerCard,
                          borderColor: active ? colors.primary : colors.cardBorder,
                          color: active ? '#FFFFFF' : colors.text
                        }}
                      >
                        {eq}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold">Previous training background (optional)</label>
                <input
                  type="text"
                  value={draftOnboarding.previousExperience}
                  onChange={(e) => setDraftOnboarding({ ...draftOnboarding, previousExperience: e.target.value })}
                  placeholder="e.g., Used to do Upper/Lower with dumbbells and cables"
                  className="w-full rounded-xl border px-3 py-2.5 text-xs outline-none"
                  style={inputStyle}
                />
              </div>
            </div>
          )}

          {wizardStep === 3 && draftOnboarding.gymSituation === 'regular' && (
            <div className="mt-6 space-y-4">
              <div>
                <h3 className="text-lg font-bold">3. Which workout split do you currently follow?</h3>
                <p className="mt-1 text-xs" style={mutedText}>
                  We respect your preferred split and will only suggest changes if your goals or recovery need it.
                </p>
              </div>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {SPLIT_OPTIONS.map((sp) => {
                  const selected = draftOnboarding.currentSplit === sp.id;
                  return (
                    <button
                      key={sp.id}
                      type="button"
                      onClick={() => setDraftOnboarding({ ...draftOnboarding, currentSplit: sp.id })}
                      className="flex items-center justify-between rounded-xl border px-3.5 py-3 text-left text-xs font-bold"
                      style={{
                        backgroundColor: selected ? `${colors.primary}18` : colors.innerCard,
                        borderColor: selected ? colors.primary : colors.cardBorder
                      }}
                    >
                      <span>{sp.label}</span>
                      {selected && <Check size={14} style={{ color: colors.primary }} />}
                    </button>
                  );
                })}
              </div>

              {draftOnboarding.currentSplit === 'Custom Split' && (
                <div className="mt-3 rounded-xl border p-4 space-y-3" style={softCardStyle}>
                  <p className="text-xs font-bold">Define your Custom Weekly Days</p>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {workoutPlannerService.DAY_ORDER.map((day) => (
                      <div key={day} className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold w-24">{day}</span>
                        <select
                          value={draftOnboarding.customSplitDays?.[day] || 'Rest'}
                          onChange={(e) =>
                            setDraftOnboarding({
                              ...draftOnboarding,
                              customSplitDays: {
                                ...(draftOnboarding.customSplitDays || {}),
                                [day]: e.target.value
                              }
                            })
                          }
                          className="flex-1 rounded-lg border px-2 py-1.5 text-xs outline-none"
                          style={inputStyle}
                        >
                          {CUSTOM_MUSCLE_CHOICES.map((m) => (
                            <option key={m} value={m}>{m}</option>
                          ))}
                        </select>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Step 4: Weekly Availability & Session Duration */}
          {wizardStep === 4 && (
            <div className="mt-6 space-y-5">
              <h3 className="text-lg font-bold">4. Weekly Gym Availability</h3>
              <div className="space-y-2">
                <label className="text-xs font-bold">How many days per week can you realistically train?</label>
                <div className="grid grid-cols-5 gap-2">
                  {[2, 3, 4, 5, 6].map((d) => {
                    const selected = Number(draftOnboarding.daysPerWeek) === d;
                    return (
                      <button
                        key={d}
                        type="button"
                        onClick={() => setDraftOnboarding({ ...draftOnboarding, daysPerWeek: d })}
                        className="rounded-xl border py-3 text-center text-xs font-extrabold"
                        style={{
                          backgroundColor: selected ? colors.primary : colors.innerCard,
                          borderColor: selected ? colors.primary : colors.cardBorder,
                          color: selected ? '#FFFFFF' : colors.text
                        }}
                      >
                        {d} days
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold">Time available per gym session</label>
                <div className="grid grid-cols-5 gap-2">
                  {[30, 45, 60, 75, 90].map((mins) => {
                    const selected = Number(draftOnboarding.sessionDuration) === mins;
                    return (
                      <button
                        key={mins}
                        type="button"
                        onClick={() => setDraftOnboarding({ ...draftOnboarding, sessionDuration: mins })}
                        className="rounded-xl border py-3 text-center text-xs font-extrabold"
                        style={{
                          backgroundColor: selected ? colors.primary : colors.innerCard,
                          borderColor: selected ? colors.primary : colors.cardBorder,
                          color: selected ? '#FFFFFF' : colors.text
                        }}
                      >
                        {mins}m
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* Step 5: Fitness Goals (Only if missing from NutriNest profile) */}
          {wizardStep === 5 && (
            <div className="mt-6 space-y-4">
              <h3 className="text-lg font-bold">5. Primary Fitness Goal</h3>
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                {GOAL_OPTIONS.map((g) => {
                  const selected = draftOnboarding.fitnessGoal === g;
                  return (
                    <button
                      key={g}
                      type="button"
                      onClick={() => setDraftOnboarding({ ...draftOnboarding, fitnessGoal: g })}
                      className="rounded-xl border p-3.5 text-left text-xs font-bold"
                      style={{
                        backgroundColor: selected ? `${colors.primary}18` : colors.innerCard,
                        borderColor: selected ? colors.primary : colors.cardBorder
                      }}
                    >
                      {g}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Step 6: Safety & Limitations */}
          {wizardStep === 6 && (
            <div className="mt-6 space-y-4">
              <div>
                <h3 className="text-lg font-bold">6. Safety & Movement Limitations</h3>
                <p className="mt-1 text-xs" style={mutedText}>
                  Mention any injuries, joint pain (e.g., knee, lower back, shoulder, wrist), or exercises you need to avoid. You can skip this and update anytime.
                </p>
              </div>
              <textarea
                rows={3}
                value={draftOnboarding.limitations}
                onChange={(e) => setDraftOnboarding({ ...draftOnboarding, limitations: e.target.value })}
                placeholder="e.g., Mild lower back stiffness, avoid heavy barbell squats or overhead pressing..."
                className="w-full rounded-xl border p-3 text-xs outline-none"
                style={inputStyle}
              />
            </div>
          )}

          {/* Navigation Footer */}
          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t pt-4" style={{ borderColor: colors.cardBorder }}>
            <button
              type="button"
              disabled={wizardStep === 1}
              onClick={() => setWizardStep(getPrevStep(wizardStep))}
              className="flex items-center gap-1.5 rounded-xl border px-4 py-2.5 text-xs font-bold disabled:opacity-40"
              style={softCardStyle}
            >
              <ChevronLeft size={15} /> Back
            </button>

            <div className="flex items-center gap-2">
              {wizardStep === 6 ? (
                <>
                  <button
                    type="button"
                    onClick={() => finishWizard(true)}
                    className="rounded-xl border px-4 py-2.5 text-xs font-bold"
                    style={softCardStyle}
                  >
                    Skip & Generate Plan
                  </button>
                  <button
                    type="button"
                    onClick={() => finishWizard(false)}
                    className="flex items-center gap-1.5 rounded-xl px-5 py-2.5 text-xs font-bold text-white"
                    style={{ backgroundColor: colors.primary }}
                  >
                    <Check size={15} /> Save & Build Plan
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => setWizardStep(getNextStep(wizardStep))}
                  className="flex items-center gap-1.5 rounded-xl px-5 py-2.5 text-xs font-bold text-white"
                  style={{ backgroundColor: colors.primary }}
                >
                  Next <ChevronRight size={15} />
                </button>
              )}
            </div>
          </div>
        </div>
        {/* =========================================================
          MODAL: ENLARGED EXERCISE DEMONSTRATION VIEWER
      ========================================================= */}
      <ExerciseDemoModal
        exercise={demoModalExercise}
        colors={colors}
        onClose={() => setDemoModalExercise(null)}
      />
    </section>
    );
  }

  // =========================================================
  // RENDER: MAIN WORKOUT SYSTEM
  // =========================================================
  const tabs = [
    { id: 'plan', label: 'Weekly Schedule & Session', icon: CalendarDays },
    { id: 'library', label: 'Gym Exercise Library', icon: BookOpen },
    { id: 'progress', label: 'Progress & Recovery', icon: TrendingUp }
  ];

  return (
    <section className="space-y-6" style={{ color: colors.text }}>
      {/* HERO HEADER */}
      <div className="rounded-2xl border p-5 sm:p-7" style={cardStyle}>
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-4">
            <div
              className="flex h-13 w-13 shrink-0 items-center justify-center rounded-2xl text-white"
              style={{ backgroundColor: colors.primary }}
            >
              <Dumbbell size={24} />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-widest" style={{ color: colors.primary }}>
                Personalized Gym System • {workoutRoutine.routineName}
              </p>
              <h2 className="mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl">
                Workout & Training
              </h2>
              <p className="mt-1.5 max-w-2xl text-xs sm:text-sm" style={mutedText}>
                {workoutRoutine.focus}
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <span className="rounded-full border px-3 py-1 text-[11px] font-semibold" style={softCardStyle}>
                  Goal: {workoutRoutine.goal}
                </span>
                <span className="rounded-full border px-3 py-1 text-[11px] font-semibold" style={softCardStyle}>
                  {workoutRoutine.daysPerWeek} days/wk • {workoutRoutine.sessionDuration}m
                </span>
                <span className="rounded-full border px-3 py-1 text-[11px] font-semibold" style={softCardStyle}>
                  Diet: {activeDietChoice}
                </span>
                {workoutOnboarding?.limitations && (
                  <span className="rounded-full border px-3 py-1 text-[11px] font-semibold" style={{ borderColor: '#EAA52C', color: '#EAA52C' }}>
                    Safety Filter Active
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={openAssessmentWizard}
              className="flex items-center gap-1.5 rounded-xl border px-4 py-2.5 text-xs font-bold transition-opacity hover:opacity-85"
              style={softCardStyle}
            >
              <Edit3 size={14} /> Edit Plan & Split
            </button>
            <button
              type="button"
              onClick={() => setConfirmRegenModal({ type: 'ai' })}
              disabled={isGeneratingAiWorkout}
              className="flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold text-white transition-opacity hover:opacity-90 disabled:opacity-50"
              style={{ backgroundColor: colors.primary }}
            >
              <Sparkles size={14} className={isGeneratingAiWorkout ? 'animate-spin' : ''} />
              {isGeneratingAiWorkout ? 'Generating...' : 'AI Refine Plan'}
            </button>
          </div>
        </div>
      </div>

      {/* OVERVIEW STATS */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { label: 'Training Days', value: `${completedDaysCount}/${totalDays}`, sub: 'Completed this week', icon: CalendarDays },
          { label: 'Exercises Done', value: completedExercisesCount, sub: 'Tracked in log', icon: Check },
          { label: 'Current Weight', value: `${currentWeight || '--'} kg`, sub: 'Latest log', icon: Scale },
          { label: 'Target Weight', value: `${targetWeightKg || userWeight || '--'} kg`, sub: 'Fitness target', icon: Target }
        ].map((st, idx) => {
          const Icon = st.icon;
          return (
            <div key={idx} className="rounded-2xl border p-4" style={cardStyle}>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-bold uppercase tracking-wider" style={mutedText}>{st.label}</span>
                <Icon size={16} style={{ color: colors.primary }} />
              </div>
              <p className="mt-2.5 text-xl font-extrabold sm:text-2xl">{st.value}</p>
              <p className="mt-0.5 text-[10px]" style={mutedText}>{st.sub}</p>
            </div>
          );
        })}
      </div>

      {/* INTELLIGENT SPLIT PROGRESSION RECOMMENDATION */}
      {splitProgression?.hasRecommendation && (
        <div className="rounded-2xl border p-4 sm:p-5" style={{ backgroundColor: `${colors.primary}12`, borderColor: colors.primary }}>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2">
                <TrendingUp size={16} style={{ color: colors.primary }} />
                <span className="text-xs font-extrabold uppercase tracking-wider" style={{ color: colors.primary }}>
                  Split Progression Recommendation
                </span>
              </div>
              <p className="text-sm font-bold">
                {splitProgression.currentSplit} <ArrowRight size={13} className="inline mx-1" /> {splitProgression.recommendedSplit}
              </p>
              <p className="text-xs" style={mutedText}>{splitProgression.whyBeneficial}</p>
              <p className="text-[11px]" style={mutedText}>
                <strong>When to switch:</strong> {splitProgression.whenToConsider}
              </p>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {(splitProgression.expectedSchedule || []).map((s, i) => (
                  <span key={i} className="rounded-lg border px-2 py-0.5 text-[10px] font-semibold" style={softCardStyle}>
                    {s}
                  </span>
                ))}
              </div>
            </div>
            <div className="flex shrink-0 gap-2">
              <button
                type="button"
                onClick={() => handleAcceptSplitRecommendation(splitProgression.recommendedSplit)}
                className="rounded-xl px-3.5 py-2 text-xs font-bold text-white"
                style={{ backgroundColor: colors.primary }}
              >
                Switch Split
              </button>
              <button
                type="button"
                onClick={() => handleRejectSplitRecommendation(splitProgression.recommendedSplit)}
                className="rounded-xl border px-3.5 py-2 text-xs font-bold"
                style={softCardStyle}
              >
                Keep Current
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB NAVIGATION */}
      <div className="flex gap-1.5 overflow-x-auto rounded-2xl border p-1.5" style={cardStyle}>
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = workoutSubTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setWorkoutSubTab(tab.id)}
              className="flex min-w-fit flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition-all"
              style={{
                backgroundColor: active ? colors.primary : 'transparent',
                color: active ? '#FFFFFF' : colors.secondaryText
              }}
            >
              <Icon size={15} />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* =========================================================
          TAB 1: HORIZONTAL TIMELINE + SELECTED DAY SESSION
      ========================================================= */}
      {workoutSubTab === 'plan' && (
        <div className="space-y-6">
          {/* Week 1 / Return-to-Gym Safety Exclusions */}
          {Array.isArray(workoutRoutine.avoidList) && workoutRoutine.avoidList.length > 0 && (
            <div className="rounded-2xl border p-4 sm:p-5" style={cardStyle}>
              <div className="flex items-center gap-2">
                <ShieldAlert size={16} style={{ color: colors.primary }} />
                <h3 className="text-xs font-extrabold uppercase tracking-wider">
                  {workoutRoutine.gymSituation === 'new'
                    ? 'Week 1 Beginner Safety Guidelines — What We Avoid'
                    : 'Return-to-Gym Guardrails — What to Avoid Initially'}
                </h3>
              </div>
              <ul className="mt-2.5 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                {workoutRoutine.avoidList.map((item, i) => (
                  <li key={i} className="flex items-start gap-2 text-xs" style={mutedText}>
                    <span style={{ color: colors.primary }}>•</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* WEEKLY COMPLETION BAR */}
          <div className="rounded-2xl border p-4 sm:p-5" style={cardStyle}>
            <div className="flex items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-extrabold">Weekly Training Consistency</h3>
                <p className="text-xs" style={mutedText}>{completedDaysCount} of {totalDays} training days completed</p>
              </div>
              <span className="text-lg font-extrabold" style={{ color: colors.primary }}>{completionPct}%</span>
            </div>
            <div className="mt-3 h-2 overflow-hidden rounded-full" style={{ backgroundColor: `${colors.primary}25` }}>
              <div className="h-full rounded-full transition-all duration-500" style={{ width: `${completionPct}%`, backgroundColor: colors.primary }} />
            </div>
          </div>

          {/* HORIZONTAL DAY-BY-DAY TIMELINE */}
          <div className="rounded-2xl border p-4" style={cardStyle}>
            <div className="mb-3 flex items-center justify-between">
              <p className="text-[11px] font-bold uppercase tracking-wider" style={mutedText}>
                Weekly Schedule Timeline (Select a Day)
              </p>
              <span className="text-[11px]" style={mutedText}>Swipe horizontally on mobile</span>
            </div>

            <div className="flex items-stretch gap-2 overflow-x-auto pb-2">
              {schedule.map((slot, idx) => {
                const isSelected = activeDayObj?.day === slot.day;
                const isDone = completedDaysList.includes(slot.day);
                const isInProgress = Boolean(workoutTracker?.inProgressDays?.[slot.day]);
                const isRest = slot.status !== 'training';

                return (
                  <React.Fragment key={slot.day}>
                    <button
                      type="button"
                      onClick={() => setSelectedWorkoutDay(slot.day)}
                      className="flex min-w-[128px] flex-1 flex-col justify-between rounded-xl border p-3 text-left transition-all"
                      style={{
                        backgroundColor: isSelected ? `${colors.primary}20` : colors.innerCard,
                        borderColor: isSelected ? colors.primary : colors.cardBorder
                      }}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className="text-xs font-extrabold tracking-wider"
                          style={{ color: isSelected ? colors.primary : colors.text }}
                        >
                          {slot.shortDay}
                        </span>
                        {isDone ? (
                          <CheckCircle2 size={15} style={{ color: '#3F7D58' }} />
                        ) : isInProgress ? (
                          <Clock size={14} style={{ color: colors.primary }} />
                        ) : null}
                      </div>

                      <p className="mt-2 truncate text-xs font-bold">{slot.muscleGroup}</p>

                      <span
                        className="mt-2 inline-block w-fit rounded-md px-2 py-0.5 text-[10px] font-bold uppercase"
                        style={{
                          backgroundColor: isRest ? 'rgba(123,157,165,0.2)' : `${colors.primary}22`,
                          color: isRest ? colors.secondaryText : colors.primary
                        }}
                      >
                        {isDone ? 'Completed' : isInProgress ? 'Resume' : slot.status}
                      </span>
                    </button>

                    {idx < schedule.length - 1 && (
                      <div className="hidden items-center sm:flex" style={{ color: colors.cardBorder }}>
                        —
                      </div>
                    )}
                  </React.Fragment>
                );
              })}
            </div>
          </div>

          {/* SELECTED DAY WORKOUT SESSION */}
          {activeDayObj && (
            <div className="rounded-2xl border p-5 sm:p-6 space-y-5" style={cardStyle}>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b pb-4" style={{ borderColor: colors.cardBorder }}>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider" style={{ color: colors.primary }}>
                      {activeDayObj.day}
                    </span>
                    {activeDayObj.status === 'training' && (
                      <span className="rounded-full border px-2.5 py-0.5 text-[10px] font-bold" style={softCardStyle}>
                        {activeDayObj.exercises.length} exercises
                      </span>
                    )}
                    {workoutTracker?.inProgressDays?.[activeDayObj.day] && !completedDaysList.includes(activeDayObj.day) && (
                      <span className="rounded-full px-2.5 py-0.5 text-[10px] font-bold" style={{ backgroundColor: `${colors.primary}22`, color: colors.primary }}>
                        In Progress — Resume Session
                      </span>
                    )}
                  </div>
                  <h3 className="mt-1 text-xl font-extrabold">{activeDayObj.muscleGroup}</h3>
                  <p className="mt-1 text-xs" style={mutedText}>{activeDayObj.coachNote}</p>
                  {activeDayObj.insufficientNotice && (
                    <p className="mt-1.5 text-xs font-semibold" style={{ color: '#EAA52C' }}>
                      {activeDayObj.insufficientNotice}
                    </p>
                  )}
                </div>

                {activeDayObj.status === 'training' && (
                  <button
                    type="button"
                    onClick={() => handleCompleteWorkoutDay(activeDayObj.day, activeDayObj.muscleGroup)}
                    className="flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold text-white shrink-0"
                    style={{
                      backgroundColor: completedDaysList.includes(activeDayObj.day)
                        ? '#3F7D58'
                        : colors.primary
                    }}
                  >
                    <Check size={15} />
                    {completedDaysList.includes(activeDayObj.day)
                      ? 'Session Completed'
                      : 'Finish & Mark Day Complete'}
                  </button>
                )}
              </div>

              {/* Warm-Up */}
              <div className="rounded-xl border p-3.5" style={softCardStyle}>
                <p className="text-[10px] font-extrabold uppercase tracking-wider" style={{ color: colors.primary }}>
                  Warm-Up ({activeDayObj.status === 'training' ? '5–8 min' : 'Active Recovery'})
                </p>
                <p className="mt-1 text-xs">{activeDayObj.warmup}</p>
              </div>

              {/* Exercises */}
              {activeDayObj.exercises.length === 0 ? (
                <div className="rounded-xl border p-6 text-center" style={softCardStyle}>
                  <Moon size={24} className="mx-auto" style={{ color: colors.primary }} />
                  <p className="mt-2 text-sm font-bold">Scheduled Rest & Recovery Day</p>
                  <p className="mt-1 text-xs" style={mutedText}>
                    Hit your protein target, hydrate well, and log your sleep & soreness in the Progress & Recovery tab.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {activeDayObj.exercises.map((baseEx, exIdx) => {
                    const altName = workoutTracker?.selectedAlternatives?.[`${activeDayObj.day}_${baseEx.name}`];
                    const matchedAlt = altName
                      ? workoutPlannerService.getExerciseLibrary().find((e) => e.name === altName) ||
                        workoutPlannerService
                          .getAlternativeExercisesFor(baseEx.name, workoutOnboarding?.experienceLevel || 'Beginner', workoutOnboarding?.limitations || '')
                          .find((a) => a.name === altName)
                      : null;
                    const activeEx = matchedAlt
                      ? { ...matchedAlt, sets: baseEx.sets, reps: baseEx.reps, rest: baseEx.rest }
                      : { ...baseEx, media: baseEx.media || workoutPlannerService.getExerciseMedia(baseEx.name) };

                    const trackKey = `${activeDayObj.day}_${activeEx.name}`;
                    const isExDone = Boolean(workoutTracker?.completedExercises?.[trackKey]);
                    const setsArr = workoutTracker?.completedSets?.[trackKey] || [];
                    const logEntry = workoutTracker?.exerciseLogs?.[trackKey];
                    const prEntry = workoutTracker?.personalRecords?.[activeEx.name];
                    const overload = workoutPlannerService.getProgressiveOverloadSuggestion(
                      activeEx,
                      logEntry,
                      prEntry,
                      workoutOnboarding?.experienceLevel || 'Beginner',
                      progressWellness
                    );
                    const totalSets = Number(baseEx.sets) || 3;
                    const formOpen = Boolean(expandedForm[trackKey]);
                    const wVal = exerciseWeights[trackKey] ?? logEntry?.weightKg ?? '';
                    const rVal = exerciseRepsInputs[trackKey] ?? logEntry?.reps ?? '';

                    return (
                      <div key={exIdx} className="rounded-xl border p-4 space-y-3" style={softCardStyle}>
                        {/* Exercise Top Row */}
                        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                          <div className="flex items-start gap-3">
                            <button
                              type="button"
                              onClick={() => handleToggleExercise(activeDayObj.day, activeEx.name, wVal, `${totalSets}x${baseEx.reps}`)}
                              className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border text-white"
                              style={{
                                backgroundColor: isExDone ? '#3F7D58' : 'transparent',
                                borderColor: isExDone ? '#3F7D58' : colors.cardBorder
                              }}
                              aria-label={`Mark ${activeEx.name} complete`}
                            >
                              {isExDone && <Check size={14} />}
                            </button>

                            <ExerciseDemoThumb
                              exercise={activeEx}
                              colors={colors}
                              onOpenModal={setDemoModalExercise}
                              className="h-20 w-24 sm:h-24 sm:w-28"
                            />

                            <div>
                              <div className="flex flex-wrap items-center gap-2">
                                <h4 className="text-sm font-extrabold">{activeEx.name}</h4>
                                <span className="rounded-md border px-1.5 py-0.5 text-[10px] font-bold" style={{ borderColor: colors.cardBorder, color: colors.secondaryText }}>
                                  {activeEx.difficulty || 'Beginner'}
                                </span>
                                {altName && (
                                  <span className="rounded-md px-2 py-0.5 text-[10px] font-bold" style={{ backgroundColor: `${colors.primary}22`, color: colors.primary }}>
                                    Swapped (Original: {baseEx.name})
                                  </span>
                                )}
                              </div>
                              <p className="mt-0.5 text-[11px]" style={mutedText}>
                                {activeEx.targetMuscle} • Equipment: {activeEx.equipment}
                              </p>
                              <p className="mt-1 text-xs font-bold" style={{ color: colors.primary }}>
                                {totalSets} sets × {baseEx.reps} reps • Rest: {baseEx.rest}
                              </p>
                              <p className="mt-1 line-clamp-2 text-[11px]" style={mutedText}>
                                {activeEx.instructions}
                              </p>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              onClick={() => setDemoModalExercise(activeEx)}
                              className="flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-[11px] font-bold"
                              style={{ borderColor: colors.primary, backgroundColor: `${colors.primary}15`, color: colors.primary }}
                            >
                              <BookOpen size={12} /> View Instructions
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setAltEquipFilter('All');
                                setAltPickerModal({ day: activeDayObj.day, baseEx, activeEx });
                              }}
                              className="flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-[11px] font-bold"
                              style={{ borderColor: colors.cardBorder, backgroundColor: colors.card }}
                            >
                              <RefreshCw size={12} /> Alternative Exercises
                            </button>
                            <button
                              type="button"
                              onClick={() => setExpandedForm((prev) => ({ ...prev, [trackKey]: !prev[trackKey] }))}
                              className="flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-[11px] font-bold"
                              style={{ borderColor: colors.cardBorder, backgroundColor: colors.card }}
                            >
                              Form & Tips {formOpen ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
                            </button>
                          </div>
                        </div>

                        {/* Week-1 Beginner "Why Included" */}
                        {baseEx.whyIncluded && (
                          <div className="rounded-lg px-3 py-2 text-[11px]" style={{ backgroundColor: `${colors.primary}12` }}>
                            <strong style={{ color: colors.primary }}>Why included:</strong> {baseEx.whyIncluded}
                          </div>
                        )}

                        {/* Set Completion Checkboxes */}
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-[11px] font-bold" style={mutedText}>Sets:</span>
                          {Array.from({ length: totalSets }).map((_, sIdx) => {
                            const ticked = Boolean(setsArr[sIdx]);
                            return (
                              <button
                                key={sIdx}
                                type="button"
                                onClick={() => handleToggleSet(activeDayObj.day, activeEx.name, sIdx, totalSets)}
                                className="flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-bold transition-all"
                                style={{
                                  backgroundColor: ticked ? '#3F7D58' : colors.card,
                                  borderColor: ticked ? '#3F7D58' : colors.cardBorder,
                                  color: ticked ? '#FFFFFF' : colors.text
                                }}
                              >
                                {ticked && <Check size={11} />} Set {sIdx + 1}
                              </button>
                            );
                          })}
                        </div>

                        {/* Weight & Reps Logging */}
                        <div className="flex flex-wrap items-center gap-2">
                          <input
                            type="number"
                            step="0.5"
                            min="0"
                            value={wVal}
                            onChange={(e) => setExerciseWeights((prev) => ({ ...prev, [trackKey]: e.target.value }))}
                            placeholder="Weight (kg)"
                            className="w-28 rounded-lg border px-2.5 py-1.5 text-xs outline-none"
                            style={inputStyle}
                          />
                          <input
                            type="text"
                            value={rVal}
                            onChange={(e) => setExerciseRepsInputs((prev) => ({ ...prev, [trackKey]: e.target.value }))}
                            placeholder="Reps (e.g. 10)"
                            className="w-28 rounded-lg border px-2.5 py-1.5 text-xs outline-none"
                            style={inputStyle}
                          />
                          <button
                            type="button"
                            onClick={() => handleLogExercisePerformance(activeDayObj.day, activeEx.name, { weightKg: wVal, reps: rVal })}
                            className="rounded-lg px-3 py-1.5 text-xs font-bold text-white"
                            style={{ backgroundColor: colors.primary }}
                          >
                            Save Set Log
                          </button>

                          {logEntry?.previousPerformance && (
                            <span className="text-[11px]" style={mutedText}>
                              Prev: {logEntry.previousPerformance.weightKg}kg × {logEntry.previousPerformance.reps || '--'}
                            </span>
                          )}
                        </div>

                        {/* Progressive Overload / Recovery Guardrail */}
                        <div
                          className="flex items-start gap-2 rounded-lg px-3 py-2 text-[11px]"
                          style={{
                            backgroundColor: overload.action === 'stop' ? 'rgba(185,74,52,0.16)' : `${colors.primary}10`
                          }}
                        >
                          {overload.action === 'stop' ? (
                            <AlertTriangle size={14} className="shrink-0 mt-0.5" style={{ color: '#E05A47' }} />
                          ) : (
                            <TrendingUp size={14} className="shrink-0 mt-0.5" style={{ color: colors.primary }} />
                          )}
                          <div>
                            <span className="font-bold">{overload.headline}:</span> {overload.detail}
                          </div>
                        </div>

                        {/* Expandable Execution Instructions, Mistakes & Safety */}
                        {formOpen && (
                          <div className="space-y-2 border-t pt-3 text-xs" style={{ borderColor: colors.cardBorder }}>
                            <p><strong>Execution:</strong> {activeEx.instructions}</p>
                            {activeEx.commonMistakes?.length > 0 && (
                              <p style={mutedText}>
                                <strong>Common Mistakes:</strong> {activeEx.commonMistakes.join(' • ')}
                              </p>
                            )}
                            {activeEx.safetyTips?.length > 0 && (
                              <p style={mutedText}>
                                <strong>Safety Tips:</strong> {activeEx.safetyTips.join(' • ')}
                              </p>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Cool-Down */}
              <div className="rounded-xl border p-3.5" style={softCardStyle}>
                <p className="text-[10px] font-extrabold uppercase tracking-wider" style={{ color: colors.primary }}>
                  Cool-Down
                </p>
                <p className="mt-1 text-xs">{activeDayObj.cooldown}</p>
              </div>

              {/* Workout Notes */}
              <div className="rounded-xl border p-3.5 space-y-2" style={softCardStyle}>
                <div className="flex items-center justify-between">
                  <p className="text-[10px] font-extrabold uppercase tracking-wider" style={mutedText}>
                    Session Notes ({activeDayObj.day})
                  </p>
                  {editingNoteDay === activeDayObj.day && (
                    <button
                      type="button"
                      onClick={() => {
                        handleSaveSessionNote(activeDayObj.day, noteDraft);
                        setEditingNoteDay(null);
                      }}
                      className="rounded-lg px-3 py-1 text-[11px] font-bold text-white"
                      style={{ backgroundColor: colors.primary }}
                    >
                      Save Note
                    </button>
                  )}
                </div>
                <textarea
                  rows={2}
                  value={editingNoteDay === activeDayObj.day ? noteDraft : (workoutTracker?.sessionNotes?.[activeDayObj.day] || '')}
                  onFocus={() => {
                    setEditingNoteDay(activeDayObj.day);
                    setNoteDraft(workoutTracker?.sessionNotes?.[activeDayObj.day] || '');
                  }}
                  onChange={(e) => setNoteDraft(e.target.value)}
                  placeholder="Record how your energy, form, or pump felt today..."
                  className="w-full rounded-lg border p-2 text-xs outline-none"
                  style={inputStyle}
                />
              </div>

              {/* Workout Nutrition (Synced with NutriNest Profile) */}
              <div className="rounded-xl border p-4 space-y-2" style={softCardStyle}>
                <div className="flex items-center gap-2">
                  <Utensils size={15} style={{ color: colors.primary }} />
                  <p className="text-xs font-extrabold">Synced Pre & Post-Workout Nutrition ({activeDietChoice})</p>
                </div>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 text-xs">
                  <div className="rounded-lg border p-2.5" style={{ borderColor: colors.cardBorder }}>
                    <span className="text-[10px] font-bold uppercase" style={{ color: colors.primary }}>Pre-Workout</span>
                    <p className="mt-0.5">{workoutRoutine.nutrition?.preWorkout || workoutRoutine.preWorkoutMeal}</p>
                  </div>
                  <div className="rounded-lg border p-2.5" style={{ borderColor: colors.cardBorder }}>
                    <span className="text-[10px] font-bold uppercase" style={{ color: colors.primary }}>Post-Workout</span>
                    <p className="mt-0.5">{workoutRoutine.nutrition?.postWorkout || workoutRoutine.postWorkoutMeal}</p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* =========================================================
          TAB 2: GYM EXERCISE LIBRARY (11 MUSCLE GROUPS)
      ========================================================= */}
      {workoutSubTab === 'library' && (
        <div className="space-y-5">
          <div className="rounded-2xl border p-4 space-y-3" style={cardStyle}>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 className="text-base font-extrabold">Structured Gym Exercise Library</h3>
                <p className="text-xs" style={mutedText}>11 muscle groups with instructions, common mistakes, safety tips & gym alternatives.</p>
              </div>
              <div className="relative w-full sm:w-64">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={mutedText} />
                <input
                  type="text"
                  value={librarySearch}
                  onChange={(e) => setLibrarySearch(e.target.value)}
                  placeholder="Search exercise or equipment..."
                  className="w-full rounded-xl border pl-8 pr-3 py-2 text-xs outline-none"
                  style={inputStyle}
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {['All', ...workoutPlannerService.getMuscleGroups()].map((grp) => {
                const active = libraryFilter === grp;
                return (
                  <button
                    key={grp}
                    type="button"
                    onClick={() => setLibraryFilter(grp)}
                    className="rounded-full border px-3 py-1.5 text-[11px] font-bold transition-all"
                    style={{
                      backgroundColor: active ? colors.primary : colors.innerCard,
                      borderColor: active ? colors.primary : colors.cardBorder,
                      color: active ? '#FFFFFF' : colors.text
                    }}
                  >
                    {grp}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {libraryExercises.map((ex, i) => (
              <div key={i} className="rounded-2xl border p-4 space-y-2.5" style={cardStyle}>
                <div className="flex items-start gap-3">
                  <ExerciseDemoThumb
                    exercise={ex}
                    colors={colors}
                    onOpenModal={setDemoModalExercise}
                    className="h-20 w-24 sm:h-24 sm:w-28"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-[10px] font-extrabold uppercase tracking-wider" style={{ color: colors.primary }}>
                        {ex.muscleGroup} • {ex.difficulty}
                      </span>
                      <span className="rounded-lg border px-2 py-0.5 text-[10px] font-bold shrink-0" style={softCardStyle}>
                        {ex.sets}×{ex.reps} • {ex.rest}
                      </span>
                    </div>
                    <h4 className="mt-0.5 text-sm font-extrabold">{ex.name}</h4>
                    <p className="text-[11px]" style={mutedText}>
                      Target: {ex.targetMuscle} {ex.secondaryMuscles?.length > 0 ? `• Secondary: ${ex.secondaryMuscles.join(', ')}` : ''}
                    </p>
                    <p className="mt-1 text-[11px]"><strong>Equipment:</strong> {ex.equipment}</p>
                  </div>
                </div>
                <p className="text-xs" style={mutedText}><strong>How to perform:</strong> {ex.instructions}</p>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setDemoModalExercise(ex)}
                    className="flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-bold"
                    style={{ borderColor: colors.primary, backgroundColor: `${colors.primary}15`, color: colors.primary }}
                  >
                    <BookOpen size={12} /> View Instructions & Demo
                  </button>
                </div>

                {ex.commonMistakes?.length > 0 && (
                  <p className="text-[11px]" style={mutedText}>
                    <strong>Avoid mistakes:</strong> {ex.commonMistakes.join(' • ')}
                  </p>
                )}
                {ex.safetyTips?.length > 0 && (
                  <p className="text-[11px]" style={mutedText}>
                    <strong>Safety:</strong> {ex.safetyTips.join(' • ')}
                  </p>
                )}

                {ex.alternatives?.length > 0 && (
                  <div className="border-t pt-2" style={{ borderColor: colors.cardBorder }}>
                    <p className="text-[10px] font-bold uppercase" style={{ color: colors.primary }}>Alternatives:</p>
                    <div className="mt-1 flex flex-wrap gap-1.5">
                      {ex.alternatives.map((alt, idx) => (
                        <span key={idx} className="rounded-md border px-2 py-0.5 text-[10px] font-semibold" style={softCardStyle}>
                          {alt.name} ({alt.equipment})
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* =========================================================
          TAB 3: PROGRESS, RECOVERY & AI COACH
      ========================================================= */}
      {workoutSubTab === 'progress' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            {/* Weight Tracker */}
            <div className="rounded-2xl border p-5 space-y-4" style={cardStyle}>
              <div className="flex items-center gap-3">
                <Scale size={20} style={{ color: colors.primary }} />
                <div>
                  <h4 className="text-sm font-extrabold">Body Weight Tracking</h4>
                  <p className="text-[11px]" style={mutedText}>Real logged history synced with your account</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl border p-3" style={softCardStyle}>
                  <span className="text-[10px] font-bold uppercase" style={mutedText}>Current</span>
                  <p className="mt-1 text-xl font-extrabold">{currentWeight || '--'} kg</p>
                </div>
                <div className="rounded-xl border p-3" style={softCardStyle}>
                  <span className="text-[10px] font-bold uppercase" style={mutedText}>Target</span>
                  <p className="mt-1 text-xl font-extrabold" style={{ color: colors.primary }}>{targetWeightKg || userWeight || '--'} kg</p>
                </div>
              </div>

              <form onSubmit={handleLogWeight} className="flex gap-2">
                <input
                  type="number"
                  step="0.1"
                  min="1"
                  value={newWeightInput}
                  onChange={(e) => setNewWeightInput(e.target.value)}
                  placeholder="Enter today's weight (kg)"
                  className="min-w-0 flex-1 rounded-xl border px-3 py-2.5 text-xs outline-none"
                  style={inputStyle}
                />
                <button
                  type="submit"
                  className="flex items-center gap-1 rounded-xl px-4 py-2.5 text-xs font-bold text-white"
                  style={{ backgroundColor: colors.primary }}
                >
                  <Plus size={14} /> Log
                </button>
              </form>

              <div className="max-h-40 space-y-1.5 overflow-y-auto">
                {weightHistory.map((entry, idx) => (
                  <div key={idx} className="flex items-center justify-between rounded-lg border px-3 py-2 text-xs" style={softCardStyle}>
                    <span style={mutedText}>{entry.date}</span>
                    <span className="font-bold">{entry.weightKg} kg</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Recovery, Soreness, Sleep & Pain Guardrails */}
            <div className="rounded-2xl border p-5 space-y-4" style={cardStyle}>
              <div className="flex items-center gap-3">
                <HeartPulse size={20} style={{ color: colors.primary }} />
                <div>
                  <h4 className="text-sm font-extrabold">Recovery, Sleep & Pain Guardrails</h4>
                  <p className="text-[11px]" style={mutedText}>Your plan and overload advice adapt to your recovery</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-bold" style={mutedText}>Sleep Last Night (hrs)</label>
                  <input
                    type="number"
                    step="0.5"
                    min="0"
                    max="16"
                    value={progressWellness?.sleepHours ?? 7.5}
                    onChange={(e) => handleUpdateWellness({ sleepHours: parseFloat(e.target.value) || 0 })}
                    className="mt-1 w-full rounded-xl border px-3 py-2 text-xs outline-none"
                    style={inputStyle}
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold" style={mutedText}>Muscle Soreness</label>
                  <select
                    value={progressWellness?.sorenessLevel || 'Mild'}
                    onChange={(e) => handleUpdateWellness({ sorenessLevel: e.target.value })}
                    className="mt-1 w-full rounded-xl border px-3 py-2 text-xs outline-none"
                    style={inputStyle}
                  >
                    {['None', 'Mild', 'Moderate', 'High'].map((lvl) => (
                      <option key={lvl} value={lvl}>{lvl}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="text-[11px] font-bold" style={mutedText}>Energy Level</label>
                <div className="mt-1 grid grid-cols-3 gap-2">
                  {['Low', 'Moderate', 'High'].map((eLvl) => {
                    const active = (progressWellness?.energyLevel || 'Moderate') === eLvl;
                    return (
                      <button
                        key={eLvl}
                        type="button"
                        onClick={() => handleUpdateWellness({ energyLevel: eLvl })}
                        className="rounded-xl border py-2 text-xs font-bold"
                        style={{
                          backgroundColor: active ? colors.primary : colors.innerCard,
                          borderColor: active ? colors.primary : colors.cardBorder,
                          color: active ? '#FFFFFF' : colors.text
                        }}
                      >
                        {eLvl}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Pain Report Toggle */}
              <div className="rounded-xl border p-3 space-y-2" style={softCardStyle}>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold">Experiencing sharp joint/muscle pain?</span>
                  <button
                    type="button"
                    onClick={() => handleUpdateWellness({ painReported: !progressWellness?.painReported })}
                    className="rounded-lg px-3 py-1 text-xs font-bold text-white"
                    style={{ backgroundColor: progressWellness?.painReported ? '#E05A47' : '#3F7D58' }}
                  >
                    {progressWellness?.painReported ? 'Pain Active' : 'No Pain'}
                  </button>
                </div>
                {progressWellness?.painReported && (
                  <>
                    <input
                      type="text"
                      value={progressWellness?.painArea || ''}
                      onChange={(e) => handleUpdateWellness({ painArea: e.target.value })}
                      placeholder="Which area? (e.g., right shoulder, knee)"
                      className="w-full rounded-lg border px-2.5 py-1.5 text-xs outline-none"
                      style={inputStyle}
                    />
                    <p className="text-[11px] font-semibold" style={{ color: '#E05A47' }}>
                      Stop any exercise that triggers sharp pain. Use "Alternative Exercises" or switch to rest.
                    </p>
                  </>
                )}
              </div>

              {/* Hydration & Stretching */}
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border p-3" style={softCardStyle}>
                <div className="flex items-center gap-2 text-xs font-bold">
                  <Droplets size={15} style={{ color: colors.primary }} />
                  Hydration: {progressWellness?.hydrationLiters || 0} L
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => handleUpdateWellness({ hydrationLiters: +(Number(progressWellness?.hydrationLiters || 0) + 0.5).toFixed(1) })}
                    className="rounded-lg px-2.5 py-1 text-xs font-bold text-white"
                    style={{ backgroundColor: colors.primary }}
                  >
                    +0.5L
                  </button>
                  <button
                    type="button"
                    onClick={() => handleUpdateWellness({ stretchingDone: !progressWellness?.stretchingDone })}
                    className="rounded-lg border px-2.5 py-1 text-xs font-bold"
                    style={{
                      backgroundColor: progressWellness?.stretchingDone ? '#3F7D58' : colors.card,
                      borderColor: colors.cardBorder,
                      color: progressWellness?.stretchingDone ? '#FFFFFF' : colors.text
                    }}
                  >
                    {progressWellness?.stretchingDone ? 'Stretched ✓' : 'Mark Stretch'}
                  </button>
                </div>
              </div>

              {/* Personal Records */}
              <div className="border-t pt-3" style={{ borderColor: colors.cardBorder }}>
                <div className="flex items-center gap-2 mb-2">
                  <Trophy size={14} style={{ color: colors.primary }} />
                  <p className="text-xs font-extrabold">Personal Records (Real Logs)</p>
                </div>
                {Object.keys(workoutTracker?.personalRecords || {}).length === 0 ? (
                  <p className="text-xs" style={mutedText}>Log working weights in your Weekly Schedule to track real PRs.</p>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {Object.entries(workoutTracker.personalRecords).map(([name, pr]) => (
                      <div key={name} className="rounded-lg border px-2.5 py-1.5 text-xs" style={softCardStyle}>
                        <span style={mutedText}>{name}: </span>
                        <strong style={{ color: colors.primary }}>{pr.maxWeightKg} kg</strong>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* AI FITNESS COACH */}
          <div className="rounded-2xl border p-5 space-y-4" style={cardStyle}>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <Sparkles size={18} style={{ color: colors.primary }} />
                <h4 className="text-sm font-extrabold">AI Fitness & Recovery Coach</h4>
              </div>
              <span className="text-[10px] font-bold uppercase" style={{ color: colors.primary }}>Coach</span>
            </div>

            <div className="max-h-60 space-y-2.5 overflow-y-auto pr-1">
              {coachReplies.map((msg, i) => (
                <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div
                    className="max-w-[85%] rounded-xl border px-3.5 py-2.5 text-xs"
                    style={{
                      backgroundColor: msg.role === 'user' ? colors.primary : colors.innerCard,
                      borderColor: msg.role === 'user' ? colors.primary : colors.cardBorder,
                      color: msg.role === 'user' ? '#FFFFFF' : colors.text
                    }}
                  >
                    <p className="whitespace-pre-wrap">{msg.text}</p>
                  </div>
                </div>
              ))}
            </div>

            <form onSubmit={handleAskCoach} className="flex gap-2">
              <input
                type="text"
                value={coachQuestion}
                onChange={(e) => setCoachQuestion(e.target.value)}
                placeholder="Ask about progressive overload, pre-workout meals, or soreness..."
                className="min-w-0 flex-1 rounded-xl border px-3 py-2.5 text-xs outline-none"
                style={inputStyle}
              />
              <button
                type="submit"
                disabled={isCoachLoading}
                className="flex items-center justify-center rounded-xl px-4 py-2.5 text-xs font-bold text-white disabled:opacity-50"
                style={{ backgroundColor: colors.primary }}
              >
                <Send size={15} />
              </button>
            </form>
          </div>
        </div>
      )}

      {/* =========================================================
          MODAL: ALTERNATIVE EXERCISE PICKER
      ========================================================= */}
      {altPickerModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-lg rounded-2xl border p-5 space-y-4" style={cardStyle}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[10px] font-bold uppercase" style={{ color: colors.primary }}>
                  Alternative Exercises ({altPickerModal.baseEx.muscleGroup})
                </p>
                <h4 className="text-base font-extrabold">Replace {altPickerModal.activeEx.name}</h4>
              </div>
              <button
                type="button"
                onClick={() => setAltPickerModal(null)}
                className="rounded-lg p-1.5"
                style={softCardStyle}
              >
                <X size={16} />
              </button>
            </div>

            {/* Equipment Availability Filter */}
            <div className="flex flex-wrap gap-1.5">
              {[
                { id: 'All', label: 'All Equipment' },
                { id: 'NoCable', label: 'No Cable Machine' },
                { id: 'Dumbbell', label: 'Dumbbells / Free Weight' },
                { id: 'Machine', label: 'Machines' },
                { id: 'Minimal', label: 'Bodyweight / Minimal' }
              ].map((chip) => {
                const active = altEquipFilter === chip.id;
                return (
                  <button
                    key={chip.id}
                    type="button"
                    onClick={() => setAltEquipFilter(chip.id)}
                    className="rounded-full border px-2.5 py-1 text-[10px] font-bold"
                    style={{
                      backgroundColor: active ? colors.primary : colors.innerCard,
                      borderColor: active ? colors.primary : colors.cardBorder,
                      color: active ? '#FFFFFF' : colors.text
                    }}
                  >
                    {chip.label}
                  </button>
                );
              })}
            </div>

            <div className="space-y-2.5 max-h-80 overflow-y-auto">
              {altPickerModal.activeEx.name !== altPickerModal.baseEx.name && (
                <button
                  type="button"
                  onClick={() => {
                    handleSelectAlternative(altPickerModal.day, altPickerModal.baseEx.name, altPickerModal.baseEx.name);
                    setAltPickerModal(null);
                  }}
                  className="w-full rounded-xl border p-3 text-left"
                  style={softCardStyle}
                >
                  <p className="text-xs font-extrabold">Restore Original: {altPickerModal.baseEx.name}</p>
                  <p className="text-[11px]" style={mutedText}>Equipment: {altPickerModal.baseEx.equipment}</p>
                </button>
              )}

              {workoutPlannerService
                .getAlternativeExercisesFor(
                  altPickerModal.baseEx.name,
                  workoutOnboarding?.experienceLevel || 'Beginner',
                  workoutOnboarding?.limitations || ''
                )
                .filter((alt) => {
                  const eq = String(alt.equipment || '').toLowerCase();
                  if (altEquipFilter === 'NoCable') return !eq.includes('cable');
                  if (altEquipFilter === 'Dumbbell') return eq.includes('dumbbell') || eq.includes('kettlebell') || eq.includes('barbell');
                  if (altEquipFilter === 'Machine') return eq.includes('machine') || eq.includes('cable');
                  if (altEquipFilter === 'Minimal') return eq.includes('mat') || eq.includes('band') || eq.includes('bodyweight') || eq.includes('dumbbell');
                  return true;
                })
                .map((alt, idx) => (
                  <div
                    key={idx}
                    className="flex items-start gap-3 rounded-xl border p-3 transition-all"
                    style={{
                      backgroundColor: altPickerModal.activeEx.name === alt.name ? `${colors.primary}18` : colors.innerCard,
                      borderColor: altPickerModal.activeEx.name === alt.name ? colors.primary : colors.cardBorder
                    }}
                  >
                    <ExerciseDemoThumb
                      exercise={alt}
                      colors={colors}
                      onOpenModal={(exObj) => setDemoModalExercise(exObj)}
                      className="h-16 w-20"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        handleSelectAlternative(altPickerModal.day, altPickerModal.baseEx.name, alt.name);
                        setAltPickerModal(null);
                      }}
                      className="min-w-0 flex-1 text-left"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs font-extrabold">{alt.name}</p>
                        <span className="text-[10px] font-bold" style={{ color: colors.primary }}>{alt.difficulty}</span>
                      </div>
                      <p className="mt-0.5 text-[11px]" style={mutedText}>
                        {alt.targetMuscle} • Equipment: {alt.equipment} • {alt.sets}×{alt.reps}
                      </p>
                      {alt.reason && <p className="mt-1 text-[11px]">{alt.reason}</p>}
                    </button>
                  </div>
                ))}
            </div>
          </div>
        </div>
      )}

      {/* =========================================================
          MODAL: CONFIRM PLAN REGENERATION (PRESERVES HISTORY)
      ========================================================= */}
      {confirmRegenModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-md rounded-2xl border p-5 space-y-4" style={cardStyle}>
            <div className="flex items-center gap-2.5">
              <AlertTriangle size={20} style={{ color: colors.primary }} />
              <h4 className="text-base font-extrabold">Update Your Workout Plan?</h4>
            </div>
            <p className="text-xs leading-relaxed" style={mutedText}>
              Generating or updating your weekly schedule will replace your current routine layout. Your workout history, logged weights, and Personal Records will be preserved.
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setConfirmRegenModal(null)}
                className="rounded-xl border px-4 py-2 text-xs font-bold"
                style={softCardStyle}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmedRegen}
                className="rounded-xl px-4 py-2 text-xs font-bold text-white"
                style={{ backgroundColor: colors.primary }}
              >
                Confirm & Update Plan
              </button>
            </div>
          </div>
        </div>
      )}
      {/* =========================================================
          MODAL: ENLARGED EXERCISE DEMONSTRATION VIEWER
      ========================================================= */}
      <ExerciseDemoModal
        exercise={demoModalExercise}
        colors={colors}
        onClose={() => setDemoModalExercise(null)}
      />
    </section>
  );
}
