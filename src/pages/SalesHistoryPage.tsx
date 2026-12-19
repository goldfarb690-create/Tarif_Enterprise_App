import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Printer, Search, Truck } from 'lucide-react';
import { apiFetch } from '../lib/api';
import { formatBDT } from '../lib/unit-converter';
import { SaleRecord } from '../types/erp';
import { PrintDocumentModal } from '../components/print/PrintDocumentModal';
import { PageHeader } from '../components/ui/PageHeader';

export function SalesHistoryPage() {
  const [sales, setSales] = useState<SaleRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [printModal, setPrintModal] = useState<{
    sale: SaleRecord;
    mode: 'invoice' | 'challan';
  } | null>(null);

  const loadSales = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await apiFetch<{ sales: SaleRecord[] }>('/api/sales');
      setSales(res.sales);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to load sales history.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSales();
  }, [loadSales]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return sales.filter(
      (s) =>
        !q ||
        s.invoiceNo.toLowerCase().includes(q) ||
        s.customerName.toLowerCase().includes(q) ||
        s.customerPhone.toLowerCase().includes(q)
    );
  }, [sales, search]);

  const totals = useMemo(
    () =>
      filtered.reduce(
        (acc, s) => ({
          billed: acc.billed + s.totalAmount,
          paid: acc.paid + s.paidAmount,
          due: acc.due + s.dueAmount,
        }),
        { billed: 0, paid: 0, due: 0 }
      ),
    [filtered]
  );

  return (
    <div className="space-y-4 sm:space-y-6">
      <PageHeader
        title="সেলস হিস্ট্রি ও ইনভয়েস আর্কাইভ"
        subtitle="সকল বিক্রিত মেমো, বকেয়া স্ট্যাটাস এবং কাস্টমার ইনভয়েস ও ডেলিভারি চালান পুনরায় প্রিন্ট"
        theme="teal"
        actions={
          <Link
            to="/pos"
            className="w-full sm:w-auto inline-flex min-h-[40px] items-center justify-center gap-2 rounded-lg bg-teal-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-teal-400 whitespace-nowrap"
          >
            <Plus className="h-4 w-4" />
            নতুন বিল তৈরি করুন
          </Link>
        }
      />

      <div className="flex flex-col lg:flex-row lg:items-center gap-3 sm:gap-4">
        <div className="grid grid-cols-3 gap-2 sm:gap-4 flex-1">
          <div className="rounded-xl border border-sky-200 bg-gradient-to-br from-sky-50 to-white p-2.5 sm:p-4 min-w-0">
            <p className="text-[11px] sm:text-xs font-medium text-sky-900 truncate">
              মোট বিল ({filtered.length})
            </p>
            <p className="mt-0.5 sm:mt-1 font-mono tabular-nums text-xs sm:text-lg font-bold text-slate-900 truncate">
              {formatBDT(totals.billed)}
            </p>
          </div>
          <div className="rounded-xl border border-emerald-200 bg-gradient-to-br from-emerald-50 to-white p-2.5 sm:p-4 min-w-0">
            <p className="text-[11px] sm:text-xs font-medium text-emerald-900 truncate">
              মোট জমা
            </p>
            <p className="mt-0.5 sm:mt-1 font-mono tabular-nums text-xs sm:text-lg font-bold text-emerald-700 truncate">
              {formatBDT(totals.paid)}
            </p>
          </div>
          <div className="rounded-xl border border-amber-200 bg-gradient-to-br from-amber-50 to-white p-2.5 sm:p-4 min-w-0">
            <p className="text-[11px] sm:text-xs font-medium text-amber-900 truncate">
              মোট বাকি
            </p>
            <p className="mt-0.5 sm:mt-1 font-mono tabular-nums text-xs sm:text-lg font-bold text-amber-800 truncate">
              {formatBDT(totals.due)}
            </p>
          </div>
        </div>
        <div className="relative w-full lg:w-72 shrink-0">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="ইনভয়েস নং বা ক্রেতার নাম..."
            className="w-full min-h-[42px] rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-base sm:text-sm shadow-sm focus:border-teal-600 focus:outline-none"
          />
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
          {error}
        </div>
      )}

      <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-sm text-slate-500">লোড হচ্ছে...</div>
        ) : filtered.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">
            কোনো বিক্রয়ের রেকর্ড পাওয়া যায়নি।
          </div>
        ) : (
          <>
            {/* Mobile Card List */}
            <div className="md:hidden divide-y divide-slate-100">
              {filtered.map((s) => (
                <div key={s.id} className="p-3.5 space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-mono text-xs font-bold text-slate-900">
                        {s.invoiceNo}
                      </p>
                      <p className="text-sm font-semibold text-slate-900 truncate mt-0.5">
                        {s.customerName}
                      </p>
                      <p className="text-xs text-slate-500">
                        {new Date(s.saleDate).toLocaleDateString('en-BD')} ·{' '}
                        {s.items.length} items · {s.paymentMethod}
                      </p>
                    </div>
                    <div className="text-right font-mono shrink-0">
                      <p className="text-sm font-bold text-slate-900">
                        {formatBDT(s.totalAmount)}
                      </p>
                      <p className="text-xs text-emerald-700">
                        জমা: {formatBDT(s.paidAmount)}
                      </p>
                      {s.dueAmount > 0 && (
                        <p className="text-xs text-amber-700 font-semibold">
                          বাকি: {formatBDT(s.dueAmount)}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setPrintModal({ sale: s, mode: 'invoice' })
                      }
                      className="flex-1 min-h-[40px] inline-flex items-center justify-center gap-1.5 rounded-lg border border-teal-200 bg-teal-50 px-3 py-2 text-xs font-semibold text-teal-800"
                    >
                      <Printer className="h-3.5 w-3.5" /> Invoice
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setPrintModal({ sale: s, mode: 'challan' })
                      }
                      className="flex-1 min-h-[40px] inline-flex items-center justify-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-2 text-xs font-semibold text-indigo-800"
                    >
                      <Truck className="h-3.5 w-3.5" /> Challan
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-800 text-xs font-semibold text-white">
                    <th className="px-5 py-3.5">ইনভয়েস ও তারিখ</th>
                    <th className="px-4 py-3.5">ক্রেতা</th>
                    <th className="px-4 py-3.5 text-right">মোট বিল</th>
                    <th className="px-4 py-3.5 text-right">জমা</th>
                    <th className="px-4 py-3.5 text-right">বাকি</th>
                    <th className="px-5 py-3.5 text-right">প্রিন্ট</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtered.map((s) => (
                    <tr key={s.id} className="hover:bg-teal-50/40">
                      <td className="px-5 py-3.5">
                        <p className="font-mono text-xs font-semibold text-slate-900">
                          {s.invoiceNo}
                        </p>
                        <p className="text-xs text-slate-500">
                          {new Date(s.saleDate).toLocaleDateString('en-BD')} ·{' '}
                          {s.items.length} items · {s.paymentMethod}
                        </p>
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-medium text-slate-900">
                          {s.customerName}
                        </p>
                        {s.customerPhone && (
                          <p className="font-mono text-xs text-slate-500">
                            {s.customerPhone}
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-3.5 text-right font-mono font-semibold text-slate-900">
                        {formatBDT(s.totalAmount)}
                      </td>
                      <td className="px-4 py-3.5 text-right font-mono text-emerald-700 font-medium">
                        {formatBDT(s.paidAmount)}
                      </td>
                      <td className="px-4 py-3.5 text-right font-mono text-amber-700 font-medium">
                        {formatBDT(s.dueAmount)}
                      </td>
                      <td className="px-5 py-3.5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              setPrintModal({ sale: s, mode: 'invoice' })
                            }
                            className="inline-flex items-center gap-1 rounded-lg border border-teal-200 bg-teal-50 px-2.5 py-1.5 text-xs font-semibold text-teal-800 hover:bg-teal-100"
                          >
                            <Printer className="h-3.5 w-3.5" /> মেমো
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setPrintModal({ sale: s, mode: 'challan' })
                            }
                            className="inline-flex items-center gap-1 rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1.5 text-xs font-semibold text-indigo-800 hover:bg-indigo-100"
                          >
                            <Truck className="h-3.5 w-3.5" /> চালান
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

      {printModal && (
        <PrintDocumentModal
          sale={printModal.sale}
          initialMode={printModal.mode}
          onClose={() => setPrintModal(null)}
        />
      )}
    </div>
  );
}
