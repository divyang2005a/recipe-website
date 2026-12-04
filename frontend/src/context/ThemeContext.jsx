import React, { createContext, useContext, useState, useEffect } from 'react';

const ThemeContext = createContext();

export const WARM_PREMIUM_TOKENS = {
  light: {
    bg: '#FAF7F2',
    surface: '#FFFFFF',
    card: '#FFFFFF',
    softBeige: '#E9DED0',
    lightSand: '#F2EAE0',
    elevated: '#F2EAE0',
    primary: '#C47755',
    primaryHover: '#A85E42',
    text: '#34302D',
    secondaryText: '#82766C',
    mutedText: '#B7A99A',
    border: '#E5DCD1',
    accent: '#D5A45E',
  },
  dark: {
    bg: '#211F1D',
    surface: '#302B27',
    card: '#302B27',
    softBeige: '#403832',
    lightSand: '#302B27',
    elevated: '#403832',
    primary: '#D18A68',
    primaryHover: '#E09A78',
    text: '#F8F3ED',
    secondaryText: '#BDB0A3',
    mutedText: '#82766C',
    border: '#494039',
    accent: '#E9C7AD',
  },
  functional: {
    success: '#4F8058',
    error: '#B84F48',
    warning: '#B98235',
    info: '#587C91',
  },
  charts: {
    calories: '#C47755',
    protein: '#71866A',
    carbs: '#D5A45E',
    fats: '#8C7A9B',
    workout: '#587C91',
    water: '#78A6A0',
  }
};

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => {
    try {
      const stored = localStorage.getItem('recipe_website_theme');
      if (stored === 'light' || stored === 'dark') {
        return stored;
      }
      // Check system preference default
      if (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches) {
        return 'light';
      }
    } catch (e) {
      console.warn('Failed to read theme from localStorage', e);
    }
    return 'dark'; // Default to dark or user saved
  });

  useEffect(() => {
    try {
      localStorage.setItem('recipe_website_theme', theme);
    } catch (e) {
      console.warn('Failed to save theme to localStorage', e);
    }

    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
      root.classList.remove('light');
    } else {
      root.classList.add('light');
      root.classList.remove('dark');
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => (prev === 'dark' ? 'light' : 'dark'));
  };

  const tokens = theme === 'dark' ? WARM_PREMIUM_TOKENS.dark : WARM_PREMIUM_TOKENS.light;

  return (
    <ThemeContext.Provider value={{ theme, setTheme, toggleTheme, isDark: theme === 'dark', tokens, functional: WARM_PREMIUM_TOKENS.functional, charts: WARM_PREMIUM_TOKENS.charts }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}

