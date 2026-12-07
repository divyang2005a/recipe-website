import React, { useEffect, useState, useRef, useMemo } from 'react';
import {
  X, Heart, Clock, Users, Flame, ChefHat,
  Check, Printer, Share2, Sparkles,
  Minus, Plus, Star, Home, Bookmark, Play, Pause,
  RotateCcw, Bell, Lightbulb, MapPin, Sun, Moon,
  CheckCircle2, ShoppingBag, ArrowLeft, ChevronRight,
  Utensils, Box, Bot, Timer, Dumbbell, Search, Image as ImageIcon
} from 'lucide-react';
import { useRecipes } from '../context/RecipeContext';
import { useProfile } from '../context/ProfileContext';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { culinaryImageService } from '../services/culinaryImageService';
import { userStreakService } from '../services/userStreakService';
import { calorieCalculatorService } from '../services/calorieCalculatorService';
import CookingTimer from './CookingTimer';
import FocusCookingMode from './FocusCookingMode';
import NearbyPlacesFinder from './NearbyPlacesFinder';
import Dish3DViewer from './Dish3DViewer';
import AiRecipeAssistant from './AiRecipeAssistant';

export default function RecipeDetailModal() {
  const {
    selectedRecipe,
    setSelectedRecipe,
    isFavorite,
    toggleFavorite,
    isCooked,
    toggleCookedRecipe,
    recipes,
    setSearchQuery
  } = useRecipes();
  const { profile, navigateToHome, navigateToProfile } = useProfile();
  const { user, openAuthModal } = useAuth();
  const { toggleTheme, isDark } = useTheme();
  const modalScrollRef = useRef(null);

  const baseServings = selectedRecipe?.servings || 4;
  const [servings, setServings] = useState(baseServings);
  const [checkedIngredients, setCheckedIngredients] = useState({});
  const [completedSteps, setCompletedSteps] = useState({});
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedShoppingList, setCopiedShoppingList] = useState(false);
  const [isFocusMode, setIsFocusMode] = useState(false);
  const [diningMode, setDiningMode] = useState('home'); // 'home' | 'restaurant'
  const [activeTab, setActiveTab] = useState('ingredients');
  const [show3DViewer, setShow3DViewer] = useState(false);
  const [headerSearch, setHeaderSearch] = useState('');
  const [toastState, setToastState] = useState(null); // { msg, undoAction }

  // Standalone HH:MM:SS Kitchen Timer state
  const [timerPresetSecs, setTimerPresetSecs] = useState(600);
  const [kitchenSecondsLeft, setKitchenSecondsLeft] = useState(600);
  const [kitchenTimerRunning, setKitchenTimerRunning] = useState(false);

  const streakData = userStreakService.getStreakData(user?.uid || 'guest');

  // Gallery active image
  const [selectedGalleryIdx, setSelectedGalleryIdx] = useState(0);

  // Self-healing image state
  const getResolvedImage = () => {
    const isThepla = (selectedRecipe?.title || '').toLowerCase().includes('thepla');
    const isPoha = (selectedRecipe?.title || '').toLowerCase().includes('poha');
    const hasEggImage = (selectedRecipe?.image_url || '').includes('photo-1525351484163');
    if ((isThepla || isPoha || hasEggImage) && selectedRecipe?.dietary !== 'Non-Vegetarian') {
      return culinaryImageService.getRealisticFoodImage(selectedRecipe?.title, selectedRecipe?.category, selectedRecipe?.cuisine);
    }
    return selectedRecipe?.image_url || culinaryImageService.getRealisticFoodImage(selectedRecipe?.title, selectedRecipe?.category, selectedRecipe?.cuisine);
  };

  const defaultImage = getResolvedImage();
  const [imgSrc, setImgSrc] = useState(defaultImage);

  // Persisted Reviews state (per recipe id)
  const [reviewsList, setReviewsList] = useState([]);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewerName, setReviewerName] = useState('');
  const [reviewComment, setReviewComment] = useState('');
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);

  const showToast = (msg, undoAction = null) => {
    setToastState({ msg, undoAction });
    setTimeout(() => setToastState(null), 3200);
  };

  useEffect(() => {
    if (!kitchenTimerRunning) return;
    if (kitchenSecondsLeft <= 0) {
      setKitchenTimerRunning(false);
      showToast('Kitchen timer finished!');
      return;
    }
    const id = setInterval(() => {
      setKitchenSecondsLeft(prev => Math.max(0, prev - 1));
    }, 1000);
    return () => clearInterval(id);
  }, [kitchenTimerRunning, kitchenSecondsLeft]);

  const formatHMS = (secs) => {
    const hrs = Math.floor(secs / 3600);
    const mins = Math.floor((secs % 3600) / 60);
    const rem = secs % 60;
    return [hrs, mins, rem].map(v => String(v).padStart(2, '0')).join(':');
  };

  useEffect(() => {
    if (!selectedRecipe) return;

    if (modalScrollRef.current) {
      modalScrollRef.current.scrollTop = 0;
    }

    setServings(selectedRecipe.servings || 4);
    setCheckedIngredients({});
    setCompletedSteps({});
    setCopiedLink(false);
    setCopiedShoppingList(false);
    setIsFocusMode(false);
    setSelectedGalleryIdx(0);
    setDiningMode('home');
    setActiveTab('ingredients');
    setShow3DViewer(false);

    let isMounted = true;
    const initial = getResolvedImage();
    setImgSrc(initial);

    if (selectedRecipe?.title) {
      culinaryImageService.searchDishPhoto(selectedRecipe.title).then(liveUrl => {
        if (isMounted && liveUrl && liveUrl !== initial) {
          setImgSrc(liveUrl);
        }
      });
    }

    // Load persisted reviews for this recipe merged with recipe.reviews
    try {
      const savedReviews = JSON.parse(localStorage.getItem(`nutrinest_reviews_${selectedRecipe.id}`) || '[]');
      setReviewsList([...savedReviews, ...(selectedRecipe.reviews || [])]);
    } catch (_) {
      setReviewsList(selectedRecipe.reviews || []);
    }

    setReviewRating(5);
    setReviewerName('');
    setReviewComment('');

    return () => { isMounted = false; };
  }, [selectedRecipe?.id, selectedRecipe?.title]);

  // Unified Ingredient-Based Nutrition Calculation (must run before early return to satisfy Rules of Hooks)
  const calcNutrition = useMemo(
    () => (selectedRecipe ? calorieCalculatorService.calculateRecipeNutrition(selectedRecipe, servings) : null),
    [selectedRecipe, servings]
  );

  if (!selectedRecipe) return null;

  const favorited = isFavorite(selectedRecipe.id);
  const cooked = isCooked(selectedRecipe.id);

  const handleToggleFavorite = () => {
    const nextState = !favorited;
    toggleFavorite(selectedRecipe.id);
    showToast(
      nextState ? 'Recipe saved to favorites!' : 'Removed from favorites.',
      () => toggleFavorite(selectedRecipe.id)
    );
  };

  const handleToggleCooked = () => {
    const nextState = !cooked;
    toggleCookedRecipe(selectedRecipe.id);
    showToast(
      nextState ? 'Marked as cooked! Progress updated.' : 'Removed from cooked log.',
      () => toggleCookedRecipe(selectedRecipe.id)
    );
  };

  const handleImageError = () => {
    const verifiedFallback = culinaryImageService.getRealisticFoodImage(selectedRecipe.title, selectedRecipe.category, selectedRecipe.cuisine, true);
    if (imgSrc !== verifiedFallback) {
      setImgSrc(verifiedFallback);
    }
  };

  const formatNumber = (val) => {
    if (val <= 0) return '0';
    if (Number.isInteger(val)) return val.toString();
    return Number(val.toFixed(2)).toString();
  };

  const scaleQuantity = (qtyStr) => {
    if (!qtyStr) return '';
    const ratio = baseServings ? servings / baseServings : 1;

    if (qtyStr === '1/2') return formatNumber(0.5 * ratio);
    if (qtyStr === '1/4') return formatNumber(0.25 * ratio);
    if (qtyStr === '3/4') return formatNumber(0.75 * ratio);
    if (qtyStr === '1/3') return formatNumber(0.33 * ratio);

    const num = parseFloat(qtyStr);
    if (isNaN(num)) return qtyStr;

    return formatNumber(num * ratio);
  };

  const toggleIngredientCheck = (idx) => {
    setCheckedIngredients(prev => ({
      ...prev,
      [idx]: !prev[idx]
    }));
  };

  const toggleStepComplete = (stepNum) => {
    setCompletedSteps(prev => ({
      ...prev,
      [stepNum]: !prev[stepNum]
    }));
  };

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      showToast('Recipe link copied to clipboard!');
      setTimeout(() => setCopiedLink(false), 2500);
    }
  };

  const handleCopyShoppingList = () => {
    if (!selectedRecipe.ingredients || !navigator.clipboard) return;
    const text = [
      `Shopping List for ${selectedRecipe.title} (${servings} ${servings === 1 ? 'serving' : 'servings'}):`,
      ...selectedRecipe.ingredients.map(ing => {
        const qty = [scaleQuantity(ing.quantity), ing.unit].filter(Boolean).join(' ');
        return `• ${qty ? qty + ' ' : ''}${ing.item}${ing.notes ? ` (${ing.notes})` : ''}`;
      })
    ].join('\n');

    navigator.clipboard.writeText(text);
    setCopiedShoppingList(true);
    showToast('Shopping list copied!');
    setTimeout(() => setCopiedShoppingList(false), 2500);
  };

  const handleReviewSubmit = (e) => {
    e.preventDefault();
    if (!reviewComment.trim()) return;

    setIsSubmittingReview(true);
    setTimeout(() => {
      const newReview = {
        id: Date.now(),
        user_name: reviewerName.trim() || profile?.displayName || 'Home Cook',
        rating: reviewRating,
        comment: reviewComment.trim(),
        created_at: 'Just now'
      };
      const updated = [newReview, ...reviewsList];
      setReviewsList(updated);
      try {
        const existingLocal = JSON.parse(localStorage.getItem(`nutrinest_reviews_${selectedRecipe.id}`) || '[]');
        localStorage.setItem(`nutrinest_reviews_${selectedRecipe.id}`, JSON.stringify([newReview, ...existingLocal]));
      } catch (_) {}
      setReviewComment('');
      setReviewerName('');
      setIsSubmittingReview(false);
      showToast('Thank you! Your review has been posted.');
    }, 300);
  };

  // Warm Premium Design System Tokens
  // Rustic Tomato Design System Tokens
  const colors = isDark ? {
    bg: '#041A26',
    card: '#092433',
    cardBorder: '#7B9DA5',
    text: '#EDF3F3',
    secondaryText: '#C2D4D3',
    primary: '#EAA52C',
    accent: '#EAA52C',
    innerSurface: '#2E1B12',
    subtleBg: 'rgba(217, 138, 98, 0.14)',
    divider: '#7B9DA5'
  } : {
    bg: '#EDF3F3',
    card: '#FFFFFF',
    cardBorder: '#C2D4D3',
    text: '#092433',
    secondaryText: '#274A59',
    primary: '#EAA52C',
    accent: '#7B9DA5',
    innerSurface: '#E3ECEC',
    subtleBg: '#C2D4D3',
    divider: '#C2D4D3'
  };

  const baseNutrition = {
    calories: calcNutrition?.perServing?.calories ?? selectedRecipe?.calories ?? 0,
    fat: `${calcNutrition?.perServing?.fat ?? 0}g`,
    carbs: `${calcNutrition?.perServing?.carbs ?? 0}g`,
    protein: `${calcNutrition?.perServing?.protein ?? 0}g`,
    fiber: `${calcNutrition?.perServing?.fiber ?? 0}g`,
    sugar: `${calcNutrition?.perServing?.sugar ?? 0}g`,
    sodium: `${calcNutrition?.perServing?.sodiumMg ?? 0}mg`
  };

  const getScaledNutrient = (valStr) => {
    if (!valStr) return '0g';
    const num = parseFloat(valStr);
    if (isNaN(num)) return valStr;
    const unit = valStr.replace(/[\d.]/g, '');
    const ratio = servings / baseServings;
    return `${Math.round(num * ratio)}${unit}`;
  };

  // Gallery items
  const uniqueGallery = Array.from(new Set([
    imgSrc,
    selectedRecipe?.image_url,
    'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=800&q=80',
  ].filter(Boolean)));

  // Similar recipes (up to 4)
  const relatedRecipes = (recipes || [])
    .filter(r => r.id !== selectedRecipe.id && (r.category === selectedRecipe.category || r.cuisine === selectedRecipe.cuisine))
    .slice(0, 4);

  // Parse instructions cleanly
  const rawInstructions = selectedRecipe.instructions;
  let stepsList = [];
  if (Array.isArray(rawInstructions)) {
    stepsList = rawInstructions.map((item, index) => {
      if (typeof item === 'string') {
        return { step: index + 1, text: item, timerSec: null };
      }
      const stepNumber = item.step_number || item.step || (index + 1);
      const text = item.instruction || item.text || item.description || '';
      const timerSec = item.timer_seconds || (item.timer ? item.timer * 60 : 0);
      return {
        step: stepNumber,
        text,
        timerSec: timerSec > 0 ? timerSec : null
      };
    });
  } else if (typeof rawInstructions === 'string' && rawInstructions.trim()) {
    stepsList = rawInstructions
      .split(/\r?\n/)
      .map(s => s.trim())
      .filter(Boolean)
      .map((line, index) => ({
        step: index + 1,
        text: line.replace(/^\d+[\.\)]\s*/, ''),
        timerSec: null
      }));
  }

  const totalTimeMins = selectedRecipe.total_time || ((selectedRecipe.prep_time || 15) + (selectedRecipe.cook_time || 25));

  const scrollToSection = (tabId, elementId) => {
    setActiveTab(tabId);
    const el = document.getElementById(elementId);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <>
      {/* Full-Viewport Editorial Recipe Page Overlay */}
      <div
        ref={modalScrollRef}
        className="fixed inset-0 z-50 overflow-y-auto transition-colors duration-200"
        style={{ backgroundColor: colors.bg, color: colors.text }}
      >
        {/* Sticky Full NutriNest Top Header (matching reference image) */}
        <header
          className="sticky top-0 z-30 border-b backdrop-blur-md"
          style={{
            backgroundColor: isDark ? 'rgba(33, 31, 29, 0.96)' : 'rgba(250, 247, 242, 0.96)',
            borderColor: colors.divider
          }}
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-3">
            {/* Left: NutriNest Logo */}
            <button
              type="button"
              onClick={() => { setSelectedRecipe(null); navigateToHome(); }}
              className="flex items-center gap-2 text-left shrink-0"
            >
              <div className="w-8 h-8 rounded-xl flex items-center justify-center text-white shadow-sm" style={{ backgroundColor: colors.primary }}>
                <Flame className="w-4 h-4 fill-current" />
              </div>
              <div>
                <span className="font-serif text-base sm:text-lg font-bold tracking-tight block leading-none" style={{ color: colors.text }}>
                  Nutri<span style={{ color: colors.primary }}>Nest</span>
                </span>
                <span className="hidden sm:block text-[9px]" style={{ color: colors.secondaryText }}>
                  Eat Smart. Live Better.
                </span>
              </div>
            </button>

            {/* Center: Search Bar */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (headerSearch.trim()) {
                  setSearchQuery(headerSearch.trim());
                  setSelectedRecipe(null);
                  navigateToHome();
                }
              }}
              className="hidden md:flex items-center flex-1 max-w-md relative"
            >
              <Search className="w-4 h-4 absolute left-3 pointer-events-none" style={{ color: colors.secondaryText }} />
              <input
                type="text"
                value={headerSearch}
                onChange={(e) => setHeaderSearch(e.target.value)}
                placeholder="Search for recipes, workouts or nutrition tips..."
                className="w-full pl-9 pr-10 py-1.5 rounded-xl text-xs border focus:outline-none"
                style={{ backgroundColor: colors.card, borderColor: colors.cardBorder, color: colors.text }}
              />
              <button
                type="submit"
                className="absolute right-1 p-1.5 rounded-lg text-white"
                style={{ backgroundColor: colors.primary }}
                title="Search"
              >
                <Search className="w-3.5 h-3.5" />
              </button>
            </form>

            {/* Quick Nav Links (desktop) */}
            <nav className="hidden xl:flex items-center gap-4 text-xs font-medium" style={{ color: colors.text }}>
              <button type="button" onClick={() => { setSelectedRecipe(null); navigateToHome(); }} className="hover:opacity-75">Recipes</button>
              <button type="button" onClick={() => { setSelectedRecipe(null); navigateToProfile('diary'); }} className="hover:opacity-75">Nutrition</button>
              <button type="button" onClick={() => { setSelectedRecipe(null); navigateToProfile('workout'); }} className="hover:opacity-75">Fitness</button>
              <button type="button" onClick={() => scrollToSection('ai', 'section-ai')} className="hover:opacity-75">AI Chef</button>
              <button type="button" onClick={() => { setSelectedRecipe(null); navigateToProfile('planner'); }} className="hover:opacity-75">More</button>
            </nav>

            {/* Right: Day Streak + Bell + Theme + User Pill */}
            <div className="flex items-center gap-2 shrink-0">
              <div
                className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-xl border text-[11px] font-semibold"
                style={{ backgroundColor: colors.innerSurface, borderColor: colors.cardBorder, color: colors.text }}
              >
                <Flame className="w-3.5 h-3.5 text-[#B98235] fill-current" />
                <span>{streakData?.currentStreak || 1}d Streak</span>
              </div>

              <button
                type="button"
                onClick={() => { setSelectedRecipe(null); navigateToProfile('notifications'); }}
                className="p-2 rounded-full border transition-colors"
                style={{ backgroundColor: colors.card, borderColor: colors.cardBorder, color: colors.secondaryText }}
                title="Notifications"
              >
                <Bell className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={toggleTheme}
                className="p-2 rounded-full border transition-colors"
                style={{ backgroundColor: colors.card, borderColor: colors.cardBorder, color: colors.text }}
                title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              >
                {isDark ? <Sun className="w-4 h-4 text-[#EAA52C]" /> : <Moon className="w-4 h-4" />}
              </button>

              {user ? (
                <button
                  type="button"
                  onClick={() => { setSelectedRecipe(null); navigateToProfile('profile'); }}
                  className="hidden sm:flex items-center gap-2 pl-1.5 pr-3 py-1 rounded-full border text-xs font-medium"
                  style={{ backgroundColor: colors.card, borderColor: colors.cardBorder, color: colors.text }}
                >
                  <span className="w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-bold text-white" style={{ backgroundColor: colors.primary }}>
                    {(user.displayName || user.email || 'U').charAt(0).toUpperCase()}
                  </span>
                  <span className="max-w-[90px] truncate">{user.displayName || user.email?.split('@')[0]}</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => openAuthModal('login')}
                  className="hidden sm:inline-flex px-3 py-1.5 rounded-full text-xs font-semibold text-white"
                  style={{ backgroundColor: colors.primary }}
                >
                  Login
                </button>
              )}

              <button
                type="button"
                onClick={() => setSelectedRecipe(null)}
                className="p-2 rounded-full border transition-colors"
                style={{ backgroundColor: colors.card, borderColor: colors.cardBorder, color: colors.secondaryText }}
                title="Close recipe"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        </header>

        {/* Sub-Header Breadcrumb Strip (Back to Recipes + Breadcrumb + Mark as Cooked) */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-1 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSelectedRecipe(null)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors shrink-0"
              style={{ backgroundColor: colors.card, borderColor: colors.cardBorder, color: colors.text }}
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Recipes</span>
            </button>

            <nav className="hidden sm:flex items-center gap-1.5 text-xs truncate" style={{ color: colors.secondaryText }}>
              <span>Recipes</span>
              <ChevronRight className="w-3.5 h-3.5 opacity-60" />
              <span>{selectedRecipe.cuisine || 'Global'} Cuisine</span>
              <ChevronRight className="w-3.5 h-3.5 opacity-60" />
              <span className="font-medium truncate" style={{ color: colors.text }}>
                {selectedRecipe.category || 'Main Course'}
              </span>
            </nav>
          </div>

          <button
            type="button"
            onClick={handleToggleCooked}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
              cooked ? 'bg-[#4F8058] text-white border-[#4F8058]' : ''
            }`}
            style={cooked ? undefined : {
              backgroundColor: colors.card,
              borderColor: colors.cardBorder,
              color: colors.text
            }}
            title="Mark this recipe as cooked"
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>{cooked ? 'Cooked ✓' : 'Mark as Cooked'}</span>
          </button>
        </div>

        {/* Main Content Workspace */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 lg:gap-8 items-start">

            {/* LEFT / CENTER COLUMN: Editorial Hero + Tabs + 2-Col Ingredients/Method + Nutrition/Reviews/Similar */}
            <div className="xl:col-span-8 space-y-6">

              {/* 1. Large Food Photography Hero + Recipe Info Beside It (Seamless Editorial Layout) */}
              <div className="py-1">
                <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                  {/* Large Hero Photo + Thumbnail Strip */}
                  <div className="md:col-span-6 space-y-2.5">
                    <div className="relative aspect-[4/3] w-full rounded-2xl overflow-hidden border" style={{ borderColor: colors.cardBorder, backgroundColor: colors.innerSurface }}>
                      <img
                        src={uniqueGallery[selectedGalleryIdx] || imgSrc}
                        alt={selectedRecipe.title}
                        className="w-full h-full object-cover"
                        onError={handleImageError}
                      />

                      {/* Favorite Heart Top-Right */}
                      <button
                        type="button"
                        onClick={handleToggleFavorite}
                        className="absolute top-3 right-3 w-9 h-9 rounded-full flex items-center justify-center shadow-md border transition-transform active:scale-95"
                        style={{
                          backgroundColor: favorited ? colors.primary : 'rgba(255,255,255,0.92)',
                          borderColor: favorited ? colors.primary : colors.cardBorder,
                          color: favorited ? '#FFFFFF' : '#651926'
                        }}
                        title={favorited ? 'Saved in favorites' : 'Save to favorites'}
                      >
                        <Heart className={`w-4 h-4 ${favorited ? 'fill-current' : ''}`} />
                      </button>

                      {/* Gallery Counter Bottom-Left */}
                      <div className="absolute bottom-3 left-3 px-2.5 py-1 rounded-lg bg-[#092433]/80 backdrop-blur-sm text-white text-[11px] font-mono">
                        {selectedGalleryIdx + 1} / {uniqueGallery.length}
                      </div>
                    </div>

                    {uniqueGallery.length > 1 && (
                      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
                        {uniqueGallery.map((img, i) => (
                          <button
                            key={i}
                            type="button"
                            onClick={() => setSelectedGalleryIdx(i)}
                            className="w-14 h-11 rounded-xl overflow-hidden border-2 shrink-0 transition-opacity"
                            style={{
                              borderColor: selectedGalleryIdx === i ? colors.primary : colors.cardBorder,
                              opacity: selectedGalleryIdx === i ? 1 : 0.65
                            }}
                          >
                            <img src={img} alt="Gallery" className="w-full h-full object-cover" />
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Recipe Metadata & Primary Actions */}
                  <div className="md:col-span-6 space-y-4">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className="text-[11px] font-medium px-2.5 py-1 rounded-full border"
                        style={{ backgroundColor: colors.innerSurface, borderColor: colors.cardBorder, color: colors.primary }}
                      >
                        {selectedRecipe.cuisine || 'Global'} Cuisine
                      </span>
                      <span
                        className="text-[11px] font-medium px-2.5 py-1 rounded-full border"
                        style={{ backgroundColor: colors.innerSurface, borderColor: colors.cardBorder, color: colors.text }}
                      >
                        {selectedRecipe.category || 'Main Course'}
                      </span>
                      <span className="text-[11px] font-medium px-2.5 py-1 rounded-full bg-[#4F8058]/15 text-[#4F8058] dark:text-[#78A682]">
                        {selectedRecipe.dietary || 'Balanced'}
                      </span>
                    </div>

                    <div>
                      <h1 className="font-serif text-2xl sm:text-3xl font-bold tracking-tight leading-tight" style={{ color: colors.text }}>
                        {selectedRecipe.title}
                      </h1>
                      <p className="text-xs sm:text-sm mt-1.5 leading-relaxed" style={{ color: colors.secondaryText }}>
                        {selectedRecipe.description || 'Authentic home-style recipe prepared with fresh ingredients, balanced spices, and step-by-step culinary guidance.'}
                      </p>
                    </div>

                    {/* Inline Rating, Time, Servings, Calories, Protein */}
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-medium py-2 border-y" style={{ borderColor: colors.divider }}>
                      <span className="flex items-center gap-1">
                        <Star className="w-3.5 h-3.5 fill-[#EAA52C] text-[#EAA52C]" />
                        <strong style={{ color: colors.text }}>{selectedRecipe.rating || '4.9'}</strong>
                        <span style={{ color: colors.secondaryText }}>({reviewsList.length + 42})</span>
                      </span>
                      <span className="flex items-center gap-1" style={{ color: colors.text }}>
                        <Clock className="w-3.5 h-3.5" style={{ color: colors.primary }} />
                        {totalTimeMins} mins
                      </span>
                      <span className="flex items-center gap-1" style={{ color: colors.text }}>
                        <Users className="w-3.5 h-3.5 text-[#4F8058]" />
                        {servings} servings
                      </span>
                      <span className="flex items-center gap-1" style={{ color: colors.text }}>
                        <Flame className="w-3.5 h-3.5 text-[#B98235]" />
                        {Math.round((baseNutrition.calories || 380) * (servings / baseServings))} cal
                      </span>
                      <span className="flex items-center gap-1" style={{ color: colors.text }}>
                        <Dumbbell className="w-3.5 h-3.5 text-[#71866A]" />
                        {getScaledNutrient(baseNutrition.protein || '18g')} protein
                      </span>
                    </div>

                    {/* Primary Action Buttons */}
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => setIsFocusMode(true)}
                        className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-white shadow-sm transition-opacity hover:opacity-95 whitespace-nowrap"
                        style={{ backgroundColor: colors.primary }}
                      >
                        <Play className="w-3.5 h-3.5 fill-current" />
                        <span>Start Cooking</span>
                      </button>

                      <button
                        type="button"
                        onClick={handleToggleFavorite}
                        className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border transition-colors whitespace-nowrap"
                        style={{
                          backgroundColor: favorited ? colors.innerSurface : colors.card,
                          borderColor: favorited ? colors.primary : colors.cardBorder,
                          color: favorited ? colors.primary : colors.text
                        }}
                      >
                        <Bookmark className={`w-3.5 h-3.5 ${favorited ? 'fill-current' : ''}`} />
                        <span>{favorited ? 'Saved' : 'Save Recipe'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={handleShare}
                        className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border transition-colors whitespace-nowrap"
                        style={{ backgroundColor: colors.card, borderColor: colors.cardBorder, color: colors.text }}
                        title="Share recipe link"
                      >
                        {copiedLink ? <Check className="w-3.5 h-3.5 text-[#4F8058]" /> : <Share2 className="w-3.5 h-3.5" />}
                        <span className="hidden sm:inline">{copiedLink ? 'Copied' : 'Share'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => window.print()}
                        className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border transition-colors whitespace-nowrap"
                        style={{ backgroundColor: colors.card, borderColor: colors.cardBorder, color: colors.text }}
                        title="Print recipe"
                      >
                        <Printer className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">Print</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* 2. Section Navigation Tabs */}
              <div className="flex items-center gap-2 border-b overflow-x-auto no-scrollbar" style={{ borderColor: colors.divider }}>
                {[
                  { id: 'ingredients', label: 'Ingredients', target: 'section-ingredients', icon: Utensils },
                  { id: 'instructions', label: 'Instructions', target: 'section-instructions', icon: ChefHat },
                  { id: 'nutrition', label: 'Nutrition', target: 'section-nutrition', icon: Flame },
                  { id: 'reviews', label: `Reviews (${reviewsList.length})`, target: 'section-reviews', icon: Star },
                  { id: 'similar', label: 'Similar Recipes', target: 'section-similar', icon: Sparkles },
                  { id: 'ai', label: 'Chef AI', target: 'section-ai', icon: Bot },
                ].map((tab) => {
                  const Icon = tab.icon;
                  const isActive = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => scrollToSection(tab.id, tab.target)}
                      className="flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-semibold border-b-2 whitespace-nowrap transition-colors"
                      style={{
                        borderColor: isActive ? colors.primary : 'transparent',
                        color: isActive ? colors.primary : colors.secondaryText
                      }}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Restaurant Mode Full Panel when user selects Eat at Restaurant */}
              {diningMode === 'restaurant' && (
                <div
                  className="rounded-2xl border p-5 sm:p-6 shadow-sm space-y-4"
                  style={{ backgroundColor: colors.card, borderColor: colors.cardBorder }}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b" style={{ borderColor: colors.divider }}>
                    <div>
                      <h2 className="font-serif text-lg sm:text-xl font-semibold" style={{ color: colors.text }}>
                        Nearby Restaurants for "{selectedRecipe.title}"
                      </h2>
                      <p className="text-xs" style={{ color: colors.secondaryText }}>
                        Use your live location or enter an area and distance to view restaurants on the map.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setDiningMode('home')}
                      className="self-start sm:self-auto px-3.5 py-2 rounded-xl text-xs font-semibold text-white"
                      style={{ backgroundColor: colors.primary }}
                    >
                      Switch to Cook at Home
                    </button>
                  </div>
                  <NearbyPlacesFinder dishName={selectedRecipe.title} autoLocateOnMount={true} />
                </div>
              )}

              {/* 3. Clean Two-Column Section: Ingredients + Cooking Instructions */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">

                {/* Left: Ingredients + Serving Scaler + Copy Shopping List */}
                <div
                  id="section-ingredients"
                  className="lg:col-span-5 rounded-2xl border p-5 shadow-sm space-y-4"
                  style={{ backgroundColor: colors.card, borderColor: colors.cardBorder }}
                >
                  {selectedRecipe.is_dietary_adaptation && Array.isArray(selectedRecipe.adaptations) && selectedRecipe.adaptations.length > 0 && (
                    <div
                      className="rounded-xl border p-3 text-xs space-y-1.5"
                      style={{ backgroundColor: colors.innerSurface, borderColor: colors.primary }}
                    >
                      <p className="text-[10px] font-extrabold uppercase tracking-wider" style={{ color: colors.primary }}>
                        {selectedRecipe.adaptation_label || 'Dietary Adaptation'}
                      </p>
                      <ul className="space-y-1" style={{ color: colors.secondaryText }}>
                        {selectedRecipe.adaptations.map((ad, idx) => (
                          <li key={idx}>
                            <strong style={{ color: colors.text }}>{ad.original}</strong> → {ad.replacement} <span className="opacity-75">({ad.reason})</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <div className="flex items-center justify-between gap-2 pb-3 border-b" style={{ borderColor: colors.divider }}>
                    <div>
                      <h2 className="font-serif text-lg font-semibold" style={{ color: colors.text }}>
                        Ingredients
                      </h2>
                      <p className="text-[11px] font-mono" style={{ color: colors.secondaryText }}>
                        {selectedRecipe.ingredients?.length || 0} items
                      </p>
                    </div>

                    {/* Servings Adjuster */}
                    <div
                      className="flex items-center gap-1.5 px-2 py-1 rounded-xl border"
                      style={{ backgroundColor: colors.innerSurface, borderColor: colors.cardBorder }}
                    >
                      <button
                        type="button"
                        onClick={() => setServings(Math.max(1, servings - 1))}
                        disabled={servings <= 1}
                        className="p-1 rounded-lg disabled:opacity-30"
                        style={{ color: colors.secondaryText }}
                        title="Decrease servings"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="text-xs font-semibold px-1" style={{ color: colors.text }}>
                        {servings} {servings === 1 ? 'serving' : 'servings'}
                      </span>
                      <button
                        type="button"
                        onClick={() => setServings(servings + 1)}
                        className="p-1 rounded-lg"
                        style={{ color: colors.primary }}
                        title="Increase servings"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Ingredient Checklist (clean editorial list) */}
                  <div className="space-y-2.5 max-h-[420px] overflow-y-auto no-scrollbar pr-1">
                    {selectedRecipe.ingredients?.map((ing, idx) => {
                      const isChecked = !!checkedIngredients[idx];
                      const displayQty = scaleQuantity(ing.quantity);
                      const qtyText = [displayQty, ing.unit].filter(Boolean).join(' ');

                      return (
                        <div
                          key={idx}
                          onClick={() => toggleIngredientCheck(idx)}
                          className="flex items-center gap-3 py-1.5 border-b last:border-b-0 transition-opacity cursor-pointer select-none"
                          style={{
                            borderColor: colors.divider,
                            opacity: isChecked ? 0.55 : 1
                          }}
                        >
                          <div
                            className="w-4 h-4 rounded-full border flex items-center justify-center shrink-0 transition-colors"
                            style={{
                              backgroundColor: isChecked ? colors.primary : 'transparent',
                              borderColor: isChecked ? colors.primary : colors.secondaryText
                            }}
                          >
                            {isChecked && <Check className="w-2.5 h-2.5 text-white stroke-[3]" />}
                          </div>
                          <span
                            className={`text-xs sm:text-sm leading-snug ${isChecked ? 'line-through' : ''}`}
                            style={{ color: isChecked ? colors.secondaryText : colors.text }}
                          >
                            <span className="font-medium">{ing.item}</span>
                            {qtyText && <span style={{ color: colors.secondaryText }}> – {qtyText}</span>}
                            {ing.notes && <span className="text-[11px] opacity-75"> ({ing.notes})</span>}
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    onClick={handleCopyShoppingList}
                    className="w-full py-2.5 rounded-xl text-xs font-semibold border flex items-center justify-center gap-2 transition-colors"
                    style={{
                      backgroundColor: colors.innerSurface,
                      borderColor: colors.cardBorder,
                      color: copiedShoppingList ? '#4F8058' : colors.text
                    }}
                  >
                    {copiedShoppingList ? (
                      <>
                        <Check className="w-4 h-4 text-[#4F8058]" />
                        <span>Shopping List Copied</span>
                      </>
                    ) : (
                      <>
                        <ShoppingBag className="w-4 h-4" style={{ color: colors.primary }} />
                        <span>Copy Shopping List</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Right: Cooking Instructions with Step Progress & Inline Step Timers */}
                <div
                  id="section-instructions"
                  className="lg:col-span-7 rounded-2xl border p-5 shadow-sm space-y-4"
                  style={{ backgroundColor: colors.card, borderColor: colors.cardBorder }}
                >
                  <div className="flex items-center justify-between pb-3 border-b" style={{ borderColor: colors.divider }}>
                    <div>
                      <h2 className="font-serif text-lg font-semibold" style={{ color: colors.text }}>
                        Cooking Instructions
                      </h2>
                      <p className="text-[11px] font-mono" style={{ color: colors.secondaryText }}>
                        Click a step to mark it complete
                      </p>
                    </div>

                    {stepsList.length > 0 && (
                      <span
                        className="text-xs font-mono font-semibold px-2.5 py-1 rounded-full border"
                        style={{ backgroundColor: colors.innerSurface, borderColor: colors.cardBorder, color: colors.primary }}
                      >
                        {Object.keys(completedSteps).filter(k => completedSteps[k]).length} / {stepsList.length} Done
                      </span>
                    )}
                  </div>

                  <div className="relative space-y-5">
                    {stepsList.length === 0 ? (
                      <div className="p-4 rounded-xl border text-center text-xs" style={{ backgroundColor: colors.innerSurface, borderColor: colors.cardBorder, color: colors.secondaryText }}>
                        Open Start Cooking mode for interactive step-by-step guidance.
                      </div>
                    ) : (
                      stepsList.map((inst, idx) => {
                        const isDone = !!completedSteps[inst.step];
                        const isLast = idx === stepsList.length - 1;
                        return (
                          <div
                            key={inst.step}
                            onClick={() => toggleStepComplete(inst.step)}
                            className="relative flex items-start gap-4 cursor-pointer select-none group"
                            style={{ opacity: isDone ? 0.6 : 1 }}
                          >
                            {/* Vertical Connector Line */}
                            {!isLast && (
                              <span
                                aria-hidden="true"
                                className="absolute left-3.5 top-8 bottom-[-20px] w-[1.5px]"
                                style={{ backgroundColor: colors.divider }}
                              />
                            )}

                            <div
                              className="relative z-10 w-7 h-7 rounded-full flex items-center justify-center text-xs font-mono font-bold shrink-0 transition-colors shadow-sm"
                              style={{
                                backgroundColor: isDone ? '#4F8058' : colors.primary,
                                color: '#FFFFFF'
                              }}
                            >
                              {isDone ? <Check className="w-3.5 h-3.5 stroke-[3]" /> : inst.step}
                            </div>

                            <div className="space-y-2 min-w-0 flex-grow pt-0.5">
                              <p
                                className={`text-xs sm:text-sm leading-relaxed ${isDone ? 'line-through' : ''}`}
                                style={{ color: isDone ? colors.secondaryText : colors.text }}
                              >
                                {inst.text}
                              </p>

                              {inst.timerSec && (
                                <div onClick={(e) => e.stopPropagation()} className="pt-1">
                                  <CookingTimer initialSeconds={inst.timerSec} label={`Step ${inst.step} Timer`} />
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              </div>

              {/* 4. Nutrition Facts + Chef's Notes */}
              <div id="section-nutrition" className="grid grid-cols-1 md:grid-cols-12 gap-6">
                <div
                  className="md:col-span-7 rounded-2xl border p-5 shadow-sm"
                  style={{ backgroundColor: colors.card, borderColor: colors.cardBorder }}
                >
                  <div className="flex items-center justify-between pb-3 mb-3 border-b" style={{ borderColor: colors.divider }}>
                    <div>
                      <h3 className="font-serif text-lg font-semibold" style={{ color: colors.text }}>
                        Nutrition Facts
                      </h3>
                      <p className="text-[11px]" style={{ color: colors.secondaryText }}>
                        {calcNutrition?.perServing?.calories || baseNutrition.calories} kcal/serving · Total for {servings} {servings === 1 ? 'serving' : 'servings'}
                      </p>
                      <span
                        className="mt-1 inline-block rounded-full px-2 py-0.5 text-[10px] font-bold"
                        style={{
                          backgroundColor: calcNutrition?.dataQuality === 'verified' ? 'rgba(63,125,88,0.16)' : 'rgba(234,165,44,0.16)',
                          color: calcNutrition?.dataQuality === 'verified' ? '#3F7D58' : '#EAA52C'
                        }}
                      >
                        {calcNutrition?.sourceLabel || 'Estimated'}
                      </span>
                    </div>
                    <span className="text-xl font-bold font-mono" style={{ color: colors.primary }}>
                      {calcNutrition?.scaledTotal?.calories ?? Math.round((baseNutrition.calories || 0) * (servings / baseServings))} kcal
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs">
                    {[
                      { label: 'Protein', value: `${calcNutrition?.scaledTotal?.protein ?? 0}g`, accent: '#71866A' },
                      { label: 'Carbs', value: `${calcNutrition?.scaledTotal?.carbs ?? 0}g`, accent: '#7A3B48' },
                      { label: 'Total Fat', value: `${calcNutrition?.scaledTotal?.fat ?? 0}g`, accent: '#8C7A9B' },
                      { label: 'Fiber', value: `${calcNutrition?.scaledTotal?.fiber ?? 0}g`, accent: '#4F8058' },
                      { label: 'Sugar', value: `${calcNutrition?.scaledTotal?.sugar ?? 0}g`, accent: '#B94A34' },
                      { label: 'Sodium', value: `${calcNutrition?.scaledTotal?.sodiumMg ?? 0}mg`, accent: colors.primary },
                    ].map((item) => (
                      <div
                        key={item.label}
                        className="p-3 rounded-xl border"
                        style={{ backgroundColor: colors.bg, borderColor: colors.cardBorder }}
                      >
                        <p className="text-[10px] uppercase tracking-wider" style={{ color: colors.secondaryText }}>
                          {item.label}
                        </p>
                        <p className="text-sm font-bold font-mono mt-0.5" style={{ color: item.accent }}>
                          {item.value}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                <div
                  className="md:col-span-5 rounded-2xl border p-5 shadow-sm flex flex-col justify-between space-y-3"
                  style={{ backgroundColor: colors.card, borderColor: colors.cardBorder }}
                >
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <Lightbulb className="w-4 h-4 text-[#EAA52C]" />
                      <h3 className="font-serif text-lg font-semibold" style={{ color: colors.text }}>
                        Chef's Notes
                      </h3>
                    </div>
                    <p className="text-xs leading-relaxed" style={{ color: colors.secondaryText }}>
                      {selectedRecipe.chef_tip || 'Allow the dish to rest briefly before serving so the aromatics and spices settle evenly. Adjust seasoning to taste at the final step.'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsFocusMode(true)}
                    className="w-full py-2 rounded-xl text-xs font-semibold border transition-colors"
                    style={{ backgroundColor: colors.innerSurface, borderColor: colors.cardBorder, color: colors.primary }}
                  >
                    Open Focus Cooking Mode →
                  </button>
                </div>
              </div>

              {/* 5. Chef AI Assistant (Live Contextual Help) */}
              <div id="section-ai" className="space-y-2">
                <AiRecipeAssistant recipe={selectedRecipe} />
              </div>

              {/* 6. Similar Recipes */}
              {relatedRecipes.length > 0 && (
                <div
                  id="section-similar"
                  className="rounded-2xl border p-5 shadow-sm space-y-4"
                  style={{ backgroundColor: colors.card, borderColor: colors.cardBorder }}
                >
                  <div className="flex items-center justify-between">
                    <h3 className="font-serif text-lg font-semibold" style={{ color: colors.text }}>
                      Similar Recipes
                    </h3>
                    <span className="text-xs font-mono" style={{ color: colors.primary }}>
                      {relatedRecipes.length} matches
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {relatedRecipes.map((rel) => {
                      const relImg = rel.image_url || culinaryImageService.getRealisticFoodImage(rel.title, rel.category, rel.cuisine);
                      return (
                        <div
                          key={rel.id}
                          onClick={() => setSelectedRecipe(rel)}
                          className="rounded-xl border overflow-hidden cursor-pointer group transition-transform hover:-translate-y-0.5"
                          style={{ backgroundColor: colors.bg, borderColor: colors.cardBorder }}
                        >
                          <div className="aspect-[4/3] w-full overflow-hidden" style={{ backgroundColor: colors.innerSurface }}>
                            <img
                              src={relImg}
                              alt={rel.title}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                              onError={(e) => {
                                const fallback = culinaryImageService.getRealisticFoodImage(rel.title, rel.category, rel.cuisine, true);
                                if (e.target.src !== fallback) e.target.src = fallback;
                              }}
                            />
                          </div>
                          <div className="p-2.5 space-y-1">
                            <p className="text-xs font-semibold truncate" style={{ color: colors.text }}>
                              {rel.title}
                            </p>
                            <div className="flex items-center justify-between text-[10px] font-mono" style={{ color: colors.secondaryText }}>
                              <span>{rel.cook_time || 20}m</span>
                              <span className="flex items-center gap-0.5 text-[#EAA52C]">
                                <Star className="w-2.5 h-2.5 fill-current" />
                                {rel.rating || '4.8'}
                              </span>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* 7. Ratings & Reviews */}
              <div
                id="section-reviews"
                className="rounded-2xl border p-5 shadow-sm space-y-4"
                style={{ backgroundColor: colors.card, borderColor: colors.cardBorder }}
              >
                <div className="flex items-center justify-between pb-3 border-b" style={{ borderColor: colors.divider }}>
                  <div>
                    <h3 className="font-serif text-lg font-semibold" style={{ color: colors.text }}>
                      Ratings & Reviews
                    </h3>
                    <p className="text-[11px]" style={{ color: colors.secondaryText }}>
                      Share how this recipe turned out for you
                    </p>
                  </div>
                  <span className="text-xs font-mono font-semibold" style={{ color: colors.primary }}>
                    {reviewsList.length} reviews
                  </span>
                </div>

                <form onSubmit={handleReviewSubmit} className="space-y-3">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-medium" style={{ color: colors.text }}>Your Rating:</span>
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((num) => (
                        <button
                          key={num}
                          type="button"
                          onClick={() => setReviewRating(num)}
                          className="p-0.5"
                        >
                          <Star
                            className={`w-4 h-4 ${reviewRating >= num ? 'fill-[#EAA52C] text-[#EAA52C]' : 'text-[#567985]'}`}
                          />
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <input
                      type="text"
                      value={reviewerName}
                      onChange={(e) => setReviewerName(e.target.value)}
                      placeholder="Your name (optional)"
                      className="px-3 py-2 rounded-xl text-xs border focus:outline-none"
                      style={{ backgroundColor: colors.bg, borderColor: colors.cardBorder, color: colors.text }}
                    />
                    <input
                      type="text"
                      value={reviewComment}
                      onChange={(e) => setReviewComment(e.target.value)}
                      placeholder="Write your review..."
                      required
                      className="px-3 py-2 rounded-xl text-xs border focus:outline-none"
                      style={{ backgroundColor: colors.bg, borderColor: colors.cardBorder, color: colors.text }}
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmittingReview || !reviewComment.trim()}
                    className="px-4 py-2 rounded-xl text-xs font-semibold text-white disabled:opacity-40"
                    style={{ backgroundColor: colors.primary }}
                  >
                    {isSubmittingReview ? 'Posting...' : 'Post Review'}
                  </button>
                </form>

                <div className="space-y-2.5 pt-2 max-h-56 overflow-y-auto no-scrollbar">
                  {reviewsList.length === 0 ? (
                    <p className="text-xs text-center py-4" style={{ color: colors.secondaryText }}>
                      No reviews yet. Be the first to review this dish.
                    </p>
                  ) : (
                    reviewsList.map((rev) => (
                      <div
                        key={rev.id || Math.random()}
                        className="p-3 rounded-xl border text-xs space-y-1"
                        style={{ backgroundColor: colors.bg, borderColor: colors.cardBorder }}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-semibold" style={{ color: colors.text }}>
                            {rev.user_name || 'Home Cook'}
                          </span>
                          <div className="flex items-center gap-1 text-[#EAA52C]">
                            <Star className="w-3 h-3 fill-current" />
                            <span className="font-mono">{rev.rating}</span>
                          </div>
                        </div>
                        <p style={{ color: colors.secondaryText }}>{rev.comment}</p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

            {/* RIGHT CONTEXTUAL SIDEBAR: Cook at Home/Restaurant + Nearby Restaurants + Cooking Timer + 3D Dish Viewer */}
            <aside className="xl:col-span-4 space-y-5 xl:sticky xl:top-20">

              {/* 1. Cook at Home / Eat at Restaurant Toggle + Clean Nearby Restaurants Preview */}
              <div
                className="rounded-2xl border p-4 sm:p-5 shadow-sm space-y-4"
                style={{ backgroundColor: colors.card, borderColor: colors.cardBorder }}
              >
                <div
                  className="grid grid-cols-2 p-1 rounded-full border"
                  style={{ backgroundColor: colors.innerSurface, borderColor: colors.cardBorder }}
                >
                  <button
                    type="button"
                    onClick={() => setDiningMode('home')}
                    className="flex items-center justify-center gap-1.5 py-2 rounded-full text-xs font-semibold transition-colors"
                    style={{
                      backgroundColor: diningMode === 'home' ? colors.primary : 'transparent',
                      color: diningMode === 'home' ? '#FFFFFF' : colors.secondaryText
                    }}
                  >
                    <Home className="w-3.5 h-3.5" />
                    <span>Cook at Home</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDiningMode('restaurant')}
                    className="flex items-center justify-center gap-1.5 py-2 rounded-full text-xs font-semibold transition-colors"
                    style={{
                      backgroundColor: diningMode === 'restaurant' ? colors.primary : 'transparent',
                      color: diningMode === 'restaurant' ? '#FFFFFF' : colors.secondaryText
                    }}
                  >
                    <MapPin className="w-3.5 h-3.5" />
                    <span>Eat at Restaurant</span>
                  </button>
                </div>

                {/* Clean Nearby Restaurants Card (matches reference preview) */}
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="font-serif text-sm font-semibold flex items-center gap-1.5" style={{ color: colors.text }}>
                      <MapPin className="w-3.5 h-3.5 shrink-0" style={{ color: colors.primary }} />
                      <span className="truncate">Nearby Restaurants</span>
                    </h3>
                    <p className="text-[11px] truncate mt-0.5" style={{ color: colors.secondaryText }}>
                      Your Location • Live GPS / Custom Area
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setDiningMode('restaurant');
                      modalScrollRef.current?.scrollTo({ top: 380, behavior: 'smooth' });
                    }}
                    className="px-2.5 py-1 rounded-lg text-[11px] font-semibold border shrink-0 transition-colors"
                    style={{ backgroundColor: colors.innerSurface, borderColor: colors.cardBorder, color: colors.text }}
                  >
                    Change
                  </button>
                </div>

                {/* Compact Map/Dish Preview */}
                <div
                  onClick={() => {
                    setDiningMode('restaurant');
                    modalScrollRef.current?.scrollTo({ top: 380, behavior: 'smooth' });
                  }}
                  className="relative rounded-xl border p-3 cursor-pointer overflow-hidden transition-colors"
                  style={{ backgroundColor: colors.innerSurface, borderColor: colors.cardBorder }}
                >
                  <div className="flex items-center gap-3 p-2.5 rounded-xl border shadow-sm" style={{ backgroundColor: colors.card, borderColor: colors.cardBorder }}>
                    <img
                      src={imgSrc}
                      alt={selectedRecipe.title}
                      className="w-12 h-12 rounded-lg object-cover shrink-0"
                      onError={handleImageError}
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold truncate" style={{ color: colors.text }}>
                        Find {selectedRecipe.title}
                      </p>
                      <p className="text-[11px] truncate" style={{ color: colors.secondaryText }}>
                        OpenStreetMap • Google Maps • Zomato
                      </p>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setDiningMode('restaurant');
                    modalScrollRef.current?.scrollTo({ top: 380, behavior: 'smooth' });
                  }}
                  className="w-full py-2.5 rounded-xl text-xs font-semibold border flex items-center justify-center gap-1.5 transition-colors"
                  style={{ backgroundColor: colors.innerSurface, borderColor: colors.cardBorder, color: colors.text }}
                >
                  <span>View on Map</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* 2. Standalone HH:MM:SS Cooking Timer Card (matching reference image) */}
              <div
                className="rounded-2xl border p-4 sm:p-5 shadow-sm space-y-3 text-center"
                style={{ backgroundColor: colors.card, borderColor: colors.cardBorder }}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Timer className="w-4 h-4" style={{ color: colors.primary }} />
                    <h3 className="font-serif text-base font-semibold" style={{ color: colors.text }}>
                      Cooking Timer
                    </h3>
                  </div>
                  <span className="text-[10px] font-mono uppercase tracking-wider" style={{ color: colors.secondaryText }}>
                    {Math.round(timerPresetSecs / 60)} min preset
                  </span>
                </div>

                <div className="text-3xl sm:text-4xl font-mono font-bold tracking-wider py-1" style={{ color: colors.text }}>
                  {formatHMS(kitchenSecondsLeft)}
                </div>

                <div className="flex items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      if (kitchenSecondsLeft <= 0) {
                        setKitchenSecondsLeft(timerPresetSecs);
                        setKitchenTimerRunning(true);
                      } else {
                        setKitchenTimerRunning(!kitchenTimerRunning);
                      }
                    }}
                    className="w-10 h-10 rounded-full flex items-center justify-center text-white shadow-sm transition-transform active:scale-95"
                    style={{ backgroundColor: colors.primary }}
                    title={kitchenTimerRunning ? 'Pause Timer' : 'Start Timer'}
                  >
                    {kitchenTimerRunning ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current ml-0.5" />}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setKitchenTimerRunning(false);
                      setKitchenSecondsLeft(timerPresetSecs);
                    }}
                    className="w-9 h-9 rounded-full border flex items-center justify-center transition-colors"
                    style={{ backgroundColor: colors.innerSurface, borderColor: colors.cardBorder, color: colors.text }}
                    title="Reset Timer"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      const presets = [300, 600, 900, 1800];
                      const nextIdx = (presets.indexOf(timerPresetSecs) + 1) % presets.length;
                      const nextSecs = presets[nextIdx];
                      setKitchenTimerRunning(false);
                      setTimerPresetSecs(nextSecs);
                      setKitchenSecondsLeft(nextSecs);
                    }}
                    className="w-9 h-9 rounded-full border flex items-center justify-center transition-colors"
                    style={{ backgroundColor: colors.innerSurface, borderColor: colors.cardBorder, color: colors.text }}
                    title="Cycle preset (5m / 10m / 15m / 30m)"
                  >
                    <Bell className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* 3. 3D Dish Viewer Card */}
              <div
                className="rounded-2xl border p-4 sm:p-5 shadow-sm space-y-3"
                style={{ backgroundColor: colors.card, borderColor: colors.cardBorder }}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Box className="w-4 h-4" style={{ color: colors.primary }} />
                    <h3 className="font-serif text-base font-semibold" style={{ color: colors.text }}>
                      3D Dish Viewer
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShow3DViewer(!show3DViewer)}
                    className="px-3 py-1 rounded-full text-[11px] font-semibold bg-[#092433] dark:bg-[#C2D4D3] text-white dark:text-[#041A26] transition-opacity hover:opacity-90"
                  >
                    {show3DViewer ? 'Hide 3D' : 'View 3D'}
                  </button>
                </div>

                {show3DViewer ? (
                  <div className="h-48 rounded-xl overflow-hidden border" style={{ borderColor: colors.cardBorder, backgroundColor: '#092433' }}>
                    <Dish3DViewer
                      title={selectedRecipe.title}
                      cuisine={selectedRecipe.cuisine}
                      dietary={selectedRecipe.dietary}
                    />
                  </div>
                ) : (
                  <div
                    onClick={() => setShow3DViewer(true)}
                    className="relative h-36 rounded-xl overflow-hidden border cursor-pointer group"
                    style={{ borderColor: colors.cardBorder, backgroundColor: colors.innerSurface }}
                  >
                    <img
                      src={imgSrc}
                      alt={selectedRecipe.title}
                      className="w-full h-full object-cover opacity-85 group-hover:scale-105 transition-transform duration-300"
                      onError={handleImageError}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#041A26]/70 via-transparent to-transparent flex items-end p-3">
                      <span className="text-[11px] font-medium text-white">
                        Click to launch interactive 3D platter preview
                      </span>
                    </div>
                  </div>
                )}
              </div>

            </aside>
          </div>
        </div>

        {/* Toast Notification with Undo (bottom-left, matching reference) */}
        {toastState && (
          <div className="fixed bottom-5 left-5 z-50 flex items-center gap-3 px-4 py-2.5 rounded-xl bg-white dark:bg-[#092433] border border-[#C2D4D3] dark:border-[#7B9DA5] shadow-lg text-xs font-medium text-[#041A26] dark:text-white animate-fade-in">
            <CheckCircle2 className="w-4 h-4 text-[#4F8058] shrink-0" />
            <span>{toastState.msg}</span>
            {toastState.undoAction && (
              <button
                type="button"
                onClick={() => {
                  toastState.undoAction();
                  setToastState(null);
                }}
                className="font-semibold underline"
                style={{ color: colors.primary }}
              >
                Undo
              </button>
            )}
            <button
              type="button"
              onClick={() => setToastState(null)}
              className="text-[#274A59] hover:text-[#041A26] dark:text-[#C2D4D3] dark:hover:text-[#EDF3F3]"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>

      {/* Focus Mode HUD Overlay */}
      {isFocusMode && (
        <FocusCookingMode
          recipe={selectedRecipe}
          servings={servings}
          onClose={() => setIsFocusMode(false)}
        />
      )}
    </>
  );
}
