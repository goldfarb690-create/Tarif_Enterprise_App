import React, { useState } from 'react';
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
  History,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  PackageCheck,
  Receipt,
  ShieldCheck,
  ShoppingCart,
  Truck,
  UserCheck,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { AuthProvider, useAuth } from './context/AuthContext';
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
    to: '/',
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
];

function getPageBreadcrumb(pathname: string): string {
  if (pathname === '/') return 'ড্যাশবোর্ড';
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
  return 'Tarif Enterprise';
}

function ErpShell() {
  const { dbUser, loading, authError, signInWithGoogle, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-900 text-white px-4">
        <div className="text-center space-y-2">
          <p className="text-xl font-bold tracking-tight">Tarif Enterprise</p>
          <p className="text-sm text-teal-300">ERP সিস্টেম লোড হচ্ছে...</p>
        </div>
      </div>
    );
  }

  if (!dbUser) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-950 via-slate-900 to-teal-950 p-4 sm:p-6">
        <div className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-12 rounded-2xl border border-slate-700/70 bg-white shadow-2xl overflow-hidden">
          <div className="md:col-span-7 bg-gradient-to-br from-slate-900 via-teal-950 to-teal-900 p-6 sm:p-10 text-white flex flex-col justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-teal-300">
                Hardware &amp; Construction ERP
              </p>
              <h1 className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-white">
                Tarif Enterprise
              </h1>
              <p className="mt-2 text-xs sm:text-sm text-slate-300">
                রড, সিমেন্ট, টিন, পাইপ ও মোটর ব্যবসার সম্পূর্ণ হিসাব, মাল্টি-ইউনিট স্টক এবং লেজার ম্যানেজমেন্ট।
              </p>

              <div className="mt-6 sm:mt-8 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="rounded-xl border border-white/10 bg-white/5 p-3.5">
                  <p className="font-semibold text-teal-300">মাল্টি-ইউনিট স্টক</p>
                  <p className="mt-1 text-slate-300">
                    TON / KG, BUNDLE / PIECE এবং FEET স্বয়ংক্রিয় কনভার্সন
                  </p>
                </div>
                <div className="rounded-xl border border-white/10 bg-white/5 p-3.5">
                  <p className="font-semibold text-sky-300">Weighted Avg Cost</p>
                  <p className="mt-1 text-slate-300">
                    গাড়ি ভাড়া সহ সঠিক গড় ক্রয়মূল্য ও লাভের হিসাব
                  </p>
                </div>
                <div className="rounded-xl border border-white/10 bg-white/5 p-3.5">
                  <p className="font-semibold text-amber-300">ডুয়াল A4 প্রিন্ট</p>
                  <p className="mt-1 text-slate-300">
                    বকেয়াসহ কাস্টমার ইনভয়েস ও দাম-ছাড়া ডেলিভারি চালান
                  </p>
                </div>
                <div className="rounded-xl border border-white/10 bg-white/5 p-3.5">
                  <p className="font-semibold text-emerald-300">দৈনিক ক্যাশবুক</p>
                  <p className="mt-1 text-slate-300">
                    নগদ বিক্রি, বাকি আদায়, দোকান খরচ ও হাতের ক্যাশ
                  </p>
                </div>
              </div>
            </div>

            <p className="mt-6 sm:mt-8 text-xs text-slate-400">
              Role-Based Access Control · PostgreSQL Cloud Ledger
            </p>
          </div>

          <div className="md:col-span-5 p-6 sm:p-10 flex flex-col justify-center bg-white">
            <div className="flex items-center gap-2 text-teal-700">
              <UserCheck className="h-5 w-5" />
              <span className="text-xs font-semibold uppercase tracking-wider">
                Account Sign-In
              </span>
            </div>
            <h2 className="mt-2 text-lg sm:text-xl font-bold text-slate-900">
              ড্যাশবোর্ডে প্রবেশ করুন
            </h2>
            <p className="mt-1.5 text-sm text-slate-600">
              আপনার অনুমোদিত Google অ্যাকাউন্ট দিয়ে লগইন করুন।
            </p>

            {authError && (
              <div className="mt-4 rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">
                {authError}
              </div>
            )}

            <button
              type="button"
              onClick={signInWithGoogle}
              className="mt-6 w-full min-h-[46px] rounded-xl bg-teal-700 px-4 py-3 text-sm font-semibold text-white hover:bg-teal-800 shadow-sm transition-colors"
            >
              Google অ্যাকাউন্ট দিয়ে সাইন-ইন করুন
            </button>
          </div>
        </div>
      </div>
    );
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
            to="/"
            className="text-base font-bold tracking-tight text-white whitespace-nowrap"
          >
            Tarif Enterprise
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

        <div className="border-t border-slate-800 bg-slate-950/40 p-4">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-white">
                {dbUser.name}
              </p>
              <p className="truncate text-[11px] text-slate-400">
                {dbUser.email}
              </p>
            </div>
            <button
              type="button"
              onClick={logout}
              title="Sign Out"
              className="rounded-lg border border-slate-700 bg-slate-800 p-2 text-slate-300 hover:bg-slate-700 hover:text-white"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Slide-Over Drawer */}
      {mobileMenuOpen && (
        <div className="no-print fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-10 flex w-72 max-w-[85vw] flex-col bg-slate-900 text-white border-r border-slate-800 h-full">
            <div className="flex h-14 items-center justify-between border-b border-slate-800 px-4 bg-slate-950/60">
              <div>
                <span className="text-base font-bold text-white block leading-tight">
                  Tarif Enterprise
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
        <header className="no-print sticky top-0 z-30 flex h-14 sm:h-16 items-center justify-between gap-3 sm:gap-8 border-b border-slate-200/90 bg-white/95 backdrop-blur px-3 sm:px-6 shadow-xs">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 lg:hidden shrink-0"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <Link
                to="/"
                className="text-slate-400 hover:text-slate-700 hidden sm:inline whitespace-nowrap"
              >
                Tarif Enterprise
              </Link>
              <span className="text-slate-300 hidden sm:inline">/</span>
              <span className="font-semibold text-slate-900 truncate max-w-[160px] sm:max-w-none">
                {currentBreadcrumb}
              </span>
            </div>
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
          </div>
        </header>

        <main className="flex-1 p-3 sm:p-6 max-w-7xl w-full mx-auto">
          <Routes>
            <Route path="/" element={<DashboardPage role={dbUser.role} />} />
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
                  <Navigate to="/" replace />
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
                  <Navigate to="/" replace />
                )
              }
            />
            <Route
              path="/team"
              element={
                dbUser.role === 'ADMIN' ? (
                  <TeamPage currentUserId={dbUser.id} />
                ) : (
                  <Navigate to="/" replace />
                )
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <ErpShell />
    </AuthProvider>
  );
}
