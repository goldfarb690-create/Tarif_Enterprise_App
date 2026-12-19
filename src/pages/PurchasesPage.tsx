import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { PackageCheck, Plus, Trash2 } from 'lucide-react';
import { apiFetch } from '../lib/api';
import {
  calculateWeightedAverageCost,
  formatBDT,
  formatQty,
  toBaseQuantity,
} from '../lib/unit-converter';
import { Party, Product, PurchaseRecord } from '../types/erp';
import { PageHeader } from '../components/ui/PageHeader';

interface PurchaseRow {
  key: string;
  productId: string;
  unitName: string;
  conversionFactor: number;
  quantity: number;
  unitPrice: number;
  serialNumbers: string;
}

export function PurchasesPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [suppliers, setSuppliers] = useState<Party[]>([]);
  const [history, setHistory] = useState<PurchaseRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const [supplierId, setSupplierId] = useState('');
  const [transportCost, setTransportCost] = useState('0');
  const [paidAmount, setPaidAmount] = useState('0');
  const [note, setNote] = useState('');
  const [rows, setRows] = useState<PurchaseRow[]>([]);
  const [submitting, setSubmitting] = useState(false);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const [prodRes, supRes, purRes] = await Promise.all([
        apiFetch<{ products: Product[] }>('/api/products'),
        apiFetch<{ parties: Party[] }>('/api/parties?type=SUPPLIER'),
        apiFetch<{ purchases: PurchaseRecord[] }>('/api/purchases'),
      ]);
      setProducts(prodRes.products);
      setSuppliers(supRes.parties);
      setHistory(purRes.purchases);
      if (supRes.parties.length > 0 && !supplierId) {
        setSupplierId(String(supRes.parties[0].id));
      }
      if (prodRes.products.length > 0 && rows.length === 0) {
        const first = prodRes.products[0];
        setRows([
          {
            key: `row-${Date.now()}`,
            productId: String(first.id),
            unitName: first.baseUnit,
            conversionFactor: 1,
            quantity: 10,
            unitPrice: first.avgPurchasePrice ?? 0,
            serialNumbers: '',
          },
        ]);
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to load purchases.'
      );
    } finally {
      setLoading(false);
    }
  }, [rows.length, supplierId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const addRow = () => {
    if (products.length === 0) return;
    const first = products[0];
    setRows([
      ...rows,
      {
        key: `row-${Date.now()}-${Math.random()}`,
        productId: String(first.id),
        unitName: first.baseUnit,
        conversionFactor: 1,
        quantity: 1,
        unitPrice: first.avgPurchasePrice ?? 0,
        serialNumbers: '',
      },
    ]);
  };

  const subtotal = useMemo(
    () =>
      rows.reduce(
        (sum, r) => sum + Number((r.quantity * r.unitPrice).toFixed(2)),
        0
      ),
    [rows]
  );
  const transport = Math.max(0, Number(transportCost) || 0);
  const totalAmount = Number((subtotal + transport).toFixed(2));
  const paid = Math.min(Math.max(0, Number(paidAmount) || 0), totalAmount);
  const due = Number((totalAmount - paid).toFixed(2));

  const handleProductChange = (idx: number, newProductId: string) => {
    const product = products.find((p) => String(p.id) === newProductId);
    if (!product) return;
    const next = [...rows];
    next[idx].productId = newProductId;
    next[idx].unitName = product.baseUnit;
    next[idx].conversionFactor = 1;
    next[idx].unitPrice = product.avgPurchasePrice ?? 0;
    setRows(next);
  };

  const handleUnitChange = (idx: number, unitName: string) => {
    const row = rows[idx];
    const product = products.find((p) => String(p.id) === row.productId);
    if (!product) return;
    const factor =
      unitName === product.baseUnit
        ? 1
        : product.units.find((u) => u.unitName === unitName)?.conversionFactor ??
          1;
    const next = [...rows];
    next[idx].unitName = unitName;
    next[idx].conversionFactor = factor;
    next[idx].unitPrice = Number(
      ((product.avgPurchasePrice ?? 0) * factor).toFixed(2)
    );
    setRows(next);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supplierId) {
      setError('প্রথমে একটি সাপ্লায়ার নির্বাচন করুন।');
      return;
    }
    if (rows.length === 0) {
      setError('অন্তত একটি পণ্য যোগ করুন।');
      return;
    }

    try {
      setSubmitting(true);
      setError(null);
      setSuccessMsg(null);
      await apiFetch('/api/purchases', {
        method: 'POST',
        body: JSON.stringify({
          supplierId: Number(supplierId),
          transportCost: transport,
          paidAmount: paid,
          note,
          items: rows.map((r) => ({
            productId: Number(r.productId),
            unitName: r.unitName,
            conversionFactor: r.conversionFactor,
            quantity: r.quantity,
            unitPrice: r.unitPrice,
            serialNumbers: r.serialNumbers,
          })),
        }),
      });

      setTransportCost('0');
      setPaidAmount('0');
      setNote('');
      setRows([]);
      setSuccessMsg(
        'ক্রয় এন্ট্রি সম্পন্ন হয়েছে এবং গড় ক্রয়মূল্য ও স্টক আপডেট করা হয়েছে।'
      );
      await loadData();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to submit purchase.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      <PageHeader
        title="মাল ক্রয় ও স্টক ইন (Purchases)"
        subtitle="সাপ্লায়ার থেকে মাল ক্রয়, গাড়ি ভাড়া সমন্বয় এবং স্বয়ংক্রিয় Weighted Average Cost হিসাব"
        theme="indigo"
      />

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
          {error}
        </div>
      )}

      {successMsg && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
          {successMsg}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="rounded-xl border border-slate-200 bg-white p-4 sm:p-6 shadow-sm space-y-5 sm:space-y-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
          <div className="flex items-center gap-2">
            <PackageCheck className="h-4 w-4 text-indigo-700" />
            <h3 className="text-sm font-semibold text-slate-900">
              নতুন পারচেজ এন্ট্রি ফর্ম
            </h3>
          </div>
          <button
            type="button"
            onClick={addRow}
            disabled={products.length === 0}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-indigo-50 border border-indigo-200 px-3 py-1.5 text-xs font-semibold text-indigo-800 hover:bg-indigo-100"
          >
            <Plus className="h-3.5 w-3.5" /> আইটেম যোগ করুন
          </button>
        </div>

        {loading ? (
          <p className="text-sm text-slate-500">Loading...</p>
        ) : suppliers.length === 0 || products.length === 0 ? (
          <p className="text-sm text-slate-600">
            পারচেজ এন্ট্রি করার আগে অন্তত একটি সাপ্লায়ার এবং একটি প্রোডাক্ট তৈরি করুন।
          </p>
        ) : (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
              <div className="col-span-2 sm:col-span-1">
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  সাপ্লায়ার *
                </label>
                <select
                  required
                  value={supplierId}
                  onChange={(e) => setSupplierId(e.target.value)}
                  className="w-full min-h-[42px] rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-600 focus:outline-none"
                >
                  {suppliers.map((s) => (
                    <option key={s.id} value={String(s.id)}>
                      {s.name} (দেনা: {formatBDT(s.currentBalance)})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  গাড়ি ভাড়া (৳)
                </label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={transportCost}
                  onChange={(e) => setTransportCost(e.target.value)}
                  className="w-full min-h-[42px] rounded-lg border border-slate-200 px-3 py-2 font-mono text-sm focus:border-indigo-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  নগদ পরিশোধ (৳)
                </label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={paidAmount}
                  onChange={(e) => setPaidAmount(e.target.value)}
                  className="w-full min-h-[42px] rounded-lg border border-slate-200 px-3 py-2 font-mono text-sm focus:border-indigo-600 focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-3">
              {rows.map((row, idx) => {
                const product = products.find(
                  (p) => String(p.id) === row.productId
                );
                const unitOptions = product
                  ? [
                      product.baseUnit,
                      ...product.units.map((u) => u.unitName),
                    ]
                  : [];
                const lineTotal = row.quantity * row.unitPrice;
                const share =
                  subtotal > 0 ? lineTotal / subtotal : 1 / rows.length;
                const allocatedTransport = transport * share;
                const baseQty = toBaseQuantity(
                  row.quantity,
                  row.conversionFactor
                );
                const projectedAvg = product
                  ? calculateWeightedAverageCost(
                      product.currentStock,
                      product.avgPurchasePrice ?? 0,
                      baseQty,
                      lineTotal + allocatedTransport
                    )
                  : 0;

                return (
                  <div
                    key={row.key}
                    className="rounded-xl border border-indigo-100 bg-indigo-50/40 p-3.5 sm:p-4 space-y-3"
                  >
                    <div className="grid grid-cols-2 md:grid-cols-12 gap-3 items-end">
                      <div className="col-span-2 md:col-span-4">
                        <label className="block text-[11px] font-medium text-slate-600 mb-1">
                          পণ্য
                        </label>
                        <select
                          value={row.productId}
                          onChange={(e) =>
                            handleProductChange(idx, e.target.value)
                          }
                          className="w-full min-h-[40px] rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs focus:border-indigo-600 focus:outline-none"
                        >
                          {products.map((p) => (
                            <option key={p.id} value={String(p.id)}>
                              {p.name} ({formatQty(p.currentStock)}{' '}
                              {p.baseUnit})
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="col-span-1 md:col-span-2">
                        <label className="block text-[11px] font-medium text-slate-600 mb-1">
                          ইউনিট
                        </label>
                        <select
                          value={row.unitName}
                          onChange={(e) =>
                            handleUnitChange(idx, e.target.value)
                          }
                          className="w-full min-h-[40px] rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs focus:border-indigo-600 focus:outline-none"
                        >
                          {unitOptions.map((u) => (
                            <option key={u} value={u}>
                              {u}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="col-span-1 md:col-span-2">
                        <label className="block text-[11px] font-medium text-slate-600 mb-1">
                          পরিমাণ
                        </label>
                        <input
                          type="number"
                          step="0.001"
                          min="0.001"
                          value={row.quantity}
                          onChange={(e) => {
                            const next = [...rows];
                            next[idx].quantity = Math.max(
                              0,
                              Number(e.target.value)
                            );
                            setRows(next);
                          }}
                          className="w-full min-h-[40px] rounded-lg border border-slate-200 bg-white px-2.5 py-2 font-mono text-xs focus:border-indigo-600 focus:outline-none"
                        />
                      </div>

                      <div className="col-span-1 md:col-span-2">
                        <label className="block text-[11px] font-medium text-slate-600 mb-1">
                          ক্রয়দর / {row.unitName}
                        </label>
                        <input
                          type="number"
                          step="0.01"
                          min="0"
                          value={row.unitPrice}
                          onChange={(e) => {
                            const next = [...rows];
                            next[idx].unitPrice = Math.max(
                              0,
                              Number(e.target.value)
                            );
                            setRows(next);
                          }}
                          className="w-full min-h-[40px] rounded-lg border border-slate-200 bg-white px-2.5 py-2 font-mono text-xs focus:border-indigo-600 focus:outline-none"
                        />
                      </div>

                      <div className="col-span-1 md:col-span-2 flex items-center justify-between gap-2">
                        <div className="text-right flex-1">
                          <p className="text-[11px] text-slate-500">লাইন মোট</p>
                          <p className="font-mono text-sm font-bold text-slate-900">
                            {formatBDT(lineTotal)}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            setRows(rows.filter((_, i) => i !== idx))
                          }
                          className="min-h-[38px] min-w-[38px] flex items-center justify-center text-slate-400 hover:text-rose-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    {product && (
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs text-slate-600 border-t border-indigo-200/60 pt-2">
                        <span className="font-mono">
                          স্টকে যোগ হবে: +{formatQty(baseQty)} {product.baseUnit}
                        </span>
                        <span className="font-mono font-semibold text-indigo-800">
                          নতুন গড় ক্রয়মূল্য: {formatBDT(projectedAvg)} /{' '}
                          {product.baseUnit}
                        </span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6 border-t border-slate-200 pt-4 items-end">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  পারচেজ নোট / চালান নম্বর
                </label>
                <input
                  type="text"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="সাপ্লায়ার চালান নং বা ট্রাক তথ্য..."
                  className="w-full min-h-[42px] rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-600 focus:outline-none"
                />
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-1.5 text-sm">
                <div className="flex justify-between text-slate-600">
                  <span>মালামালের মূল্য</span>
                  <span className="font-mono">{formatBDT(subtotal)}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>গাড়ি ভাড়া</span>
                  <span className="font-mono">{formatBDT(transport)}</span>
                </div>
                <div className="flex justify-between font-bold text-slate-900 border-t border-slate-200 pt-1.5">
                  <span>সর্বমোট ক্রয়</span>
                  <span className="font-mono">{formatBDT(totalAmount)}</span>
                </div>
                <div className="flex justify-between text-amber-700 font-medium">
                  <span>সাপ্লায়ার বাকি</span>
                  <span className="font-mono">{formatBDT(due)}</span>
                </div>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={submitting}
                className="w-full sm:w-auto min-h-[46px] rounded-lg bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
              >
                {submitting
                  ? 'সংরক্ষণ হচ্ছে...'
                  : 'স্টক ইন ও পারচেজ কনফার্ম করুন'}
              </button>
            </div>
          </>
        )}
      </form>

      {/* Purchase History */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div className="border-b border-slate-200 bg-slate-50 px-4 sm:px-5 py-3.5 text-sm font-semibold text-slate-900">
          সাম্প্রতিক পারচেজ হিস্ট্রি ({history.length})
        </div>

        <div className="md:hidden divide-y divide-slate-100">
          {history.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500">
              এখনো কোনো পারচেজ রেকর্ড নেই।
            </div>
          ) : (
            history.map((p) => (
              <div key={p.id} className="p-4 space-y-1.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-mono text-xs font-bold text-slate-900">
                      {p.invoiceNo}
                    </p>
                    <p className="text-sm font-semibold text-slate-900">
                      {p.supplier?.name || `Supplier #${p.supplierId}`}
                    </p>
                    <p className="text-xs text-slate-500">
                      {new Date(p.purchaseDate).toLocaleDateString('en-BD')} ·{' '}
                      {p.items.length} items · ভাড়া {formatBDT(p.transportCost)}
                    </p>
                  </div>
                  <div className="text-right font-mono shrink-0">
                    <p className="text-sm font-bold text-slate-900">
                      {formatBDT(p.totalAmount)}
                    </p>
                    <p className="text-xs text-emerald-700">
                      জমা: {formatBDT(p.paidAmount)}
                    </p>
                    {p.dueAmount > 0 && (
                      <p className="text-xs text-amber-700">
                        বাকি: {formatBDT(p.dueAmount)}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-800 text-xs font-semibold text-white">
                <th className="px-5 py-3">বিল নং ও তারিখ</th>
                <th className="px-4 py-3">সাপ্লায়ার</th>
                <th className="px-4 py-3 text-right">মালামাল + ভাড়া</th>
                <th className="px-4 py-3 text-right">পরিশোধ</th>
                <th className="px-5 py-3 text-right">বাকি</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {history.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-5 py-8 text-center text-slate-500"
                  >
                    এখনো কোনো পারচেজ রেকর্ড নেই।
                  </td>
                </tr>
              ) : (
                history.map((p) => (
                  <tr key={p.id} className="hover:bg-indigo-50/30">
                    <td className="px-5 py-3">
                      <p className="font-mono text-xs font-semibold text-slate-900">
                        {p.invoiceNo}
                      </p>
                      <p className="text-xs text-slate-500">
                        {new Date(p.purchaseDate).toLocaleDateString('en-BD')} ·{' '}
                        {p.items.length} items
                      </p>
                    </td>
                    <td className="px-4 py-3 font-medium text-slate-900">
                      {p.supplier?.name || `Supplier #${p.supplierId}`}
                    </td>
                    <td className="px-4 py-3 text-right font-mono">
                      <p className="font-semibold text-slate-900">
                        {formatBDT(p.totalAmount)}
                      </p>
                      <p className="text-xs text-slate-500">
                        ভাড়া: {formatBDT(p.transportCost)}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-emerald-700 font-medium">
                      {formatBDT(p.paidAmount)}
                    </td>
                    <td className="px-5 py-3 text-right font-mono text-amber-700 font-medium">
                      {formatBDT(p.dueAmount)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
