import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  signOut,
  onAuthStateChanged,
  updateProfile
} from 'firebase/auth';
import { auth, googleProvider } from '../services/firebase';
import { firestoreService } from '../services/firestoreService';

const AuthContext = createContext();

async function syncUserToFirebase(firebaseUser, providerOverride = null, nameOverride = '') {
  if (!firebaseUser?.uid) return;
  const providerId = providerOverride || firebaseUser.providerData?.[0]?.providerId || 'password';
  const fallbackName = firebaseUser.email ? firebaseUser.email.split('@')[0] : 'NutriNest User';

  const existing = await firestoreService.getProfile(firebaseUser.uid);
  const payload = {
    uid: firebaseUser.uid,
    email: firebaseUser.email || existing?.email || '',
    authProvider: providerId,
    lastLoginAt: new Date().toISOString()
  };

  if (nameOverride) {
    payload.displayName = nameOverride;
  } else if (!existing?.displayName) {
    payload.displayName = firebaseUser.displayName || fallbackName;
  }

  if (!existing?.photoURL && firebaseUser.photoURL) {
    payload.photoURL = firebaseUser.photoURL;
  }

  await firestoreService.saveProfile(firebaseUser.uid, payload);
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState('login'); // 'login' | 'register'
  const syncedUidRef = useRef(null);

  useEffect(() => {
    getRedirectResult(auth)
      .then((cred) => {
        if (cred?.user) {
          syncUserToFirebase(cred.user, 'google.com').catch(() => {});
        }
      })
      .catch(() => {});

    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
      if (currentUser?.uid && syncedUidRef.current !== currentUser.uid) {
        syncedUidRef.current = currentUser.uid;
        syncUserToFirebase(currentUser).catch(() => {});
      }
      if (!currentUser) {
        syncedUidRef.current = null;
      }
    });
    return () => unsubscribe();
  }, []);

  const loginWithEmail = async (email, password) => {
    try {
      const cred = await signInWithEmailAndPassword(auth, email, password);
      if (cred?.user) {
        await syncUserToFirebase(cred.user, 'password');
      }
      return cred;
    } catch (err) {
      if (err.code === 'auth/user-not-found') {
        const defaultName = email.split('@')[0] || 'NutriNest User';
        const cred = await createUserWithEmailAndPassword(auth, email, password);
        if (cred?.user) {
          await updateProfile(cred.user, { displayName: defaultName });
          setUser({ ...cred.user, displayName: defaultName });
          await syncUserToFirebase(cred.user, 'password', defaultName);
        }
        return cred;
      }
      throw err;
    }
  };

  const registerWithEmail = async (email, password, displayName = '') => {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const resolvedName = displayName || email.split('@')[0] || 'NutriNest User';
    if (userCredential.user) {
      await updateProfile(userCredential.user, { displayName: resolvedName });
      setUser({ ...userCredential.user, displayName: resolvedName });
      await syncUserToFirebase(userCredential.user, 'password', resolvedName);
    }
    return userCredential;
  };

  const loginWithGoogle = async () => {
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      if (cred?.user) {
        await syncUserToFirebase(cred.user, 'google.com');
      }
      return cred;
    } catch (err) {
      if (err.code === 'auth/popup-blocked') {
        await signInWithRedirect(auth, googleProvider);
        return null;
      }
      throw err;
    }
  };

  const logout = async () => {
    syncedUidRef.current = null;
    return signOut(auth);
  };

  const openAuthModal = (mode = 'login') => {
    setAuthMode(mode);
    setIsAuthModalOpen(true);
  };

  const closeAuthModal = () => {
    setIsAuthModalOpen(false);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthModalOpen,
        authMode,
        setAuthMode,
        openAuthModal,
        closeAuthModal,
        loginWithEmail,
        registerWithEmail,
        loginWithGoogle,
        logout
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
}
