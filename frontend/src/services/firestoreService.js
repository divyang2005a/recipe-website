/**
 * Firestore Database Service
 * Provides real-time cloud persistence for recipes, favorites, reviews, and custom user recipes.
 * Automatically falls back to local storage if offline or permissions are restricted.
 */
import {
  collection,
  doc,
  setDoc,
  getDoc,
  getDocs,
  addDoc,
  deleteDoc,
  onSnapshot,
  query,
  orderBy,
  limit,
  serverTimestamp
} from 'firebase/firestore';
import { db } from './firebase';

const DEFAULT_FAVORITES_DOC_ID = 'zaika_user_favorites';
let isQuotaExceeded = false;

/**
 * Recursively strips `undefined` values before writing to Firestore
 * (Firestore rejects any `setDoc` payload containing `undefined`).
 */
function sanitizeForFirestore(val) {
  if (val === undefined) return null;
  if (val === null || typeof val !== 'object') return val;
  if (Array.isArray(val)) {
    return val.map((item) => (item === undefined ? null : sanitizeForFirestore(item)));
  }
  const clean = {};
  for (const [k, v] of Object.entries(val)) {
    if (v !== undefined) {
      clean[k] = sanitizeForFirestore(v);
    }
  }
  return clean;
}

// Suppress quota errors from the Firebase SDK's internal logger in the console.
// The SDK uses console.error for resource-exhausted which floods DevTools.
const _originalConsoleError = console.error;
console.error = (...args) => {
  const msg = args.join(' ');
  if (msg.includes('resource-exhausted') || msg.includes('Quota exceeded') || msg.includes('maximum backoff')) return;
  _originalConsoleError.apply(console, args);
};

export const firestoreService = {
  /**
   * Get user profile (preferences) from Firestore.
   * Checks both users/{uid} and profiles/{uid}.
   * Falls back to localStorage if Firestore is unavailable or quota exceeded.
   */
  async getProfile(uid) {
    if (!uid) return null;
    // Always check localStorage first for instant paint
    const localKey = `zaika_profile_${uid}`;
    let localProfile = null;
    try {
      const stored = localStorage.getItem(localKey);
      if (stored) localProfile = JSON.parse(stored);
    } catch (_) {}

    // Try Firestore if quota not already exceeded
    if (!isQuotaExceeded) {
      try {
        // First check primary modern users/{userId}
        const userDocRef = doc(db, 'users', uid);
        const userSnap = await getDoc(userDocRef);
        if (userSnap.exists()) {
          const data = userSnap.data();
          try { localStorage.setItem(localKey, JSON.stringify(data)); } catch (_) {}
          return data;
        }

        // Fallback check legacy profiles/{uid}
        const docRef = doc(db, 'profiles', uid);
        const snap = await getDoc(docRef);
        if (snap.exists()) {
          const data = snap.data();
          try { localStorage.setItem(localKey, JSON.stringify(data)); } catch (_) {}
          return data;
        }
      } catch (err) {
        if (err.code === 'resource-exhausted') {
          isQuotaExceeded = true;
          console.warn('Firestore quota exceeded – using local profile only.');
        } else {
          console.warn('Firestore getProfile error:', err.message);
        }
      }
    }

    // Return local fallback (may be null if first time)
    return localProfile;
  },

  /**
   * Save user profile (preferences) to Firestore (merge).
   * Persists to both `users/{userId}` and `profiles/{userId}` for dual compatibility.
   */
  async saveProfile(uid, data) {
    const targetUid = uid || 'guest_user';
    const localKey = `zaika_profile_${targetUid}`;
    try { 
      localStorage.setItem(localKey, JSON.stringify(data)); 
    } catch (_) {}

    try {
      // 1. Save to users/{userId} (Full Phase 2 architecture)
      const userDocRef = doc(db, 'users', targetUid);
      const payload = {
        ...sanitizeForFirestore(data),
        updatedAt: serverTimestamp()
      };
      await setDoc(userDocRef, payload, { merge: true });

      // 2. Also keep profiles/{targetUid} synced for backwards compatibility
      const legacyRef = doc(db, 'profiles', targetUid);
      await setDoc(legacyRef, payload, { merge: true });

      // 3. Sub-collections for structured querying
      if (data.selectedAllergies || data.dietary || data.dietPlan) {
        const prefRef = doc(db, 'users', targetUid, 'preferences', 'food');
        await setDoc(prefRef, {
          allergies: data.selectedAllergies || [],
          dislikes: data.selectedDislikes || [],
          favoriteCuisines: data.favoriteCuisines || [],
          dietary: data.dietary || 'All',
          dietPlan: data.dietPlan || '',
          updatedAt: serverTimestamp()
        }, { merge: true });
      }

      if (data.fitnessGoal || data.activityLevel || data.weightKg) {
        const fitnessRef = doc(db, 'users', targetUid, 'fitness', 'goals');
        await setDoc(fitnessRef, {
          fitnessGoal: data.fitnessGoal || '',
          activityLevel: data.activityLevel || '',
          workoutDays: data.workoutDays || '',
          preferredWorkout: data.preferredWorkout || '',
          weightKg: data.weightKg || '',
          heightCm: data.heightCm || '',
          age: data.age || '',
          updatedAt: serverTimestamp()
        }, { merge: true });
      }

      console.log('✅ Profile successfully saved to Firebase Cloud Firestore for UID:', targetUid);
      return { success: true, source: 'firestore' };
    } catch (err) {
      console.warn('Firestore saveProfile notice:', err.message);
      return { success: true, source: 'local', error: err.message };
    }
  },

  /**
   * Safely fetch favorites from Firestore once (avoids real-time listener quota burn)
   */
  async getFavorites(userId = null) {
    if (isQuotaExceeded) return [];
    try {
      const docId = userId ? `user_${userId}_favorites` : DEFAULT_FAVORITES_DOC_ID;
      const favDocRef = doc(db, 'user_data', docId);
      const snap = await getDoc(favDocRef);
      if (snap.exists()) {
        const data = snap.data();
        return Array.isArray(data.favorites) ? data.favorites : [];
      }
    } catch (err) {
      if (err.code === 'resource-exhausted') {
        isQuotaExceeded = true;
        console.warn('Firestore Quota reached for today. Running in resilient local mode.');
      } else {
        console.warn('Firestore getFavorites notice:', err.message);
      }
      return null;
    }
    return [];
  },

  /**
   * Sync favorites to Firestore cloud for a specific user (or global guest)
   */
  async saveFavorites(favoritesList, userId = null) {
    if (isQuotaExceeded) {
      // Already in quota‑exhausted mode – persist locally only.
      console.warn('Firestore quota exceeded – skipping cloud write for favorites.');
      return;
    }
    // Attempt write with limited retries for transient errors.
    const attemptWrite = async (retries = 2, delayMs = 500) => {
      try {
        const docId = userId ? `user_${userId}_favorites` : DEFAULT_FAVORITES_DOC_ID;
        const favDocRef = doc(db, 'user_data', docId);
        await setDoc(favDocRef, {
          userId: userId || 'guest',
          favorites: favoritesList,
          updatedAt: serverTimestamp()
        }, { merge: true });
      } catch (err) {
        if (err.code === 'resource-exhausted') {
          isQuotaExceeded = true;
          console.warn('Firestore quota exceeded – switching to local‑only mode.');
        } else if (retries > 0) {
          // Transient network or permission error – retry after backoff.
          await new Promise(res => setTimeout(res, delayMs));
          return attemptWrite(retries - 1, delayMs * 2);
        } else {
          console.warn('Firestore saveFavorites final error:', err.message);
        }
      }
    };
    await attemptWrite();
  },

  /**
   * Save a newly generated AI recipe or user custom recipe to Firestore
   */
  async saveRecipe(recipe) {
    if (!recipe || !recipe.id) return null;
    try {
      const docRef = doc(db, 'recipes', String(recipe.id));
      await setDoc(docRef, {
        ...recipe,
        syncedAt: serverTimestamp()
      }, { merge: true });
      return recipe;
    } catch (err) {
      console.warn('Firestore saveRecipe notice:', err.message);
      return recipe;
    }
  },

  /**
   * Save user review for a recipe to Firestore
   */
  async addRecipeReview(recipeId, review) {
    try {
      const reviewsCol = collection(db, 'recipes', String(recipeId), 'reviews');
      const docRef = await addDoc(reviewsCol, {
        ...review,
        createdAt: serverTimestamp()
      });
      return { id: docRef.id, ...review };
    } catch (err) {
      console.warn('Firestore addRecipeReview notice:', err.message);
      return review;
    }
  },

  /**
   * Fetch all cloud recipes saved in Firestore
   */
  async fetchCloudRecipes() {
    try {
      const recipesCol = collection(db, 'recipes');
      const q = query(recipesCol, limit(100));
      const snap = await getDocs(q);
      const cloudRecipes = [];
      snap.forEach(docSnap => {
        cloudRecipes.push({ id: docSnap.id, ...docSnap.data() });
      });
      return cloudRecipes;
    } catch (err) {
      console.warn('Firestore fetchCloudRecipes notice:', err.message);
      return [];
    }
  },

  /**
   * Generic User Sub-collection Sync (workoutLogs, foodDiary, waterIntake, groceryList, weightHistory)
   * Preserves strict user isolation under users/{uid}/{subcollection}/{docId}
   */
  async saveUserSubDoc(uid, subcollection, docId, payload) {
    if (!uid || uid === 'guest' || uid === 'guest_user' || isQuotaExceeded) return { success: false, source: 'local' };
    try {
      const ref = doc(db, 'users', uid, subcollection, docId);
      await setDoc(ref, {
        ...sanitizeForFirestore(payload),
        updatedAt: serverTimestamp()
      }, { merge: true });
      return { success: true, source: 'firestore' };
    } catch (err) {
      if (err.code === 'resource-exhausted') isQuotaExceeded = true;
      console.warn(`Firestore saveUserSubDoc (${subcollection}/${docId}) notice:`, err.message);
      return { success: false, source: 'local', error: err.message };
    }
  },

  async getUserSubDoc(uid, subcollection, docId) {
    if (!uid || uid === 'guest' || uid === 'guest_user' || isQuotaExceeded) return null;
    try {
      const ref = doc(db, 'users', uid, subcollection, docId);
      const snap = await getDoc(ref);
      return snap.exists() ? snap.data() : null;
    } catch (err) {
      if (err.code === 'resource-exhausted') isQuotaExceeded = true;
      console.warn(`Firestore getUserSubDoc (${subcollection}/${docId}) notice:`, err.message);
      return null;
    }
  },

  /**
   * Load all user-specific sub-collections from Cloud Firestore in one parallel batch
   */
  async loadAllUserSubData(uid) {
    if (!uid || uid === 'guest' || uid === 'guest_user' || isQuotaExceeded) return null;
    const keys = [
      ['mealPlans', 'weekly'],
      ['workoutLogs', 'tracker'],
      ['fitness', 'wellness'],
      ['groceryList', 'items'],
      ['pantry', 'items'],
      ['groceryBudget', 'config'],
      ['waterIntake', 'today'],
      ['foodDiary', 'today'],
      ['foodScans', 'history'],
      ['notifications', 'prefs'],
      ['wearables', 'state'],
      ['aiWorkouts', 'latest'],
      ['workoutOnboarding', 'config'],
      ['customRecipes', 'list'],
      ['streak', 'daily']
    ];
    const results = await Promise.allSettled(
      keys.map(([sub, id]) => this.getUserSubDoc(uid, sub, id))
    );
    const out = {};
    keys.forEach(([sub], idx) => {
      if (results[idx].status === 'fulfilled' && results[idx].value) {
        out[sub] = results[idx].value;
      }
    });
    return out;
  },

  /**
   * Community Posts Cloud Persistence
   */
  async getCommunityPostsFromFirestore() {
    if (isQuotaExceeded) return null;
    try {
      const q = query(collection(db, 'community_posts'), limit(50));
      const snap = await getDocs(q);
      const list = [];
      snap.forEach(d => list.push({ id: d.id, ...d.data() }));
      return list;
    } catch (err) {
      console.warn('Firestore getCommunityPosts notice:', err.message);
      return null;
    }
  },

  async saveCommunityPostToFirestore(post) {
    if (!post?.id || isQuotaExceeded) return;
    try {
      await setDoc(doc(db, 'community_posts', String(post.id)), {
        ...post,
        updatedAt: serverTimestamp()
      }, { merge: true });
    } catch (err) {
      console.warn('Firestore saveCommunityPost notice:', err.message);
    }
  },

  async deleteCommunityPostFromFirestore(postId) {
    if (!postId || isQuotaExceeded) return;
    try {
      await deleteDoc(doc(db, 'community_posts', String(postId)));
    } catch (err) {
      console.warn('Firestore deleteCommunityPost notice:', err.message);
    }
  },

  /**
   * Real-time Firestore listener for user sub-documents with clean unsubscribe
   */
  subscribeUserSubDoc(uid, subcollection, docId, onUpdate) {
    if (!uid || uid === 'guest' || uid === 'guest_user' || isQuotaExceeded) {
      return () => {};
    }
    try {
      const ref = doc(db, 'users', uid, subcollection, docId);
      const unsubscribe = onSnapshot(
        ref,
        (snap) => {
          if (snap.exists() && typeof onUpdate === 'function') {
            onUpdate(snap.data());
          }
        },
        (err) => {
          if (err.code === 'resource-exhausted') isQuotaExceeded = true;
          console.warn(`Firestore listener (${subcollection}/${docId}) notice:`, err.message);
        }
      );
      return unsubscribe;
    } catch (err) {
      return () => {};
    }
  }
};
