import React, { useState } from 'react';
import { X, Mail, Lock, User, Sparkles, AlertCircle, ArrowRight, CheckCircle2, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function AuthModal() {
  const { 
    isAuthModalOpen, 
    closeAuthModal, 
    authMode, 
    setAuthMode, 
    loginWithEmail, 
    registerWithEmail, 
    loginWithGoogle 
  } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  if (!isAuthModalOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setLoading(true);

    try {
      if (authMode === 'register') {
        if (!name.trim()) {
          throw new Error('Please enter your full name');
        }
        await registerWithEmail(email.trim(), password, name.trim());
        setSuccessMsg('Account created successfully! Welcome to NutriNest.');
      } else {
        await loginWithEmail(email.trim(), password);
        setSuccessMsg('Logged in successfully!');
      }
      setTimeout(() => {
        closeAuthModal();
      }, 700);
    } catch (err) {
      let msg = err.message || 'Authentication failed';
      if (err.code === 'auth/email-already-in-use') {
        msg = 'This email is already registered. Please log in.';
      } else if (err.code === 'auth/invalid-credential' || err.code === 'auth/wrong-password') {
        msg = 'Invalid email or password. Please try again.';
      } else if (err.code === 'auth/weak-password') {
        msg = 'Password should be at least 6 characters.';
      } else if (err.code === 'auth/invalid-email') {
        msg = 'Please enter a valid email address.';
      }
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError('');
    setLoading(true);
    try {
      await loginWithGoogle();
      setSuccessMsg('Signed in with Google!');
      setTimeout(() => {
        closeAuthModal();
      }, 600);
    } catch (err) {
      if (err.code === 'auth/unauthorized-domain') {
        const host = typeof window !== 'undefined' ? window.location.hostname : 'this domain';
        setError(`Domain "${host}" is not authorized in Firebase Console → Authentication → Settings → Authorized domains.`);
      } else if (err.code !== 'auth/popup-closed-by-user') {
        setError(err.message || 'Google Sign-In failed');
      }
    } finally {
      setLoading(false);
    }
  };

  const isLogin = authMode === 'login';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#092433]/50 dark:bg-black/75 backdrop-blur-sm animate-fade-in">
      <div 
        className="relative w-full max-w-md bg-white dark:bg-[#092433] border border-[#C2D4D3] dark:border-[#7B9DA5] text-[#041A26] dark:text-white rounded-2xl shadow-2xl p-6 sm:p-8 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={closeAuthModal}
          className="absolute top-4 right-4 p-2 rounded-xl text-[#274A59] hover:text-[#041A26] dark:text-[#C2D4D3] dark:hover:text-[#EDF3F3] hover:bg-[#C2D4D3] dark:hover:bg-[#2E1B12] transition-colors"
          title="Close"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Login / Register Tabs */}
        <div className="flex border-b border-[#C2D4D3] dark:border-[#7B9DA5] mb-6">
          <button
            type="button"
            onClick={() => { setAuthMode('login'); setError(''); setSuccessMsg(''); }}
            className={`flex-1 pb-2.5 text-sm font-semibold border-b-2 transition-colors ${
              isLogin
                ? 'border-[#7B9DA5] dark:border-[#EAA52C] text-[#7B9DA5] dark:text-[#EAA52C]'
                : 'border-transparent text-[#274A59] dark:text-[#C2D4D3] hover:text-[#041A26] dark:hover:text-[#EDF3F3]'
            }`}
          >
            Login
          </button>
          <button
            type="button"
            onClick={() => { setAuthMode('register'); setError(''); setSuccessMsg(''); }}
            className={`flex-1 pb-2.5 text-sm font-semibold border-b-2 transition-colors ${
              !isLogin
                ? 'border-[#7B9DA5] dark:border-[#EAA52C] text-[#7B9DA5] dark:text-[#EAA52C]'
                : 'border-transparent text-[#274A59] dark:text-[#C2D4D3] hover:text-[#041A26] dark:hover:text-[#EDF3F3]'
            }`}
          >
            Register
          </button>
        </div>

        {/* Header */}
        <div className="text-center mb-6">
          <h2 className="font-serif text-2xl font-semibold tracking-tight text-[#041A26] dark:text-white">
            {isLogin ? 'Welcome Back!' : 'Join NutriNest'}
          </h2>
          <p className="text-xs sm:text-sm text-[#274A59] dark:text-[#C2D4D3] mt-1">
            {isLogin 
              ? 'Sign in to continue your healthy journey.'
              : 'Create an account to save favorite dishes and personalize your experience.'}
          </p>
        </div>

        {/* Feedback Messages */}
        {error && (
          <div className="mb-4 p-3 rounded-xl bg-[#B84F48]/10 border border-[#B84F48]/30 flex items-start gap-2.5 text-[#B84F48] dark:text-[#E07A73] text-xs sm:text-sm">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {successMsg && (
          <div className="mb-4 p-3 rounded-xl bg-[#4F8058]/10 border border-[#4F8058]/30 flex items-center gap-2.5 text-[#4F8058] dark:text-[#78A682] text-xs sm:text-sm">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* Email & Password Form */}
        <form onSubmit={handleSubmit} className="space-y-3.5">
          {!isLogin && (
            <div>
              <label className="block text-[11px] font-mono text-[#274A59] dark:text-[#C2D4D3] uppercase tracking-wider mb-1">
                Your Name
              </label>
              <div className="relative flex items-center">
                <User className="absolute left-3 w-4 h-4 text-[#274A59] dark:text-[#C2D4D3]" />
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Divyang Sharma"
                  required
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl text-xs sm:text-sm bg-[#EDF3F3] dark:bg-[#041A26] border border-[#C2D4D3] dark:border-[#7B9DA5] text-[#041A26] dark:text-white placeholder-[#567985] focus:outline-none focus:border-[#7B9DA5] dark:focus:border-[#EAA52C]"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-[11px] font-mono text-[#274A59] dark:text-[#C2D4D3] uppercase tracking-wider mb-1">
              Email Address
            </label>
            <div className="relative flex items-center">
              <Mail className="absolute left-3 w-4 h-4 text-[#274A59] dark:text-[#C2D4D3]" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
                className="w-full pl-9 pr-3 py-2.5 rounded-xl text-xs sm:text-sm bg-[#EDF3F3] dark:bg-[#041A26] border border-[#C2D4D3] dark:border-[#7B9DA5] text-[#041A26] dark:text-white placeholder-[#567985] focus:outline-none focus:border-[#7B9DA5] dark:focus:border-[#EAA52C]"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-mono text-[#274A59] dark:text-[#C2D4D3] uppercase tracking-wider mb-1">
              Password
            </label>
            <div className="relative flex items-center">
              <Lock className="absolute left-3 w-4 h-4 text-[#274A59] dark:text-[#C2D4D3]" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                minLength={6}
                className="w-full pl-9 pr-3 py-2.5 rounded-xl text-xs sm:text-sm bg-[#EDF3F3] dark:bg-[#041A26] border border-[#C2D4D3] dark:border-[#7B9DA5] text-[#041A26] dark:text-white placeholder-[#567985] focus:outline-none focus:border-[#7B9DA5] dark:focus:border-[#EAA52C]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-xl font-bold text-xs sm:text-sm text-[#041A26] transition-colors shadow-sm disabled:opacity-50 mt-2 bg-[#EAA52C] hover:bg-[#7B9DA5]"
          >
            {loading ? 'Please wait...' : (isLogin ? 'Continue with Email' : 'Create Account')}
          </button>
        </form>

        <div className="relative flex items-center justify-center my-5">
          <div className="w-full border-t border-[#C2D4D3] dark:border-[#7B9DA5]" />
          <span className="absolute px-3 bg-white dark:bg-[#092433] text-[#274A59] dark:text-[#C2D4D3] text-[11px] font-mono uppercase tracking-wider">
            or continue with
          </span>
        </div>

        {/* Social Google Login Button */}
        <button
          type="button"
          onClick={handleGoogleSignIn}
          disabled={loading}
          className="w-full flex items-center justify-center gap-3 px-4 py-2.5 rounded-xl bg-[#EDF3F3] hover:bg-[#C2D4D3] dark:bg-[#041A26] dark:hover:bg-[#2E1B12] border border-[#C2D4D3] dark:border-[#7B9DA5] text-[#041A26] dark:text-white font-semibold text-xs sm:text-sm transition-colors disabled:opacity-50 shadow-sm"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24">
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
          </svg>
          <span>Continue with Google</span>
        </button>

        {/* Switch Mode */}
        <div className="mt-5 text-center text-xs text-[#274A59] dark:text-[#C2D4D3]">
          {isLogin ? "Don't have an account? " : "Already have an account? "}
          <button
            type="button"
            onClick={() => {
              setAuthMode(isLogin ? 'register' : 'login');
              setError('');
              setSuccessMsg('');
            }}
            className="font-semibold underline text-[#7B9DA5] dark:text-[#EAA52C]"
          >
            {isLogin ? 'Sign Up' : 'Login'}
          </button>
        </div>

      </div>
    </div>
  );
}
