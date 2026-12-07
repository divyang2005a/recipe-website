
import React from 'react';
import {
  Heart,
  Instagram,
  Facebook,
  Youtube,
  Mail,
  MapPin,
  Phone,
  ArrowUpRight,
  ChefHat,
  Utensils,
  BookOpen,
} from 'lucide-react';
import { useRecipes } from '../context/RecipeContext';
import { useProfile } from '../context/ProfileContext';

export default function Footer() {
  const { allRecipesCount, setIsFavoritesModalOpen } = useRecipes();
  const { navigateToHome, navigateToProfile } = useProfile();

  const currentYear = new Date().getFullYear();

  const scrollToRecipes = () => {
    navigateToHome();
    setTimeout(() => {
      const el = document.getElementById('recipe-catalog');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  const footerLinks = [
    {
      title: 'Explore',
      links: [
        { label: 'Home', onClick: () => navigateToHome('/') },
        { label: 'Discover Recipes', onClick: scrollToRecipes },
        { label: 'Nutrition', onClick: () => navigateToProfile('diary') },
        { label: 'Fitness & Workouts', onClick: () => navigateToProfile('workout') },
      ],
    },
    {
      title: 'Your Kitchen',
      links: [
        { label: 'AI Chef Assistant', onClick: () => navigateToProfile('scanner') },
        { label: 'Meal Planner', onClick: () => navigateToProfile('planner') },
        { label: 'Saved Recipes', onClick: () => setIsFavoritesModalOpen(true) },
        { label: 'My Profile', onClick: () => navigateToProfile('profile') },
      ],
    },
    {
      title: 'Information',
      links: [
        { label: 'About NutriNest', onClick: () => navigateToHome('/') },
        { label: 'Contact Us', href: 'mailto:hello@nutrinest.com' },
        { label: 'Privacy Policy', onClick: () => navigateToProfile('settings') },
        { label: 'Terms & Conditions', onClick: () => navigateToProfile('settings') },
      ],
    },
  ];

  return (
    <footer className="relative z-10 mt-0 overflow-hidden bg-[#041A26]/82 backdrop-blur-2xl backdrop-saturate-150 border-t border-[#C2D4D3]/15 text-[#EDF3F3] shadow-[0_-8px_32px_rgba(0,0,0,0.35)]">

      {/* Subtle Rustic Tomato ambient gradient */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#092433]/35 via-transparent to-[#03121B]/70" />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#EAA52C]/10 via-transparent to-[#EAA52C]/10" />

      <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8 lg:px-10">

        {/* Main Footer */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-10 lg:gap-12 pt-20 pb-14">

          {/* Brand */}
          <div className="lg:col-span-2 space-y-5">
            <button type="button" onClick={() => navigateToHome('/')} className="inline-flex items-center gap-3 group text-left">
              <div className="w-12 h-12 flex items-center justify-center bg-[#EAA52C] text-[#EDF3F3]">
                <ChefHat size={25} />
              </div>

              <span className="font-serif text-3xl font-bold tracking-tight">
                Nutri<span className="text-[#EAA52C]">Nest</span>
              </span>
            </button>

            <p className="max-w-sm text-sm leading-7 text-[#C2D4D3]/85">
              Eat smart. Live better. Discover delicious recipes, build
              healthier habits and make every meal a little more special.
            </p>

            <div className="flex items-center gap-2 text-sm text-[#C2D4D3]">
              <Utensils size={16} className="text-[#EAA52C]" />
              <span>
                {allRecipesCount > 0
                  ? `${allRecipesCount.toLocaleString()}+ recipes to explore`
                  : 'Discover recipes from around the world'}
              </span>
            </div>
          </div>

          {/* Dynamic Link Columns */}
          {footerLinks.map((section) => (
            <div key={section.title}>
              <h3 className="text-sm font-bold uppercase tracking-[0.18em] text-[#EAA52C] mb-6">
                {section.title}
              </h3>

              <ul className="space-y-4">
                {section.links.map((link) => (
                  <li key={link.label}>
                    {link.href ? (
                      <a
                        href={link.href}
                        className="group inline-flex items-center gap-2 text-sm text-[#EDF3F3]/80 hover:text-[#EAA52C] transition-colors duration-200"
                      >
                        <span>{link.label}</span>
                        <ArrowUpRight
                          size={13}
                          className="opacity-0 -translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all"
                        />
                      </a>
                    ) : (
                      <button
                        type="button"
                        onClick={link.onClick}
                        className="group inline-flex items-center gap-2 text-sm text-[#EDF3F3]/80 hover:text-[#EAA52C] transition-colors duration-200 text-left"
                      >
                        <span>{link.label}</span>
                        <ArrowUpRight
                          size={13}
                          className="opacity-0 -translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all"
                        />
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Contact and Social Row */}
        <div className="border-t border-[#C2D4D3]/20 py-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-7">

          {/* Contact */}
          <div className="flex flex-col sm:flex-row gap-5 sm:gap-8">
            <a
              href="mailto:hello@nutrinest.com"
              className="flex items-center gap-3 text-sm text-[#C2D4D3]/85 hover:text-[#EAA52C] transition-colors"
            >
              <Mail size={17} className="text-[#EAA52C]" />
              hello@nutrinest.com
            </a>

            <div className="flex items-center gap-3 text-sm text-[#C2D4D3]/85">
              <MapPin size={17} className="text-[#EAA52C]" />
              Made for food lovers everywhere
            </div>
          </div>

          {/* Social Media */}
          <div className="flex items-center gap-3">
            <a
              href="#instagram"
              aria-label="Instagram"
              className="w-10 h-10 border border-[#C2D4D3]/30 flex items-center justify-center hover:bg-[#EAA52C] hover:border-[#EAA52C] transition-all"
            >
              <Instagram size={17} />
            </a>

            <a
              href="#facebook"
              aria-label="Facebook"
              className="w-10 h-10 border border-[#C2D4D3]/30 flex items-center justify-center hover:bg-[#EAA52C] hover:border-[#EAA52C] transition-all"
            >
              <Facebook size={17} />
            </a>

            <a
              href="#youtube"
              aria-label="YouTube"
              className="w-10 h-10 border border-[#C2D4D3]/30 flex items-center justify-center hover:bg-[#EAA52C] hover:border-[#EAA52C] transition-all"
            >
              <Youtube size={17} />
            </a>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-[#C2D4D3]/20 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">

          <button type="button" onClick={() => navigateToHome('/')} className="font-serif text-2xl font-bold">
            Nutri<span className="text-[#EAA52C]">Nest</span>
          </button>

          <p className="text-xs text-[#C2D4D3]/65">
            © {currentYear} NutriNest. All rights reserved.
          </p>

          <div className="flex items-center gap-2 text-xs text-[#C2D4D3]/80">
            <span>Crafted with love for food</span>
            <Heart size={14} className="text-[#EAA52C] fill-current" />
          </div>
        </div>
      </div>
    </footer>
  );
}
