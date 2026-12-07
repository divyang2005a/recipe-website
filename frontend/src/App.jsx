import React, { useState } from 'react';
import { useRecipes } from './context/RecipeContext';
import { useProfile } from './context/ProfileContext';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import Hero from './components/Hero';
import CategoryFilter from './components/CategoryFilter';
import RecipeCard from './components/RecipeCard';
import RecipeDetailModal from './components/RecipeDetailModal';
import FavoritesModal from './components/FavoritesModal';
import Footer from './components/Footer';
import AuthModal from './components/AuthModal';
import ProfilePage from './components/ProfilePage';
import ProfileCompletionBanner from './components/ProfileCompletionBanner';
import PersonalizedFeed from './components/PersonalizedFeed';
import NearbyPlacesFinder from './components/NearbyPlacesFinder';
import { Search, ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';

function getVisiblePages(currentPage, totalPages) {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  const firstVisible = Math.max(2, Math.min(currentPage - 2, totalPages - 4));
  const lastVisible = Math.min(totalPages - 1, firstVisible + 4);
  const pages = [1];

  if (firstVisible > 2) pages.push('start-ellipsis');
  for (let page = firstVisible; page <= lastVisible; page += 1) {
    pages.push(page);
  }
  if (lastVisible < totalPages - 1) pages.push('end-ellipsis');
  pages.push(totalPages);
  return pages;
}

export default function App() {
  const {
    recipes,
    loading,
    allRecipesCount,
    currentPage,
    totalPages,
    pageSize,
    goToPage,
    searchQuery,
    setSearchQuery
  } = useRecipes();

  const { currentView, navigateToHome, navigateToProfile } = useProfile();
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen w-full overflow-x-hidden flex flex-col bg-[#EDF3F3] dark:bg-[#041A26] text-[#041A26] dark:text-white transition-colors duration-200">
      
      {/* Mobile Navigation Drawer */}
      <Sidebar mobileOpen={mobileSidebarOpen} onClose={() => setMobileSidebarOpen(false)} />

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0">

        {/* Top Navigation */}
        <Navbar onOpenSidebar={() => setMobileSidebarOpen(true)} />

        {/* Profile Completion Banner (shows on home if profile incomplete) */}
        {currentView === 'home' && <ProfileCompletionBanner />}

        {/* Conditionally Render Not Found, Dedicated Full Profile Page, OR Home Recipe Feed */}
        {currentView === 'not-found' ? (
          <main className="flex-grow flex items-center justify-center px-4 py-20">
            <div className="max-w-md w-full rounded-2xl border border-[#7B9DA5]/30 bg-white dark:bg-[#092433] p-8 text-center shadow-lg">
              <p className="text-xs font-extrabold uppercase tracking-widest text-[#EAA52C]">404 — Page Not Found</p>
              <h1 className="mt-2 text-2xl font-extrabold text-[#041A26] dark:text-white">
                This page doesn&apos;t exist
              </h1>
              <p className="mt-2 text-sm text-[#4A6B78] dark:text-[#C2D4D3]">
                The route you entered is not available in NutriNest. Return home or jump to your profile dashboard.
              </p>
              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => navigateToHome('/')}
                  className="rounded-xl bg-[#EAA52C] px-5 py-2.5 text-xs font-bold text-[#041A26] transition-opacity hover:opacity-90"
                >
                  Back to Home
                </button>
                <button
                  type="button"
                  onClick={() => navigateToProfile('profile')}
                  className="rounded-xl border border-[#7B9DA5]/40 px-5 py-2.5 text-xs font-bold text-[#041A26] dark:text-white transition-opacity hover:opacity-80"
                >
                  Open Profile
                </button>
              </div>
            </div>
          </main>
        ) : currentView === 'profile' ? (
          <main className="flex-grow">
            <ProfilePage />
          </main>
        ) : (
          <div className="relative flex-grow">
            {/* Blurred Restaurant Background Image for Home Page */}
            <div
              aria-hidden="true"
              className="fixed inset-0 pointer-events-none z-0 overflow-hidden"
            >
              <div
                className="absolute inset-0 bg-cover bg-center bg-no-repeat blur-md scale-105"
                style={{
                  backgroundImage:
                    "url('https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1800&q=80')",
                }}
              />
              <div className="absolute inset-0 bg-[#EDF3F3]/82 dark:bg-[#041A26]/82 backdrop-blur-sm transition-colors duration-200" />
            </div>

            <div className="relative z-10">
              {/* Hero with Global Search and Popular Dishes */}
              <Hero />

              {/* Seamless Top Transition Bridge: Hero (#041A26) -> Blurred Restaurant Backdrop */}
              <div
                aria-hidden="true"
                className="h-12 sm:h-16 w-full bg-gradient-to-b from-[#041A26] via-[#041A26]/45 to-transparent pointer-events-none"
              />

              {/* Main Content Area */}
              <main id="recipe-catalog" className="flex-grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full -mt-4 sm:-mt-6">
            
            {/* Dynamic Personalized Feed (Shows when user has set food/fitness preferences) */}
            <PersonalizedFeed />

            {/* Categories and Filters */}
            <CategoryFilter />

            {/* Nearby Places Availability Finder when user searches for a dish */}
            {searchQuery && searchQuery.trim().length > 0 && (
              <NearbyPlacesFinder dishName={searchQuery.trim()} compact />
            )}

            {/* Loading Skeleton */}
            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5 py-4">
                {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
                  <div key={i} className="rounded-2xl overflow-hidden border border-[#C2D4D3] dark:border-[#7B9DA5] bg-white dark:bg-[#092433] animate-pulse">
                    <div className="aspect-[16/10] bg-neutral-200 dark:bg-neutral-800" />
                    <div className="p-4 space-y-2.5">
                      <div className="h-3 bg-neutral-200 dark:bg-neutral-800 rounded w-1/3" />
                      <div className="h-5 bg-neutral-200 dark:bg-neutral-800 rounded w-4/5" />
                      <div className="h-3 bg-neutral-200 dark:bg-neutral-800 rounded w-2/3" />
                    </div>
                  </div>
                ))}
              </div>
            ) : recipes.length === 0 ? (
              /* Empty Search Results State */
              <div className="text-center py-16 sm:py-24 max-w-md mx-auto space-y-3 sm:space-y-4 px-4">
                <div className="w-16 h-16 rounded-2xl bg-[#C2D4D3] dark:bg-[#092433] border border-[#C2D4D3] dark:border-[#7B9DA5] text-[#7B9DA5] dark:text-[#EAA52C] flex items-center justify-center mx-auto shadow-sm">
                  <Search className="w-8 h-8 stroke-[1.5]" />
                </div>
                <h3 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-neutral-900 dark:text-white">
                  No recipes found for "{searchQuery}"
                </h3>
                <p className="text-neutral-500 dark:text-neutral-400 text-xs sm:text-sm leading-relaxed">
                  Try searching for popular dishes like "Paneer Butter Masala", "Pizza", "Biryani", "Dhokla", or "Pasta"!
                </p>
                <button
                  onClick={() => setSearchQuery('')}
                  className="px-6 py-2.5 rounded-xl font-bold text-xs text-white transition-all active:scale-95 shadow-sm bg-[#EAA52C] hover:bg-[#7B9DA5] dark:bg-[#EAA52C] dark:hover:bg-[#EAA52C]"
                >
                  Show All Recipes
                </button>
              </div>
            ) : (
              /* Recipes Grid */
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5 items-stretch">
                {recipes.map((recipe) => (
                  <RecipeCard key={recipe.id} recipe={recipe} />
                ))}
              </div>
            )}

            {/* Pagination */}
            {!loading && recipes.length > 0 && (
              <div className="flex flex-col items-center gap-3 sm:gap-5 py-10 sm:py-14">
                <p className="text-xs sm:text-sm text-neutral-500 dark:text-neutral-400 font-mono text-center">
                  Showing <span className="text-[#041A26] dark:text-white font-bold">{((currentPage - 1) * pageSize + 1).toLocaleString()}</span>–<span className="text-[#041A26] dark:text-white font-bold">{Math.min(currentPage * pageSize, allRecipesCount).toLocaleString()}</span> of <span className="text-[#7B9DA5] dark:text-[#EAA52C] font-bold">{allRecipesCount.toLocaleString()}</span> recipes
                </p>
                
                {totalPages > 1 && (
                  <nav aria-label="Recipe pagination" className="w-full flex items-center justify-center">
                    
                    {/* Mobile Compact Pagination (< 640px) */}
                    <div className="flex sm:hidden items-center justify-center gap-3 w-full max-w-xs">
                      <button
                        type="button"
                        onClick={() => goToPage(currentPage - 1)}
                        disabled={currentPage === 1 || loading}
                        className="flex-1 flex items-center justify-center gap-1 px-3 py-2.5 rounded-xl border border-[#C2D4D3] dark:border-[#7B9DA5] bg-white dark:bg-[#092433] text-xs font-semibold text-[#041A26] dark:text-white transition-colors disabled:opacity-30 disabled:pointer-events-none"
                      >
                        <ChevronLeft className="w-4 h-4" />
                        <span>Prev</span>
                      </button>

                      <span className="px-3 py-2 rounded-xl border border-[#C2D4D3] dark:border-[#7B9DA5] text-xs font-mono font-bold text-[#7B9DA5] dark:text-[#EAA52C] bg-[#C2D4D3] dark:bg-[#092433] shrink-0">
                        {currentPage} / {totalPages}
                      </span>

                      <button
                        type="button"
                        onClick={() => goToPage(currentPage + 1)}
                        disabled={currentPage === totalPages || loading}
                        className="flex-1 flex items-center justify-center gap-1 px-3 py-2.5 rounded-xl border border-[#C2D4D3] dark:border-[#7B9DA5] bg-white dark:bg-[#092433] text-xs font-semibold text-[#041A26] dark:text-white transition-colors disabled:opacity-30 disabled:pointer-events-none"
                      >
                        <span>Next</span>
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Desktop Full Numbered Pagination (>= 640px) */}
                    <div className="hidden sm:flex flex-wrap items-center justify-center gap-2">
                      <button
                        type="button"
                        onClick={() => goToPage(currentPage - 1)}
                        disabled={currentPage === 1 || loading}
                        className="flex items-center gap-1 px-3.5 py-2 rounded-xl border border-neutral-200 dark:border-white/10 bg-white dark:bg-[#1F1F1F] hover:bg-neutral-100 dark:hover:bg-white/[0.08] text-xs font-semibold text-neutral-700 dark:text-neutral-300 transition-all disabled:opacity-30 active:scale-95"
                      >
                        <ChevronLeft className="w-4 h-4" />
                        <span>Prev</span>
                      </button>

                      {getVisiblePages(currentPage, totalPages).map((page) => (
                        typeof page === 'number' ? (
                          <button
                            key={page}
                            type="button"
                            onClick={() => goToPage(page)}
                            disabled={loading}
                            aria-label={`Go to page ${page}`}
                            aria-current={currentPage === page ? 'page' : undefined}
                            className={`min-w-10 h-10 px-3 rounded-xl border text-xs sm:text-sm font-mono font-bold transition-all disabled:cursor-wait active:scale-95 ${
                              currentPage === page
                                ? 'bg-[#EAA52C] text-[#041A26] border-transparent shadow-sm scale-105'
                                : 'border-[#C2D4D3] dark:border-[#7B9DA5] bg-white dark:bg-[#092433] hover:bg-[#C2D4D3] dark:hover:bg-[#2E1B12] text-[#041A26] dark:text-white'
                            }`}
                          >
                            {page}
                          </button>
                        ) : (
                          <span key={page} aria-hidden="true" className="px-1 text-neutral-400 font-mono">
                            …
                          </span>
                        )
                      ))}

                      <button
                        type="button"
                        onClick={() => goToPage(currentPage + 1)}
                        disabled={currentPage === totalPages || loading}
                        className="flex items-center gap-1 px-3.5 py-2 rounded-xl border border-neutral-200 dark:border-white/10 bg-white dark:bg-[#1F1F1F] hover:bg-neutral-100 dark:hover:bg-white/[0.08] text-xs font-semibold text-neutral-700 dark:text-neutral-300 transition-all disabled:opacity-30 active:scale-95"
                      >
                        <span>Next</span>
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>

                  </nav>
                )}
              </div>
            )}

          </main>

              {/* Seamless Bottom Transition Bridge: Blurred Restaurant Backdrop -> Footer (#041A26) */}
              <div
                aria-hidden="true"
                className="h-16 sm:h-24 w-full bg-gradient-to-b from-transparent via-[#041A26]/65 to-[#041A26] pointer-events-none"
              />
            </div>
          </div>
        )}

      {/* Full Recipe Details Modal */}
      <RecipeDetailModal />

      {/* Saved Favorites Drawer/Modal */}
      <FavoritesModal />

      {/* Authentication Modal */}
      <AuthModal />

      {/* Footer */}
      <Footer />

      </div>
    </div>
  );
}
