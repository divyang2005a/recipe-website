import React, { useState, useEffect } from 'react';
import { Heart, ArrowRight, Clock, Star } from 'lucide-react';
import { useRecipes } from '../context/RecipeContext';
import { culinaryImageService } from '../services/culinaryImageService';

export default function RecipeCard({ recipe }) {
  const { setSelectedRecipe, isFavorite, toggleFavorite } = useRecipes();
  const favorited = isFavorite(recipe.id);

  const getResolvedImage = () => {
    const title = (recipe?.title || '').toLowerCase();
    const isThepla = title.includes('thepla');
    const isPoha = title.includes('poha');
    const hasEggImage = (recipe?.image_url || '').includes('photo-1525351484163');

    if ((isThepla || isPoha || hasEggImage) && recipe?.dietary !== 'Non-Vegetarian') {
      return culinaryImageService.getRealisticFoodImage(
        recipe.title,
        recipe.category,
        recipe.cuisine
      );
    }

    return (
      recipe.image_url ||
      culinaryImageService.getRealisticFoodImage(
        recipe.title,
        recipe.category,
        recipe.cuisine
      )
    );
  };

  const [imgSrc, setImgSrc] = useState(getResolvedImage());

  useEffect(() => {
    let isMounted = true;
    const initial = getResolvedImage();
    setImgSrc(initial);

    if (recipe?.title) {
      culinaryImageService.searchDishPhoto(recipe.title).then((liveUrl) => {
        if (isMounted && liveUrl && liveUrl !== initial) {
          setImgSrc(liveUrl);
        }
      });
    }

    return () => {
      isMounted = false;
    };
  }, [recipe.id, recipe.image_url, recipe.title]);

  const handleImageError = () => {
    const fallback = culinaryImageService.getRealisticFoodImage(
      recipe.title,
      recipe.category,
      recipe.cuisine,
      true
    );
    if (imgSrc !== fallback) {
      setImgSrc(fallback);
    }
  };

  const handleCardClick = () => {
    setSelectedRecipe(recipe);
  };

  const cookingTime = (recipe.prep_time || 0) + (recipe.cook_time || 20);

  return (
    <article
      onClick={handleCardClick}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleCardClick();
        }
      }}
      role="button"
      tabIndex={0}
      aria-label={`View ${recipe.title} recipe`}
      className="
        group relative flex flex-col h-full overflow-hidden
        rounded-2xl
        bg-white/75 dark:bg-[#092433]/70
        backdrop-blur-md
        border border-white/60 dark:border-[#C2D4D3]/15
        shadow-[0_8px_28px_rgba(42,20,18,0.12)] dark:shadow-[0_10px_30px_rgba(0,0,0,0.45)]
        hover:bg-white/88 dark:hover:bg-[#092433]/80
        hover:border-[#EAA52C]/60 dark:hover:border-[#EAA52C]/50
        hover:-translate-y-1
        transition-all duration-300 ease-out
        cursor-pointer
        focus:outline-none focus-visible:ring-2 focus-visible:ring-[#EAA52C]
      "
    >
      {/* Compact 16:10 Food Image */}
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#C2D4D3]/40 dark:bg-[#092433] shrink-0">
        <img
          src={imgSrc}
          alt={recipe.title}
          loading="lazy"
          onError={handleImageError}
          className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.05]"
        />

        <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-black/10 pointer-events-none" />

        {/* Favorite button */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            toggleFavorite(recipe.id);
          }}
          aria-label={favorited ? 'Remove from favorites' : 'Save recipe'}
          aria-pressed={favorited}
          className="
            absolute top-2.5 right-2.5
            w-8 h-8 rounded-full
            flex items-center justify-center
            bg-[#092433]
            border border-[#C2D4D3]/30
            text-white
            hover:bg-[#EAA52C] hover:border-[#EAA52C]
            transition-all duration-200 active:scale-90
          "
        >
          <Heart
            size={15}
            className={favorited ? 'fill-[#EAA52C] text-[#EAA52C]' : ''}
          />
        </button>

        {/* Cooking time */}
        <div className="
          absolute bottom-2.5 left-2.5
          flex items-center gap-1
          rounded-full px-2.5 py-1
          bg-black/55 backdrop-blur-md
          text-white text-[11px] font-medium
        ">
          <Clock size={12} className="text-[#EAA52C]" />
          <span>{cookingTime} min</span>
        </div>
      </div>

      {/* Uniformly Aligned Card Content */}
      <div className="flex flex-1 items-center justify-between gap-3 p-3.5 sm:p-4">
        <div className="min-w-0 flex-1 flex flex-col justify-center">
          <div className="flex items-center gap-2 mb-1">
            {recipe.category && (
              <span className="text-[10px] uppercase tracking-[0.14em] font-semibold text-[#EAA52C] dark:text-[#EAA52C] truncate">
                {recipe.category}
              </span>
            )}
            {Number(recipe.rating) > 0 && (
              <span className="flex items-center gap-1 text-[11px] font-medium text-[#274A59] dark:text-[#C2D4D3] shrink-0">
                <Star size={11} className="fill-[#EAA52C] text-[#EAA52C]" />
                {recipe.rating}
              </span>
            )}
          </div>

          <h3 className="
            text-base sm:text-[17px]
            font-semibold tracking-tight
            text-[#041A26] dark:text-white
            leading-snug line-clamp-1
            group-hover:text-[#EAA52C] dark:group-hover:text-[#EAA52C]
            transition-colors duration-200
          ">
            {recipe.title}
          </h3>

          <p className="mt-1 text-xs font-medium text-[#1A3544] dark:text-[#C2D4D3] leading-snug line-clamp-1">
            {recipe.description || 'Made with fresh ingredients and delicious flavours.'}
          </p>
        </div>

        {/* Compact Action Arrow Button */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setSelectedRecipe(recipe);
          }}
          aria-label={`Open ${recipe.title}`}
          className="
            shrink-0
            w-9 h-9 sm:w-10 sm:h-10
            rounded-full
            flex items-center justify-center
            bg-[#EAA52C] hover:bg-[#7B9DA5]
            text-white
            shadow-sm
            group-hover:scale-105 group-hover:-rotate-12
            transition-all duration-200 active:scale-95
          "
        >
          <ArrowRight size={17} strokeWidth={2.2} />
        </button>
      </div>
    </article>
  );
}
