import React, { useCallback, useEffect, useState } from 'react';
import { apiFetch } from '../lib/api';
import { formatBDT } from '../lib/unit-converter';
import { PageHeader } from '../components/ui/PageHeader';

interface CashbookData {
  date: string;
  cashSales: number;
  dueCollections: number;
  totalExpenses: number;
  supplierPayments: number;
  netCash: number;
  salesList: Array<{
    invoiceNo: string;
    customerName: string;
    totalAmount: number;
    paidAmount: number;
    saleDate: string;
  }>;
  expenseList: Array<{
    id: number;
    category: string;
    amount: number;
    description: string;
  }>;
}

export function CashbookPage() {
  const [cashDate, setCashDate] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [cashbook, setCashbook] = useState<CashbookData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadCashbook = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await apiFetch<CashbookData>(
        `/api/reports/cashbook?date=${cashDate}`
      );
      setCashbook(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load cashbook.');
    } finally {
      setLoading(false);
    }
  }, [cashDate]);

  useEffect(() => {
    loadCashbook();
  }, [loadCashbook]);

  return (
    <div className="space-y-4 sm:space-y-6">
      <PageHeader
        title="দৈনিক ক্যাশবুক (Daily Cashbook)"
        subtitle="নগদ বিক্রি + বাকি আদায় - দোকান খরচ - সাপ্লায়ার পেমেন্ট = হাতের ক্যাশ"
        theme="emerald"
        actions={
          <input
            type="date"
            value={cashDate}
            onChange={(e) => setCashDate(e.target.value)}
            className="w-full sm:w-auto min-h-[40px] rounded-lg border border-white/20 bg-white/10 px-3 py-2 font-mono text-xs text-white focus:outline-none"
          />
        }
      />

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
          {error}
        </div>
      )}

      {loading ? (
        <div className="p-8 text-center text-sm text-slate-500">
          ক্যাশবুক লোড হচ্ছে...
        </div>
      ) : (
        cashbook && (
          <div className="space-y-4 sm:space-y-6">
            <div className="grid grid-cols-2 lg:grid-cols-5 gap-2.5 sm:gap-4">
              <div className="rounded-xl border border-emerald-200 bg-gradient-to-br from-emerald-50 to-white p-3 sm:p-4 shadow-sm min-w-0">
                <p className="text-[11px] sm:text-xs font-medium text-emerald-900 truncate">
                  + নগদ বিক্রি
                </p>
                <p className="mt-1 font-mono tabular-nums text-sm sm:text-lg font-bold text-emerald-700 truncate">
                  {formatBDT(cashbook.cashSales)}
                </p>
              </div>
              <div className="rounded-xl border border-teal-200 bg-gradient-to-br from-teal-50 to-white p-3 sm:p-4 shadow-sm min-w-0">
                <p className="text-[11px] sm:text-xs font-medium text-teal-900 truncate">
                  + বাকি আদায়
                </p>
                <p className="mt-1 font-mono tabular-nums text-sm sm:text-lg font-bold text-teal-700 truncate">
                  {formatBDT(cashbook.dueCollections)}
                </p>
              </div>
              <div className="rounded-xl border border-rose-200 bg-gradient-to-br from-rose-50 to-white p-3 sm:p-4 shadow-sm min-w-0">
                <p className="text-[11px] sm:text-xs font-medium text-rose-900 truncate">
                  - দোকান খরচ
                </p>
                <p className="mt-1 font-mono tabular-nums text-sm sm:text-lg font-bold text-rose-600 truncate">
                  {formatBDT(cashbook.totalExpenses)}
                </p>
              </div>
              <div className="rounded-xl border border-amber-200 bg-gradient-to-br from-amber-50 to-white p-3 sm:p-4 shadow-sm min-w-0">
                <p className="text-[11px] sm:text-xs font-medium text-amber-900 truncate">
                  - সাপ্লায়ার পেমেন্ট
                </p>
                <p className="mt-1 font-mono tabular-nums text-sm sm:text-lg font-bold text-amber-700 truncate">
                  {formatBDT(cashbook.supplierPayments)}
                </p>
              </div>
              <div className="col-span-2 lg:col-span-1 rounded-xl border border-teal-800 bg-gradient-to-br from-slate-900 to-teal-950 p-3.5 sm:p-4 text-white shadow-sm flex items-center justify-between lg:block">
                <p className="text-xs text-teal-200">= হাতের ক্যাশ (Net Cash)</p>
                <p className="lg:mt-1.5 font-mono tabular-nums text-lg sm:text-xl font-bold">
                  {formatBDT(cashbook.netCash)}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
              <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
                <div className="border-b border-slate-200 bg-slate-800 px-4 sm:px-5 py-3.5 text-sm font-semibold text-white">
                  দিনের ইনভয়েসসমূহ ({cashbook.salesList.length})
                </div>
                <div className="divide-y divide-slate-100">
                  {cashbook.salesList.length === 0 ? (
                    <div className="px-5 py-6 text-center text-sm text-slate-500">
                      এই তারিখে কোনো বিক্রি নেই।
                    </div>
                  ) : (
                    cashbook.salesList.map((s) => (
                      <div
                        key={s.invoiceNo}
                        className="flex items-center justify-between gap-3 px-4 sm:px-5 py-3"
                      >
                        <div className="min-w-0">
                          <p className="font-mono text-xs font-semibold text-slate-900">
                            {s.invoiceNo}
                          </p>
                          <p className="text-xs text-slate-500 truncate">
                            {s.customerName}
                          </p>
                        </div>
                        <div className="text-right font-mono text-xs shrink-0">
                          <p className="font-semibold text-slate-900">
                            মোট: {formatBDT(s.totalAmount)}
                          </p>
                          <p className="text-emerald-700">
                            নগদ: {formatBDT(s.paidAmount)}
                          </p>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
                <div className="border-b border-slate-200 bg-slate-800 px-4 sm:px-5 py-3.5 text-sm font-semibold text-white">
                  দিনের খরচসমূহ ({cashbook.expenseList.length})
                </div>
                <div className="divide-y divide-slate-100">
                  {cashbook.expenseList.length === 0 ? (
                    <div className="px-5 py-6 text-center text-sm text-slate-500">
                      এই তারিখে কোনো খরচ নেই।
                    </div>
                  ) : (
                    cashbook.expenseList.map((e) => (
                      <div
                        key={e.id}
                        className="flex items-center justify-between gap-3 px-4 sm:px-5 py-3"
                      >
                        <div className="min-w-0">
                          <p className="font-semibold text-sm text-slate-900">
                            {e.category}
                          </p>
                          <p className="text-xs text-slate-500 truncate">
                            {e.description || '-'}
                          </p>
                        </div>
                        <span className="font-mono text-sm font-bold text-rose-600 shrink-0">
                          {formatBDT(e.amount)}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        )
      )}
    </div>
  );
}
