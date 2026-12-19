import React, { useEffect, useState } from 'react';
import { Eye, EyeOff, KeyRound, ShieldCheck, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export function SetPasswordModal() {
  const { firebaseUser, dbUser, hasPasswordProvider, setAccountPassword } =
    useAuth();
  const [open, setOpen] = useState(false);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const storageKey = firebaseUser
    ? `tarif_skip_pwd_prompt_${firebaseUser.uid}`
    : null;

  useEffect(() => {
    if (!firebaseUser || !dbUser || !firebaseUser.email || hasPasswordProvider) {
      setOpen(false);
      return;
    }
    try {
      const skipped = storageKey ? localStorage.getItem(storageKey) : null;
      if (!skipped) {
        setOpen(true);
      }
    } catch {
      setOpen(true);
    }
  }, [firebaseUser, dbUser, hasPasswordProvider, storageKey]);

  const handleDismiss = () => {
    if (storageKey) {
      try {
        localStorage.setItem(storageKey, '1');
      } catch {
        // Ignore storage restrictions
      }
    }
    setOpen(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (password.length < 6) {
      setError('পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।');
      return;
    }
    if (password !== confirmPassword) {
      setError('দুটি পাসওয়ার্ড একরকম হয়নি।');
      return;
    }

    try {
      setSaving(true);
      await setAccountPassword(password);
      setSuccess(true);
      setPassword('');
      setConfirmPassword('');
      if (storageKey) {
        try {
          localStorage.removeItem(storageKey);
        } catch {
          // Ignore storage restrictions
        }
      }
      setTimeout(() => setOpen(false), 1200);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'পাসওয়ার্ড সেট করা যায়নি।'
      );
    } finally {
      setSaving(false);
    }
  };

  if (!open) return null;

  return (
    <div className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-50 text-teal-700 shrink-0">
              <KeyRound className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-slate-900">
                পাসওয়ার্ড সেট করুন
              </h2>
              <p className="text-xs text-slate-500">
                পরবর্তীতে ইমেইল ও পাসওয়ার্ড দিয়েও লগইন করতে পারবেন
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleDismiss}
            aria-label="Close"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="mt-4 rounded-xl bg-slate-50 border border-slate-200/80 px-3.5 py-2.5 text-xs text-slate-600">
          অ্যাকাউন্ট:{' '}
          <span className="font-mono font-semibold text-slate-900">
            {firebaseUser?.email}
          </span>
        </p>

        {success ? (
          <div className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
            <ShieldCheck className="h-5 w-5 shrink-0" />
            <span>পাসওয়ার্ড সফলভাবে সেট হয়েছে!</span>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
            {error && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-800">
                {error}
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                নতুন পাসওয়ার্ড
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="কমপক্ষে ৬ অক্ষর"
                  className="w-full min-h-[42px] rounded-xl border border-slate-200 bg-white pl-3.5 pr-10 text-sm text-slate-900 focus:border-teal-600 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label="Toggle password visibility"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                পাসওয়ার্ড নিশ্চিত করুন
              </label>
              <div className="relative">
                <input
                  type={showConfirm ? 'text' : 'password'}
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="আবার লিখুন"
                  className="w-full min-h-[42px] rounded-xl border border-slate-200 bg-white pl-3.5 pr-10 text-sm text-slate-900 focus:border-teal-600 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm((v) => !v)}
                  aria-label="Toggle confirm password visibility"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700"
                >
                  {showConfirm ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            <div className="flex items-center gap-2.5 pt-2">
              <button
                type="submit"
                disabled={saving}
                className="flex-1 min-h-[42px] rounded-xl bg-teal-600 px-4 text-sm font-semibold text-white hover:bg-teal-700 disabled:opacity-60 transition-colors"
              >
                {saving ? 'সেভ হচ্ছে...' : 'পাসওয়ার্ড সেট করুন'}
              </button>
              <button
                type="button"
                onClick={handleDismiss}
                className="min-h-[42px] rounded-xl border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
              >
                পরে করব
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
