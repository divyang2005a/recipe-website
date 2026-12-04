/**
 * userStreakService.js
 * Tracks daily user visits, cooking activity count, and streaks.
 * Persists data per user (or guest) in localStorage with date-based tracking.
 */

import { firestoreService } from './firestoreService';

const getTodayDateString = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

const getYesterdayDateString = () => {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

export const userStreakService = {
  getStreakData(userId = 'guest') {
    const key = `user_streak_${userId}`;
    try {
      const stored = localStorage.getItem(key);
      const today = getTodayDateString();
      const yesterday = getYesterdayDateString();

      let data = stored ? JSON.parse(stored) : null;

      if (!data) {
        // Initialize first-time streak
        data = {
          currentStreak: 1,
          longestStreak: 1,
          lastActiveDate: today,
          dailyVisitsCount: 1,
          dailyRecipesViewed: 1,
          totalActiveDays: 1,
          history: { [today]: { visits: 1, recipesCooked: 0 } }
        };
        localStorage.setItem(key, JSON.stringify(data));
        return data;
      }

      // Check if day has changed
      if (data.lastActiveDate !== today) {
        if (data.lastActiveDate === yesterday) {
          // Consecutive day: increment streak
          data.currentStreak += 1;
        } else {
          // Broken streak: reset to 1
          data.currentStreak = 1;
        }

        if (data.currentStreak > (data.longestStreak || 1)) {
          data.longestStreak = data.currentStreak;
        }

        data.lastActiveDate = today;
        data.dailyVisitsCount = 1;
        data.totalActiveDays = (data.totalActiveDays || 1) + 1;

        if (!data.history) data.history = {};
        if (!data.history[today]) {
          data.history[today] = { visits: 1, recipesCooked: 0 };
        } else {
          data.history[today].visits = (data.history[today].visits || 0) + 1;
        }

        localStorage.setItem(key, JSON.stringify(data));
      }

      return data;
    } catch (_) {
      return {
        currentStreak: 1,
        longestStreak: 1,
        lastActiveDate: getTodayDateString(),
        dailyVisitsCount: 1,
        dailyRecipesViewed: 1,
        totalActiveDays: 1
      };
    }
  },

  incrementDailyCount(userId = 'guest', type = 'recipesCooked') {
    const key = `user_streak_${userId}`;
    try {
      const data = this.getStreakData(userId);
      const today = getTodayDateString();

      if (!data.history) data.history = {};
      if (!data.history[today]) {
        data.history[today] = { visits: 1, recipesCooked: 0 };
      }

      if (type === 'recipesCooked') {
        data.history[today].recipesCooked = (data.history[today].recipesCooked || 0) + 1;
      } else {
        data.dailyVisitsCount = (data.dailyVisitsCount || 1) + 1;
        data.history[today].visits = (data.history[today].visits || 0) + 1;
      }

      localStorage.setItem(key, JSON.stringify(data));
      // Dispatch custom event so UI updates reactively anywhere in app
      window.dispatchEvent(new Event('user_streak_updated'));
      return data;
    } catch (_) {
      return null;
    }
  },

  /**
   * Get daily progress tasks for a date (or today)
   */
  getDailyTasks(userId = 'guest', dateStr = null) {
    const today = dateStr || getTodayDateString();
    const key = `user_tasks_${userId}_${today}`;
    try {
      const stored = localStorage.getItem(key);
      if (stored) return JSON.parse(stored);
      // Default daily checklist tasks
      const defaultTasks = [
        { id: 'morning_water', label: 'Morning Hydration (500ml water)', completed: false, category: 'Habit' },
        { id: 'morning_meal', label: 'Healthy Morning Breakfast', completed: false, category: 'Meal' },
        { id: 'afternoon_lunch', label: 'Nutritious High-Protein Lunch', completed: false, category: 'Meal' },
        { id: 'workout_done', label: 'Daily Workout / Physical Activity', completed: false, category: 'Fitness' },
        { id: 'evening_dinner', label: 'Light & Balanced Dinner', completed: false, category: 'Meal' }
      ];
      localStorage.setItem(key, JSON.stringify(defaultTasks));
      return defaultTasks;
    } catch (_) {
      return [];
    }
  },

  /**
   * Toggle task completion and update streak/progress
   */
  toggleTask(userId = 'guest', taskId, dateStr = null) {
    const today = dateStr || getTodayDateString();
    const key = `user_tasks_${userId}_${today}`;
    try {
      const tasks = this.getDailyTasks(userId, today);
      const updated = tasks.map(t => t.id === taskId ? { ...t, completed: !t.completed } : t);
      localStorage.setItem(key, JSON.stringify(updated));

      // Calculate progress %
      const completedCount = updated.filter(t => t.completed).length;
      const progressPct = Math.round((completedCount / updated.length) * 100);

      // Save summary in history
      const streakKey = `user_streak_${userId}`;
      const streakData = this.getStreakData(userId);
      if (!streakData.history) streakData.history = {};
      if (!streakData.history[today]) streakData.history[today] = { visits: 1 };
      streakData.history[today].completedTasks = completedCount;
      streakData.history[today].progressPct = progressPct;
      localStorage.setItem(streakKey, JSON.stringify(streakData));
      if (userId && userId !== 'guest') {
        firestoreService.saveUserSubDoc(userId, 'streak', 'daily', { streakData, tasks: updated });
      }

      window.dispatchEvent(new Event('user_streak_updated'));
      return { tasks: updated, progressPct, completedCount, total: updated.length };
    } catch (_) {
      return null;
    }
  },

  /**
   * Add a custom task for the user
   */
  addTask(userId = 'guest', label, dateStr = null) {
    if (!label?.trim()) return null;
    const today = dateStr || getTodayDateString();
    const key = `user_tasks_${userId}_${today}`;
    try {
      const tasks = this.getDailyTasks(userId, today);
      const newTask = {
        id: `custom_${Date.now()}`,
        label: label.trim(),
        completed: false,
        category: 'Personal'
      };
      const updated = [...tasks, newTask];
      localStorage.setItem(key, JSON.stringify(updated));
      if (userId && userId !== 'guest') {
        firestoreService.saveUserSubDoc(userId, 'streak', 'daily', { tasks: updated });
      }
      window.dispatchEvent(new Event('user_streak_updated'));
      return updated;
    } catch (_) {
      return null;
    }
  }
};

