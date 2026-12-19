import React, { useEffect, useState } from 'react';
import {
  Link,
  NavLink,
  Navigate,
  Route,
  Routes,
  useLocation,
} from 'react-router-dom';
import {
  BarChart3,
  BookOpen,
  ExternalLink,
  History,
  Home,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  PackageCheck,
  Receipt,
  Settings,
  ShieldCheck,
  ShoppingCart,
  Truck,
  User,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { SitePrefsProvider, useSitePrefs } from './context/SitePrefsContext';
import { HomePage } from './pages/storefront/HomePage';
import { AboutPage } from './pages/storefront/AboutPage';
import { BlogPage } from './pages/storefront/BlogPage';
import { AuthPage } from './pages/AuthPage';
import { DashboardPage } from './pages/DashboardPage';
import { PosBillingPage } from './pages/PosBillingPage';
import { SalesHistoryPage } from './pages/SalesHistoryPage';
import { ProductsPage } from './pages/ProductsPage';
import { PurchasesPage } from './pages/PurchasesPage';
import { PartiesListPage } from './pages/PartiesListPage';
import { PartyLedgerPage } from './pages/PartyLedgerPage';
import { ExpensesPage } from './pages/ExpensesPage';
import { CashbookPage } from './pages/CashbookPage';
import { ProfitReportsPage } from './pages/ProfitReportsPage';
import { TeamPage } from './pages/TeamPage';
import { ProfilePage } from './pages/ProfilePage';
import { SettingsPage } from './pages/SettingsPage';
import { SetPasswordModal } from './components/auth/SetPasswordModal';

interface NavItem {
  to: string;
  label: string;
  subLabel: string;
  icon: React.ComponentType<{ className?: string }>;
  adminOnly?: boolean;
  end?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  {
    to: '/dashboard',
    label: 'ড্যাশবোর্ড',
    subLabel: 'Overview',
    icon: LayoutDashboard,
    end: true,
  },
  {
    to: '/pos',
    label: 'নতুন বিল / POS',
    subLabel: 'Billing Counter',
    icon: ShoppingCart,
  },
  {
    to: '/sales',
    label: 'সেলস হিস্ট্রি',
    subLabel: 'Invoices & Challan',
    icon: History,
  },
  {
    to: '/products',
    label: 'প্রোডাক্ট ও স্টক',
    subLabel: 'Multi-Unit Stock',
    icon: Package,
  },
  {
    to: '/purchases',
    label: 'মাল ক্রয় (Stock In)',
    subLabel: 'Weighted Avg Cost',
    icon: PackageCheck,
    adminOnly: true,
  },
  {
    to: '/customers',
    label: 'কাস্টমার ও বকেয়া',
    subLabel: 'Due Collection',
    icon: Users,
  },
  {
    to: '/suppliers',
    label: 'সাপ্লায়ার ও দেনা',
    subLabel: 'Supplier Ledger',
    icon: Truck,
  },
  {
    to: '/expenses',
    label: 'দৈনিক খরচ',
    subLabel: 'Shop Expenses',
    icon: Receipt,
  },
  {
    to: '/cashbook',
    label: 'দৈনিক ক্যাশবুক',
    subLabel: 'Daily Cashbook',
    icon: Wallet,
  },
  {
    to: '/reports',
    label: 'লাভ-ক্ষতি ও ভ্যালুয়েশন',
    subLabel: 'Profit & Stock',
    icon: BarChart3,
    adminOnly: true,
  },
  {
    to: '/team',
    label: 'টিম ও রোল',
    subLabel: 'Access Control',
    icon: ShieldCheck,
    adminOnly: true,
  },
  {
    to: '/settings',
    label: 'ওয়েবসাইট সেটিংস',
    subLabel: 'Site & Contact Info',
    icon: Settings,
    adminOnly: true,
  },
  {
    to: '/profile',
    label: 'অ্যাডমিন প্রোফাইল',
    subLabel: 'Account & Security',
    icon: User,
  },
];

function getPageBreadcrumb(pathname: string): string {
  if (pathname === '/dashboard') return 'ড্যাশবোর্ড';
  if (pathname.startsWith('/pos')) return 'নতুন বিল / POS';
  if (pathname.startsWith('/sales')) return 'সেলস হিস্ট্রি';
  if (pathname.startsWith('/products')) return 'প্রোডাক্ট ও স্টক';
  if (pathname.startsWith('/purchases')) return 'মাল ক্রয় (Stock In)';
  if (pathname.startsWith('/customers')) return 'কাস্টমার ও বকেয়া';
  if (pathname.startsWith('/suppliers')) return 'সাপ্লায়ার ও দেনা';
  if (pathname.startsWith('/parties/')) return 'পার্টি লেজার';
  if (pathname.startsWith('/expenses')) return 'দৈনিক খরচ';
  if (pathname.startsWith('/cashbook')) return 'দৈনিক ক্যাশবুক';
  if (pathname.startsWith('/reports')) return 'লাভ-ক্ষতি ও ভ্যালুয়েশন';
  if (pathname.startsWith('/team')) return 'টিম ও রোল';
  if (pathname.startsWith('/settings')) return 'ওয়েবসাইট সেটিংস';
  if (pathname.startsWith('/profile')) return 'অ্যাডমিন প্রোফাইল';
  return 'Tarif Enterprise';
}

function ErpShell() {
  const { dbUser, firebaseUser, loading, logout } = useAuth();
  const { siteSettings } = useSitePrefs();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const brandTitle =
    siteSettings.adminBrandTitle || siteSettings.businessName || 'Tarif Enterprise';

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [mobileMenuOpen]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-900 text-white px-4">
        <div className="text-center space-y-2">
          <p className="text-xl font-bold tracking-tight">{brandTitle}</p>
          <p className="text-sm text-teal-300">ERP সিস্টেম লোড হচ্ছে...</p>
        </div>
      </div>
    );
  }

  if (!dbUser) {
    return <Navigate to="/login" replace />;
  }

  const visibleNav = NAV_ITEMS.filter(
    (item) => !item.adminOnly || dbUser.role === 'ADMIN'
  );
  const currentBreadcrumb = getPageBreadcrumb(location.pathname);

  return (
    <div className="min-h-screen flex bg-[#eaf0f6] text-slate-900 overflow-x-hidden">
      {/* Desktop Sidebar */}
      <aside className="no-print hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 bg-slate-900 text-slate-100 border-r border-slate-800">
        <div className="flex h-16 items-center justify-between border-b border-slate-800 px-5 bg-slate-950/60">
          <Link
            to="/dashboard"
            className="text-base font-bold tracking-tight text-white whitespace-nowrap"
          >
            {brandTitle}
          </Link>
          <span className="text-[11px] font-mono font-semibold text-teal-300">
            {dbUser.role}
          </span>
        </div>

        <nav className="no-scrollbar flex-1 overflow-y-auto px-3 py-3 space-y-1">
          {visibleNav.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `w-full flex items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors ${
                    isActive
                      ? 'bg-teal-600 text-white shadow-sm'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon
                      className={`h-4 w-4 shrink-0 ${
                        isActive ? 'text-white' : 'text-teal-400'
                      }`}
                    />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium leading-tight">
                        {item.label}
                      </p>
                      <p
                        className={`truncate text-[11px] mt-0.5 ${
                          isActive ? 'text-teal-100' : 'text-slate-400'
                        }`}
                      >
                        {item.subLabel}
                      </p>
                    </div>
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>

        <div className="px-3 pb-2">
          <Link
            to="/"
            className="w-full flex items-center gap-2.5 rounded-xl border border-slate-700/80 bg-slate-800/60 px-3 py-2 text-xs font-medium text-slate-200 hover:bg-slate-800 hover:text-white transition-colors"
          >
            <ExternalLink className="h-3.5 w-3.5 text-teal-400 shrink-0" />
            <span>স্টোরফ্রন্ট দেখুন</span>
          </Link>
        </div>

        <div className="shrink-0 border-t border-slate-800 bg-slate-950/40 px-4 py-3">
          <div className="flex items-center justify-between gap-2">
            <Link
              to="/profile"
              className="min-w-0 flex-1 rounded-lg p-1 -m-1 hover:bg-slate-800/70 transition-colors"
            >
              <p className="truncate text-xs font-semibold text-white">
                {dbUser.name}
              </p>
              <p className="truncate text-[11px] text-slate-400">
                {dbUser.email}
              </p>
            </Link>
            <button
              type="button"
              onClick={logout}
              title="Sign Out"
              className="rounded-lg border border-slate-700 bg-slate-800 p-2 text-slate-300 hover:bg-slate-700 hover:text-white shrink-0"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Right-Side Mobile Slide-Over Drawer */}
      {mobileMenuOpen && (
        <div className="no-print fixed inset-0 z-50 flex justify-end lg:hidden">
          <div
            className="drawer-backdrop-fade fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="drawer-slide-right relative z-10 flex w-72 max-w-[85vw] flex-col bg-slate-900 text-white border-l border-slate-800 h-full shadow-2xl">
            <div className="flex h-14 items-center justify-between border-b border-slate-800 px-4 bg-slate-950/60">
              <div>
                <span className="text-base font-bold text-white block leading-tight">
                  {brandTitle}
                </span>
                <span className="text-[11px] font-mono text-teal-300">
                  {dbUser.role}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close navigation menu"
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg text-slate-300 hover:bg-slate-800 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <nav className="no-scrollbar flex-1 overflow-y-auto px-3 py-3 space-y-1">
              {visibleNav.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    onClick={() => setMobileMenuOpen(false)}
                    className={({ isActive }) =>
                      `w-full min-h-[44px] flex items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium ${
                        isActive
                          ? 'bg-teal-600 text-white'
                          : 'text-slate-300 hover:bg-slate-800'
                      }`
                    }
                  >
                    <Icon className="h-4 w-4 shrink-0 text-teal-400" />
                    <span className="truncate">{item.label}</span>
                  </NavLink>
                );
              })}
            </nav>

            <div className="px-3 pb-2">
              <Link
                to="/"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full min-h-[42px] flex items-center gap-2.5 rounded-xl border border-slate-700/80 bg-slate-800/60 px-3 py-2 text-xs font-medium text-slate-200 hover:bg-slate-800"
              >
                <ExternalLink className="h-3.5 w-3.5 text-teal-400 shrink-0" />
                <span>স্টোরফ্রন্ট দেখুন</span>
              </Link>
            </div>

            <div className="border-t border-slate-800 bg-slate-950/50 p-4 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-semibold text-white truncate">
                  {dbUser.name}
                </p>
                <p className="text-[11px] text-slate-400 truncate">
                  {dbUser.email}
                </p>
              </div>
              <button
                type="button"
                onClick={logout}
                aria-label="Sign out"
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg border border-slate-700 bg-slate-800 text-slate-300 hover:text-white shrink-0"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Viewport */}
      <div className="flex-1 flex flex-col lg:pl-64 min-w-0">
        <header className="no-print fixed top-0 left-0 right-0 lg:left-64 z-30 flex h-14 sm:h-16 items-center justify-between gap-3 sm:gap-8 border-b border-slate-200/90 bg-white/95 backdrop-blur px-3 sm:px-6 shadow-xs">
          <div className="flex items-center gap-2 text-sm min-w-0">
            <Link
              to="/dashboard"
              className="text-slate-400 hover:text-slate-700 hidden sm:inline whitespace-nowrap"
            >
              {brandTitle}
            </Link>
            <span className="text-slate-300 hidden sm:inline">/</span>
            <span className="font-semibold text-slate-900 truncate max-w-[190px] sm:max-w-none">
              {currentBreadcrumb}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {location.pathname !== '/pos' && (
              <Link
                to="/pos"
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 transition-colors whitespace-nowrap shrink-0 shadow-xs"
              >
                <BookOpen className="h-3.5 w-3.5" />
                <span>নতুন বিল</span>
                <span className="hidden sm:inline">/ POS</span>
              </Link>
            )}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="min-h-[42px] min-w-[42px] flex items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 lg:hidden shrink-0"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </header>

        <main className="flex-1 mt-14 sm:mt-16 pb-24 lg:pb-8 p-3 sm:p-5 lg:p-6 xl:p-8 w-full">
          <Routes>
            <Route path="/dashboard" element={<DashboardPage role={dbUser.role} />} />
            <Route path="/pos" element={<PosBillingPage />} />
            <Route path="/sales" element={<SalesHistoryPage />} />
            <Route
              path="/products"
              element={<ProductsPage role={dbUser.role} />}
            />
            <Route
              path="/purchases"
              element={
                dbUser.role === 'ADMIN' ? (
                  <PurchasesPage />
                ) : (
                  <Navigate to="/dashboard" replace />
                )
              }
            />
            <Route
              path="/customers"
              element={<PartiesListPage partyType="CUSTOMER" />}
            />
            <Route
              path="/suppliers"
              element={<PartiesListPage partyType="SUPPLIER" />}
            />
            <Route path="/parties/:id" element={<PartyLedgerPage />} />
            <Route
              path="/expenses"
              element={<ExpensesPage role={dbUser.role} />}
            />
            <Route path="/cashbook" element={<CashbookPage />} />
            <Route
              path="/reports"
              element={
                dbUser.role === 'ADMIN' ? (
                  <ProfitReportsPage />
                ) : (
                  <Navigate to="/dashboard" replace />
                )
              }
            />
            <Route
              path="/team"
              element={
                dbUser.role === 'ADMIN' ? (
                  <TeamPage currentUserId={dbUser.id} />
                ) : (
                  <Navigate to="/dashboard" replace />
                )
              }
            />
            <Route
              path="/settings"
              element={
                dbUser.role === 'ADMIN' ? (
                  <SettingsPage />
                ) : (
                  <Navigate to="/dashboard" replace />
                )
              }
            />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </main>

        <SetPasswordModal />

        {/* Mobile Fixed Bottom Navigation Bar (active page marked with circle) */}
        <nav
          aria-label="Mobile quick navigation"
          className="no-print fixed bottom-0 inset-x-0 z-30 lg:hidden border-t border-slate-200/90 bg-white/95 backdrop-blur shadow-[0_-4px_20px_rgba(15,23,42,0.06)]"
        >
          <div className="grid grid-cols-5 items-end h-[58px] max-w-lg mx-auto px-1">
            {[
              { to: '/products', label: 'স্টক', icon: Package, end: false },
              { to: '/pos', label: 'নতুন বিল', icon: ShoppingCart, end: false },
              { to: '/dashboard', label: 'ড্যাশবোর্ড', icon: Home, end: true },
              { to: '/customers', label: 'কাস্টমার', icon: Users, end: false },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className="flex flex-col items-center justify-end h-full pb-1.5 group"
                >
                  {({ isActive }) => (
                    <>
                      <span
                        className={`flex items-center justify-center rounded-full transition-transform duration-150 group-active:scale-95 ${
                          isActive
                            ? '-mt-6 h-12 w-12 bg-indigo-600 text-white shadow-lg ring-4 ring-white'
                            : 'h-7 w-7 text-slate-500 group-hover:text-slate-900'
                        }`}
                      >
                        <Icon className="h-5 w-5" />
                      </span>
                      <span
                        className={`mt-0.5 text-[11px] leading-none truncate ${
                          isActive
                            ? 'font-semibold text-indigo-600'
                            : 'font-medium text-slate-500'
                        }`}
                      >
                        {item.label}
                      </span>
                    </>
                  )}
                </NavLink>
              );
            })}

            <NavLink
              to="/profile"
              className="flex flex-col items-center justify-end h-full pb-1.5 group"
            >
              {({ isActive }) => (
                <>
                  <span
                    className={`flex items-center justify-center rounded-full transition-transform duration-150 group-active:scale-95 ${
                      isActive
                        ? '-mt-6 h-12 w-12 bg-indigo-600 text-white shadow-lg ring-4 ring-white p-0.5'
                        : 'h-7 w-7'
                    }`}
                  >
                    {firebaseUser?.photoURL ? (
                      <img
                        src={firebaseUser.photoURL}
                        alt={dbUser.name}
                        referrerPolicy="no-referrer"
                        className={`rounded-full object-cover ${
                          isActive
                            ? 'h-full w-full ring-2 ring-white'
                            : 'h-6 w-6 ring-1 ring-slate-300'
                        }`}
                      />
                    ) : (
                      <span
                        className={`flex items-center justify-center rounded-full font-bold ${
                          isActive
                            ? 'h-full w-full bg-indigo-600 text-white text-sm'
                            : 'h-6 w-6 bg-slate-200 text-slate-700 text-[10px]'
                        }`}
                      >
                        {(dbUser.name || 'U').trim().charAt(0).toUpperCase() || (
                          <User className="h-3.5 w-3.5" />
                        )}
                      </span>
                    )}
                  </span>
                  <span
                    className={`mt-0.5 text-[11px] leading-none truncate ${
                      isActive
                        ? 'font-semibold text-indigo-600'
                        : 'font-medium text-slate-500'
                    }`}
                  >
                    প্রোফাইল
                  </span>
                </>
              )}
            </NavLink>
          </div>
        </nav>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <SitePrefsProvider>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/blog" element={<BlogPage />} />
          <Route path="/login" element={<AuthPage mode="login" />} />
          <Route path="/register" element={<AuthPage mode="register" />} />
          <Route path="/*" element={<ErpShell />} />
        </Routes>
      </AuthProvider>
    </SitePrefsProvider>
  );
}
