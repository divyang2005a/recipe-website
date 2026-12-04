import React, { useState, useEffect } from 'react';
import { X, Sparkles, ChevronRight } from 'lucide-react';
import { useProfile } from '../context/ProfileContext';
import { useAuth } from '../context/AuthContext';

export default function ProfileCompletionBanner() {
  const { user } = useAuth();
  const { loading, openProfileModal, profileCompletion, missingFields } = useProfile();
  const [dismissed, setDismissed] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!user || loading) return;
    if (profileCompletion < 100 && !dismissed) {
      const t = setTimeout(() => setVisible(true), 1000);
      return () => clearTimeout(t);
    } else {
      setVisible(false);
    }
  }, [user, loading, profileCompletion, dismissed]);

  if (!user || profileCompletion >= 100 || dismissed) return null;

  return (
    <div
      className={`w-full z-30 transition-all duration-500 ease-out ${
        visible ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-3 pointer-events-none'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-2 sm:pt-3">
        <div className="relative overflow-hidden rounded-xl sm:rounded-2xl border border-[#C2D4D3] dark:border-[#7B9DA5] bg-[#C2D4D3] dark:bg-[#092433] text-[#041A26] dark:text-white shadow-sm">
          
          <div className="relative flex flex-col sm:flex-row sm:items-center gap-2.5 sm:gap-4 px-3 sm:px-4 py-3 pr-9 sm:pr-10">
            <div className="flex items-center gap-2.5 min-w-0 flex-1">
              {/* Icon */}
              <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-white dark:bg-[#2E1B12] border border-[#C2D4D3] dark:border-[#7B9DA5] flex items-center justify-center shrink-0">
                <Sparkles className="w-4 h-4 text-[#041A26] dark:text-[#EAA52C]" />
              </div>

              {/* Text */}
              <div className="flex-1 min-w-0">
                <p className="text-xs sm:text-sm font-semibold leading-tight truncate">
                  Complete your Food Profile for personalized recipes
                </p>
                <p className="text-[11px] sm:text-xs text-[#274A59] dark:text-[#C2D4D3] mt-0.5 leading-tight truncate">
                  <span className="font-semibold text-[#041A26] dark:text-[#EAA52C]">{missingFields.length} left:</span>{' '}
                  {missingFields.join(' · ')}
                </p>
              </div>
            </div>

            {/* Progress ring + CTA */}
            <div className="flex items-center justify-between sm:justify-end gap-2 sm:gap-3 shrink-0 pl-10 sm:pl-0">
              <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-md bg-white dark:bg-[#041A26] border border-[#C2D4D3] dark:border-[#7B9DA5] text-[#041A26] dark:text-[#EAA52C]">
                {profileCompletion}%
              </span>

              {/* CTA button */}
              <button
                onClick={() => { openProfileModal(); setDismissed(true); }}
                className="flex items-center gap-1 px-3 py-1.5 rounded-xl text-[#041A26] font-bold text-xs shadow-sm whitespace-nowrap bg-[#EAA52C] hover:bg-[#7B9DA5] transition-colors"
              >
                <span>Fill Now</span>
                <ChevronRight className="w-3.5 h-3.5 stroke-[2.5]" />
              </button>
            </div>
          </div>

          {/* Dismiss X */}
          <button
            onClick={() => setDismissed(true)}
            className="absolute top-2 right-2 p-1 rounded-lg text-[#274A59] hover:text-[#041A26] dark:text-[#C2D4D3] dark:hover:text-[#EDF3F3] hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
