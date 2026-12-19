import React, { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import {
  Eye,
  EyeOff,
  Languages,
  Lock,
  LogIn,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  User,
  UserPlus,
} from 'lucide-react';
import { StorefrontLayout } from '../components/storefront/StorefrontLayout';
import { useAuth } from '../context/AuthContext';
import { useSitePrefs } from '../context/SitePrefsContext';

function GoogleLogo() {
  return (
    <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </svg>
  );
}

export function AuthPage({ mode }: { mode: 'login' | 'register' }) {
  const navigate = useNavigate();
  const {
    firebaseUser,
    dbUser,
    loading,
    authError,
    clearAuthError,
    signInWithGoogle,
    signInWithEmail,
    registerWithEmail,
    logout,
    refreshProfile,
  } = useAuth();
  const { lang, setLang } = useSitePrefs();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (!loading && dbUser) {
    return <Navigate to="/dashboard" replace />;
  }

  const isLogin = mode === 'login';
  const displayError = localError || authError;

  const switchMode = (target: 'login' | 'register') => {
    if (target === mode) return;
    setLocalError(null);
    clearAuthError();
    navigate(target === 'login' ? '/login' : '/register');
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    if (!email.trim() || !password) {
      setLocalError(
        lang === 'bn'
          ? 'ইমেইল এবং পাসওয়ার্ড লিখুন।'
          : 'Please enter your email and password.'
      );
      return;
    }
    setSubmitting(true);
    await signInWithEmail(email, password);
    setSubmitting(false);
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);

    if (!fullName.trim() || !phone.trim() || !email.trim()) {
      setLocalError(
        lang === 'bn'
          ? 'প্রয়োজনীয় (*) ঘরগুলো পূরণ করুন।'
          : 'Please fill in all required (*) fields.'
      );
      return;
    }
    if (password.length < 6) {
      setLocalError(
        lang === 'bn'
          ? 'পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।'
          : 'Password must be at least 6 characters.'
      );
      return;
    }
    if (password !== confirmPassword) {
      setLocalError(
        lang === 'bn'
          ? 'দুটি পাসওয়ার্ড একরকম হয়নি।'
          : 'Passwords do not match.'
      );
      return;
    }

    setSubmitting(true);
    await registerWithEmail({
      name: fullName.trim(),
      phone: phone.trim(),
      email: email.trim(),
      address: address.trim(),
      password,
    });
    setSubmitting(false);
  };

  const handleGoogle = async () => {
    setLocalError(null);
    setSubmitting(true);
    await signInWithGoogle();
    setSubmitting(false);
  };

  return (
    <StorefrontLayout>
      <div className="min-h-[calc(100vh-4rem)] bg-slate-50 px-4 py-6 sm:py-10 flex items-start justify-center overflow-y-auto">
        <div className="my-auto w-full max-w-[460px] rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm">
          {/* Header Icon & Titles */}
          <div className="text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
              {isLogin ? (
                <LogIn className="h-5 w-5" />
              ) : (
                <UserPlus className="h-5 w-5" />
              )}
            </div>

            <h1 className="mt-4 text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
              {isLogin
                ? lang === 'bn'
                  ? 'Tarif Enterprise এ লগইন করুন'
                  : 'Sign in to Tarif Enterprise'
                : lang === 'bn'
                  ? 'নতুন অ্যাকাউন্ট খুলুন'
                  : 'Create a new account'}
            </h1>
            <p className="mt-1.5 text-xs sm:text-sm text-slate-500">
              {lang === 'bn'
                ? 'ইমেইল ও পাসওয়ার্ড দিয়ে অথবা সরাসরি Google দিয়ে প্রবেশ করুন।'
                : 'Continue with your email and password or Google account.'}
            </p>
          </div>

          {/* Segmented Mode Switcher */}
          <div className="mt-6 grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => switchMode('login')}
              className={`min-h-[42px] rounded-lg text-sm font-semibold transition-colors ${
                isLogin
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {lang === 'bn' ? 'লগইন' : 'Login'}
            </button>
            <button
              type="button"
              onClick={() => switchMode('register')}
              className={`min-h-[42px] rounded-lg text-sm font-semibold transition-colors ${
                !isLogin
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {lang === 'bn' ? 'রেজিস্ট্রেশন' : 'Register'}
            </button>
          </div>

          {/* Error Feedback */}
          {displayError && (
            <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs sm:text-sm text-rose-800 space-y-2">
              <p>{displayError}</p>
              {firebaseUser && !dbUser && (
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1.5 border-t border-rose-200/80">
                  <span className="text-xs text-rose-700 truncate">
                    {lang === 'bn'
                      ? `সাইন-ইন করা আছে: ${firebaseUser.email || 'অ্যাকাউন্ট'}`
                      : `Signed in as: ${firebaseUser.email || 'account'}`}
                  </span>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => refreshProfile()}
                      className="rounded-md bg-rose-700 px-2.5 py-1 text-xs font-semibold text-white hover:bg-rose-800"
                    >
                      {lang === 'bn' ? 'আবার চেষ্টা করুন' : 'Retry'}
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        setLocalError(null);
                        await logout();
                      }}
                      className="rounded-md border border-rose-300 bg-white px-2.5 py-1 text-xs font-semibold text-rose-800 hover:bg-rose-100"
                    >
                      {lang === 'bn' ? 'লগআউট' : 'Sign out'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Forms */}
          {isLogin ? (
            <form onSubmit={handleLogin} className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  {lang === 'bn' ? 'ইমেইল ঠিকানা' : 'Email Address'}
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full min-h-[44px] rounded-xl border border-slate-200 bg-white pl-10 pr-3.5 py-2.5 text-base sm:text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  {lang === 'bn' ? 'পাসওয়ার্ড' : 'Password'}
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full min-h-[44px] rounded-xl border border-slate-200 bg-white pl-10 pr-10 py-2.5 text-base sm:text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2 top-1/2 -translate-y-1/2 min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-700"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full min-h-[46px] rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white hover:bg-slate-800 transition-colors disabled:opacity-60"
              >
                {submitting
                  ? lang === 'bn'
                    ? 'প্রবেশ করা হচ্ছে...'
                    : 'Signing in...'
                  : lang === 'bn'
                    ? 'ইমেইল ও পাসওয়ার্ড দিয়ে লগইন'
                    : 'Sign in with Email'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleRegister} className="mt-5 space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    {lang === 'bn' ? 'সম্পূর্ণ নাম *' : 'Full Name *'}
                  </label>
                  <div className="relative">
                    <User className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder={lang === 'bn' ? 'আপনার নাম' : 'Your name'}
                      className="w-full min-h-[44px] rounded-xl border border-slate-200 bg-white pl-9 pr-3 py-2.5 text-base sm:text-sm text-slate-900 placeholder:text-slate-400 focus:border-rose-700 focus:outline-none"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    {lang === 'bn' ? 'মোবাইল নম্বর *' : 'Phone Number *'}
                  </label>
                  <div className="relative">
                    <Phone className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="017XXXXXXXX"
                      className="w-full min-h-[44px] rounded-xl border border-slate-200 bg-white pl-9 pr-3 py-2.5 text-base sm:text-sm font-mono text-slate-900 placeholder:text-slate-400 focus:border-rose-700 focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  {lang === 'bn' ? 'ইমেইল ঠিকানা *' : 'Email Address *'}
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full min-h-[44px] rounded-xl border border-slate-200 bg-white pl-10 pr-3.5 py-2.5 text-base sm:text-sm text-slate-900 placeholder:text-slate-400 focus:border-rose-700 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  {lang === 'bn' ? 'ঠিকানা (ঐচ্ছিক)' : 'Address (Optional)'}
                </label>
                <div className="relative">
                  <MapPin className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder={
                      lang === 'bn'
                        ? 'বাসা, রোড, এলাকা, জেলা'
                        : 'House, road, area, district'
                    }
                    className="w-full min-h-[44px] rounded-xl border border-slate-200 bg-white pl-10 pr-3.5 py-2.5 text-base sm:text-sm text-slate-900 placeholder:text-slate-400 focus:border-rose-700 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    {lang === 'bn' ? 'পাসওয়ার্ড *' : 'Password *'}
                  </label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      minLength={6}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder={lang === 'bn' ? 'কমপক্ষে ৬ অক্ষর' : 'Min 6 chars'}
                      className="w-full min-h-[44px] rounded-xl border border-slate-200 bg-white pl-9 pr-9 py-2.5 text-base sm:text-sm text-slate-900 placeholder:text-slate-400 focus:border-rose-700 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-1.5 top-1/2 -translate-y-1/2 min-h-[34px] min-w-[34px] flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-700"
                    >
                      {showPassword ? (
                        <EyeOff className="h-3.5 w-3.5" />
                      ) : (
                        <Eye className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    {lang === 'bn'
                      ? 'পাসওয়ার্ড নিশ্চিত করুন *'
                      : 'Confirm Password *'}
                  </label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <input
                      type={showConfirmPassword ? 'text' : 'password'}
                      required
                      minLength={6}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder={lang === 'bn' ? 'আবার লিখুন' : 'Repeat password'}
                      className="w-full min-h-[44px] rounded-xl border border-slate-200 bg-white pl-9 pr-9 py-2.5 text-base sm:text-sm text-slate-900 placeholder:text-slate-400 focus:border-rose-700 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword((prev) => !prev)}
                      aria-label={
                        showConfirmPassword ? 'Hide password' : 'Show password'
                      }
                      className="absolute right-1.5 top-1/2 -translate-y-1/2 min-h-[34px] min-w-[34px] flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-700"
                    >
                      {showConfirmPassword ? (
                        <EyeOff className="h-3.5 w-3.5" />
                      ) : (
                        <Eye className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full min-h-[46px] rounded-xl bg-rose-700 px-4 py-3 text-sm font-semibold text-white hover:bg-rose-800 transition-colors disabled:opacity-60"
              >
                {submitting
                  ? lang === 'bn'
                    ? 'অ্যাকাউন্ট তৈরি হচ্ছে...'
                    : 'Creating account...'
                  : lang === 'bn'
                    ? 'রেজিস্ট্রেশন সম্পন্ন করুন'
                    : 'Complete Registration'}
              </button>
            </form>
          )}

          {/* Divider */}
          <div className="my-5 flex items-center gap-3">
            <div className="h-px flex-1 bg-slate-200" />
            <span className="text-xs font-medium text-slate-400">
              {lang === 'bn' ? 'অথবা' : 'OR'}
            </span>
            <div className="h-px flex-1 bg-slate-200" />
          </div>

          {/* Google Sign-In */}
          <button
            type="button"
            disabled={submitting}
            onClick={handleGoogle}
            className="w-full min-h-[44px] flex items-center justify-center gap-2.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50 transition-colors disabled:opacity-60"
          >
            <GoogleLogo />
            <span>
              {lang === 'bn'
                ? 'Google দিয়ে এগিয়ে যান'
                : 'Continue with Google'}
            </span>
          </button>

          <div className="mt-3 flex items-start gap-2 text-[11px] leading-relaxed text-slate-500">
            <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600 mt-0.5" />
            <p>
              {lang === 'bn'
                ? 'প্রথমবার Google দিয়ে প্রবেশ করলে অ্যাকাউন্ট স্বয়ংক্রিয়ভাবে সেটআপ হবে — পরে দ্রুত লগইন করতে পারবেন।'
                : 'First-time Google sign-in sets up your account automatically for quick future access.'}
            </p>
          </div>

          {/* Language Toggle Footer inside Card */}
          <div className="mt-6 pt-5 border-t border-slate-100 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs text-slate-600">
              <Languages className="h-4 w-4 text-slate-400" />
              <span>
                {lang === 'bn' ? 'ওয়েবসাইটের ভাষা' : 'Website Language'}
              </span>
            </div>
            <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5">
              <button
                type="button"
                onClick={() => setLang('bn')}
                className={`min-h-[32px] rounded-md px-3 text-xs font-semibold transition-colors ${
                  lang === 'bn'
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                বাংলা
              </button>
              <button
                type="button"
                onClick={() => setLang('en')}
                className={`min-h-[32px] rounded-md px-3 text-xs font-semibold transition-colors ${
                  lang === 'en'
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                English
              </button>
            </div>
          </div>
        </div>
      </div>
    </StorefrontLayout>
  );
}
