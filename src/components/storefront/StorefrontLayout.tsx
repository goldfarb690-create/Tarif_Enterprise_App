import React, { useEffect, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useSitePrefs } from '../../context/SitePrefsContext';

export function StorefrontLayout({ children }: { children: React.ReactNode }) {
  const { dbUser } = useAuth();
  const { lang, setLang, siteSettings } = useSitePrefs();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!menuOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [menuOpen]);

  const navLinks = [
    { to: '/', label: lang === 'bn' ? 'হোম' : 'Home', end: true },
    { to: '/about', label: lang === 'bn' ? 'আমাদের সম্পর্কে' : 'About' },
    { to: '/blog', label: lang === 'bn' ? 'ব্লগ' : 'Blog' },
  ];

  const ctaLabel = dbUser
    ? lang === 'bn'
      ? 'ড্যাশবোর্ড'
      : 'Dashboard'
    : lang === 'bn'
      ? 'লগইন'
      : 'Sign In';
  const ctaTo = dbUser ? '/dashboard' : '/login';

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900 overflow-x-hidden">
      {/* Fixed Top Bar Contract: Zone 1 Brand — Zone 2 Links — Zone 3 Primary Action */}
      <header className="fixed top-0 inset-x-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur shadow-xs">
        <div className="max-w-7xl mx-auto flex h-14 sm:h-16 items-center justify-between gap-4 sm:gap-8 px-4 sm:px-6 lg:px-8">
          <Link
            to="/"
            className="text-base sm:text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            {siteSettings.businessName}
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
            {navLinks.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `whitespace-nowrap shrink-0 transition-colors hover:text-slate-900 ${
                    isActive
                      ? 'text-slate-900 font-semibold underline underline-offset-8 decoration-2 decoration-slate-900'
                      : ''
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <Link
              to={ctaTo}
              className="hidden sm:inline-flex min-h-[38px] items-center justify-center rounded-lg border border-slate-300 bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
            >
              {ctaLabel}
            </Link>

            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="Open navigation menu"
              className="md:hidden min-h-[42px] min-w-[42px] flex items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-100"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Right-Side Mobile Slide-Over Drawer */}
      {menuOpen && (
        <div className="fixed inset-0 z-50 flex justify-end md:hidden">
          <div
            className="drawer-backdrop-fade fixed inset-0 bg-slate-950/55 backdrop-blur-xs"
            onClick={() => setMenuOpen(false)}
          />
          <aside className="drawer-slide-right relative z-10 flex h-full w-72 max-w-[85vw] flex-col border-l border-slate-200 bg-white shadow-2xl">
            <div className="flex h-14 items-center justify-between border-b border-slate-200 px-4">
              <span className="text-base font-bold tracking-tight text-slate-900">
                {siteSettings.businessName}
              </span>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                aria-label="Close navigation menu"
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <nav className="no-scrollbar flex-1 overflow-y-auto px-3 py-4 space-y-1">
              {navLinks.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => setMenuOpen(false)}
                  className={({ isActive }) =>
                    `flex min-h-[46px] items-center rounded-xl px-4 text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-slate-900 text-white font-semibold'
                        : 'text-slate-700 hover:bg-slate-100'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}

              <div className="my-3 border-t border-slate-100" />

              {!dbUser && (
                <Link
                  to="/register"
                  onClick={() => setMenuOpen(false)}
                  className="flex min-h-[46px] items-center rounded-xl px-4 text-sm font-medium text-slate-700 hover:bg-slate-100"
                >
                  {lang === 'bn' ? 'রেজিস্ট্রেশন' : 'Register'}
                </Link>
              )}
            </nav>

            <div className="border-t border-slate-200 bg-slate-50 p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-slate-600">
                  {lang === 'bn' ? 'ভাষা' : 'Language'}
                </span>
                <div className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5">
                  <button
                    type="button"
                    onClick={() => setLang('bn')}
                    className={`min-h-[34px] rounded-md px-3 text-xs font-semibold transition-colors ${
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
                    className={`min-h-[34px] rounded-md px-3 text-xs font-semibold transition-colors ${
                      lang === 'en'
                        ? 'bg-slate-900 text-white'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    English
                  </button>
                </div>
              </div>

              <Link
                to={ctaTo}
                onClick={() => setMenuOpen(false)}
                className="w-full min-h-[46px] inline-flex items-center justify-center rounded-xl bg-slate-900 px-4 text-sm font-semibold text-white hover:bg-slate-800 transition-colors"
              >
                {ctaLabel}
              </Link>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content offset for fixed top header */}
      <main className="flex-1 pt-14 sm:pt-16">{children}</main>

      <footer className="border-t border-slate-200 bg-slate-50 text-slate-600">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
            <div className="col-span-2 lg:col-span-1 space-y-2.5 sm:space-y-3">
              <p className="text-base font-bold tracking-tight text-slate-900">
                {siteSettings.businessName}
              </p>
              <p className="text-sm leading-relaxed text-slate-600 max-w-xs">
                {lang === 'bn' ? siteSettings.taglineBn : siteSettings.taglineEn}
              </p>
              {(siteSettings.phone || siteSettings.email || siteSettings.addressBn || siteSettings.addressEn) && (
                <div className="pt-1 space-y-1 text-xs text-slate-600">
                  {siteSettings.phone && (
                    <p className="font-mono">
                      {lang === 'bn' ? 'ফোন: ' : 'Phone: '}
                      {siteSettings.phone}
                    </p>
                  )}
                  {siteSettings.email && (
                    <p className="font-mono">{siteSettings.email}</p>
                  )}
                  {(lang === 'bn'
                    ? siteSettings.addressBn
                    : siteSettings.addressEn) && (
                    <p>
                      {lang === 'bn'
                        ? siteSettings.addressBn
                        : siteSettings.addressEn}
                    </p>
                  )}
                </div>
              )}
            </div>

            <div>
              <p className="text-sm font-semibold text-slate-900 mb-3">
                {lang === 'bn' ? 'পেজসমূহ' : 'Pages'}
              </p>
              <ul className="space-y-2 text-sm">
                <li>
                  <Link to="/" className="hover:text-slate-900">
                    {lang === 'bn' ? 'হোম' : 'Home'}
                  </Link>
                </li>
                <li>
                  <Link to="/about" className="hover:text-slate-900">
                    {lang === 'bn' ? 'আমাদের সম্পর্কে' : 'About'}
                  </Link>
                </li>
                <li>
                  <Link to="/blog" className="hover:text-slate-900">
                    {lang === 'bn' ? 'ব্লগ ও গাইড' : 'Blog & Guides'}
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <p className="text-sm font-semibold text-slate-900 mb-3">
                {lang === 'bn' ? 'অ্যাকাউন্ট' : 'Account'}
              </p>
              <ul className="space-y-2 text-sm">
                <li>
                  <Link to="/login" className="hover:text-slate-900">
                    {lang === 'bn' ? 'লগইন' : 'Sign In'}
                  </Link>
                </li>
                <li>
                  <Link to="/register" className="hover:text-slate-900">
                    {lang === 'bn' ? 'রেজিস্ট্রেশন' : 'Register'}
                  </Link>
                </li>
                {dbUser && (
                  <li>
                    <Link to="/dashboard" className="hover:text-slate-900">
                      {lang === 'bn' ? 'ERP ড্যাশবোর্ড' : 'ERP Dashboard'}
                    </Link>
                  </li>
                )}
              </ul>
            </div>

            <div className="col-span-2 lg:col-span-1 space-y-3">
              <p className="text-sm font-semibold text-slate-900">
                {lang === 'bn' ? 'ওয়েবসাইটের ভাষা' : 'Language'}
              </p>
              <div className="inline-flex rounded-lg border border-slate-200 bg-white p-1">
                <button
                  type="button"
                  onClick={() => setLang('bn')}
                  className={`min-h-[36px] rounded-md px-3 text-xs font-semibold transition-colors ${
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
                  className={`min-h-[36px] rounded-md px-3 text-xs font-semibold transition-colors ${
                    lang === 'en'
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  English
                </button>
              </div>
              <p className="text-xs text-slate-500">
                {lang === 'bn' ? siteSettings.hoursBn : siteSettings.hoursEn}
              </p>
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-slate-500">
            <p>
              © {new Date().getFullYear()} {siteSettings.businessName}.{' '}
              {lang === 'bn' ? 'সর্বস্বত্ব সংরক্ষিত।' : 'All rights reserved.'}
            </p>
            <p>
              {lang === 'bn'
                ? siteSettings.footerNoteBn
                : siteSettings.footerNoteEn}
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
