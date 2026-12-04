
import React, { useState, useEffect } from 'react';
import { Sprout, ChefHat, Heart, Search, X } from 'lucide-react';
import { useRecipes } from '../context/RecipeContext';
import { useProfile } from '../context/ProfileContext';

const HERO_DISHES = [
  {
    img: 'https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?auto=format&fit=crop&w=1600&q=90',
    alt: 'Fresh spaghetti pasta with tomatoes and basil',
    query: 'Pasta',
  },
  {
    img: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=1600&q=90',
    alt: 'Fresh healthy salad bowl',
    query: 'Salad',
  },
  {
    img: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=1600&q=90',
    alt: 'Delicious aromatic biryani',
    query: 'Biryani',
  },
];

export default function Hero() {
  const {
    searchQuery,
    setSearchQuery,
    toggleHealthyOnly,
    setIsFavoritesModalOpen,
  } = useRecipes();

  const { navigateToProfile } = useProfile();

  const [q, setQ] = useState(searchQuery);
  const [activeSlide, setActiveSlide] = useState(0);

  useEffect(() => {
    setQ(searchQuery);
  }, [searchQuery]);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % HERO_DISHES.length);
    }, 6000);

    return () => clearInterval(timer);
  }, []);

  const scrollToCatalog = () => {
    document
      .getElementById('recipe-catalog')
      ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setSearchQuery(q);
    scrollToCatalog();
  };

  const pillars = [
    {
      icon: Sprout,
      label: 'Fresh',
      subLabel: 'Ingredients',
      onClick: () => {
        toggleHealthyOnly();
        scrollToCatalog();
      },
    },
    {
      icon: ChefHat,
      label: 'Expert',
      subLabel: 'Chefs',
      onClick: () => navigateToProfile('planner'),
    },
    {
      icon: Heart,
      label: 'Made',
      subLabel: 'with Love',
      onClick: () => setIsFavoritesModalOpen(true),
    },
  ];

  return (
    <section className="relative isolate w-full overflow-hidden bg-[#041A26] text-[#EDF3F3]">

      {/* Background food image */}
      <div className="absolute inset-0 z-[-2]">
        {HERO_DISHES.map((dish, idx) => (
          <img
            key={dish.query}
            src={dish.img}
            alt={dish.alt}
            loading={idx === 0 ? 'eager' : 'lazy'}
            onClick={() => {
              setQ(dish.query);
              setSearchQuery(dish.query);
              scrollToCatalog();
            }}
            className={`absolute right-0 top-0 h-full w-full lg:w-[67%] object-cover object-center transition-opacity duration-1000 cursor-pointer ${idx === activeSlide ? 'opacity-100' : 'opacity-0'
              }`}
          />
        ))}
      </div>

      {/* Dark overlays for readable text and cinematic blending */}
      <div className="absolute inset-0 z-[-1] bg-gradient-to-r from-[#041A26] via-[#041A26]/95 via-35% to-[#041A26]/10" />

      <div className="absolute inset-0 z-[-1] bg-gradient-to-t from-[#041A26] via-transparent to-[#041A26]/20" />

      {/* Main hero content */}
      <div className="relative mx-auto flex min-h-[600px] max-w-[1440px] items-center px-6 py-20 sm:px-10 lg:min-h-[620px] lg:py-24 lg:px-12 xl:px-16">

        <div className="w-full max-w-[570px]">

          {/* Eyebrow */}
          <div className="mb-5 flex items-center justify-center gap-3 lg:justify-start">
            <span className="h-px w-8 bg-[#EAA52C]" />
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#E6B52F] sm:text-sm">
              Good Food, Good Mood
            </p>
          </div>

          {/* Main heading */}
          <h1 className="font-display text-center text-[42px] font-bold leading-[1.08] tracking-tight text-[#EDF3F3] sm:text-5xl lg:text-left lg:text-[64px] xl:text-[70px]">
            Delicious
            <span className="block">Food: Made</span>

            <span className="block">
              with{' '}
              <span
                className="inline-block font-normal text-[#E6B52F]"
                style={{ fontFamily: "'Dancing Script', cursive" }}
              >
                Love
                <Heart
                  className="ml-1 inline-block h-8 w-8 stroke-[1.5] sm:h-10 sm:w-10"
                />
              </span>
            </span>
          </h1>

          {/* Description */}
          <p className="mx-auto mt-6 max-w-[390px] text-center text-sm leading-7 text-[#EDF3F3]/75 sm:text-base lg:mx-0 lg:text-left">
            Fresh ingredients, unique flavors and an unforgettable experience.
          </p>

          {/* CTA */}
          <div className="mt-7 flex flex-col items-center gap-4 sm:flex-row lg:justify-start">

            <button
              type="button"
              onClick={scrollToCatalog}
              className="group flex min-h-[48px] w-full items-center justify-center gap-3 rounded-md bg-[#E6B52F] px-8 py-3 text-sm font-bold text-[#21130D] shadow-lg transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#EAA52C] hover:shadow-xl sm:w-auto"
            >
              View Menu
              <span className="text-lg transition-transform duration-300 group-hover:translate-x-1">
                →
              </span>
            </button>

            {/* Recipe search */}
            <form
              onSubmit={handleSearchSubmit}
              className="w-full sm:w-[260px]"
            >
              <label htmlFor="hero-menu-search" className="sr-only">
                Search recipes
              </label>

              <div className="flex h-12 items-center rounded-md border border-[#C2D4D3]/25 bg-[#092433]/65 px-3 backdrop-blur-sm transition-colors focus-within:border-[#EAA52C]">

                <Search className="mr-2 h-4 w-4 shrink-0 text-[#EAA52C]" />

                <input
                  id="hero-menu-search"
                  type="text"
                  value={q}
                  onChange={(e) => {
                    setQ(e.target.value);
                    if (!e.target.value) setSearchQuery('');
                  }}
                  placeholder="Search recipes..."
                  className="min-w-0 flex-1 bg-transparent text-sm text-[#EDF3F3] outline-none placeholder:text-[#C2D4D3]/50"
                />

                {q && (
                  <button
                    type="button"
                    onClick={() => {
                      setQ('');
                      setSearchQuery('');
                    }}
                    aria-label="Clear search"
                    className="ml-2 text-[#C2D4D3]/70 transition-colors hover:text-white"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>
            </form>
          </div>

          {/* Feature pillars */}
          <div className="mt-8 sm:mt-10 grid grid-cols-3 gap-2 sm:flex sm:flex-wrap sm:items-center sm:justify-center sm:gap-x-7 sm:gap-y-5 lg:justify-start lg:gap-x-9">

            {pillars.map(({ icon: Icon, label, subLabel, onClick }) => (
              <button
                key={label}
                type="button"
                onClick={onClick}
                className="group flex flex-col sm:flex-row items-center gap-1.5 sm:gap-3 text-center sm:text-left"
              >
                <span className="flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-full border border-[#C2D4D3]/50 text-[#C2D4D3] transition-all duration-300 group-hover:border-[#E6B52F] group-hover:bg-[#E6B52F] group-hover:text-[#041A26]">
                  <Icon className="h-4 w-4 sm:h-[18px] sm:w-[18px] stroke-[1.7]" />
                </span>

                <span className="text-[11px] sm:text-xs leading-tight sm:leading-[1.5] text-[#EDF3F3]/90">
                  <span className="block font-medium">{label}</span>
                  <span className="block">{subLabel}</span>
                </span>
              </button>
            ))}

          </div>
        </div>

        {/* Slide indicators */}
        <div className="absolute bottom-3 right-4 sm:bottom-5 sm:right-8 flex items-center gap-2 lg:bottom-8 lg:right-12">
          {HERO_DISHES.map((dish, idx) => (
            <button
              key={dish.query}
              type="button"
              onClick={() => setActiveSlide(idx)}
              aria-label={`Show ${dish.query}`}
              aria-current={idx === activeSlide ? 'true' : undefined}
              className={`h-1.5 rounded-full transition-all duration-300 ${idx === activeSlide
                  ? 'w-8 bg-[#E6B52F]'
                  : 'w-2 bg-[#EDF3F3]/40 hover:bg-[#EDF3F3]/80'
                }`}
            />
          ))}
        </div>

      </div>
    </section>
  );
}
