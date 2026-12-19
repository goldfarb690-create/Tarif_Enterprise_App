import React, { useCallback, useEffect, useState } from 'react';
import { apiFetch } from '../lib/api';
import { formatBDT, formatQty } from '../lib/unit-converter';
import { PageHeader } from '../components/ui/PageHeader';

interface ProfitLossData {
  summary: {
    totalRevenue: number;
    totalCOGS: number;
    grossProfit: number;
    totalExpenses: number;
    netProfit: number;
    totalStockValue: number;
  };
  productBreakdown: Array<{
    productId: number;
    productName: string;
    baseUnit: string;
    qtySoldBase: number;
    revenue: number;
    cogs: number;
    grossProfit: number;
  }>;
  stockValuation: Array<{
    id: number;
    name: string;
    category: string;
    baseUnit: string;
    currentStock: number;
    avgPurchasePrice: number;
    sellingPrice: number;
    stockValue: number;
    potentialRetailValue: number;
  }>;
}

export function ProfitReportsPage() {
  const now = new Date();
  const [fromDate, setFromDate] = useState(
    new Date(now.getFullYear(), now.getMonth(), 1).toISOString().slice(0, 10)
  );
  const [toDate, setToDate] = useState(now.toISOString().slice(0, 10));
  const [plData, setPlData] = useState<ProfitLossData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadProfitLoss = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await apiFetch<ProfitLossData>(
        `/api/reports/profit-loss?from=${fromDate}&to=${toDate}`
      );
      setPlData(res);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to load profit report.'
      );
    } finally {
      setLoading(false);
    }
  }, [fromDate, toDate]);

  useEffect(() => {
    loadProfitLoss();
  }, [loadProfitLoss]);

  return (
    <div className="space-y-4 sm:space-y-6">
      <PageHeader
        title="লাভ-ক্ষতি ও স্টক ভ্যালুয়েশন রিপোর্ট"
        subtitle="পণ্যভিত্তিক মার্জিন, নিট লাভ-ক্ষতি এবং বর্তমান ইনভেন্টরির মোট ক্রয়মূল্য ও সম্ভাব্য বিক্রয়মূল্য"
        theme="indigo"
        actions={
          <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 w-full md:w-auto">
            <input
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              className="w-full min-h-[38px] rounded-lg border border-white/20 bg-white/10 px-2.5 sm:px-3 py-1.5 font-mono text-xs text-white"
            />
            <span className="text-xs text-slate-300">–</span>
            <input
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              className="w-full min-h-[38px] rounded-lg border border-white/20 bg-white/10 px-2.5 sm:px-3 py-1.5 font-mono text-xs text-white"
            />
          </div>
        }
      />

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
          {error}
        </div>
      )}

      {loading ? (
        <div className="p-8 text-center text-sm text-slate-500">
          রিপোর্ট তৈরি হচ্ছে...
        </div>
      ) : (
        plData && (
          <div className="space-y-4 sm:space-y-6">
            <div className="grid grid-cols-2 lg:grid-cols-5 gap-2.5 sm:gap-4">
              <div className="rounded-xl border border-sky-200 bg-gradient-to-br from-sky-50 to-white p-3 sm:p-4 shadow-sm min-w-0">
                <p className="text-[11px] sm:text-xs font-medium text-sky-900 truncate">
                  মোট বিক্রি (Revenue)
                </p>
                <p className="mt-1 font-mono tabular-nums text-sm sm:text-lg font-bold text-slate-900 truncate">
                  {formatBDT(plData.summary.totalRevenue)}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-3 sm:p-4 shadow-sm min-w-0">
                <p className="text-[11px] sm:text-xs font-medium text-slate-600 truncate">
                  ক্রয় খরচ (COGS)
                </p>
                <p className="mt-1 font-mono tabular-nums text-sm sm:text-lg font-bold text-slate-700 truncate">
                  {formatBDT(plData.summary.totalCOGS)}
                </p>
              </div>
              <div className="rounded-xl border border-teal-200 bg-gradient-to-br from-teal-50 to-white p-3 sm:p-4 shadow-sm min-w-0">
                <p className="text-[11px] sm:text-xs font-medium text-teal-900 truncate">
                  গ্রস লাভ
                </p>
                <p className="mt-1 font-mono tabular-nums text-sm sm:text-lg font-bold text-teal-700 truncate">
                  {formatBDT(plData.summary.grossProfit)}
                </p>
              </div>
              <div className="rounded-xl border border-rose-200 bg-gradient-to-br from-rose-50 to-white p-3 sm:p-4 shadow-sm min-w-0">
                <p className="text-[11px] sm:text-xs font-medium text-rose-900 truncate">
                  দোকান খরচ
                </p>
                <p className="mt-1 font-mono tabular-nums text-sm sm:text-lg font-bold text-rose-600 truncate">
                  {formatBDT(plData.summary.totalExpenses)}
                </p>
              </div>
              <div className="col-span-2 lg:col-span-1 rounded-xl border border-indigo-800 bg-gradient-to-br from-slate-900 to-indigo-950 p-3.5 sm:p-4 text-white shadow-sm flex items-center justify-between lg:block">
                <p className="text-xs text-indigo-200">নিট লাভ (Net Profit)</p>
                <p className="lg:mt-1.5 font-mono tabular-nums text-lg sm:text-xl font-bold">
                  {formatBDT(plData.summary.netProfit)}
                </p>
              </div>
            </div>

            {/* Product Profit Breakdown */}
            <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
              <div className="border-b border-slate-200 bg-indigo-50/70 px-4 sm:px-5 py-3.5 text-sm font-semibold text-slate-900">
                পণ্য অনুযায়ী লাভ-ক্ষতি (Product-wise Margin)
              </div>

              <div className="md:hidden divide-y divide-slate-100">
                {plData.productBreakdown.length === 0 ? (
                  <div className="p-8 text-center text-sm text-slate-500">
                    এই সময়কালে কোনো বিক্রয়ের ডাটা নেই।
                  </div>
                ) : (
                  plData.productBreakdown.map((item) => (
                    <div key={item.productId} className="p-3.5 space-y-1.5">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="font-semibold text-sm text-slate-900">
                            {item.productName}
                          </p>
                          <p className="text-xs text-slate-500 font-mono">
                            Sold: {formatQty(item.qtySoldBase)} {item.baseUnit}
                          </p>
                        </div>
                        <span
                          className={`font-mono text-sm font-bold shrink-0 ${
                            item.grossProfit >= 0
                              ? 'text-emerald-700'
                              : 'text-rose-600'
                          }`}
                        >
                          {formatBDT(item.grossProfit)}
                        </span>
                      </div>
                      <div className="flex justify-between text-xs font-mono text-slate-500">
                        <span>Rev: {formatBDT(item.revenue)}</span>
                        <span>COGS: {formatBDT(item.cogs)}</span>
                      </div>
                    </div>
                  ))
                )}
              </div>

              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-800 text-xs font-semibold text-white">
                      <th className="px-5 py-3">পণ্য</th>
                      <th className="px-4 py-3 text-right">বিক্রিত পরিমাণ</th>
                      <th className="px-4 py-3 text-right">বিক্রি (Revenue)</th>
                      <th className="px-4 py-3 text-right">ক্রয় খরচ (COGS)</th>
                      <th className="px-5 py-3 text-right">গ্রস লাভ</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {plData.productBreakdown.length === 0 ? (
                      <tr>
                        <td
                          colSpan={5}
                          className="px-5 py-8 text-center text-slate-500"
                        >
                          এই সময়কালে কোনো বিক্রয়ের ডাটা নেই।
                        </td>
                      </tr>
                    ) : (
                      plData.productBreakdown.map((item) => (
                        <tr
                          key={item.productId}
                          className="hover:bg-indigo-50/30"
                        >
                          <td className="px-5 py-3 font-semibold text-slate-900">
                            {item.productName}
                          </td>
                          <td className="px-4 py-3 text-right font-mono">
                            {formatQty(item.qtySoldBase)} {item.baseUnit}
                          </td>
                          <td className="px-4 py-3 text-right font-mono">
                            {formatBDT(item.revenue)}
                          </td>
                          <td className="px-4 py-3 text-right font-mono text-slate-600">
                            {formatBDT(item.cogs)}
                          </td>
                          <td
                            className={`px-5 py-3 text-right font-mono font-bold ${
                              item.grossProfit >= 0
                                ? 'text-emerald-700'
                                : 'text-rose-600'
                            }`}
                          >
                            {formatBDT(item.grossProfit)}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Stock Valuation */}
            <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-teal-50/70 px-4 sm:px-5 py-4">
                <h3 className="text-sm font-semibold text-slate-900">
                  স্টক ভ্যালুয়েশন রিপোর্ট
                </h3>
                <span className="font-mono text-sm font-bold text-teal-900">
                  মোট মূল্য: {formatBDT(plData.summary.totalStockValue)}
                </span>
              </div>

              <div className="md:hidden divide-y divide-slate-100">
                {plData.stockValuation.map((row) => (
                  <div key={row.id} className="p-3.5 space-y-1.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="font-semibold text-sm text-slate-900">
                          {row.name}
                        </p>
                        <p className="text-xs text-slate-500 font-mono">
                          {row.category} · {formatQty(row.currentStock)}{' '}
                          {row.baseUnit} @ {formatBDT(row.avgPurchasePrice)}
                        </p>
                      </div>
                      <div className="text-right font-mono shrink-0">
                        <p className="text-sm font-bold text-slate-900">
                          {formatBDT(row.stockValue)}
                        </p>
                        <p className="text-xs text-teal-700">
                          Retail: {formatBDT(row.potentialRetailValue)}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-800 text-xs font-semibold text-white">
                      <th className="px-5 py-3">পণ্য</th>
                      <th className="px-4 py-3 text-right">স্টক</th>
                      <th className="px-4 py-3 text-right">গড় ক্রয়দর</th>
                      <th className="px-4 py-3 text-right">ক্রয়মূল্য ভ্যালু</th>
                      <th className="px-5 py-3 text-right">সম্ভাব্য বিক্রয় ভ্যালু</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {plData.stockValuation.map((row) => (
                      <tr key={row.id} className="hover:bg-teal-50/30">
                        <td className="px-5 py-3">
                          <p className="font-semibold text-slate-900">
                            {row.name}
                          </p>
                          <p className="text-xs text-slate-500">{row.category}</p>
                        </td>
                        <td className="px-4 py-3 text-right font-mono">
                          {formatQty(row.currentStock)} {row.baseUnit}
                        </td>
                        <td className="px-4 py-3 text-right font-mono">
                          {formatBDT(row.avgPurchasePrice)}
                        </td>
                        <td className="px-4 py-3 text-right font-mono font-bold text-slate-900">
                          {formatBDT(row.stockValue)}
                        </td>
                        <td className="px-5 py-3 text-right font-mono font-semibold text-teal-700">
                          {formatBDT(row.potentialRetailValue)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )
      )}
    </div>
  );
}
