import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  Banknote,
  Boxes,
  PackagePlus,
  Printer,
  ShoppingCart,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import { apiFetch } from '../lib/api';
import { formatBDT, formatQty } from '../lib/unit-converter';
import { DashboardData, SaleRecord, UserRole } from '../types/erp';
import { PrintDocumentModal } from '../components/print/PrintDocumentModal';
import { PageHeader } from '../components/ui/PageHeader';
import { useSitePrefs } from '../context/SitePrefsContext';

export function DashboardPage({ role }: { role: UserRole }) {
  const { siteSettings } = useSitePrefs();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [seeding, setSeeding] = useState(false);
  const [demoSeeding, setDemoSeeding] = useState(false);
  const [demoMessage, setDemoMessage] = useState<string | null>(null);
  const [printSale, setPrintSale] = useState<{
    sale: SaleRecord;
    mode: 'invoice' | 'challan';
  } | null>(null);

  const loadDashboard = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await apiFetch<DashboardData>('/api/dashboard');
      setData(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load dashboard.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const handleSeedCatalog = async () => {
    try {
      setSeeding(true);
      await apiFetch('/api/products/seed-catalog', { method: 'POST' });
      await loadDashboard();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Could not load starter catalog.'
      );
    } finally {
      setSeeding(false);
    }
  };

  const handleSeedDemo = async () => {
    try {
      setDemoSeeding(true);
      setDemoMessage(null);
      await apiFetch('/api/demo/seed', { method: 'POST' });
      await loadDashboard();
      setDemoMessage(
        'নমুনা ডেমো ডাটা যুক্ত হয়েছে: ১টি ক্রয় (PUR-DEMO-001), ১টি বিক্রয় (INV-DEMO-001), ১ জন কাস্টমার, ১ জন সাপ্লায়ার ও ১টি খরচ।'
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Could not seed demo data.'
      );
    } finally {
      setDemoSeeding(false);
    }
  };

  const openPrintForInvoice = async (
    saleId: number,
    mode: 'invoice' | 'challan'
  ) => {
    try {
      const res = await apiFetch<{ sales: SaleRecord[] }>('/api/sales');
      const found = res.sales.find((s) => s.id === saleId);
      if (found) setPrintSale({ sale: found, mode });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Could not load invoice details.'
      );
    }
  };

  if (loading) {
    return (
      <div className="space-y-4 sm:space-y-6">
        <div className="h-24 rounded-xl bg-slate-800/80 animate-pulse" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="h-24 sm:h-28 rounded-xl border border-slate-200 bg-white animate-pulse"
            />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-800">
        <p className="font-semibold">ড্যাশবোর্ড লোড করা যায়নি</p>
        <p className="mt-1">{error}</p>
        <button
          type="button"
          onClick={loadDashboard}
          className="mt-4 min-h-[40px] rounded-lg bg-rose-700 px-4 py-2 text-xs font-medium text-white hover:bg-rose-800"
        >
          আবার চেষ্টা করুন
        </button>
      </div>
    );
  }

  if (!data) return null;
  const { summary, lowStockProducts, recentSales } = data;

  return (
    <div className="space-y-4 sm:space-y-6">
      <PageHeader
        title={
          siteSettings.dashboardTitle ||
          `${siteSettings.adminBrandTitle || siteSettings.businessName} — ড্যাশবোর্ড ওভারভিউ`
        }
        subtitle={
          siteSettings.dashboardSubtitle ||
          'আজকের নগদ ক্যাশ, বিক্রয়, বাকি হিসাব এবং স্টক সতর্কতার লাইভ সারসংক্ষেপ'
        }
        theme="teal"
        actions={
          <>
            <Link
              to="/pos"
              className="inline-flex min-h-[40px] flex-1 sm:flex-initial items-center justify-center gap-2 rounded-lg bg-teal-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-teal-400 transition-colors whitespace-nowrap"
            >
              <ShoppingCart className="h-4 w-4" />
              নতুন বিল / POS
            </Link>
            <Link
              to="/cashbook"
              className="inline-flex min-h-[40px] flex-1 sm:flex-initial items-center justify-center gap-2 rounded-lg border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold text-white hover:bg-white/20 transition-colors whitespace-nowrap"
            >
              দৈনিক ক্যাশবুক
            </Link>
          </>
        }
      />

      {demoMessage && (
        <div className="flex items-start justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs sm:text-sm text-emerald-900">
          <p className="font-medium">{demoMessage}</p>
          <button
            type="button"
            onClick={() => setDemoMessage(null)}
            className="text-xs font-semibold text-emerald-800 hover:text-emerald-950 whitespace-nowrap"
          >
            বন্ধ করুন
          </button>
        </div>
      )}

      {summary.totalProducts === 0 && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl border border-indigo-200 bg-gradient-to-r from-indigo-50 via-white to-teal-50 p-4 sm:p-6 shadow-sm">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Tarif Enterprise-এ স্বাগতম — আপনার ইনভেন্টরি এখনো খালি
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-slate-600">
              শুরু করতে নমুনা ডেমো ডাটা (পণ্য, ক্রয়, বিক্রয়, কাস্টমার ও সাপ্লায়ার) অথবা শুধু খালি হার্ডওয়্যার ক্যাটালগ যোগ করুন।
            </p>
          </div>
          {role === 'ADMIN' && (
            <div className="grid grid-cols-1 sm:flex sm:flex-wrap items-center gap-2 sm:gap-2.5 shrink-0 w-full sm:w-auto">
              <button
                type="button"
                disabled={demoSeeding || seeding}
                onClick={handleSeedDemo}
                className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg bg-teal-600 px-4 py-2 text-xs sm:text-sm font-medium text-white hover:bg-teal-700 disabled:opacity-60 whitespace-nowrap"
              >
                <ShoppingCart className="h-4 w-4" />
                {demoSeeding ? 'যোগ হচ্ছে...' : 'নমুনা ডেমো ডাটা যোগ করুন'}
              </button>
              <button
                type="button"
                disabled={seeding || demoSeeding}
                onClick={handleSeedCatalog}
                className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-xs sm:text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-60 whitespace-nowrap"
              >
                <PackagePlus className="h-4 w-4" />
                {seeding ? 'Loading...' : 'শুধু ক্যাটালগ যোগ করুন'}
              </button>
              <Link
                to="/products"
                className="inline-flex min-h-[42px] items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs sm:text-sm font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
              >
                প্রোডাক্ট পেজ
              </Link>
            </div>
          )}
        </div>
      )}

      {role === 'ADMIN' && summary.totalProducts > 0 && recentSales.length === 0 && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-teal-200 bg-teal-50/70 px-4 py-3.5 sm:px-5">
          <div>
            <p className="text-sm font-semibold text-slate-900">
              ক্লায়েন্ট ডেমো দেখাতে চান?
            </p>
            <p className="text-xs text-slate-600 mt-0.5">
              এক ক্লিকে ১ জন কাস্টমার, ১ জন সাপ্লায়ার, ১টি ক্রয় (PUR-DEMO-001), ১টি বিক্রয় (INV-DEMO-001) ও ১টি খরচ যোগ করুন।
            </p>
          </div>
          <button
            type="button"
            disabled={demoSeeding}
            onClick={handleSeedDemo}
            className="w-full sm:w-auto inline-flex min-h-[40px] shrink-0 items-center justify-center gap-2 rounded-lg bg-teal-600 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-700 disabled:opacity-60 whitespace-nowrap"
          >
            <PackagePlus className="h-4 w-4" />
            {demoSeeding ? 'যোগ হচ্ছে...' : 'নমুনা ডেমো ডাটা যোগ করুন'}
          </button>
        </div>
      )}

      {/* KPI Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
        <div className="rounded-xl border border-emerald-200 bg-gradient-to-br from-emerald-50/90 to-white p-3 sm:p-5 shadow-sm min-w-0">
          <div className="flex items-start justify-between gap-1.5">
            <p className="text-[11px] sm:text-xs font-semibold text-emerald-800 leading-tight">
              হাতের ক্যাশ
              <span className="hidden sm:inline"> · Cash in Hand</span>
            </p>
            <div className="rounded-lg bg-emerald-600 p-1.5 sm:p-2 text-white shrink-0">
              <Wallet className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            </div>
          </div>
          <p className="mt-2 font-mono tabular-nums text-base sm:text-2xl font-bold text-slate-900 truncate">
            {formatBDT(summary.cashInHand)}
          </p>
          <p className="mt-1 text-[11px] sm:text-xs text-slate-600 truncate">
            নগদ {formatBDT(summary.todayCashSales)}
            <span className="hidden sm:inline">
              {' '}· আদায় {formatBDT(summary.todayDueCollection)}
            </span>
          </p>
        </div>

        <div className="rounded-xl border border-sky-200 bg-gradient-to-br from-sky-50/90 to-white p-3 sm:p-5 shadow-sm min-w-0">
          <div className="flex items-start justify-between gap-1.5">
            <p className="text-[11px] sm:text-xs font-semibold text-sky-900 leading-tight">
              আজকের বিক্রি
              <span className="hidden sm:inline"> · Today Sales</span>
            </p>
            <div className="rounded-lg bg-sky-600 p-1.5 sm:p-2 text-white shrink-0">
              <Banknote className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            </div>
          </div>
          <p className="mt-2 font-mono tabular-nums text-base sm:text-2xl font-bold text-slate-900 truncate">
            {formatBDT(summary.todaySalesTotal)}
          </p>
          <p className="mt-1 text-[11px] sm:text-xs text-slate-600 truncate">
            খরচ: {formatBDT(summary.todayExpenseTotal)}
          </p>
        </div>

        <div className="rounded-xl border border-amber-200 bg-gradient-to-br from-amber-50/90 to-white p-3 sm:p-5 shadow-sm min-w-0">
          <div className="flex items-start justify-between gap-1.5">
            <p className="text-[11px] sm:text-xs font-semibold text-amber-900 leading-tight">
              কাস্টমার বকেয়া
              <span className="hidden sm:inline"> · Receivables</span>
            </p>
            <div className="rounded-lg bg-amber-600 p-1.5 sm:p-2 text-white shrink-0">
              <TrendingUp className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            </div>
          </div>
          <p className="mt-2 font-mono tabular-nums text-base sm:text-2xl font-bold text-amber-800 truncate">
            {formatBDT(summary.totalReceivables)}
          </p>
          <p className="mt-1 text-[11px] sm:text-xs text-slate-600 truncate">
            দেনা: {formatBDT(summary.totalPayables)}
          </p>
        </div>

        <div
          className={`rounded-xl border p-3 sm:p-5 shadow-sm min-w-0 ${
            summary.lowStockCount > 0
              ? 'border-rose-200 bg-gradient-to-br from-rose-50/90 to-white'
              : 'border-teal-200 bg-gradient-to-br from-teal-50/90 to-white'
          }`}
        >
          <div className="flex items-start justify-between gap-1.5">
            <p
              className={`text-[11px] sm:text-xs font-semibold leading-tight ${
                summary.lowStockCount > 0 ? 'text-rose-900' : 'text-teal-900'
              }`}
            >
              লো-স্টক
              <span className="hidden sm:inline"> অ্যালার্ট · Stock Alert</span>
            </p>
            <div
              className={`rounded-lg p-1.5 sm:p-2 text-white shrink-0 ${
                summary.lowStockCount > 0 ? 'bg-rose-600' : 'bg-teal-600'
              }`}
            >
              <Boxes className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            </div>
          </div>
          <p
            className={`mt-2 font-mono tabular-nums text-base sm:text-2xl font-bold truncate ${
              summary.lowStockCount > 0 ? 'text-rose-700' : 'text-teal-800'
            }`}
          >
            {summary.lowStockCount} / {summary.totalProducts}
          </p>
          <p className="mt-1 text-[11px] sm:text-xs text-slate-600 truncate">
            {summary.lowStockCount > 0
              ? 'স্টক সীমার নিচে'
              : 'সব স্টক স্বাভাবিক'}
          </p>
        </div>
      </div>

      {/* Admin Valuation & Net Profit */}
      {role === 'ADMIN' && (
        <div className="grid grid-cols-2 gap-2.5 sm:gap-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 rounded-xl border border-indigo-200 bg-gradient-to-r from-indigo-50 to-white p-3 sm:px-5 sm:py-4 shadow-sm min-w-0">
            <div className="min-w-0">
              <p className="text-[11px] sm:text-xs font-semibold text-indigo-900 leading-tight">
                স্টক ভ্যালুয়েশন
                <span className="hidden sm:inline"> · Stock Valuation</span>
              </p>
              <p className="mt-1 font-mono tabular-nums text-sm sm:text-xl font-bold text-slate-900 truncate">
                {formatBDT(summary.stockValuation ?? 0)}
              </p>
            </div>
            <Link
              to="/reports"
              className="w-full sm:w-auto inline-flex min-h-[34px] sm:min-h-[38px] items-center justify-center gap-1 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 whitespace-nowrap shrink-0"
            >
              রিপোর্ট <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 rounded-xl border border-teal-200 bg-gradient-to-r from-teal-50 to-white p-3 sm:px-5 sm:py-4 shadow-sm min-w-0">
            <div className="min-w-0">
              <p className="text-[11px] sm:text-xs font-semibold text-teal-900 leading-tight">
                আজকের নিট লাভ
                <span className="hidden sm:inline"> · Today Net Profit</span>
              </p>
              <p
                className={`mt-1 font-mono tabular-nums text-sm sm:text-xl font-bold truncate ${
                  (summary.todayProfit ?? 0) >= 0
                    ? 'text-emerald-700'
                    : 'text-rose-600'
                }`}
              >
                {formatBDT(summary.todayProfit ?? 0)}
              </p>
            </div>
            <Link
              to="/purchases"
              className="w-full sm:w-auto inline-flex min-h-[34px] sm:min-h-[38px] items-center justify-center gap-1 rounded-lg bg-teal-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-teal-800 whitespace-nowrap shrink-0"
            >
              মাল ক্রয় <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      )}

      {/* Operations Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
        {/* Low Stock Alert */}
        <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-200 bg-amber-50/70 px-3.5 py-3 sm:px-5 sm:py-3.5">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0" />
              <h3 className="text-sm font-semibold text-slate-900">
                লো-স্টক সতর্কতা
              </h3>
            </div>
            <Link
              to="/products"
              className="text-xs font-semibold text-amber-800 hover:text-amber-950 whitespace-nowrap"
            >
              সব পণ্য →
            </Link>
          </div>

          {lowStockProducts.length === 0 ? (
            <div className="p-6 sm:p-8 text-center text-sm text-slate-500">
              বর্তমানে কোনো পণ্য লো-স্টকে নেই।
            </div>
          ) : (
            <>
              <div className="md:hidden divide-y divide-slate-100">
                {lowStockProducts.map((p) => (
                  <div
                    key={p.id}
                    className="flex items-center justify-between gap-3 p-3.5"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold text-sm text-slate-900 truncate">
                        {p.name}
                      </p>
                      <p className="text-xs text-slate-500">
                        {p.category}
                        {p.brand ? ` · ${p.brand}` : ''} · Alert:{' '}
                        {formatQty(p.alertQty)} {p.baseUnit}
                      </p>
                    </div>
                    <span className="font-mono text-xs font-bold text-rose-600 whitespace-nowrap shrink-0">
                      {formatQty(p.currentStock)} {p.baseUnit}
                    </span>
                  </div>
                ))}
              </div>

              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                      <th className="px-5 py-3">পণ্য</th>
                      <th className="px-4 py-3 text-right">বর্তমান স্টক</th>
                      <th className="px-5 py-3 text-right">অ্যালার্ট সীমা</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {lowStockProducts.map((p) => (
                      <tr key={p.id} className="hover:bg-amber-50/30">
                        <td className="px-5 py-3">
                          <p className="font-medium text-slate-900">{p.name}</p>
                          <p className="text-xs text-slate-500">
                            {p.category}
                            {p.brand ? ` · ${p.brand}` : ''}
                          </p>
                        </td>
                        <td className="px-4 py-3 text-right font-mono font-semibold text-rose-600 whitespace-nowrap">
                          {formatQty(p.currentStock)} {p.baseUnit}
                        </td>
                        <td className="px-5 py-3 text-right font-mono text-slate-500 whitespace-nowrap">
                          {formatQty(p.alertQty)} {p.baseUnit}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>

        {/* Recent Sales */}
        <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-200 bg-sky-50/70 px-3.5 py-3 sm:px-5 sm:py-3.5">
            <div className="flex items-center gap-2">
              <ShoppingCart className="h-4 w-4 text-sky-700 shrink-0" />
              <h3 className="text-sm font-semibold text-slate-900">
                সাম্প্রতিক ইনভয়েস
              </h3>
            </div>
            <Link
              to="/sales"
              className="text-xs font-semibold text-sky-800 hover:text-sky-950 whitespace-nowrap"
            >
              সব ইনভয়েস →
            </Link>
          </div>

          {recentSales.length === 0 ? (
            <div className="p-6 sm:p-8 text-center text-sm text-slate-500">
              এখনো কোনো বিক্রয় রেকর্ড করা হয়নি।
            </div>
          ) : (
            <>
              <div className="md:hidden divide-y divide-slate-100">
                {recentSales.map((s) => (
                  <div key={s.id} className="p-3.5 space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="font-mono text-xs font-bold text-slate-900">
                          {s.invoiceNo}
                        </p>
                        <p className="text-sm font-medium text-slate-800 truncate">
                          {s.customerName}
                        </p>
                      </div>
                      <div className="text-right font-mono shrink-0">
                        <p className="text-sm font-bold text-slate-900">
                          {formatBDT(s.totalAmount)}
                        </p>
                        <p
                          className={`text-xs ${
                            s.dueAmount > 0
                              ? 'text-amber-700'
                              : 'text-emerald-700'
                          }`}
                        >
                          {s.dueAmount > 0
                            ? `বাকি ${formatBDT(s.dueAmount)}`
                            : 'পরিশোধিত'}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openPrintForInvoice(s.id, 'invoice')}
                        className="flex-1 min-h-[38px] inline-flex items-center justify-center gap-1.5 rounded-lg border border-sky-200 bg-sky-50 px-3 py-1.5 text-xs font-semibold text-sky-900"
                      >
                        <Printer className="h-3.5 w-3.5" /> মেমো
                      </button>
                      <button
                        type="button"
                        onClick={() => openPrintForInvoice(s.id, 'challan')}
                        className="flex-1 min-h-[38px] inline-flex items-center justify-center rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700"
                      >
                        চালান
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                      <th className="px-5 py-3">ইনভয়েস ও ক্রেতা</th>
                      <th className="px-4 py-3 text-right">মোট / বাকি</th>
                      <th className="px-5 py-3 text-right">প্রিন্ট</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {recentSales.map((s) => (
                      <tr key={s.id} className="hover:bg-sky-50/30">
                        <td className="px-5 py-3">
                          <p className="font-mono text-xs font-semibold text-slate-900">
                            {s.invoiceNo}
                          </p>
                          <p className="text-xs text-slate-600">
                            {s.customerName}
                          </p>
                        </td>
                        <td className="px-4 py-3 text-right font-mono whitespace-nowrap">
                          <p className="font-semibold text-slate-900">
                            {formatBDT(s.totalAmount)}
                          </p>
                          <p
                            className={`text-xs ${
                              s.dueAmount > 0
                                ? 'text-amber-700'
                                : 'text-emerald-700'
                            }`}
                          >
                            {s.dueAmount > 0
                              ? `বাকি ${formatBDT(s.dueAmount)}`
                              : 'পরিশোধিত'}
                          </p>
                        </td>
                        <td className="px-5 py-3 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => openPrintForInvoice(s.id, 'invoice')}
                              className="inline-flex items-center gap-1 rounded-md border border-sky-200 bg-sky-50 px-2.5 py-1 text-xs font-medium text-sky-900 hover:bg-sky-100"
                            >
                              <Printer className="h-3 w-3" /> মেমো
                            </button>
                            <button
                              type="button"
                              onClick={() => openPrintForInvoice(s.id, 'challan')}
                              className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
                            >
                              চালান
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      </div>

      {printSale && (
        <PrintDocumentModal
          sale={printSale.sale}
          initialMode={printSale.mode}
          onClose={() => setPrintSale(null)}
        />
      )}
    </div>
  );
}
