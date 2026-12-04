import React from 'react';
import {
  Target, Trash2, Trophy, Users, Flag
} from 'lucide-react';
import { firestoreService } from '../../services/firestoreService';
import { advancedFeaturesService } from '../../services/advancedFeaturesService';
import { userStreakService } from '../../services/userStreakService';

export default function CommunitySection({ ctx }) {
  const {
    activeDietChoice,
    colors,
    communityPosts,
    displayName,
    foodDiaryEntries,
    newPostTitle,
    setCommunityPosts,
    setNewPostTitle,
    user,
    waterData,
    workoutTracker
  } = ctx;

  return (
              <div 
                className="p-6 sm:p-8 rounded-2xl border shadow-md space-y-8 workout-glass"
              >
                <div className="flex items-center justify-between pb-4 border-b" style={{ borderColor: colors.cardBorder }}>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl flex items-center justify-center text-white" style={{ backgroundColor: colors.primary }}>
                      <Trophy className="w-5 h-5" />
                    </div>
                    <div>
                      <h2 className="font-display text-xl font-black tracking-tight" style={{ color: colors.text }}>
                        Challenges, Badges & Recipe Community
                      </h2>
                      <p className="text-xs" style={{ color: colors.secondaryText }}>
                        Real progress badges, weekly challenges, and community recipe sharing
                      </p>
                    </div>
                  </div>
                </div>

                {/* Challenges & Earned Badges */}
                {(() => {
                  const streak = userStreakService.getStreakData(user?.uid || 'guest');
                  const { challenges, badges } = advancedFeaturesService.getChallengesAndBadges(streak, workoutTracker, waterData, foodDiaryEntries);
                  return (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="p-4 rounded-2xl border space-y-2.5 workout-glass-soft">
                        <h3 className="text-sm font-black" style={{ color: colors.text }}>🎯 Active Challenges</h3>
                        {challenges.map(ch => (
                          <div key={ch.id} className="p-2.5 rounded-xl border flex items-center justify-between text-xs workout-glass">
                            <div>
                              <p className="font-bold" style={{ color: colors.text }}>{ch.title}</p>
                              <span className="text-[10px] text-[#1A3544] dark:text-[#C2D4D3]">Target: {ch.target} • Progress: {ch.current}</span>
                            </div>
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${ch.completed ? 'bg-emerald-500 text-white' : 'bg-amber-500/15 text-amber-500'}`}>
                              {ch.completed ? 'Completed ✓' : 'In Progress'}
                            </span>
                          </div>
                        ))}
                      </div>

                      <div className="p-4 rounded-2xl border space-y-2.5 workout-glass-soft">
                        <h3 className="text-sm font-black" style={{ color: colors.text }}>🏅 Achievement Badges</h3>
                        <div className="grid grid-cols-2 gap-2">
                          {badges.map(b => (
                            <div key={b.id} className={`p-2.5 rounded-xl border text-xs ${b.unlocked ? 'border-amber-500/40 bg-amber-500/10' : 'opacity-50'}`} style={{ borderColor: b.unlocked ? undefined : colors.cardBorder }}>
                              <span className="text-lg block">{b.icon}</span>
                              <p className="font-bold" style={{ color: colors.text }}>{b.title}</p>
                              <span className="text-[10px] text-[#1A3544] dark:text-[#C2D4D3]">{b.desc}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  );
                })()}

                {/* Community Recipe Feed */}
                <div className="space-y-4">
                  <h3 className="text-sm font-black flex items-center gap-2" style={{ color: colors.text }}>
                    <Users className="w-4 h-4 text-[#7B9DA5] dark:text-[#EAA52C]" />
                    <span>Community Recipes</span>
                  </h3>

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (!newPostTitle.trim()) return;
                      const updated = advancedFeaturesService.publishCommunityPost(user?.uid, displayName, newPostTitle, activeDietChoice);
                      if (updated) {
                        setCommunityPosts(updated);
                        setNewPostTitle('');
                        firestoreService.saveCommunityPostToFirestore(updated[0]);
                      }
                    }}
                    className="flex gap-2"
                  >
                    <input
                      type="text"
                      value={newPostTitle}
                      onChange={e => setNewPostTitle(e.target.value)}
                      placeholder="Share your recipe title with the community..."
                      className="flex-grow p-2.5 text-xs rounded-xl border focus:outline-none workout-glass-soft" style={{ borderColor: colors.cardBorder, color: colors.text  }}
                    />
                    <button type="submit" className="px-4 py-2 rounded-xl text-xs font-bold text-white" style={{ backgroundColor: colors.primary }}>
                      Publish
                    </button>
                  </form>

                  <div className="space-y-2.5">
                    {communityPosts.map(post => (
                      <div key={post.id} className="p-4 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 workout-glass-soft">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-black" style={{ color: colors.text }}>{post.title}</span>
                            <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#EAA52C]/10 dark:bg-[#EAA52C]/10 text-[#7B9DA5] dark:text-[#EAA52C]">{post.diet}</span>
                          </div>
                          <span className="text-[10px] text-[#1A3544] dark:text-[#C2D4D3]">by {post.author} • {post.createdAt}</span>
                        </div>
                        <div className="flex items-center gap-2 text-xs">
                          <button type="button" onClick={() => { const u = advancedFeaturesService.toggleLikePost(post.id); setCommunityPosts(u); const target = u.find(x => x.id === post.id); if (target) firestoreService.saveCommunityPostToFirestore(target); }} className={`px-2.5 py-1 rounded-lg border font-bold ${post.likedByMe ? 'bg-[#EAA52C] text-[#041A26] border-[#7B9DA5] dark:border-[#EAA52C]' : ''}`}>
                            ❤️ {post.likes}
                          </button>
                          <button type="button" onClick={() => { const u = advancedFeaturesService.toggleFollowAuthor(post.id); setCommunityPosts(u); const target = u.find(x => x.id === post.id); if (target) firestoreService.saveCommunityPostToFirestore(target); }} className={`px-2.5 py-1 rounded-lg border font-bold ${post.followingAuthor ? 'bg-amber-500 text-white border-amber-500' : ''}`}>
                            {post.followingAuthor ? 'Following' : '+ Follow'} ({post.followers})
                          </button>
                          <button type="button" onClick={() => { const u = advancedFeaturesService.reportPost(post.id); setCommunityPosts(u); const target = u.find(x => x.id === post.id); if (target) firestoreService.saveCommunityPostToFirestore(target); }} className="p-1.5 rounded-lg border text-[#1A3544] dark:text-[#C2D4D3] hover:text-[#B84F48] dark:hover:text-[#E07A73]" title="Report post">
                            <Flag className="w-3.5 h-3.5" />
                          </button>
                          {post.authorUid === (user?.uid || 'guest') && (
                            <button type="button" onClick={() => { setCommunityPosts(advancedFeaturesService.deleteCommunityPost(post.id)); firestoreService.deleteCommunityPostFromFirestore(post.id); }} className="p-1.5 rounded-lg border text-[#7B9DA5] dark:text-[#EAA52C]" title="Delete own post">
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
  );
}
