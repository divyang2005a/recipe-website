import React, { createContext, useContext, useState, useEffect, useMemo, useRef } from 'react';
import { PAGE_SIZE, recipeApiService } from '../services/recipeApiService';
import { masterRecipes500 } from '../data/masterRecipes500';
import { firestoreService } from '../services/firestoreService';
import { useAuth } from './AuthContext';

const RecipeContext = createContext();

// Module-level flag survives StrictMode double-mount; tracks whether the component
// has already processed its initial hydration from localStorage so we never fire
// a cloud write on the very first render (or the StrictMode second mount).
let _initialHydrationDone = false;

// Tracks whether the user has deliberately changed their favorites in this session.
// Set to true only inside toggleFavorite(); prevents auto-writes on page load.
let _userActedOnFavorites = false;

export function RecipeProvider({ children }) {
  const { user } = useAuth();
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [totalRecipes, setTotalRecipes] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedDietary, setSelectedDietary] = useState('All');
  const [selectedCuisine, setSelectedCuisine] = useState('All');
  const [selectedTime, setSelectedTime] = useState('All');
  const [selectedDifficulty, setSelectedDifficulty] = useState('All');
  const [isHealthyOnly, setIsHealthyOnly] = useState(false);
  const [selectedRecipe, setSelectedRecipe] = useState(null);
  const [isFavoritesModalOpen, setIsFavoritesModalOpen] = useState(false);
  const [isRandomLoading, setIsRandomLoading] = useState(false);

  // Favorites state persisted per-user (no fake defaults for authenticated users)
  const isFirstRun = useRef(true);
  const [favorites, setFavorites] = useState(() => {
    try {
      const key = user ? `zaika_favorites_${user.uid}` : 'zaika_favorites';
      const stored = localStorage.getItem(key);
      return stored ? JSON.parse(stored) : [];
    } catch (e) {
      return [];
    }
  });

  // Separate Unique Cooked Recipes state (distinct from Saved/Favorites)
  const [cookedRecipes, setCookedRecipes] = useState(() => {
    try {
      const key = user ? `zaika_cooked_${user.uid}` : 'zaika_cooked';
      const stored = localStorage.getItem(key);
      return stored ? JSON.parse(stored) : [];
    } catch (e) {
      return [];
    }
  });

  // Debounced and guarded cloud save to prevent Firestore quota exhaustion
  useEffect(() => {
    try {
      const storageKey = user ? `zaika_favorites_${user.uid}` : 'zaika_favorites';
      localStorage.setItem(storageKey, JSON.stringify(favorites));
    } catch (e) {
      console.error(e);
    }

    // Mark that initial hydration is done on the FIRST call.
    // Module-level flag survives StrictMode's double mount.
    if (!_initialHydrationDone) {
      _initialHydrationDone = true;
      return;
    }

    // Only write to Firestore if the user explicitly toggled a favorite.
    // This prevents auto-writes on page load, re-renders, or StrictMode double-mounts.
    if (!_userActedOnFavorites) return;

    // Debounced cloud write (5 s) so rapid toggles are batched.
    const timeout = setTimeout(() => {
      if (user?.uid) {
        firestoreService.saveFavorites(favorites, user.uid);
      }
    }, 5000);

    return () => clearTimeout(timeout);
  }, [favorites, user?.uid]);

  // Listen to Firestore cloud updates & isolate data when user switches
  useEffect(() => {
    let isMounted = true;
    const favKey = user?.uid ? `zaika_favorites_${user.uid}` : 'zaika_favorites';
    const cookedKey = user?.uid ? `zaika_cooked_${user.uid}` : 'zaika_cooked';

    try {
      const userSaved = localStorage.getItem(favKey);
      setFavorites(userSaved ? JSON.parse(userSaved) : []);
    } catch (e) {
      setFavorites([]);
    }

    try {
      const userCooked = localStorage.getItem(cookedKey);
      setCookedRecipes(userCooked ? JSON.parse(userCooked) : []);
    } catch (e) {
      setCookedRecipes([]);
    }

    if (user?.uid) {
      firestoreService.getFavorites(user.uid).then((cloudFavorites) => {
        if (isMounted && Array.isArray(cloudFavorites)) {
          setFavorites(prev => Array.from(new Set([...prev.map(String), ...cloudFavorites.map(String)])));
        }
      });
      firestoreService.getUserSubDoc(user.uid, 'history', 'cooked').then((cloudCooked) => {
        if (isMounted && Array.isArray(cloudCooked?.ids)) {
          setCookedRecipes(prev => Array.from(new Set([...prev.map(String), ...cloudCooked.ids.map(String)])));
        }
      });
    }

    return () => { isMounted = false; };
  }, [user?.uid]);

  // Load recipes on initial mount
  useEffect(() => {
    loadInitialRecipes();
  }, []);

  const loadRecipePage = async ({
    page = 1,
    search = searchQuery,
    category = selectedCategory,
    dietary = selectedDietary,
    cuisine = selectedCuisine,
    time = selectedTime,
    difficulty = selectedDifficulty,
    healthyOnly = isHealthyOnly
  } = {}) => {
    setLoading(true);
    try {
      const result = await recipeApiService.getRecipePage({
        page,
        search,
        category,
        dietary,
        cuisine,
        time,
        difficulty,
        healthyOnly
      });
      setRecipes(result.recipes);
      setTotalRecipes(result.total);
      setCurrentPage(result.page);
      setTotalPages(result.totalPages);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const loadInitialRecipes = () => loadRecipePage({
    page: 1,
    search: '',
    category: 'All',
    dietary: 'All',
    cuisine: 'All',
    time: 'All',
    difficulty: 'All',
    healthyOnly: false
  });

  // Perform search (queries Ollama / Chef AI + local catalog)
  const handleSearch = async (queryText) => {
    setSearchQuery(queryText);
    loadRecipePage({ page: 1, search: queryText });
  };

  // Filter by category
  const handleCategorySelect = (category) => {
    setSelectedCategory(category);
    loadRecipePage({ page: 1, category });
  };

  const handleDietarySelect = (dietary) => {
    setSelectedDietary(dietary);
    loadRecipePage({ page: 1, dietary });
  };

  const handleCuisineSelect = (cuisine) => {
    setSelectedCuisine(cuisine);
    loadRecipePage({ page: 1, cuisine });
  };

  const handleTimeSelect = (time) => {
    setSelectedTime(time);
    loadRecipePage({ page: 1, time });
  };

  const handleDifficultySelect = (difficulty) => {
    setSelectedDifficulty(difficulty);
    loadRecipePage({ page: 1, difficulty });
  };

  const handleHealthyToggle = () => {
    const nextVal = !isHealthyOnly;
    setIsHealthyOnly(nextVal);
    loadRecipePage({ page: 1, healthyOnly: nextVal });
  };

  const clearAllFilters = () => {
    setSearchQuery('');
    setSelectedCategory('All');
    setSelectedDietary('All');
    setSelectedCuisine('All');
    setSelectedTime('All');
    setSelectedDifficulty('All');
    setIsHealthyOnly(false);
    loadRecipePage({
      page: 1,
      search: '',
      category: 'All',
      dietary: 'All',
      cuisine: 'All',
      time: 'All',
      difficulty: 'All',
      healthyOnly: false
    });
  };

  const goToPage = (page) => {
    if (Number.isInteger(page) && page >= 1 && page <= totalPages && page !== currentPage && !loading) {
      loadRecipePage({ page });
    }
  };

  // Surprise / Random Recipe (respects profile dietary preference & filter)
  const openRandomRecipe = async () => {
    setIsRandomLoading(true);
    try {
      // Check user profile from localStorage or context filter
      let userDiet = selectedDietary !== 'All' ? selectedDietary : null;

      if (!userDiet) {
        try {
          const targetUid = user?.uid || 'guest_user';
          const storedProfile = localStorage.getItem(`zaika_profile_${targetUid}`);
          if (storedProfile) {
            const parsed = JSON.parse(storedProfile);
            if (parsed.dietary && parsed.dietary !== 'All') {
              userDiet = parsed.dietary;
            }
          }
        } catch (_) {}
      }

      const randomDish = await recipeApiService.getRandomRecipe(userDiet);
      if (randomDish) {
        setSelectedRecipe(randomDish);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsRandomLoading(false);
    }
  };

  // Toggle favorite – mark that the user actually acted so cloud writes are allowed
  const toggleFavorite = (recipeId) => {
    _userActedOnFavorites = true;
    setFavorites(prev => {
      const id = String(recipeId);
      const exists = prev.some(f => String(f) === id);
      if (exists) {
        return prev.filter(f => String(f) !== id);
      } else {
        return [...prev, recipeId];
      }
    });
  };

  const isFavorite = (recipeId) => {
    return favorites.some(f => String(f) === String(recipeId));
  };

  // Toggle unique Cooked Recipe (separate from Favorites/Saved)
  const toggleCookedRecipe = (recipeId) => {
    setCookedRecipes(prev => {
      const idStr = String(recipeId);
      const exists = prev.some(id => String(id) === idStr);
      const next = exists ? prev.filter(id => String(id) !== idStr) : [...prev, recipeId];
      try {
        const key = user?.uid ? `zaika_cooked_${user.uid}` : 'zaika_cooked';
        localStorage.setItem(key, JSON.stringify(next));
      } catch (_) {}
      if (user?.uid) {
        firestoreService.saveUserSubDoc(user.uid, 'history', 'cooked', { ids: next });
      }
      return next;
    });
  };

  const isCooked = (recipeId) => {
    return cookedRecipes.some(id => String(id) === String(recipeId));
  };

  // Filtered recipes
  const filteredRecipes = useMemo(() => recipes, [recipes]);

  // Favorite recipes objects
  const favoriteRecipes = useMemo(() => {
    const allKnown = [...recipes, ...masterRecipes500];
    const map = new Map();
    for (const r of allKnown) {
      if (!map.has(String(r.id))) map.set(String(r.id), r);
    }
    return favorites.map(id => map.get(String(id))).filter(Boolean);
  }, [recipes, favorites]);

  return (
    <RecipeContext.Provider
      value={{
        recipes: filteredRecipes,
        allRecipesCount: totalRecipes,
        loading,
        currentPage,
        totalPages,
        pageSize: PAGE_SIZE,
        goToPage,
        searchQuery,
        setSearchQuery: handleSearch,
        selectedCategory,
        setSelectedCategory: handleCategorySelect,
        selectedDietary,
        setSelectedDietary: handleDietarySelect,
        selectedCuisine,
        setSelectedCuisine: handleCuisineSelect,
        selectedTime,
        setSelectedTime: handleTimeSelect,
        selectedDifficulty,
        setSelectedDifficulty: handleDifficultySelect,
        isHealthyOnly,
        toggleHealthyOnly: handleHealthyToggle,
        clearAllFilters,
        selectedRecipe,
        setSelectedRecipe,
        favorites,
        favoriteRecipes,
        toggleFavorite,
        isFavorite,
        cookedRecipes,
        toggleCookedRecipe,
        isCooked,
        isFavoritesModalOpen,
        setIsFavoritesModalOpen,
        openRandomRecipe,
        isRandomLoading,
        refreshRecipes: loadInitialRecipes
      }}
    >
      {children}
    </RecipeContext.Provider>
  );
}

export function useRecipes() {
  const context = useContext(RecipeContext);
  if (!context) throw new Error('useRecipes must be used within a RecipeProvider');
  return context;
}
