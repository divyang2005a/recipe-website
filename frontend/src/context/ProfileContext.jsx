import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import { useAuth } from './AuthContext';
import { firestoreService } from '../services/firestoreService';

const ProfileContext = createContext();

// Fields used for completion % — only the most important ones
const REQUIRED_FIELDS = {
  displayName:      'Your Name',
  dietary:          'Dietary Preference',
  favoriteCuisines: 'Favorite Cuisines',
  spiceLevel:       'Spice Level',
  cookingLevel:     'Cooking Skill',
  mealTypes:        'Meal Types',
};

const TAB_TO_PATH = {
  profile:       '/profile',
  workout:       '/workouts',
  planner:       '/meal-planner',
  grocery:       '/pantry',
  diary:         '/nutrition',
  scanner:       '/ai-chef',
  community:     '/community',
  notifications: '/notifications',
  settings:      '/settings',
};

const PATH_TO_TAB = {
  '/profile':       'profile',
  '/workouts':      'workout',
  '/workout':       'workout',
  '/meal-planner':  'planner',
  '/planner':       'planner',
  '/pantry':        'grocery',
  '/grocery':       'grocery',
  '/nutrition':     'diary',
  '/diary':         'diary',
  '/ai-chef':       'scanner',
  '/scanner':       'scanner',
  '/community':     'community',
  '/notifications': 'notifications',
  '/settings':      'settings',
};

const VALID_TABS = new Set(Object.keys(TAB_TO_PATH));

function normalizeTab(tab) {
  if (typeof tab !== 'string' || !tab) return 'profile';
  const mapped = tab === 'meal-planner' ? 'planner' : tab;
  return VALID_TABS.has(mapped) ? mapped : 'profile';
}

const HOME_PATHS = new Set(['/', '/home', '/recipes', '/index.html']);

function parseLocation() {
  if (typeof window === 'undefined') return { view: 'home', tab: 'profile' };
  const path = window.location.pathname.replace(/\/+$/, '') || '/';
  if (HOME_PATHS.has(path)) {
    return { view: 'home', tab: 'profile' };
  }
  if (PATH_TO_TAB[path]) {
    return { view: 'profile', tab: PATH_TO_TAB[path] };
  }
  return { view: 'not-found', tab: 'profile' };
}

function calcCompletion(profile) {
  if (!profile) return { pct: 0, missing: Object.values(REQUIRED_FIELDS) };
  const missing = [];
  if (!profile.displayName?.trim())                  missing.push(REQUIRED_FIELDS.displayName);
  if (!profile.dietary || profile.dietary === 'All') missing.push(REQUIRED_FIELDS.dietary);
  if (!profile.favoriteCuisines?.length)             missing.push(REQUIRED_FIELDS.favoriteCuisines);
  if (!profile.spiceLevel)                           missing.push(REQUIRED_FIELDS.spiceLevel);
  if (!profile.cookingLevel)                         missing.push(REQUIRED_FIELDS.cookingLevel);
  if (!profile.mealTypes?.length)                    missing.push(REQUIRED_FIELDS.mealTypes);
  const total = Object.keys(REQUIRED_FIELDS).length;
  const done  = total - missing.length;
  return { pct: Math.round((done / total) * 100), missing };
}

export function ProfileProvider({ children }) {
  const { user, loading: authLoading } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  const initial = useMemo(() => parseLocation(), []);
  const [currentView, setCurrentView] = useState(initial.view);
  const [activeProfileTab, setActiveProfileTabState] = useState(initial.tab);

  // Sync browser Back/Forward buttons
  useEffect(() => {
    const handlePopState = () => {
      const next = parseLocation();
      setCurrentView(next.view);
      setActiveProfileTabState(next.tab);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Load profile only after Firebase Auth has finished initializing
  useEffect(() => {
    if (authLoading) return;
    let isMounted = true;
    const targetUid = user?.uid || 'guest_user';
    setLoading(true);

    const localKey = `zaika_profile_${targetUid}`;
    try {
      const stored = localStorage.getItem(localKey);
      if (stored) setProfile(JSON.parse(stored));
      else setProfile(null);
    } catch (_) {}

    firestoreService.getProfile(targetUid).then((data) => {
      if (!isMounted) return;
      if (data) {
        setProfile(prev => ({ ...(prev || {}), ...data }));
      }
      setLoading(false);
    }).catch(() => {
      if (isMounted) setLoading(false);
    });

    return () => { isMounted = false; };
  }, [user?.uid, authLoading]);

  const updateProfile = async (updates) => {
    const targetUid = user?.uid || 'guest_user';
    const newProfile = { ...(profile || {}), ...updates };
    setProfile(newProfile);
    return await firestoreService.saveProfile(targetUid, newProfile);
  };

  const pushRoute = (path) => {
    if (typeof path !== 'string' || !path.startsWith('/')) return;
    if (typeof window !== 'undefined' && window.location.pathname !== path) {
      window.history.pushState({}, '', path);
    }
  };

  const navigateToHome = useCallback((path = '/') => {
    const safePath = typeof path === 'string' && path.startsWith('/') ? path : '/';
    pushRoute(safePath);
    setCurrentView('home');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const navigateToProfile = useCallback((tab = null) => {
    const safeTab = typeof tab === 'string' ? tab : null;
    const nextTab = safeTab ? normalizeTab(safeTab) : activeProfileTab;
    setActiveProfileTabState(nextTab);
    setCurrentView('profile');
    pushRoute(TAB_TO_PATH[nextTab] || '/profile');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [activeProfileTab]);

  const setActiveProfileTab = useCallback((tab) => {
    const nextTab = normalizeTab(tab);
    setActiveProfileTabState(nextTab);
    if (currentView === 'profile') {
      pushRoute(TAB_TO_PATH[nextTab] || '/profile');
    }
  }, [currentView]);

  const openProfileModal = useCallback(() => {
    navigateToProfile('profile');
  }, [navigateToProfile]);

  const { pct: profileCompletion, missing: missingFields } = useMemo(() => calcCompletion(profile), [profile]);

  return (
    <ProfileContext.Provider
      value={{
        profile,
        loading,
        updateProfile,
        openProfileModal,
        profileCompletion,
        missingFields,
        currentView,
        setCurrentView,
        activeProfileTab,
        setActiveProfileTab,
        navigateToHome,
        navigateToProfile
      }}
    >
      {children}
    </ProfileContext.Provider>
  );
}

export function useProfile() {
  const ctx = useContext(ProfileContext);
  if (!ctx) throw new Error('useProfile must be used within ProfileProvider');
  return ctx;
}
