import React from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart3,
  ExternalLink,
  History,
  LogOut,
  Mail,
  PackageCheck,
  Receipt,
  ShieldCheck,
  User,
  Wallet,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { PageHeader } from '../components/ui/PageHeader';

export function ProfilePage() {
  const { dbUser, firebaseUser, logout } = useAuth();

  if (!dbUser) return null;

  const isAdmin = dbUser.role === 'ADMIN';
  const initials = (dbUser.name || dbUser.email || 'U')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');

  const quickLinks = [
    {
      to: '/sales',
      label: 'সেলস হিস্ট্রি ও ইনভয়েস',
      icon: History,
    },
    {
      to: '/cashbook',
      label: 'দৈনিক ক্যাশবুক',
      icon: Wallet,
    },
    {
      to: '/expenses',
      label: 'দৈনিক খরচ',
      icon: Receipt,
    },
    ...(isAdmin
      ? [
          {
            to: '/purchases',
            label: 'মাল ক্রয় (Stock In)',
            icon: PackageCheck,
          },
          {
            to: '/reports',
            label: 'লাভ-ক্ষতি ও স্টক ভ্যালুয়েশন',
            icon: BarChart3,
          },
          {
            to: '/team',
            label: 'টিম ও রোল কন্ট্রোল',
            icon: ShieldCheck,
          },
        ]
      : []),
    {
      to: '/',
      label: 'স্টোরফ্রন্ট ওয়েবসাইট দেখুন',
      icon: ExternalLink,
    },
  ];

  return (
    <div className="space-y-5 sm:space-y-6">
      <PageHeader
        title="আমার প্রোফাইল"
        subtitle="আপনার অ্যাকাউন্টের তথ্য, রোল এবং দ্রুত নেভিগেশন"
        theme="indigo"
      />

      {/* User Identity Card */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            {firebaseUser?.photoURL ? (
              <img
                src={firebaseUser.photoURL}
                alt={dbUser.name}
                referrerPolicy="no-referrer"
                className="h-14 w-14 sm:h-16 sm:w-16 rounded-full object-cover border border-slate-200 shrink-0"
              />
            ) : (
              <div className="h-14 w-14 sm:h-16 sm:w-16 rounded-full bg-indigo-600 text-white flex items-center justify-center text-lg sm:text-xl font-bold shrink-0">
                {initials || <User className="h-7 w-7" />}
              </div>
            )}

            <div className="min-w-0">
              <h2 className="text-lg sm:text-xl font-bold text-slate-900 truncate">
                {dbUser.name}
              </h2>
              <p className="mt-0.5 flex items-center gap-1.5 text-xs sm:text-sm font-mono text-slate-500 truncate">
                <Mail className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{dbUser.email}</span>
              </p>
              <p className="mt-1 text-xs font-semibold text-indigo-700">
                রোল: {dbUser.role} ·{' '}
                {firebaseUser?.emailVerified
                  ? 'ইমেইল যাচাইকৃত'
                  : 'ইমেইল যাচাই বাকি'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={logout}
            className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-5 py-2.5 text-sm font-semibold text-rose-700 hover:bg-rose-100 transition-colors shrink-0"
          >
            <LogOut className="h-4 w-4" />
            <span>লগআউট করুন</span>
          </button>
        </div>
      </div>

      {/* Quick Navigation Links */}
      <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-sm">
        <div className="border-b border-slate-200 bg-slate-50 px-5 py-3.5">
          <h3 className="text-sm font-semibold text-slate-900">দ্রুত শর্টকাট</h3>
        </div>
        <div className="divide-y divide-slate-100">
          {quickLinks.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.to}
                to={item.to}
                className="flex min-h-[52px] items-center justify-between gap-3 px-5 py-3 text-sm font-medium text-slate-800 hover:bg-slate-50 transition-colors"
              >
                <span className="flex items-center gap-3 min-w-0">
                  <Icon className="h-4 w-4 text-indigo-600 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </span>
                <span className="text-slate-400 text-xs shrink-0">→</span>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
