import React from 'react';
import {
  Home, UtensilsCrossed, Sparkles, Droplets, Dumbbell, Calendar,
  ShoppingBag, Users, Bell, User, Settings, Heart, Flame, X
} from 'lucide-react';
import { useProfile } from '../context/ProfileContext';
import { useRecipes } from '../context/RecipeContext';

export default function Sidebar({ mobileOpen, onClose }) {
  const { currentView, activeProfileTab, navigateToHome, navigateToProfile } = useProfile();
  const { favorites, setIsFavoritesModalOpen, openRandomRecipe } = useRecipes();

  const handleNav = (action) => {
    action();
    if (onClose) onClose();
  };

  const isHomeActive = currentView === 'home';

  const navItems = [
    {
      id: 'home',
      label: 'Home',
      icon: Home,
      active: isHomeActive,
      onClick: () => navigateToHome(),
    },
    {
      id: 'recipes',
      label: 'Recipes',
      icon: UtensilsCrossed,
      active: false,
      onClick: () => {
        navigateToHome();
        setTimeout(() => {
          const el = document.getElementById('recipe-catalog');
          if (el) el.scrollIntoView({ behavior: 'smooth' });
        }, 80);
      },
    },
    {
      id: 'ai-chef',
      label: 'AI Chef',
      icon: Sparkles,
      active: currentView === 'profile' && activeProfileTab === 'scanner',
      onClick: () => navigateToProfile('scanner'),
    },
    {
      id: 'nutrition',
      label: 'Nutrition',
      icon: Droplets,
      active: currentView === 'profile' && activeProfileTab === 'diary',
      onClick: () => navigateToProfile('diary'),
    },
    {
      id: 'workouts',
      label: 'Workouts',
      icon: Dumbbell,
      active: currentView === 'profile' && activeProfileTab === 'workout',
      onClick: () => navigateToProfile('workout'),
    },
    {
      id: 'planner',
      label: 'Meal Planner',
      icon: Calendar,
      active: currentView === 'profile' && activeProfileTab === 'planner',
      onClick: () => navigateToProfile('planner'),
    },
    {
      id: 'pantry',
      label: 'Pantry & Grocery',
      icon: ShoppingBag,
      active: currentView === 'profile' && activeProfileTab === 'grocery',
      onClick: () => navigateToProfile('grocery'),
    },
    {
      id: 'community',
      label: 'Community',
      icon: Users,
      active: currentView === 'profile' && activeProfileTab === 'community',
      onClick: () => navigateToProfile('community'),
    },
    {
      id: 'notifications',
      label: 'Notifications',
      icon: Bell,
      active: currentView === 'profile' && activeProfileTab === 'notifications',
      onClick: () => navigateToProfile('notifications'),
    },
    {
      id: 'profile',
      label: 'Profile',
      icon: User,
      active: currentView === 'profile' && activeProfileTab === 'profile',
      onClick: () => navigateToProfile('profile'),
    },
    {
      id: 'settings',
      label: 'Settings',
      icon: Settings,
      active: currentView === 'profile' && activeProfileTab === 'settings',
      onClick: () => navigateToProfile('settings'),
    },
  ];

  const sidebarContent = (
    <div className="flex flex-col h-full justify-between py-5 px-3.5 bg-[#EDF3F3] dark:bg-[#041A26] border-r border-[#C2D4D3] dark:border-[#7B9DA5] select-none">
      <div className="space-y-5">
        {/* Brand Header */}
        <div className="flex items-center justify-between px-2">
          <button
            type="button"
            onClick={() => handleNav(navigateToHome)}
            className="flex items-center gap-2.5 text-left group"
          >
            <div className="w-9 h-9 rounded-xl bg-[#EAA52C] dark:bg-[#EAA52C] flex items-center justify-center text-white shadow-sm shrink-0">
              <Flame className="w-5 h-5 fill-current" />
            </div>
            <div>
              <span className="font-serif text-lg font-bold tracking-tight text-[#041A26] dark:text-white block leading-none">
                Nutri<span className="text-[#7B9DA5] dark:text-[#EAA52C]">Nest</span>
              </span>
              <span className="text-[10px] text-[#274A59] dark:text-[#C2D4D3] block mt-0.5">
                Eat Smart. Live Better.
              </span>
            </div>
          </button>

          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="lg:hidden p-1.5 rounded-lg text-[#274A59] hover:text-[#041A26] dark:text-[#C2D4D3] dark:hover:text-[#EDF3F3] hover:bg-[#C2D4D3] dark:hover:bg-[#092433]"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Navigation Links */}
        <nav className="space-y-1 overflow-y-auto max-h-[calc(100vh-230px)] no-scrollbar">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.onClick)}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium transition-colors text-left ${
                  item.active
                    ? 'bg-[#EAA52C] text-[#041A26] font-semibold shadow-sm'
                    : 'text-[#274A59] dark:text-[#C2D4D3] hover:bg-[#C2D4D3] dark:hover:bg-[#092433] hover:text-[#041A26] dark:hover:text-[#EDF3F3]'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom Saved Library & Quick Surprise Card */}
      <div className="p-3.5 rounded-2xl bg-[#C2D4D3] dark:bg-[#092433] border border-[#C2D4D3] dark:border-[#7B9DA5] space-y-2.5 mt-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Heart className="w-4 h-4 text-[#7B9DA5] dark:text-[#EAA52C] fill-current" />
            <span className="text-xs font-semibold text-[#041A26] dark:text-white">Saved Library</span>
          </div>
          <span className="text-[11px] font-mono font-bold text-[#7B9DA5] dark:text-[#EAA52C]">
            {favorites?.length || 0}
          </span>
        </div>
        <p className="text-[11px] text-[#274A59] dark:text-[#C2D4D3] leading-snug">
          Quickly jump to your bookmarked recipes or try a surprise dish.
        </p>
        <div className="flex gap-1.5">
          <button
            type="button"
            onClick={() => handleNav(() => setIsFavoritesModalOpen(true))}
            className="flex-1 py-1.5 px-2.5 rounded-xl bg-[#EAA52C] hover:bg-[#7B9DA5] dark:bg-[#EAA52C] dark:hover:bg-[#EAA52C] text-[#041A26] text-[11px] font-semibold transition-colors"
          >
            View Saved
          </button>
          <button
            type="button"
            onClick={() => handleNav(openRandomRecipe)}
            className="py-1.5 px-2.5 rounded-xl bg-white dark:bg-[#2E1B12] border border-[#C2D4D3] dark:border-[#7B9DA5] text-[#041A26] dark:text-white text-[11px] font-semibold hover:border-[#7B9DA5] transition-colors"
            title="Surprise Recipe"
          >
            Surprise
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile Slide-Over Drawer (desktop nav is in top Navbar) */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden bg-[#092433]/50 dark:bg-black/70 backdrop-blur-sm flex"
          onClick={onClose}
        >
          <div className="w-64 h-full shadow-2xl" onClick={(e) => e.stopPropagation()}>
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
}

