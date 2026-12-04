import React from 'react';
import {
  Bell, Watch
} from 'lucide-react';
import { groceryPantryService } from '../../services/groceryPantryService';
import { firestoreService } from '../../services/firestoreService';
import { advancedFeaturesService } from '../../services/advancedFeaturesService';
import { userStreakService } from '../../services/userStreakService';

export default function NotificationsSection({ ctx }) {
  const {
    colors,
    notifPrefs,
    pantryItems,
    setNotifPrefs,
    setWearableState,
    user,
    waterData,
    wearableState
  } = ctx;

  return (
              <div 
                className="p-6 sm:p-8 rounded-2xl border shadow-md space-y-8 workout-glass"
              >
                <div className="flex items-center justify-between pb-4 border-b" style={{ borderColor: colors.cardBorder }}>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl flex items-center justify-center text-white" style={{ backgroundColor: colors.primary }}>
                      <Bell className="w-5 h-5" />
                    </div>
                    <div>
                      <h2 className="font-display text-xl font-black tracking-tight" style={{ color: colors.text }}>
                        Notification Center & Wearable Integrations
                      </h2>
                      <p className="text-xs" style={{ color: colors.secondaryText }}>
                        Manage meal, workout, hydration & expiry alerts and health platform permissions
                      </p>
                    </div>
                  </div>
                </div>

                {/* Active Notifications + Reminder Preferences */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-3">
                    <h3 className="text-sm font-black" style={{ color: colors.text }}>🔔 Active Alerts</h3>
                    {(() => {
                      const alerts = groceryPantryService.getPantryAlerts(pantryItems);
                      const streak = userStreakService.getStreakData(user?.uid || 'guest');
                      const notifs = advancedFeaturesService.buildActiveNotifications(notifPrefs, alerts, waterData, streak);
                      return notifs.length === 0 ? (
                        <p className="text-xs text-[#1A3544] dark:text-[#C2D4D3]">No active alerts right now.</p>
                      ) : (
                        <div className="space-y-2">
                          {notifs.map(n => (
                            <div key={n.id} className="p-3 rounded-xl border text-xs workout-glass-soft">
                              <div className="flex justify-between font-bold">
                                <span style={{ color: colors.primary }}>{n.title}</span>
                                <span className="text-[10px] text-[#1A3544] dark:text-[#C2D4D3]">{n.time}</span>
                              </div>
                              <p className="mt-0.5" style={{ color: colors.text }}>{n.message}</p>
                            </div>
                          ))}
                        </div>
                      );
                    })()}
                  </div>

                  <div className="space-y-3">
                    <h3 className="text-sm font-black" style={{ color: colors.text }}>⚙️ Reminder Preferences</h3>
                    {[
                      { key: 'mealReminders', label: 'Daily Meal Reminders' },
                      { key: 'workoutReminders', label: '45-Min Workout Reminders' },
                      { key: 'waterReminders', label: 'Hydration & Water Alerts' },
                      { key: 'expiryAlerts', label: 'Pantry Expiry & Low-Stock Alerts' },
                      { key: 'communityUpdates', label: 'Community Updates' }
                    ].map(pref => (
                      <label key={pref.key} className="p-3 rounded-xl border flex items-center justify-between cursor-pointer text-xs workout-glass-soft">
                        <span className="font-bold" style={{ color: colors.text }}>{pref.label}</span>
                        <input
                          type="checkbox"
                          checked={!!notifPrefs[pref.key]}
                          onChange={() => {
                            const next = advancedFeaturesService.saveNotificationPrefs(user?.uid, { ...notifPrefs, [pref.key]: !notifPrefs[pref.key] });
                            setNotifPrefs({ ...next });
                            if (user?.uid) firestoreService.saveUserSubDoc(user.uid, 'notifications', 'prefs', next);
                          }}
                          className="accent-[#651926] dark:accent-[#C85A6E] w-4 h-4"
                        />
                      </label>
                    ))}
                  </div>
                </div>

                {/* Wearable Integration Structure */}
                <div className="pt-4 border-t space-y-4" style={{ borderColor: colors.cardBorder }}>
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-black flex items-center gap-2" style={{ color: colors.text }}>
                      <Watch className="w-4 h-4 text-blue-500" />
                      <span>Health & Wearable Integrations (Explicit Permission)</span>
                    </h3>
                    {wearableState.connectedProvider && (
                      <button
                        type="button"
                        onClick={() => setWearableState(advancedFeaturesService.disconnectWearable(user?.uid))}
                        className="px-3 py-1 rounded-xl text-xs font-bold bg-[#EAA52C]/15 dark:bg-[#EAA52C]/15 text-[#7B9DA5] dark:text-[#EAA52C]"
                      >
                        Disconnect {wearableState.connectedProvider}
                      </button>
                    )}
                  </div>
                  <p className="text-xs" style={{ color: colors.secondaryText }}>
                    NutriNest never fabricates step counts or heart rate telemetry. Connect a supported provider below when OAuth / native mobile bridge credentials are configured.
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {wearableState.supportedPlatforms.map(plat => {
                      const isConnected = wearableState.connectedProvider === plat.name;
                      return (
                        <div key={plat.id} className="p-4 rounded-2xl border space-y-2 workout-glass-soft">
                          <p className="text-xs font-black" style={{ color: colors.text }}>{plat.name}</p>
                          <p className="text-[10px] text-amber-500 font-mono">{plat.status}</p>
                          <button
                            type="button"
                            onClick={() => {
                              const next = isConnected ? advancedFeaturesService.disconnectWearable(user?.uid) : advancedFeaturesService.connectWearable(user?.uid, plat.name);
                              setWearableState(next);
                              if (user?.uid) firestoreService.saveUserSubDoc(user.uid, 'wearables', 'state', next);
                            }}
                            className={`w-full py-1.5 rounded-xl text-xs font-bold ${isConnected ? 'bg-emerald-500 text-white' : 'border border-neutral-300 dark:border-white/20'}`}
                          >
                            {isConnected ? '✓ Permission Granted' : 'Grant Permission'}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
  );
}
