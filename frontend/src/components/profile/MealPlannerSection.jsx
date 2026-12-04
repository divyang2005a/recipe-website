import React from 'react';
import {
  Check, Calendar
} from 'lucide-react';


export default function MealPlannerSection({ ctx }) {
  const {
    colors,
    completedMeals,
    handleToggleMealDone,
    handleUpdateMeal,
    mealPlanWeek,
    selectedDay,
    setSelectedDay
  } = ctx;

  return (
              <div 
                className="p-6 sm:p-8 rounded-2xl border shadow-md space-y-6 workout-glass"
              >
                <div className="flex items-center justify-between pb-4 border-b" style={{ borderColor: colors.cardBorder }}>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl flex items-center justify-center text-white" style={{ backgroundColor: colors.primary }}>
                      <Calendar className="w-5 h-5" />
                    </div>
                    <div>
                      <h2 className="font-display text-xl font-black tracking-tight" style={{ color: colors.text }}>
                        Weekly Meal Planner
                      </h2>
                      <p className="text-xs" style={{ color: colors.secondaryText }}>
                        Organize your healthy meals day by day to reach your fitness goals
                      </p>
                    </div>
                  </div>
                </div>

                {/* Day selector carousel */}
                <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-2">
                  {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map((day) => {
                    const isSelected = selectedDay === day;
                    return (
                      <button
                        key={day}
                        onClick={() => setSelectedDay(day)}
                        className="px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap border transition-all active:scale-95"
                        style={{
                          backgroundColor: isSelected ? colors.primary : colors.innerCard,
                          color: isSelected ? '#FFFFFF' : colors.text,
                          borderColor: isSelected ? colors.primary : colors.cardBorder
                        }}
                      >
                        {day}
                      </button>
                    );
                  })}
                </div>

                {/* Meals for Selected Day */}
                <div className="space-y-3.5">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold flex items-center gap-2" style={{ color: colors.text }}>
                      <span>Plan & Progress for {selectedDay}</span>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded-full" style={{ backgroundColor: "rgba(217, 138, 98, 0.14)", color: colors.secondaryText }}>
                        Click ✓ when completed
                      </span>
                    </h3>

                    {/* Day Progress Indicator */}
                    {(() => {
                      const dayMeals = completedMeals[selectedDay] || {};
                      const doneCount = ['Breakfast', 'Lunch', 'Dinner', 'Snacks'].filter(m => dayMeals[m]).length;
                      const dayPct = Math.round((doneCount / 4) * 100);
                      return (
                        <span className="text-xs font-mono font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                          {doneCount}/4 Meals Done ({dayPct}%)
                        </span>
                      );
                    })()}
                  </div>

                  {['Breakfast', 'Lunch', 'Dinner', 'Snacks'].map((mealType) => {
                    const currentMeal = mealPlanWeek[selectedDay]?.[mealType] || '';
                    const isDone = !!completedMeals[selectedDay]?.[mealType];
                    return (
                      <div 
                        key={mealType}
                        className={`p-4 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-all ${
                          isDone ? 'border-emerald-500/40 bg-emerald-500/5' : ''
                        }`}
                        style={{ 
                          backgroundColor: isDone ? undefined : colors.innerCard, 
                          borderColor: isDone ? undefined : colors.cardBorder 
                        }}
                      >
                        <div className="flex items-center gap-2 w-32 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleToggleMealDone(selectedDay, mealType)}
                            className={`w-6 h-6 rounded-lg flex items-center justify-center transition-all ${
                              isDone ? 'bg-emerald-500 text-white' : 'border border-neutral-300 dark:border-white/20 text-transparent hover:border-emerald-500'
                            }`}
                            title={isDone ? 'Mark as pending' : 'Mark as eaten/completed'}
                          >
                            <Check className="w-3.5 h-3.5 stroke-[3]" />
                          </button>
                          <span className={`text-xs font-bold ${isDone ? 'line-through text-emerald-600 dark:text-emerald-400' : ''}`} style={{ color: isDone ? undefined : colors.primary }}>
                            {mealType}
                          </span>
                        </div>

                        <input
                          type="text"
                          value={currentMeal}
                          onChange={(e) => handleUpdateMeal(selectedDay, mealType, e.target.value)}
                          placeholder={`Enter dish for ${mealType}...`}
                          className={`flex-grow p-2 rounded-xl text-xs border focus:outline-none ${
                            isDone ? 'opacity-70 line-through' : ''
                          }`}
                          style={{ backgroundColor: colors.card, borderColor: colors.cardBorder, color: colors.text }}
                        />

                        <button
                          type="button"
                          onClick={() => handleToggleMealDone(selectedDay, mealType)}
                          className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all active:scale-95 shrink-0 ${
                            isDone 
                              ? 'bg-emerald-500 text-white border-emerald-500' 
                              : 'border-neutral-300 dark:border-white/10 hover:border-emerald-500 text-neutral-600 dark:text-neutral-300'
                          }`}
                        >
                          {isDone ? '✓ Completed' : 'Mark Done'}
                        </button>
                      </div>
                    );
                  })}
                </div>

              </div>
  );
}
