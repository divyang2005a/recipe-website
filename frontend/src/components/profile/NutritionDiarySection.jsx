
import React from 'react';
import {
  Droplets,
  Trash2,
  Plus,
  Minus,
  Flame,
  Utensils,
  Target,
  GlassWater,
  Coffee,
  Salad,
  Moon,
  ArrowUpRight,
  Clock3,
  CheckCircle2,
  TrendingUp,
} from 'lucide-react';

import { foodDiaryService } from '../../services/foodDiaryService';

export default function NutritionDiarySection({ ctx }) {
  const {
    colors,
    foodDiaryEntries = [],
    handleAddDiaryEntry,
    handleAddWater,
    handleDeleteDiaryEntry,
    handleUpdateDiaryEntryQty,
    handleRemoveWater,
    handleSetWaterGoal,
    missingProfileFields,
    newDiaryCal,
    newDiaryCarbs,
    newDiaryDish,
    newDiaryMeal,
    newDiaryProtein,
    newDiaryQty,
    newDiaryUnit,
    setNewDiaryCal,
    setNewDiaryCarbs,
    setNewDiaryDish,
    setNewDiaryMeal,
    setNewDiaryProtein,
    setNewDiaryQty,
    setNewDiaryUnit,
    targetCalories,
    targetMacros,
    waterData,
  } = ctx;

  const macroTotals = foodDiaryService.getDailyMacroSummary(foodDiaryEntries);

  const calories = Number(macroTotals?.calories || 0);
  const protein = Number(macroTotals?.protein || 0);
  const carbs = Number(macroTotals?.carbs || 0);
  const fat = Number(macroTotals?.fat || 0);
  const fiber = Number(macroTotals?.fiber || 0);

  const calorieGoal = Number(targetCalories || 0);
  const caloriePercent = Math.min(
    100,
    Math.round((calories / Math.max(1, calorieGoal)) * 100)
  );

  const remainingCalories = Math.max(0, calorieGoal - calories);

  const waterPercent = Math.min(
    100,
    Math.round(
      (Number(waterData?.volumeMl || 0) /
        Math.max(1, Number(waterData?.targetMl || 1))) *
      100
    )
  );

  const macroCards = [
    {
      label: 'Protein',
      value: protein,
      target: Number(targetMacros?.proteinGrams || 0),
      unit: 'g',
      color: '#3F7D58',
      bg: 'rgba(63,125,88,0.13)',
    },
    {
      label: 'Carbs',
      value: carbs,
      target: Number(targetMacros?.carbGrams || 0),
      unit: 'g',
      color: '#EAA52C',
      bg: 'rgba(217,138,98,0.14)',
    },
    {
      label: 'Fats',
      value: fat,
      target: Number(targetMacros?.fatGrams || 0),
      unit: 'g',
      color: '#8C5A4B',
      bg: 'rgba(140,90,75,0.13)',
    },
    {
      label: 'Fiber',
      value: fiber,
      target: 30,
      unit: 'g',
      color: '#44748A',
      bg: 'rgba(68,116,138,0.13)',
    },
  ];

  const mealIcons = {
    Breakfast: Coffee,
    Lunch: Salad,
    Dinner: Moon,
    Snacks: Utensils,
    'Pre-Workout': Flame,
    'Post-Workout': Target,
  };

  const inputClass =
    'w-full min-w-0 rounded-xl border px-3 py-3 text-sm outline-none transition-all focus:ring-2 focus:ring-[#EAA52C]/20';

  const inputStyle = {
    background: 'rgba(255,255,255,0.055)',
    borderColor: colors.cardBorder,
    color: colors.text,
  };

  const softPanel = 'workout-glass-soft rounded-2xl border';
  const mainPanel = 'workout-glass rounded-2xl border';

  return (
    <section className="w-full space-y-6">

      {/* Dashboard Heading */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="mb-2 flex items-center gap-2">
            <span
              className="flex h-9 w-9 items-center justify-center rounded-xl"
              style={{
                background: 'rgba(185,74,52,0.15)',
                color: colors.primary,
              }}
            >
              <Utensils size={19} />
            </span>

            <span
              className="text-[10px] font-bold uppercase tracking-[0.2em]"
              style={{ color: colors.primary }}
            >
              Your daily nutrition
            </span>
          </div>

          <h2
            className="text-2xl font-black tracking-tight sm:text-3xl"
            style={{ color: colors.text }}
          >
            Nutrition Dashboard
          </h2>

          <p
            className="mt-1 text-sm"
            style={{ color: colors.secondaryText }}
          >
            Eat better, stay hydrated and keep moving towards your goals.
          </p>
        </div>

        <div
          className="flex w-fit items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-semibold"
          style={{
            borderColor: colors.cardBorder,
            color: colors.secondaryText,
            background: 'rgba(255,255,255,0.06)',
          }}
        >
          <CheckCircle2 size={15} style={{ color: colors.primary }} />
          Daily nutrition tracker
        </div>
      </div>

      {/* Main Dashboard Grid */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">

        {/* LEFT COLUMN - DAILY RECAP */}
        <div className="space-y-5 xl:col-span-3">

          <div className={`${mainPanel} p-5 sm:p-6`}>
            <div className="mb-5">
              <p
                className="text-[10px] font-bold uppercase tracking-[0.18em]"
                style={{ color: colors.primary }}
              >
                Daily recap
              </p>

              <h3
                className="mt-1 text-xl font-bold"
                style={{ color: colors.text }}
              >
                Macro balance
              </h3>

              <p
                className="mt-1 text-xs"
                style={{ color: colors.secondaryText }}
              >
                Your nutrition intake today
              </p>
            </div>

            <div className="space-y-5">
              {macroCards.map((macro) => {
                const percentage = Math.min(
                  100,
                  Math.round(
                    (macro.value / Math.max(1, macro.target)) * 100
                  )
                );

                return (
                  <div key={macro.label} className="flex items-center gap-3">
                    <div
                      className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-xs font-black"
                      style={{
                        background: macro.bg,
                        color: macro.color,
                      }}
                    >
                      {macro.value}
                      <span className="ml-0.5 text-[9px]">{macro.unit}</span>
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="mb-2 flex items-center justify-between gap-2">
                        <span
                          className="text-xs font-semibold"
                          style={{ color: colors.text }}
                        >
                          {macro.label}
                        </span>

                        <span
                          className="text-[10px] font-bold"
                          style={{ color: colors.secondaryText }}
                        >
                          {percentage}%
                        </span>
                      </div>

                      <div
                        className="h-2 overflow-hidden rounded-full"
                        style={{ background: 'rgba(150,118,107,0.16)' }}
                      >
                        <div
                          className="h-full rounded-full transition-all duration-500"
                          style={{
                            width: `${percentage}%`,
                            background: macro.color,
                          }}
                        />
                      </div>

                      <p
                        className="mt-1 text-[10px]"
                        style={{ color: colors.secondaryText }}
                      >
                        Target: {macro.target} {macro.unit}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Calories Budget */}
          <div className={`${mainPanel} p-5 sm:p-6`}>
            <div className="mb-4 flex items-center justify-between">
              <div>
                <p
                  className="text-[10px] font-bold uppercase tracking-[0.16em]"
                  style={{ color: colors.primary }}
                >
                  Calories budget
                </p>
                <h3
                  className="mt-1 text-lg font-bold"
                  style={{ color: colors.text }}
                >
                  Daily target
                </h3>
              </div>

              <Target size={20} style={{ color: colors.primary }} />
            </div>

            <div className="flex justify-center py-3">
              <div
                className="relative flex h-44 w-44 items-center justify-center rounded-full"
                style={{
                  background: `conic-gradient(${colors.primary} ${caloriePercent * 3.6}deg, rgba(150,118,107,0.18) 0deg)`,
                }}
              >
                <div
                  className="absolute inset-[13px] flex flex-col items-center justify-center rounded-full border"
                  style={{
                    background: colors.card,
                    borderColor: colors.cardBorder,
                  }}
                >
                  <Flame
                    size={21}
                    style={{ color: colors.primary }}
                  />

                  <p
                    className="mt-1 text-2xl font-black"
                    style={{ color: colors.text }}
                  >
                    {calories}
                  </p>

                  <span
                    className="text-[10px] font-semibold"
                    style={{ color: colors.secondaryText }}
                  >
                    of {calorieGoal} kcal
                  </span>

                  <span
                    className="mt-1 text-xs font-bold"
                    style={{ color: colors.primary }}
                  >
                    {caloriePercent}% consumed
                  </span>
                </div>
              </div>
            </div>

            <div
              className="mt-3 rounded-xl p-3 text-center"
              style={{ background: 'rgba(185,74,52,0.10)' }}
            >
              <p
                className="text-xs"
                style={{ color: colors.secondaryText }}
              >
                Remaining calories
              </p>

              <p
                className="mt-1 text-xl font-black"
                style={{ color: colors.primary }}
              >
                {remainingCalories} kcal
              </p>
            </div>
          </div>
        </div>

        {/* CENTER COLUMN - DAILY MEALS */}
        <div className="space-y-5 xl:col-span-6">

          {/* Daily Calories Summary */}
          <div className={`${mainPanel} p-5 sm:p-6`}>
            <div className="mb-5 flex items-center justify-between gap-3">
              <div>
                <p
                  className="text-[10px] font-bold uppercase tracking-[0.18em]"
                  style={{ color: colors.primary }}
                >
                  Today's intake
                </p>

                <h3
                  className="mt-1 text-xl font-bold"
                  style={{ color: colors.text }}
                >
                  Daily Calories
                </h3>
              </div>

              <div
                className="rounded-xl px-3 py-2 text-right"
                style={{ background: 'rgba(185,74,52,0.10)' }}
              >
                <p
                  className="text-lg font-black"
                  style={{ color: colors.primary }}
                >
                  {calories}
                </p>
                <p
                  className="text-[9px] font-semibold"
                  style={{ color: colors.secondaryText }}
                >
                  KCAL EATEN
                </p>
              </div>
            </div>

            <div className="space-y-3">
              {foodDiaryEntries.length > 0 ? (
                foodDiaryEntries.map((entry) => {
                  const MealIcon = mealIcons[entry.meal] || Utensils;

                  return (
                    <div
                      key={entry.id}
                      className={`${softPanel} flex items-center gap-3 p-3 sm:p-4`}
                    >
                      <div
                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl"
                        style={{
                          background: 'rgba(185,74,52,0.12)',
                          color: colors.primary,
                        }}
                      >
                        <MealIcon size={19} />
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h4
                            className="text-sm font-bold"
                            style={{ color: colors.text }}
                          >
                            {entry.meal}
                          </h4>

                          <span
                            className="rounded-full px-2 py-0.5 text-[9px] font-semibold"
                            style={{
                              background: 'rgba(185,74,52,0.10)',
                              color: colors.primary,
                            }}
                          >
                            {entry.time || 'Today'}
                          </span>
                        </div>

                        <p
                          className="mt-1 truncate text-xs"
                          style={{ color: colors.secondaryText }}
                        >
                          {entry.dishName}
                        </p>

                        <p
                          className="mt-1 text-[10px]"
                          style={{ color: colors.secondaryText }}
                        >
                          {entry.portion || '1 serving'} · P: {entry.protein ?? 0}g · C: {entry.carbs ?? 0}g · F: {entry.fat ?? 0}g · Fiber: {entry.fiber ?? 0}g
                          {entry.nutritionSource && (
                            <span className="ml-2 font-bold" style={{ color: entry.nutritionSource === 'verified' ? '#3F7D58' : colors.primary }}>
                              ({entry.nutritionSource === 'verified' ? 'USDA Verified' : entry.nutritionSource === 'manual' ? 'Manual' : 'Estimated'})
                            </span>
                          )}
                        </p>
                      </div>

                      <div className="shrink-0 text-right space-y-1">
                        <p
                          className="text-sm font-black"
                          style={{ color: colors.primary }}
                        >
                          {entry.calories} kcal
                        </p>

                        <div className="flex items-center justify-end gap-1">
                          {handleUpdateDiaryEntryQty && (
                            <>
                              <button
                                type="button"
                                onClick={() => handleUpdateDiaryEntryQty(entry.id, Math.max(0.5, (parseFloat(entry.quantity) || 1) - 0.5))}
                                className="rounded border px-1.5 py-0.5 text-[10px] font-bold"
                                style={{ borderColor: colors.cardBorder, color: colors.text }}
                                title="Decrease quantity"
                              >
                                -
                              </button>
                              <button
                                type="button"
                                onClick={() => handleUpdateDiaryEntryQty(entry.id, (parseFloat(entry.quantity) || 1) + 0.5)}
                                className="rounded border px-1.5 py-0.5 text-[10px] font-bold"
                                style={{ borderColor: colors.cardBorder, color: colors.text }}
                                title="Increase quantity"
                              >
                                +
                              </button>
                            </>
                          )}
                          <button
                            type="button"
                            onClick={() => handleDeleteDiaryEntry(entry.id)}
                            className="rounded-lg p-1 transition-colors hover:bg-red-500/10"
                            style={{ color: colors.secondaryText }}
                            title="Delete meal"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div
                  className="flex flex-col items-center justify-center rounded-2xl border border-dashed px-5 py-10 text-center"
                  style={{ borderColor: colors.cardBorder }}
                >
                  <Utensils
                    size={30}
                    style={{ color: colors.primary }}
                  />

                  <p
                    className="mt-3 text-sm font-bold"
                    style={{ color: colors.text }}
                  >
                    No meals logged yet
                  </p>

                  <p
                    className="mt-1 text-xs"
                    style={{ color: colors.secondaryText }}
                  >
                    Add your first meal to start tracking your nutrition.
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Add Meal Form */}
          <div className={`${mainPanel} p-5 sm:p-6`}>
            <div className="mb-5 flex items-center gap-3">
              <div
                className="flex h-10 w-10 items-center justify-center rounded-xl"
                style={{
                  background: 'rgba(185,74,52,0.14)',
                  color: colors.primary,
                }}
              >
                <Plus size={20} />
              </div>

              <div>
                <h3
                  className="text-lg font-bold"
                  style={{ color: colors.text }}
                >
                  Add a meal
                </h3>
                <p
                  className="text-xs"
                  style={{ color: colors.secondaryText }}
                >
                  Record what you have eaten
                </p>
              </div>
            </div>

            <form onSubmit={handleAddDiaryEntry} className="space-y-3">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label
                    className="mb-1.5 block text-[10px] font-bold uppercase tracking-wider"
                    style={{ color: colors.secondaryText }}
                  >
                    Meal type
                  </label>

                  <select
                    required
                    value={newDiaryMeal}
                    onChange={(e) => setNewDiaryMeal(e.target.value)}
                    className={inputClass}
                    style={inputStyle}
                  >
                    {[
                      'Breakfast',
                      'Lunch',
                      'Dinner',
                      'Snacks',
                      'Pre-Workout',
                      'Post-Workout',
                    ].map((meal) => (
                      <option
                        key={meal}
                        value={meal}
                        style={{
                          background: colors.card,
                          color: colors.text,
                        }}
                      >
                        {meal}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    className="mb-1.5 block text-[10px] font-bold uppercase tracking-wider"
                    style={{ color: colors.secondaryText }}
                  >
                    Dish name
                  </label>

                  <input
                    required
                    type="text"
                    value={newDiaryDish}
                    onChange={(e) => setNewDiaryDish(e.target.value)}
                    placeholder="e.g. Paneer salad"
                    className={inputClass}
                    style={inputStyle}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    className="mb-1.5 block text-[10px] font-bold uppercase tracking-wider"
                    style={{ color: colors.secondaryText }}
                  >
                    Quantity
                  </label>
                  <input
                    min="0.1"
                    step="0.5"
                    type="number"
                    value={newDiaryQty ?? '1'}
                    onChange={(e) => setNewDiaryQty && setNewDiaryQty(e.target.value)}
                    className={inputClass}
                    style={inputStyle}
                  />
                </div>
                <div>
                  <label
                    className="mb-1.5 block text-[10px] font-bold uppercase tracking-wider"
                    style={{ color: colors.secondaryText }}
                  >
                    Unit
                  </label>
                  <select
                    value={newDiaryUnit ?? 'serving'}
                    onChange={(e) => setNewDiaryUnit && setNewDiaryUnit(e.target.value)}
                    className={inputClass}
                    style={inputStyle}
                  >
                    {['serving', 'g', 'kg', 'ml', 'l', 'tsp', 'tbsp', 'cup', 'piece', 'slice'].map((u) => (
                      <option key={u} value={u}>{u}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label
                    className="mb-1.5 block text-[10px] font-bold uppercase tracking-wider"
                    style={{ color: colors.secondaryText }}
                  >
                    Calories (auto if blank)
                  </label>

                  <input
                    min="0"
                    type="number"
                    value={newDiaryCal}
                    onChange={(e) => setNewDiaryCal(e.target.value)}
                    placeholder="Auto USDA"
                    className={inputClass}
                    style={inputStyle}
                  />
                </div>

                <div>
                  <label
                    className="mb-1.5 block text-[10px] font-bold uppercase tracking-wider"
                    style={{ color: colors.secondaryText }}
                  >
                    Protein
                  </label>

                  <input
                    min="0"
                    type="number"
                    value={newDiaryProtein}
                    onChange={(e) => setNewDiaryProtein(e.target.value)}
                    placeholder="Auto g"
                    className={inputClass}
                    style={inputStyle}
                  />
                </div>

                <div>
                  <label
                    className="mb-1.5 block text-[10px] font-bold uppercase tracking-wider"
                    style={{ color: colors.secondaryText }}
                  >
                    Carbs
                  </label>

                  <input
                    min="0"
                    type="number"
                    value={newDiaryCarbs}
                    onChange={(e) => setNewDiaryCarbs(e.target.value)}
                    placeholder="Auto g"
                    className={inputClass}
                    style={inputStyle}
                  />
                </div>
              </div>
              {missingProfileFields?.length > 0 && (
                <p className="text-[11px]" style={{ color: colors.secondaryText }}>
                  Tip: Complete {missingProfileFields.join(', ')} in Profile for exact Mifflin-St Jeor calorie targets.
                </p>
              )}

              <button
                type="submit"
                className="flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-bold text-white shadow-lg transition-all hover:-translate-y-0.5 active:scale-[0.98]"
                style={{
                  background: colors.primary,
                  boxShadow: '0 8px 20px rgba(185,74,52,0.20)',
                }}
              >
                <Plus size={17} />
                Log Meal
              </button>
            </form>
          </div>
        </div>

        {/* RIGHT COLUMN - WATER TRACKER */}
        <div className="space-y-5 xl:col-span-3">

          <div className={`${mainPanel} p-5 sm:p-6`}>
            <div className="mb-4 flex items-center justify-between">
              <div>
                <p
                  className="text-[10px] font-bold uppercase tracking-[0.18em]"
                  style={{ color: colors.primary }}
                >
                  Stay hydrated
                </p>

                <h3
                  className="mt-1 text-xl font-bold"
                  style={{ color: colors.text }}
                >
                  Water Tracker
                </h3>
              </div>

              <div
                className="flex h-10 w-10 items-center justify-center rounded-xl"
                style={{
                  background: 'rgba(68,116,138,0.14)',
                  color: '#44748A',
                }}
              >
                <Droplets size={21} />
              </div>
            </div>

            <div
              className="rounded-2xl p-4 text-center"
              style={{ background: 'rgba(68,116,138,0.10)' }}
            >
              <div className="relative mx-auto flex h-36 w-36 items-center justify-center rounded-full">
                <div
                  className="absolute inset-0 rounded-full"
                  style={{
                    background: `conic-gradient(#44748A ${waterPercent * 3.6}deg, rgba(68,116,138,0.12) 0deg)`,
                  }}
                />

                <div
                  className="absolute inset-[9px] flex flex-col items-center justify-center rounded-full"
                  style={{ background: colors.card }}
                >
                  <Droplets size={23} style={{ color: '#44748A' }} />

                  <p
                    className="mt-1 text-2xl font-black"
                    style={{ color: colors.text }}
                  >
                    {waterPercent}%
                  </p>

                  <span
                    className="text-[10px]"
                    style={{ color: colors.secondaryText }}
                  >
                    Daily goal
                  </span>
                </div>
              </div>

              <p
                className="mt-3 text-xl font-black"
                style={{ color: colors.text }}
              >
                {waterData?.volumeMl || 0} ml
              </p>

              <p
                className="text-xs"
                style={{ color: colors.secondaryText }}
              >
                of {waterData?.targetMl || 0} ml
              </p>

              <div
                className="mt-3 flex items-center justify-center gap-2 text-xs font-semibold"
                style={{ color: '#44748A' }}
              >
                <GlassWater size={15} />
                {waterData?.glasses || 0} of {waterData?.targetGlasses || 0} glasses
              </div>
            </div>

            {/* Water Goal */}
            <div className="mt-5">
              <p
                className="mb-3 text-[10px] font-bold uppercase tracking-wider"
                style={{ color: colors.secondaryText }}
              >
                Choose daily goal
              </p>

              <div className="grid grid-cols-3 gap-2">
                {[8, 10, 12].map((goal) => {
                  const selected = waterData?.targetGlasses === goal;

                  return (
                    <button
                      key={goal}
                      type="button"
                      onClick={() => handleSetWaterGoal(goal)}
                      className="rounded-xl border px-2 py-2.5 text-xs font-bold transition-all"
                      style={{
                        background: selected
                          ? '#44748A'
                          : 'rgba(255,255,255,0.04)',
                        color: selected ? '#FFFFFF' : colors.text,
                        borderColor: selected
                          ? '#44748A'
                          : colors.cardBorder,
                      }}
                    >
                      {goal}
                      <span className="block text-[9px] font-medium opacity-75">
                        glasses
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Water Actions */}
            <div className="mt-5 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={handleRemoveWater}
                className="flex items-center justify-center gap-1.5 rounded-xl border px-2 py-3 text-xs font-bold transition-all hover:bg-white/10 active:scale-95"
                style={{
                  borderColor: colors.cardBorder,
                  color: colors.text,
                }}
              >
                <Minus size={15} />
                Remove glass
              </button>

              <button
                type="button"
                onClick={handleAddWater}
                className="flex items-center justify-center gap-1.5 rounded-xl px-2 py-3 text-xs font-bold text-white transition-all hover:brightness-110 active:scale-95"
                style={{ background: '#44748A' }}
              >
                <Plus size={15} />
                Drink 250ml
              </button>
            </div>
          </div>

          {/* Hydration Info */}
          <div className={`${mainPanel} p-5`}>
            <div className="flex items-start gap-3">
              <div
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
                style={{
                  background: 'rgba(68,116,138,0.13)',
                  color: '#44748A',
                }}
              >
                <TrendingUp size={19} />
              </div>

              <div>
                <h4
                  className="text-sm font-bold"
                  style={{ color: colors.text }}
                >
                  Hydration progress
                </h4>

                <p
                  className="mt-1 text-xs leading-relaxed"
                  style={{ color: colors.secondaryText }}
                >
                  Track your water intake throughout the day and work towards
                  your hydration goal.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
