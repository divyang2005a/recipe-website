import React from 'react';
import {
  Save, Settings, Trash2, Shield, Flag, Download
} from 'lucide-react';
import { advancedFeaturesService } from '../../services/advancedFeaturesService';

export default function SettingsSection({ ctx }) {
  const {
    colors,
    communityPosts,
    displayName,
    email,
    handleSaveAll,
    logout,
    navigateToHome,
    profile,
    setCommunityPosts,
    setDisplayName,
    setEmail,
    user
  } = ctx;

  return (
              <div 
                className="p-6 sm:p-8 rounded-2xl border shadow-md space-y-8 workout-glass"
              >
                <div className="flex items-center gap-3 pb-4 border-b" style={{ borderColor: colors.cardBorder }}>
                  <div className="w-10 h-10 rounded-2xl flex items-center justify-center text-white" style={{ backgroundColor: colors.primary }}>
                    <Settings className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="font-display text-xl font-black tracking-tight" style={{ color: colors.text }}>
                      Settings, Privacy & Moderation
                    </h2>
                    <p className="text-xs" style={{ color: colors.secondaryText }}>
                      Manage account credentials, export personal data, or moderate reported community posts
                    </p>
                  </div>
                </div>

                <div className="space-y-3 max-w-md text-xs">
                  <div>
                    <label className="text-[10px] font-mono uppercase block mb-1" style={{ color: colors.secondaryText }}>Display Name</label>
                    <input
                      type="text"
                      value={displayName}
                      onChange={e => setDisplayName(e.target.value)}
                      className="w-full p-2.5 rounded-xl border focus:outline-none workout-glass-soft" style={{ borderColor: colors.cardBorder, color: colors.text  }}
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-mono uppercase block mb-1" style={{ color: colors.secondaryText }}>Registered Email</label>
                    <input
                      type="email"
                      value={email}
                      onChange={e => setEmail(e.target.value)}
                      className="w-full p-2.5 rounded-xl border focus:outline-none workout-glass-soft" style={{ borderColor: colors.cardBorder, color: colors.text  }}
                    />
                  </div>
                  <button
                    onClick={() => handleSaveAll()}
                    className="px-5 py-2.5 rounded-xl font-bold text-white transition-all shadow-md active:scale-95"
                    style={{ backgroundColor: colors.primary }}
                  >
                    Save Account Settings
                  </button>
                </div>

                {/* Privacy & Data Control */}
                <div className="pt-4 border-t space-y-3" style={{ borderColor: colors.cardBorder }}>
                  <h3 className="text-sm font-black flex items-center gap-2" style={{ color: colors.text }}>
                    <Shield className="w-4 h-4 text-emerald-500" />
                    <span>Privacy & Personal Data Control</span>
                  </h3>
                  <div className="flex flex-wrap gap-2.5">
                    <button
                      type="button"
                      onClick={() => advancedFeaturesService.exportUserDataJSON(user?.uid || 'guest', profile || {})}
                      className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold border workout-glass-soft" style={{ borderColor: colors.cardBorder, color: colors.text  }}
                    >
                      <Download className="w-3.5 h-3.5 text-emerald-500" />
                      <span>Export My Data (JSON)</span>
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        if (window.confirm('Are you sure you want to delete your local & optional preferences and sign out?')) {
                          const uid = user?.uid || 'guest';
                          ['pantry', 'grocery', 'workout_tracker', 'food_scans', 'notif_prefs', 'wearables'].forEach(k => localStorage.removeItem(`user_${k}_${uid}`));
                          await logout();
                          navigateToHome();
                        }
                      }}
                      className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-[#EAA52C]/15 dark:bg-[#EAA52C]/15 text-[#7B9DA5] dark:text-[#EAA52C]"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete Local Data & Sign Out</span>
                    </button>
                  </div>
                </div>

                {/* Admin & Community Moderation Queue */}
                <div className="pt-4 border-t space-y-3" style={{ borderColor: colors.cardBorder }}>
                  <h3 className="text-sm font-black flex items-center gap-2" style={{ color: colors.text }}>
                    <Flag className="w-4 h-4 text-[#7B9DA5] dark:text-[#EAA52C]" />
                    <span>Reported Content Moderation</span>
                  </h3>
                  {communityPosts.filter(p => p.reported).length === 0 ? (
                    <p className="text-xs text-[#1A3544] dark:text-[#C2D4D3]">No reported community posts in queue.</p>
                  ) : (
                    <div className="space-y-2">
                      {communityPosts.filter(p => p.reported).map(p => (
                        <div key={p.id} className="p-3 rounded-xl border flex items-center justify-between text-xs workout-glass-soft">
                          <span><strong>{p.title}</strong> by {p.author}</span>
                          <button
                            type="button"
                            onClick={() => setCommunityPosts(advancedFeaturesService.deleteCommunityPost(p.id))}
                            className="px-3 py-1 rounded-lg bg-[#EAA52C] text-[#041A26] font-bold"
                          >
                            Remove Post
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
  );
}
