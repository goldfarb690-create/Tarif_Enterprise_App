import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart3,
  CheckCircle2,
  ExternalLink,
  Eye,
  EyeOff,
  History,
  KeyRound,
  LogOut,
  Mail,
  PackageCheck,
  Receipt,
  Save,
  Settings,
  ShieldCheck,
  User,
  Wallet,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useSitePrefs } from '../context/SitePrefsContext';
import { PageHeader } from '../components/ui/PageHeader';

export function ProfilePage() {
  const {
    dbUser,
    firebaseUser,
    hasPasswordProvider,
    setAccountPassword,
    changeAccountPassword,
    updateDisplayName,
    resendVerificationEmail,
    logout,
  } = useAuth();
  const { siteSettings } = useSitePrefs();

  const [nameInput, setNameInput] = useState(dbUser?.name || '');

  useEffect(() => {
    if (dbUser?.name) setNameInput(dbUser.name);
  }, [dbUser?.name]);
  const [savingName, setSavingName] = useState(false);
  const [nameMsg, setNameMsg] = useState<string | null>(null);
  const [nameError, setNameError] = useState<string | null>(null);

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPwd, setShowNewPwd] = useState(false);
  const [showConfirmPwd, setShowConfirmPwd] = useState(false);
  const [savingPwd, setSavingPwd] = useState(false);
  const [pwdMsg, setPwdMsg] = useState<string | null>(null);
  const [pwdError, setPwdError] = useState<string | null>(null);

  const [verifyMsg, setVerifyMsg] = useState<string | null>(null);
  const [verifyError, setVerifyError] = useState<string | null>(null);
  const [sendingVerify, setSendingVerify] = useState(false);

  if (!dbUser) return null;

  const isAdmin = dbUser.role === 'ADMIN';
  const initials = (dbUser.name || dbUser.email || 'U')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');

  const handleSaveName = async (e: React.FormEvent) => {
    e.preventDefault();
    setNameMsg(null);
    setNameError(null);
    try {
      setSavingName(true);
      await updateDisplayName(nameInput);
      setNameMsg('আপনার নাম সফলভাবে আপডেট করা হয়েছে।');
    } catch (err) {
      setNameError(
        err instanceof Error ? err.message : 'নাম আপডেট করা যায়নি।'
      );
    } finally {
      setSavingName(false);
    }
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwdMsg(null);
    setPwdError(null);
    if (newPassword.length < 6) {
      setPwdError('পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPwdError('দুটি পাসওয়ার্ড একরকম হয়নি।');
      return;
    }
    try {
      setSavingPwd(true);
      if (hasPasswordProvider) {
        await changeAccountPassword(newPassword);
        setPwdMsg('পাসওয়ার্ড সফলভাবে পরিবর্তন করা হয়েছে।');
      } else {
        await setAccountPassword(newPassword);
        setPwdMsg(
          'পাসওয়ার্ড সফলভাবে সেট হয়েছে! এখন ইমেইল ও পাসওয়ার্ড দিয়েও লগইন করতে পারবেন।'
        );
      }
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      setPwdError(
        err instanceof Error ? err.message : 'পাসওয়ার্ড সংরক্ষণ করা যায়নি।'
      );
    } finally {
      setSavingPwd(false);
    }
  };

  const handleResendVerification = async () => {
    setVerifyMsg(null);
    setVerifyError(null);
    try {
      setSendingVerify(true);
      await resendVerificationEmail();
      setVerifyMsg('যাচাইকরণ লিংক আপনার ইমেইলে পাঠানো হয়েছে। ইনবক্স/স্প্যাম চেক করুন।');
    } catch (err) {
      setVerifyError(
        err instanceof Error ? err.message : 'ইমেইল পাঠানো যায়নি।'
      );
    } finally {
      setSendingVerify(false);
    }
  };

  const quickLinks = [
    ...(isAdmin
      ? [
          {
            to: '/settings',
            label: 'ওয়েবসাইট ও প্রতিষ্ঠান সেটিংস',
            sub: 'হিরো, ঠিকানা, ফোন ও ইনভয়েস তথ্য এডিট',
            icon: Settings,
          },
          {
            to: '/team',
            label: 'টিম ও রোল কন্ট্রোল',
            sub: 'স্টাফ যুক্ত ও পারমিশন পরিচালনা',
            icon: ShieldCheck,
          },
          {
            to: '/reports',
            label: 'লাভ-ক্ষতি ও স্টক ভ্যালুয়েশন',
            sub: 'ব্যবসায়িক মুনাফা ও সম্পদের হিসাব',
            icon: BarChart3,
          },
          {
            to: '/purchases',
            label: 'মাল ক্রয় (Stock In)',
            sub: 'সাপ্লায়ার ক্রয় ও গড় ক্রয়মূল্য',
            icon: PackageCheck,
          },
        ]
      : []),
    {
      to: '/sales',
      label: 'সেলস হিস্ট্রি ও ইনভয়েস',
      sub: 'মেমো ও চালান প্রিন্ট',
      icon: History,
    },
    {
      to: '/cashbook',
      label: 'দৈনিক ক্যাশবুক',
      sub: 'নগদ আয়-ব্যয়ের হিসাব',
      icon: Wallet,
    },
    {
      to: '/expenses',
      label: 'দৈনিক খরচ',
      sub: 'দোকানের খরচ এন্ট্রি',
      icon: Receipt,
    },
    {
      to: '/',
      label: 'স্টোরফ্রন্ট ওয়েবসাইট দেখুন',
      sub: 'কাস্টমাররা যে ওয়েবসাইট দেখতে পায়',
      icon: ExternalLink,
    },
  ];

  return (
    <div className="space-y-4 sm:space-y-6">
      <PageHeader
        title={isAdmin ? 'অ্যাডমিন প্রোফাইল ও নিরাপত্তা' : 'আমার প্রোফাইল'}
        subtitle={
          isAdmin
            ? 'আপনার অ্যাডমিন অ্যাকাউন্ট, লগইন পাসওয়ার্ড এবং প্রতিষ্ঠানের নিয়ন্ত্রণ কেন্দ্র'
            : 'আপনার অ্যাকাউন্টের তথ্য, পাসওয়ার্ড এবং দ্রুত নেভিগেশন'
        }
        theme={isAdmin ? 'indigo' : 'teal'}
        actions={
          <div className={`w-full sm:w-auto gap-2 ${isAdmin ? 'grid grid-cols-2 sm:flex' : 'flex'}`}>
            {isAdmin && (
              <Link
                to="/settings"
                className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg bg-white/15 border border-white/20 px-3 sm:px-4 py-2 text-xs font-semibold text-white hover:bg-white/25 transition-colors whitespace-nowrap"
              >
                <Settings className="h-3.5 w-3.5 shrink-0" />
                ওয়েবসাইট সেটিংস
              </Link>
            )}
            <button
              type="button"
              onClick={logout}
              className="flex-1 sm:flex-initial inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg bg-rose-600/90 px-3 sm:px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700 transition-colors whitespace-nowrap"
            >
              <LogOut className="h-3.5 w-3.5 shrink-0" />
              লগআউট
            </button>
          </div>
        }
      />

      {/* Identity Overview */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 sm:gap-5">
          <div className="flex items-center gap-3.5 sm:gap-4 min-w-0">
            {firebaseUser?.photoURL ? (
              <img
                src={firebaseUser.photoURL}
                alt={dbUser.name}
                referrerPolicy="no-referrer"
                className="h-14 w-14 sm:h-20 sm:w-20 rounded-2xl object-cover border border-slate-200 shrink-0"
              />
            ) : (
              <div className="h-14 w-14 sm:h-20 sm:w-20 rounded-2xl bg-indigo-600 text-white flex items-center justify-center text-lg sm:text-2xl font-bold shrink-0">
                {initials || <User className="h-7 w-7 sm:h-8 sm:w-8" />}
              </div>
            )}

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg sm:text-2xl font-bold text-slate-900 truncate">
                  {dbUser.name}
                </h2>
                <span className="text-xs font-mono font-bold text-indigo-700 bg-indigo-50 border border-indigo-200 rounded-md px-2 py-0.5">
                  {isAdmin ? 'ADMIN OWNER' : 'STAFF'}
                </span>
              </div>
              <p className="mt-1 flex items-center gap-1.5 text-xs sm:text-sm font-mono text-slate-600 truncate">
                <Mail className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{dbUser.email}</span>
              </p>
              <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
                <span
                  className={
                    firebaseUser?.emailVerified
                      ? 'font-semibold text-emerald-700'
                      : 'font-semibold text-amber-700'
                  }
                >
                  {firebaseUser?.emailVerified
                    ? 'ইমেইল যাচাইকৃত'
                    : 'ইমেইল যাচাই বাকি'}
                </span>
                <span
                  className={
                    hasPasswordProvider
                      ? 'font-semibold text-teal-700'
                      : 'font-semibold text-amber-700'
                  }
                >
                  {hasPasswordProvider
                    ? 'পাসওয়ার্ড লগইন সক্রিয়'
                    : 'পাসওয়ার্ড এখনো সেট করা হয়নি'}
                </span>
              </div>
            </div>
          </div>

          {!firebaseUser?.emailVerified && (
            <div className="flex flex-col sm:items-end gap-1.5 shrink-0">
              <button
                type="button"
                disabled={sendingVerify}
                onClick={handleResendVerification}
                className="w-full sm:w-auto min-h-[40px] rounded-xl border border-amber-300 bg-amber-50 px-4 text-xs font-semibold text-amber-900 hover:bg-amber-100 disabled:opacity-60 whitespace-nowrap"
              >
                {sendingVerify ? 'পাঠানো হচ্ছে...' : 'যাচাইকরণ ইমেইল পাঠান'}
              </button>
              {verifyMsg && (
                <p className="text-xs text-emerald-700 max-w-xs sm:text-right">
                  {verifyMsg}
                </p>
              )}
              {verifyError && (
                <p className="text-xs text-rose-700 max-w-xs sm:text-right">
                  {verifyError}
                </p>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Editable Name & Security Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
        {/* Profile Info Editor */}
        <form
          onSubmit={handleSaveName}
          className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 shadow-sm space-y-4"
        >
          <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3">
            <User className="h-4 w-4 text-indigo-600" />
            <h3 className="text-sm sm:text-base font-bold text-slate-900">
              প্রোফাইল তথ্য সম্পাদনা
            </h3>
          </div>

          {nameError && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-800">
              {nameError}
            </div>
          )}
          {nameMsg && (
            <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-800">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{nameMsg}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              সম্পূর্ণ নাম
            </label>
            <input
              type="text"
              required
              value={nameInput}
              onChange={(e) => {
                setNameInput(e.target.value);
                setNameMsg(null);
              }}
              className="w-full min-h-[42px] rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              ইমেইল (পরিবর্তনযোগ্য নয়)
            </label>
            <input
              type="email"
              disabled
              value={dbUser.email}
              className="w-full min-h-[42px] rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm font-mono text-slate-500"
            />
          </div>

          {isAdmin && (
            <div className="rounded-xl bg-slate-50 border border-slate-200/80 px-4 py-3 text-xs text-slate-600 space-y-1">
              <p className="font-semibold text-slate-900">
                প্রতিষ্ঠান: {siteSettings.businessName}
              </p>
              {siteSettings.phone && (
                <p className="font-mono">ফোন: {siteSettings.phone}</p>
              )}
              {siteSettings.addressBn && <p>ঠিকানা: {siteSettings.addressBn}</p>}
            </div>
          )}

          <button
            type="submit"
            disabled={savingName}
            className="w-full sm:w-auto inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60 transition-colors"
          >
            <Save className="h-4 w-4" />
            {savingName ? 'সংরক্ষণ হচ্ছে...' : 'নাম সংরক্ষণ করুন'}
          </button>
        </form>

        {/* Password & Security */}
        <form
          onSubmit={handlePasswordSubmit}
          className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 shadow-sm space-y-4"
        >
          <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3">
            <KeyRound className="h-4 w-4 text-teal-700" />
            <h3 className="text-sm sm:text-base font-bold text-slate-900">
              {hasPasswordProvider
                ? 'পাসওয়ার্ড পরিবর্তন করুন'
                : 'অ্যাকাউন্টের পাসওয়ার্ড সেট করুন'}
            </h3>
          </div>

          <p className="text-xs text-slate-600">
            {hasPasswordProvider
              ? 'নতুন পাসওয়ার্ড লিখে সেভ করলে আপনার ইমেইল লগইন পাসওয়ার্ড আপডেট হয়ে যাবে।'
              : 'আপনি Google দিয়ে লগইন করেছেন। নিচে পাসওয়ার্ড সেট করলে ভবিষ্যতে ইমেইল ও পাসওয়ার্ড দিয়েও লগইন করতে পারবেন।'}
          </p>

          {pwdError && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-800">
              {pwdError}
            </div>
          )}
          {pwdMsg && (
            <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-800">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{pwdMsg}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              নতুন পাসওয়ার্ড
            </label>
            <div className="relative">
              <input
                type={showNewPwd ? 'text' : 'password'}
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="কমপক্ষে ৬ অক্ষর"
                className="w-full min-h-[42px] rounded-xl border border-slate-200 bg-white pl-3.5 pr-10 text-sm text-slate-900 focus:border-teal-600 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowNewPwd((v) => !v)}
                aria-label="Toggle password visibility"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700"
              >
                {showNewPwd ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              পাসওয়ার্ড নিশ্চিত করুন
            </label>
            <div className="relative">
              <input
                type={showConfirmPwd ? 'text' : 'password'}
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="আবার লিখুন"
                className="w-full min-h-[42px] rounded-xl border border-slate-200 bg-white pl-3.5 pr-10 text-sm text-slate-900 focus:border-teal-600 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPwd((v) => !v)}
                aria-label="Toggle confirm password visibility"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700"
              >
                {showConfirmPwd ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={savingPwd}
            className="w-full sm:w-auto inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl bg-teal-600 px-5 text-sm font-semibold text-white hover:bg-teal-700 disabled:opacity-60 transition-colors"
          >
            <KeyRound className="h-4 w-4" />
            {savingPwd
              ? 'সেভ হচ্ছে...'
              : hasPasswordProvider
                ? 'পাসওয়ার্ড আপডেট করুন'
                : 'পাসওয়ার্ড সেট করুন'}
          </button>
        </form>
      </div>

      {/* Quick Control Shortcuts */}
      <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-sm">
        <div className="border-b border-slate-200 bg-slate-50 px-4 sm:px-5 py-3">
          <h3 className="text-sm font-semibold text-slate-900">
            {isAdmin ? 'অ্যাডমিন কন্ট্রোল ও শর্টকাট' : 'দ্রুত শর্টকাট'}
          </h3>
        </div>
        <div className="grid grid-cols-2 xl:grid-cols-4 gap-px bg-slate-100">
          {quickLinks.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.to}
                to={item.to}
                className="flex items-start gap-2.5 sm:gap-3 bg-white p-3 sm:p-4 hover:bg-slate-50 transition-colors min-h-[60px]"
              >
                <div className="rounded-lg bg-indigo-50 p-1.5 sm:p-2 text-indigo-600 shrink-0">
                  <Icon className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs sm:text-sm font-semibold text-slate-900 leading-snug line-clamp-2 sm:truncate">
                    {item.label}
                  </p>
                  <p className="hidden sm:block text-xs text-slate-500 mt-0.5 truncate">
                    {item.sub}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
