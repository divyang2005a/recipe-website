
import React, { useState, useRef, useEffect } from 'react';
import {
  Heart,
  Dices,
  Flame,
  User,
  LogIn,
  LogOut,
  Sun,
  Moon,
  ChefHat,
  Sparkles,
  ChevronDown,
  SlidersHorizontal,
  ArrowRight,
  ShieldCheck,
  Zap,
  Calendar,
  Award,
  CheckCircle2,
  Circle,
  Plus,
  Search,
  Bell,
  Menu,
  X,
  ShoppingBag,
  Users,
  Settings,
} from 'lucide-react';

import { useRecipes } from '../context/RecipeContext';
import { useAuth } from '../context/AuthContext';
import { useProfile } from '../context/ProfileContext';
import { useTheme } from '../context/ThemeContext';
import { userStreakService } from '../services/userStreakService';

export default function Navbar({ onOpenSidebar }) {
  const {
    favorites,
    setIsFavoritesModalOpen,
    openRandomRecipe,
    isRandomLoading,
    searchQuery,
    setSearchQuery,
  } = useRecipes();

  const { user, openAuthModal, logout } = useAuth();

  const {
    openProfileModal,
    profileCompletion,
    currentView,
    activeProfileTab,
    navigateToHome,
    navigateToProfile,
  } = useProfile();

  const { theme, toggleTheme, isDark } = useTheme();

  const [menuOpen, setMenuOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [streakOpen, setStreakOpen] = useState(false);

  const menuRef = useRef(null);
  const moreRef = useRef(null);
  const streakRef = useRef(null);

  // Daily streak and visits state
  const [streakData, setStreakData] = useState(() => {
    return userStreakService.getStreakData(user?.uid || 'guest');
  });

  // Daily task checklist and progress state
  const [dailyTasks, setDailyTasks] = useState(() => {
    return userStreakService.getDailyTasks(user?.uid || 'guest');
  });

  const [newTaskInput, setNewTaskInput] = useState('');
  const [isAddingTask, setIsAddingTask] = useState(false);

  // Keep streak and tasks in sync
  useEffect(() => {
    const update = () => {
      setStreakData(
        userStreakService.getStreakData(user?.uid || 'guest')
      );

      setDailyTasks(
        userStreakService.getDailyTasks(user?.uid || 'guest')
      );
    };

    update();

    window.addEventListener('user_streak_updated', update);

    return () => {
      window.removeEventListener('user_streak_updated', update);
    };
  }, [user?.uid]);

  const handleToggleTask = (taskId) => {
    userStreakService.toggleTask(user?.uid || 'guest', taskId);

    setDailyTasks(
      userStreakService.getDailyTasks(user?.uid || 'guest')
    );
  };

  const handleAddTask = (e) => {
    e.preventDefault();

    if (!newTaskInput.trim()) return;

    userStreakService.addTask(
      user?.uid || 'guest',
      newTaskInput
    );

    setNewTaskInput('');
    setIsAddingTask(false);

    setDailyTasks(
      userStreakService.getDailyTasks(user?.uid || 'guest')
    );
  };

  const completedTasksCount = dailyTasks.filter(
    (task) => task.completed
  ).length;

  const progressPercent =
    dailyTasks.length > 0
      ? Math.round(
        (completedTasksCount / dailyTasks.length) * 100
      )
      : 0;

  // Close dropdowns on outside click
  useEffect(() => {
    function handleClickOutside(event) {
      if (
        menuRef.current &&
        !menuRef.current.contains(event.target)
      ) {
        setMenuOpen(false);
      }

      if (
        moreRef.current &&
        !moreRef.current.contains(event.target)
      ) {
        setMoreOpen(false);
      }

      if (
        streakRef.current &&
        !streakRef.current.contains(event.target)
      ) {
        setStreakOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);

    return () => {
      document.removeEventListener(
        'mousedown',
        handleClickOutside
      );
    };
  }, []);

  const handleLogout = async () => {
    setMenuOpen(false);

    try {
      await logout();
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  const handleOpenProfile = () => {
    setMenuOpen(false);
    openProfileModal();
  };

  const userInitial = (
    user?.displayName || user?.email || 'U'
  )
    .charAt(0)
    .toUpperCase();

  const displayLabel =
    user?.displayName ||
    user?.email?.split('@')[0] ||
    'User';

  const displayEmail =
    user?.email || 'user@recipehub.com';

  // Navigation items
  const navigationItems = [
    {
      id: 'home',
      label: 'Home',
      active: currentView === 'home',
      onClick: () => {
        setMoreOpen(false);
        setMenuOpen(false);
        setStreakOpen(false);
        navigateToHome('/');
      },
    },
    {
      id: 'recipes',
      label: 'Recipes',
      active: false,
      onClick: () => {
        setMoreOpen(false);
        setMenuOpen(false);
        setStreakOpen(false);
        navigateToHome('/recipes');

        setTimeout(() => {
          const element =
            document.getElementById('recipe-catalog');

          if (element) {
            element.scrollIntoView({
              behavior: 'smooth',
            });
          }
        }, 80);
      },
    },
    {
      id: 'diary',
      label: 'Nutrition',
      active:
        currentView === 'profile' &&
        activeProfileTab === 'diary',
      onClick: () => navigateToProfile('diary'),
    },
    {
      id: 'workout',
      label: 'Workouts',
      active:
        currentView === 'profile' &&
        activeProfileTab === 'workout',
      onClick: () => navigateToProfile('workout'),
    },
    {
      id: 'planner',
      label: 'Meal Planner',
      active:
        currentView === 'profile' &&
        activeProfileTab === 'planner',
      onClick: () => navigateToProfile('planner'),
    },
    {
      id: 'scanner',
      label: 'AI Chef',
      active:
        currentView === 'profile' &&
        activeProfileTab === 'scanner',
      onClick: () => navigateToProfile('scanner'),
    },
  ];

  // More dropdown items
  const moreItems = [
    {
      id: 'grocery',
      label: 'Pantry & Grocery',
      icon: ShoppingBag,
    },
    {
      id: 'community',
      label: 'Community & Badges',
      icon: Users,
    },
    {
      id: 'notifications',
      label: 'Alerts & Wearables',
      icon: Bell,
    },
    {
      id: 'profile',
      label: 'My Profile',
      icon: User,
    },
    {
      id: 'settings',
      label: 'Settings & Privacy',
      icon: Settings,
    },
  ];

  return (
    <header className="sticky top-0 z-40 w-full bg-[#041A26]/90 backdrop-blur-2xl backdrop-saturate-150 border-b border-[#7B9DA5]/30 text-white shadow-[0_8px_32px_rgba(4,26,38,0.45)] transition-colors duration-200">

      <div className="max-w-7xl mx-auto px-3 xs:px-4 sm:px-6 lg:px-8 h-14 xs:h-16 flex items-center justify-between gap-3">

        {/* LEFT: Mobile Menu and Brand */}
        <div className="flex items-center gap-2.5 min-w-0 shrink-0">

          {onOpenSidebar && (
            <button
              type="button"
              onClick={onOpenSidebar}
              className="lg:hidden p-2 rounded-lg border border-[#7B9DA5]/40 bg-[#092433] text-white hover:bg-[#7B9DA5] hover:text-[#041A26] hover:border-[#EAA52C] transition-colors shrink-0"
              title="Open Menu"
              aria-label="Open menu"
            >
              <Menu className="w-4 h-4" />
            </button>
          )}

          {/* Brand Logo */}
          <div
            className="flex items-center gap-2 cursor-pointer group min-w-0 shrink-0"
            onClick={navigateToHome}
            title="Go to Home Recipes"
          >
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-[#EAA52C] flex items-center justify-center text-[#041A26] shadow-sm shrink-0">
              <Flame className="w-4 h-4 sm:w-5 sm:h-5 fill-current" />
            </div>

            <div className="min-w-0">
              <span className="font-serif text-base sm:text-lg font-bold tracking-tight text-white block leading-none">
                Nutri<span className="text-[#EAA52C]">Nest</span>
              </span>

              <span className="hidden xl:block text-[9px] text-[#C2D4D3]">
                Eat Smart. Live Better.
              </span>
            </div>
          </div>
        </div>

        {/* CENTER: Navigation */}
        <nav
          aria-label="Main navigation"
          className="hidden lg:flex items-center gap-1 justify-center px-1.5 py-1"
        >
          {navigationItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={item.onClick}
              className={`px-3 py-2 rounded-lg text-xs font-semibold tracking-wide whitespace-nowrap transition-all duration-200 ${item.active
                ? 'text-[#EAA52C] hover:text-white border-b-2 border-[#EAA52C]'
                : 'text-white/95 hover:text-[#EAA52C] hover:bg-white/10'
                }`}
            >
              {item.label}
            </button>
          ))}

          {/* MORE DROPDOWN */}
          <div className="relative shrink-0" ref={moreRef}>

            <button
              type="button"
              onClick={() => {
                setMoreOpen(!moreOpen);
                setMenuOpen(false);
                setStreakOpen(false);
              }}
              aria-expanded={moreOpen}
              aria-haspopup="true"
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold tracking-wide whitespace-nowrap transition-all duration-200 ${currentView === 'profile' &&
                [
                  'grocery',
                  'community',
                  'notifications',
                  'profile',
                  'settings',
                ].includes(activeProfileTab)
                ? 'text-[#EAA52C] hover:text-white border-b-2 border-[#EAA52C]'
                : 'text-white/95 hover:text-[#EAA52C] hover:bg-white/10'
                }`}
            >
              <span>MORE</span>

              <ChevronDown
                className={`w-4 h-4 transition-transform duration-200 ${moreOpen ? 'rotate-180' : ''
                  }`}
              />
            </button>

            {moreOpen && (
              <div
                className="absolute top-full right-0 mt-3 z-[100] w-[260px] min-w-[260px] max-w-[calc(100vw-24px)] overflow-hidden rounded-xl border border-[#EAA52C]/30 bg-[#092433] text-[#EDF3F3] shadow-[0_18px_45px_rgba(0,0,0,0.55)] animate-fade-in"
                style={{
                  width: '260px',
                  minWidth: '260px',
                  maxWidth: 'calc(100vw - 24px)',
                }}
              >
                {/* Dropdown Header */}
                <div className="px-4 pt-4 pb-3 border-b border-[#C2D4D3]/15">
                  <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#EAA52C]">
                    Explore More
                  </p>

                  <p className="mt-1 text-[11px] text-[#C2D4D3]/60">
                    Discover your kitchen tools
                  </p>
                </div>

                {/* Dropdown Items */}
                <div className="p-2">
                  {moreItems.map((sub) => {
                    const SubIcon = sub.icon;

                    const isSubActive =
                      currentView === 'profile' &&
                      activeProfileTab === sub.id;

                    return (
                      <button
                        key={sub.id}
                        type="button"
                        onClick={() => {
                          setMoreOpen(false);
                          navigateToProfile(sub.id);
                        }}
                        className={`w-full flex items-center gap-3 px-3 py-3 rounded-lg text-left transition-all duration-200 group ${isSubActive
                          ? 'bg-[#EAA52C] text-[#041A26]'
                          : 'text-[#C2D4D3] hover:bg-[#7B9DA5]/40 hover:text-white'
                          }`}
                      >
                        <span
                          className={`w-9 h-9 shrink-0 rounded-lg flex items-center justify-center transition-colors ${isSubActive
                            ? 'bg-white/15 text-white'
                            : 'bg-[#7B9DA5]/30 text-[#EAA52C] group-hover:bg-[#EAA52C]/30'
                            }`}
                        >
                          <SubIcon className="w-4 h-4" />
                        </span>

                        <span className="flex-1 min-w-0 text-[13px] font-medium whitespace-nowrap">
                          {sub.label}
                        </span>

                        <ArrowRight
                          className={`w-3.5 h-3.5 shrink-0 transition-transform group-hover:translate-x-1 ${isSubActive
                            ? 'text-white'
                            : 'text-[#EAA52C]/60'
                            }`}
                        />
                      </button>
                    );
                  })}
                </div>

                {/* Bottom Accent */}
                <div className="h-[2px] w-full bg-gradient-to-r from-[#7B9DA5] via-[#EAA52C] to-[#EAA52C]" />
              </div>
            )}
          </div>
        </nav>

        {/* RIGHT: Action Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">

          {/* Surprise Me */}
          <button
            type="button"
            onClick={openRandomRecipe}
            disabled={isRandomLoading}
            className="hidden md:flex items-center gap-1.5 px-2.5 xl:px-3 py-2 rounded-lg bg-[#092433] border border-[#7B9DA5] hover:border-[#EAA52C] hover:bg-[#7B9DA5] text-[#EDF3F3] font-semibold text-xs transition-colors disabled:opacity-50"
            title="Discover a random surprise recipe!"
          >
            <Dices
              className={`w-3.5 h-3.5 text-[#EAA52C] shrink-0 ${isRandomLoading ? 'animate-spin' : ''
                }`}
            />

            <span className="hidden xl:inline">
              Surprise
            </span>
          </button>

          {/* Favorites */}
          <button
            type="button"
            onClick={() => setIsFavoritesModalOpen(true)}
            className="flex items-center gap-1.5 px-2.5 py-2 rounded-lg border transition-colors text-xs font-semibold bg-[#092433] border-[#7B9DA5] text-[#EDF3F3] hover:border-[#EAA52C] hover:bg-[#7B9DA5]"
            title="Open saved recipes"
          >
            <Heart className="w-3.5 h-3.5 text-[#EAA52C] fill-current shrink-0" />

            <span className="font-mono text-[11px]">
              {favorites.length}
            </span>
          </button>

          {/* Notifications */}
          <button
            type="button"
            onClick={() => navigateToProfile('notifications')}
            className="hidden sm:flex p-2 rounded-lg border bg-[#092433] border-[#7B9DA5] text-[#C2D4D3] hover:text-[#EDF3F3] hover:bg-[#7B9DA5] hover:border-[#EAA52C] transition-colors"
            title="Alerts & Notifications"
          >
            <Bell className="w-4 h-4" />
          </button>

          {/* Theme Toggle */}
          <button
            type="button"
            onClick={toggleTheme}
            className="hidden sm:flex p-2 rounded-lg border bg-[#092433] border-[#7B9DA5] text-[#C2D4D3] hover:text-[#EDF3F3] hover:bg-[#7B9DA5] hover:border-[#EAA52C] transition-colors"
            title={
              isDark
                ? 'Switch to Light Mode'
                : 'Switch to Dark Mode'
            }
          >
            {isDark ? (
              <Sun className="w-4 h-4 text-[#EAA52C]" />
            ) : (
              <Moon className="w-4 h-4" />
            )}
          </button>

          {/* DAILY STREAK */}
          <div className="relative" ref={streakRef}>
            <button
              type="button"
              onClick={() => {
                setStreakOpen(!streakOpen);
                setMoreOpen(false);
                setMenuOpen(false);
              }}
              className="flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-lg border transition-all text-xs sm:text-sm font-semibold shadow-sm active:scale-95 bg-[#092433] hover:bg-[#7B9DA5] border-[#EAA52C]/50 text-[#EAA52C] hover:text-white"
              title="Daily Streak & Activity Counter"
            >
              <Flame className="w-4 h-4 text-[#EAA52C] fill-current shrink-0" />

              <span className="font-mono">
                {streakData?.currentStreak || 1}
              </span>

              <span className="text-[11px] hidden md:inline">
                Day Streak
              </span>
            </button>

            {/* STREAK POPOVER */}
            {streakOpen && (
              <div
                className="absolute right-0 mt-3 w-80 max-w-[calc(100vw-2rem)] p-4 rounded-xl border shadow-xl z-[100] bg-[#092433] border-[#EAA52C]/30 text-[#EDF3F3] animate-fade-in"
                style={{
                  width: '320px',
                  maxWidth: 'calc(100vw - 24px)',
                }}
              >
                {/* Header */}
                <div className="flex items-center justify-between pb-3 border-b border-[#C2D4D3]/15">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-lg bg-[#7B9DA5]/40 flex items-center justify-center text-[#EAA52C] shrink-0">
                      <Flame className="w-5 h-5 fill-current" />
                    </div>

                    <div>
                      <h4 className="text-xs font-bold tracking-tight">
                        Daily Streak & Progress
                      </h4>

                      <p className="text-[10px] text-[#C2D4D3]/65">
                        Track & tick off today's habits
                      </p>
                    </div>
                  </div>

                  <span className="text-xs font-mono font-black px-2.5 py-1 rounded-full bg-[#EAA52C]/20 text-[#EAA52C] border border-[#EAA52C]/20">
                    🔥 {streakData?.currentStreak || 1}d
                  </span>
                </div>

                {/* Progress */}
                <div className="py-3">
                  <div className="flex items-center justify-between text-xs font-bold pb-1.5">
                    <span>Today's Progress</span>

                    <span className="text-[#EAA52C] font-mono">
                      {progressPercent}% ({completedTasksCount}/{dailyTasks.length})
                    </span>
                  </div>

                  <div className="w-full h-2.5 rounded-full overflow-hidden bg-white/10 p-0.5">
                    <div
                      className="h-full rounded-full transition-all duration-500 bg-gradient-to-r from-[#7B9DA5] via-[#EAA52C] to-[#EAA52C]"
                      style={{
                        width: `${progressPercent}%`,
                      }}
                    />
                  </div>
                </div>

                {/* Daily Tasks */}
                <div className="py-1 space-y-2 max-h-52 overflow-y-auto pr-1">
                  <p className="text-[10px] uppercase text-[#EAA52C] font-bold tracking-wider">
                    Today's Goals
                  </p>

                  {dailyTasks.map((task) => (
                    <div
                      key={task.id}
                      onClick={() => handleToggleTask(task.id)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (
                          e.key === 'Enter' ||
                          e.key === ' '
                        ) {
                          e.preventDefault();
                          handleToggleTask(task.id);
                        }
                      }}
                      className={`flex items-center justify-between p-2.5 rounded-lg border text-xs cursor-pointer transition-all ${task.completed
                        ? 'bg-[#4F8058]/15 border-[#4F8058]/40 text-[#A8D0A5]'
                        : 'bg-white/[0.04] border-[#C2D4D3]/15 text-[#C2D4D3] hover:border-[#EAA52C]'
                        }`}
                    >
                      <div className="flex items-center gap-2.5 truncate pr-2">
                        {task.completed ? (
                          <CheckCircle2 className="w-4 h-4 text-[#83B58B] shrink-0" />
                        ) : (
                          <Circle className="w-4 h-4 text-[#B7A99A] shrink-0" />
                        )}

                        <span
                          className={`truncate text-xs ${task.completed
                            ? 'line-through opacity-70 font-medium'
                            : 'font-semibold'
                            }`}
                        >
                          {task.label}
                        </span>
                      </div>

                      <span
                        className={`text-[9px] font-mono font-bold px-2 py-0.5 rounded-full shrink-0 ${task.completed
                          ? 'bg-[#4F8058]/20 text-[#A8D0A5]'
                          : 'bg-white/10 text-[#C2D4D3]'
                          }`}
                      >
                        {task.completed ? 'DONE' : 'TO-DO'}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Add Task */}
                <div className="pt-3">
                  {isAddingTask ? (
                    <form
                      onSubmit={handleAddTask}
                      className="flex gap-1.5"
                    >
                      <input
                        type="text"
                        autoFocus
                        value={newTaskInput}
                        onChange={(e) =>
                          setNewTaskInput(e.target.value)
                        }
                        placeholder="e.g. Cook Healthy Khichdi"
                        className="min-w-0 flex-grow p-2 text-xs rounded-lg border bg-[#092433] border-[#C2D4D3]/20 text-[#EDF3F3] placeholder:text-[#B7A99A] focus:outline-none focus:border-[#EAA52C]"
                      />

                      <button
                        type="submit"
                        className="px-3 py-1.5 text-xs font-bold rounded-lg bg-[#EAA52C] hover:bg-[#7B9DA5] text-[#041A26] transition-colors"
                      >
                        Add
                      </button>

                      <button
                        type="button"
                        onClick={() => setIsAddingTask(false)}
                        className="px-2.5 py-1.5 text-xs rounded-lg border border-[#C2D4D3]/20 text-[#C2D4D3] hover:bg-white/5"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </form>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setIsAddingTask(true)}
                      className="w-full flex items-center justify-center gap-1.5 py-2.5 rounded-lg border border-dashed border-[#EAA52C]/50 text-[#EAA52C] hover:bg-[#7B9DA5]/20 text-xs font-bold transition-all"
                    >
                      <Plus className="w-3.5 h-3.5" />

                      <span>Add Goal for Today</span>
                    </button>
                  )}
                </div>

                {/* Summary Stats */}
                <div className="grid grid-cols-2 gap-2 pt-3 mt-3 border-t border-[#C2D4D3]/15 text-center text-[10px]">
                  <div className="p-2.5 rounded-lg bg-[#092433] border border-[#C2D4D3]/15">
                    <span className="text-[#C2D4D3]/70 block font-medium">
                      Today Visits
                    </span>

                    <span className="font-bold text-[#EAA52C] text-xs">
                      {streakData?.dailyVisitsCount || 1}
                    </span>
                  </div>

                  <div className="p-2.5 rounded-lg bg-[#092433] border border-[#C2D4D3]/15">
                    <span className="text-[#C2D4D3]/70 block font-medium">
                      Best Streak
                    </span>

                    <span className="font-bold text-[#EAA52C] text-xs">
                      {streakData?.longestStreak || 1} Days
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* USER MENU */}
          <div className="relative" ref={menuRef}>
            {user ? (
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(!menuOpen);
                  setMoreOpen(false);
                  setStreakOpen(false);
                }}
                className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg border transition-all shadow-sm active:scale-95 bg-[#092433] border-[#7B9DA5] hover:border-[#EAA52C] hover:bg-[#7B9DA5]"
                title="Account, Theme & Settings"
              >
                <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-[#EAA52C] text-[#041A26] font-bold text-xs flex items-center justify-center shrink-0 shadow-sm">
                  {userInitial}
                </div>

                <span className="hidden md:block max-w-[100px] truncate text-xs font-bold text-[#EDF3F3]">
                  {displayLabel}
                </span>

                <ChevronDown
                  className={`w-4 h-4 text-[#C2D4D3] transition-transform ${menuOpen ? 'rotate-180' : ''
                    }`}
                />
              </button>
            ) : (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={toggleTheme}
                  className="p-2 rounded-lg border transition-all bg-[#092433] hover:bg-[#7B9DA5] border-[#7B9DA5] text-[#EDF3F3]"
                  title="Toggle Theme"
                >
                  {isDark ? (
                    <Sun className="w-4 h-4 text-[#EAA52C]" />
                  ) : (
                    <Moon className="w-4 h-4" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => openAuthModal('login')}
                  className="flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-lg font-bold text-xs sm:text-sm text-white transition-all active:scale-95 shadow-sm bg-[#EAA52C] hover:bg-[#7B9DA5]"
                  title="Log in or register"
                >
                  <LogIn className="w-4 h-4 stroke-[2.5]" />
                  <span>Login</span>
                </button>
              </div>
            )}

            {/* USER DROPDOWN */}
            {menuOpen && (
              <div
                className="absolute right-0 mt-3 w-72 rounded-xl border shadow-2xl overflow-hidden z-[100] animate-fade-in bg-[#092433] border-[#EAA52C]/30 text-[#EDF3F3]"
                style={{
                  minWidth: '280px',
                  maxWidth: 'calc(100vw - 24px)',
                }}
              >
                {/* User Header */}
                {user && (
                  <div className="p-4 border-b border-[#C2D4D3]/15 bg-[#092433]">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-[#EAA52C] text-[#041A26] font-bold text-sm flex items-center justify-center shrink-0 shadow-sm">
                        {userInitial}
                      </div>

                      <div className="min-w-0 flex-grow">
                        <p className="text-sm font-bold truncate text-[#EDF3F3]">
                          {displayLabel}
                        </p>

                        <p className="text-xs text-[#C2D4D3]/70 truncate">
                          {displayEmail}
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Dropdown Items */}
                <div className="p-2 space-y-1">

                  {/* Food Profile */}
                  {user && (
                    <button
                      type="button"
                      onClick={handleOpenProfile}
                      className="w-full flex items-center justify-between px-3 py-3 rounded-lg text-xs font-semibold transition-colors hover:bg-[#7B9DA5]/30 text-[#EDF3F3] group"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-lg bg-[#EAA52C]/15 flex items-center justify-center text-[#EAA52C]">
                          <User className="w-4 h-4" />
                        </div>

                        <div className="text-left">
                          <p className="font-bold">
                            Food Profile
                          </p>

                          <p className="text-[11px] text-[#C2D4D3]/65">
                            Allergies & Preferences
                          </p>
                        </div>
                      </div>

                      <span className="text-[10px] font-mono px-2 py-0.5 rounded-full font-bold bg-[#EAA52C]/20 text-[#EAA52C]">
                        {profileCompletion}%
                      </span>
                    </button>
                  )}

                  {/* Daily Streak */}
                  <div className="flex items-center justify-between px-3 py-3 rounded-lg text-xs bg-[#092433] border border-[#C2D4D3]/15">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-lg bg-[#EAA52C]/15 flex items-center justify-center text-[#EAA52C]">
                        <Flame className="w-4 h-4 fill-current" />
                      </div>

                      <div className="text-left">
                        <p className="font-bold">
                          Daily Streak & Habit
                        </p>

                        <p className="text-[10px] text-[#C2D4D3]/65">
                          {streakData?.dailyVisitsCount || 1} visit
                          {streakData?.dailyVisitsCount === 1 ? '' : 's'} today
                        </p>
                      </div>
                    </div>

                    <span className="text-xs font-mono font-bold text-[#EAA52C]">
                      {streakData?.currentStreak || 1}d
                    </span>
                  </div>

                  {/* Theme Toggle */}
                  <button
                    type="button"
                    onClick={toggleTheme}
                    className="w-full flex items-center justify-between px-3 py-3 rounded-lg text-xs font-semibold transition-colors hover:bg-[#7B9DA5]/30 text-[#EDF3F3]"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-lg bg-[#EAA52C]/15 flex items-center justify-center">
                        {isDark ? (
                          <Sun className="w-4 h-4 text-[#EAA52C]" />
                        ) : (
                          <Moon className="w-4 h-4 text-[#EAA52C]" />
                        )}
                      </div>

                      <div className="text-left">
                        <p className="font-bold">
                          Theme Mode
                        </p>

                        <p className="text-[11px] text-[#C2D4D3]/65">
                          {isDark
                            ? 'Dark Theme Active'
                            : 'Light Theme Active'}
                        </p>
                      </div>
                    </div>

                    <span className="text-[11px] font-mono font-bold px-2.5 py-1 rounded-lg bg-[#092433] border border-[#C2D4D3]/15 text-[#C2D4D3]">
                      {isDark ? 'Dark' : 'Light'}
                    </span>
                  </button>

                  {/* Logout */}
                  {user ? (
                    <div className="pt-2 mt-1 border-t border-[#C2D4D3]/15">
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="w-full flex items-center gap-3 px-3 py-3 rounded-lg text-xs font-bold transition-colors hover:bg-[#B84F48]/15 text-[#E18A80]"
                      >
                        <div className="w-9 h-9 rounded-lg bg-[#B84F48]/15 flex items-center justify-center">
                          <LogOut className="w-4 h-4" />
                        </div>

                        <span>Logout from Account</span>
                      </button>
                    </div>
                  ) : (
                    <div className="pt-2 mt-1 border-t border-[#C2D4D3]/15">
                      <button
                        type="button"
                        onClick={() => {
                          setMenuOpen(false);
                          openAuthModal('login');
                        }}
                        className="w-full flex items-center gap-3 px-3 py-3 rounded-lg text-xs font-bold transition-colors hover:bg-[#7B9DA5]/30 text-[#EAA52C]"
                      >
                        <LogIn className="w-4 h-4" />
                        <span>Log in or Register</span>
                      </button>
                    </div>
                  )}
                </div>

                <div className="h-[2px] bg-gradient-to-r from-[#7B9DA5] via-[#EAA52C] to-[#EAA52C]" />
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
