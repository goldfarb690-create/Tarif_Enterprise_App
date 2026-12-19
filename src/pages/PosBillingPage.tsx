import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  History,
  Plus,
  Search,
  ShoppingBag,
  Trash2,
  UserPlus,
} from 'lucide-react';
import { apiFetch } from '../lib/api';
import {
  formatBDT,
  formatQty,
  toBaseQuantity,
} from '../lib/unit-converter';
import { Party, Product, SaleRecord } from '../types/erp';
import { PrintDocumentModal } from '../components/print/PrintDocumentModal';
import { PageHeader } from '../components/ui/PageHeader';

interface CartRow {
  key: string;
  product: Product;
  unitName: string;
  conversionFactor: number;
  quantity: number;
  unitPrice: number;
  serialNumbers: string;
}

const CATEGORIES = ['সব', 'রড', 'সিমেন্ট', 'টিন', 'পাইপ', 'মোটর', 'অন্যান্য'];

export function PosBillingPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [customers, setCustomers] = useState<Party[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('সব');
  const [cart, setCart] = useState<CartRow[]>([]);
  const [selectedCustomerId, setSelectedCustomerId] = useState<string>('walkin');
  const [walkInName, setWalkInName] = useState('Walk-in Customer');
  const [walkInPhone, setWalkInPhone] = useState('');
  const [discount, setDiscount] = useState('0');
  const [paidAmount, setPaidAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<
    'CASH' | 'BKASH' | 'NAGAD' | 'BANK'
  >('CASH');
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [quickCustOpen, setQuickCustOpen] = useState(false);
  const [newCustName, setNewCustName] = useState('');
  const [newCustPhone, setNewCustPhone] = useState('');
  const [newCustAddr, setNewCustAddr] = useState('');

  const [printModal, setPrintModal] = useState<{
    sale: SaleRecord;
    mode: 'invoice' | 'challan';
  } | null>(null);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const [prodRes, partyRes] = await Promise.all([
        apiFetch<{ products: Product[] }>('/api/products'),
        apiFetch<{ parties: Party[] }>('/api/parties?type=CUSTOMER'),
      ]);
      setProducts(prodRes.products);
      setCustomers(partyRes.parties);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load POS data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      const catMatch =
        categoryFilter === 'সব' || p.category === categoryFilter;
      const textMatch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q);
      return catMatch && textMatch;
    });
  }, [products, categoryFilter, search]);

  const addToCart = (product: Product) => {
    if (product.currentStock <= 0) {
      setError(`"${product.name}" স্টকে নেই (0 ${product.baseUnit})।`);
      return;
    }
    setError(null);
    const existingIdx = cart.findIndex((c) => c.product.id === product.id);
    if (existingIdx >= 0) {
      const next = [...cart];
      next[existingIdx].quantity += 1;
      setCart(next);
      return;
    }
    setCart([
      ...cart,
      {
        key: `${product.id}-${Date.now()}`,
        product,
        unitName: product.baseUnit,
        conversionFactor: 1,
        quantity: 1,
        unitPrice: product.sellingPrice,
        serialNumbers: '',
      },
    ]);
  };

  const updateCartUnit = (idx: number, unitName: string) => {
    const next = [...cart];
    const row = next[idx];
    const factor =
      unitName === row.product.baseUnit
        ? 1
        : row.product.units.find((u) => u.unitName === unitName)
            ?.conversionFactor ?? 1;
    row.unitName = unitName;
    row.conversionFactor = factor;
    row.unitPrice = Number((row.product.sellingPrice * factor).toFixed(2));
    setCart(next);
  };

  const subtotal = useMemo(
    () =>
      cart.reduce(
        (sum, item) => sum + Number((item.quantity * item.unitPrice).toFixed(2)),
        0
      ),
    [cart]
  );

  const discountVal = Math.min(Math.max(0, Number(discount) || 0), subtotal);
  const netTotal = Number((subtotal - discountVal).toFixed(2));
  const paidVal =
    paidAmount === ''
      ? netTotal
      : Math.min(Math.max(0, Number(paidAmount) || 0), netTotal);
  const invoiceDue = Number((netTotal - paidVal).toFixed(2));

  const selectedCustomer = useMemo(
    () =>
      selectedCustomerId === 'walkin'
        ? null
        : customers.find((c) => String(c.id) === selectedCustomerId) ?? null,
    [customers, selectedCustomerId]
  );

  const handleQuickCreateCustomer = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await apiFetch<{ party: Party }>('/api/parties', {
        method: 'POST',
        body: JSON.stringify({
          type: 'CUSTOMER',
          name: newCustName,
          phone: newCustPhone,
          address: newCustAddr,
          openingBalance: 0,
        }),
      });
      setCustomers([res.party, ...customers]);
      setSelectedCustomerId(String(res.party.id));
      setQuickCustOpen(false);
      setNewCustName('');
      setNewCustPhone('');
      setNewCustAddr('');
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Could not create customer.'
      );
    }
  };

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) {
      setError('কার্টে অন্তত একটি পণ্য যোগ করুন।');
      return;
    }

    try {
      setSubmitting(true);
      setError(null);
      const res = await apiFetch<{ sale: SaleRecord }>('/api/sales', {
        method: 'POST',
        body: JSON.stringify({
          customerId: selectedCustomer ? selectedCustomer.id : null,
          customerName: selectedCustomer ? selectedCustomer.name : walkInName,
          customerPhone: selectedCustomer ? selectedCustomer.phone : walkInPhone,
          customerAddress: selectedCustomer ? selectedCustomer.address : '',
          discount: discountVal,
          paidAmount: paidVal,
          paymentMethod,
          note,
          items: cart.map((c) => ({
            productId: c.product.id,
            unitName: c.unitName,
            conversionFactor: c.conversionFactor,
            quantity: c.quantity,
            unitPrice: c.unitPrice,
            serialNumbers: c.serialNumbers,
          })),
        }),
      });

      setCart([]);
      setDiscount('0');
      setPaidAmount('');
      setNote('');
      await loadData();
      setPrintModal({ sale: res.sale, mode: 'invoice' });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to create invoice.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      <PageHeader
        title="নতুন বিল ও POS কাউন্টার"
        subtitle="দ্রুত পণ্য নির্বাচন, মাল্টি-ইউনিট বিলিং, পূর্বের বকেয়া সমন্বয় এবং ইনভয়েস ও চালান প্রিন্ট"
        theme="indigo"
        actions={
          <Link
            to="/sales"
            className="w-full sm:w-auto inline-flex min-h-[40px] items-center justify-center gap-2 rounded-lg border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold text-white hover:bg-white/20 transition-colors whitespace-nowrap"
          >
            <History className="h-4 w-4" />
            সেলস হিস্ট্রি দেখুন
          </Link>
        }
      />

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 sm:gap-6 items-start">
        {/* Left: Product Selector + Cart */}
        <div className="xl:col-span-7 space-y-4 sm:space-y-5">
          <div className="rounded-xl border border-slate-200 bg-white p-3 sm:p-5 shadow-sm space-y-2.5 sm:space-y-3">
            <div className="flex flex-nowrap overflow-x-auto no-scrollbar sm:flex-wrap items-center gap-1.5 pb-0.5 sm:pb-0">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoryFilter(cat)}
                  className={`min-h-[36px] rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    categoryFilter === cat
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="পণ্য সার্চ করুন..."
                className="w-full min-h-[42px] rounded-lg border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-base sm:text-sm focus:border-indigo-600 focus:bg-white focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-2.5 max-h-64 sm:max-h-72 overflow-y-auto pr-1">
              {loading ? (
                <p className="text-xs text-slate-500 p-2">Loading...</p>
              ) : filteredProducts.length === 0 ? (
                <p className="text-xs text-slate-500 p-2">
                  কোনো পণ্য পাওয়া যায়নি।
                </p>
              ) : (
                filteredProducts.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => addToCart(p)}
                    className="min-h-[52px] flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-gradient-to-br from-slate-50/70 to-white px-3 py-2.5 sm:p-3.5 text-left hover:border-indigo-500 hover:from-indigo-50/70 transition-colors"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-900">
                        {p.name}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500 font-mono">
                        {p.category} · {formatQty(p.currentStock)} {p.baseUnit}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="font-mono text-xs font-bold text-indigo-700">
                        {formatBDT(p.sellingPrice)}
                      </p>
                      <p className="text-[11px] text-slate-400">
                        /{p.baseUnit}
                      </p>
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>

          {/* Active Cart */}
          <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
            <div className="flex items-center justify-between border-b border-slate-200 bg-indigo-50/70 px-4 sm:px-5 py-3.5">
              <div className="flex items-center gap-2">
                <ShoppingBag className="h-4 w-4 text-indigo-700" />
                <h3 className="text-sm font-semibold text-slate-900">
                  বিলের আইটেম ({cart.length})
                </h3>
              </div>
              {cart.length > 0 && (
                <button
                  type="button"
                  onClick={() => setCart([])}
                  className="text-xs font-medium text-rose-600 hover:text-rose-700 py-1 px-2"
                >
                  Clear Cart
                </button>
              )}
            </div>

            {cart.length === 0 ? (
              <div className="p-8 text-center text-sm text-slate-500">
                উপরের তালিকা থেকে পণ্য সিলেক্ট করুন।
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {cart.map((row, idx) => {
                  const unitOptions = [
                    row.product.baseUnit,
                    ...row.product.units.map((u) => u.unitName),
                  ];
                  const baseQty = toBaseQuantity(
                    row.quantity,
                    row.conversionFactor
                  );
                  const exceedsStock = baseQty > row.product.currentStock;

                  return (
                    <div key={row.key} className="p-3.5 sm:p-4 space-y-2.5 sm:space-y-3">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-slate-900">
                            {row.product.name}
                          </p>
                          <p
                            className={`text-xs font-mono mt-0.5 ${
                              exceedsStock ? 'text-rose-600' : 'text-slate-500'
                            }`}
                          >
                            Deducts: {formatQty(baseQty)} {row.product.baseUnit}{' '}
                            (Stock: {formatQty(row.product.currentStock)})
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            setCart(cart.filter((_, i) => i !== idx))
                          }
                          className="min-h-[36px] min-w-[36px] flex items-center justify-center text-slate-400 hover:text-rose-600"
                          aria-label="Remove item"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                        <div>
                          <label className="block text-[11px] text-slate-500 mb-1">
                            ইউনিট
                          </label>
                          <select
                            value={row.unitName}
                            onChange={(e) =>
                              updateCartUnit(idx, e.target.value)
                            }
                            className="w-full min-h-[40px] rounded border border-slate-200 px-2 py-1.5 text-xs focus:border-indigo-600 focus:outline-none"
                          >
                            {unitOptions.map((u) => (
                              <option key={u} value={u}>
                                {u}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="block text-[11px] text-slate-500 mb-1">
                            পরিমাণ
                          </label>
                          <input
                            type="number"
                            step="0.001"
                            min="0.001"
                            value={row.quantity}
                            onChange={(e) => {
                              const next = [...cart];
                              next[idx].quantity = Math.max(
                                0,
                                Number(e.target.value)
                              );
                              setCart(next);
                            }}
                            className="w-full min-h-[40px] rounded border border-slate-200 px-2 py-1.5 font-mono text-xs focus:border-indigo-600 focus:outline-none"
                          />
                        </div>

                        <div>
                          <label className="block text-[11px] text-slate-500 mb-1">
                            দর / {row.unitName}
                          </label>
                          <input
                            type="number"
                            step="0.01"
                            min="0"
                            value={row.unitPrice}
                            onChange={(e) => {
                              const next = [...cart];
                              next[idx].unitPrice = Math.max(
                                0,
                                Number(e.target.value)
                              );
                              setCart(next);
                            }}
                            className="w-full min-h-[40px] rounded border border-slate-200 px-2 py-1.5 font-mono text-xs focus:border-indigo-600 focus:outline-none"
                          />
                        </div>

                        <div className="text-right flex flex-col justify-end">
                          <label className="block text-[11px] text-slate-500 mb-1">
                            লাইন মোট
                          </label>
                          <p className="py-2 font-mono text-sm font-bold text-slate-900">
                            {formatBDT(row.quantity * row.unitPrice)}
                          </p>
                        </div>
                      </div>

                      {row.product.serialTracking && (
                        <input
                          type="text"
                          value={row.serialNumbers}
                          onChange={(e) => {
                            const next = [...cart];
                            next[idx].serialNumbers = e.target.value;
                            setCart(next);
                          }}
                          placeholder="মোটরের সিরিয়াল নম্বর লিখুন (e.g. SN-99401)"
                          className="w-full min-h-[40px] rounded border border-slate-200 px-2.5 py-1.5 text-xs font-mono focus:border-indigo-600 focus:outline-none"
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right: Checkout Panel */}
        <form
          onSubmit={handleCheckout}
          className="xl:col-span-5 rounded-xl border border-slate-200 bg-white p-4 sm:p-5 shadow-sm space-y-4"
        >
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <h3 className="text-sm font-semibold text-slate-900">
              ক্রেতা ও পেমেন্ট হিসাব
            </h3>
            <button
              type="button"
              onClick={() => setQuickCustOpen(true)}
              className="inline-flex min-h-[36px] items-center gap-1 text-xs font-semibold text-indigo-700 hover:text-indigo-800"
            >
              <UserPlus className="h-3.5 w-3.5" /> নতুন কাস্টমার
            </button>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              কাস্টমার নির্বাচন করুন
            </label>
            <select
              value={selectedCustomerId}
              onChange={(e) => setSelectedCustomerId(e.target.value)}
              className="w-full min-h-[42px] rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-600 focus:outline-none"
            >
              <option value="walkin">নগদ ক্রেতা (Walk-in Customer)</option>
              {customers.map((c) => (
                <option key={c.id} value={String(c.id)}>
                  {c.name} {c.phone ? `(${c.phone})` : ''} — বকেয়া:{' '}
                  {formatBDT(c.currentBalance)}
                </option>
              ))}
            </select>
          </div>

          {selectedCustomerId === 'walkin' && (
            <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  ক্রেতার নাম
                </label>
                <input
                  type="text"
                  value={walkInName}
                  onChange={(e) => setWalkInName(e.target.value)}
                  className="w-full min-h-[42px] rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-600 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  ফোন নম্বর
                </label>
                <input
                  type="text"
                  value={walkInPhone}
                  onChange={(e) => setWalkInPhone(e.target.value)}
                  placeholder="017..."
                  className="w-full min-h-[42px] rounded-lg border border-slate-200 px-3 py-2 font-mono text-sm focus:border-indigo-600 focus:outline-none"
                />
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                ডিসকাউন্ট (৳)
              </label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={discount}
                onChange={(e) => setDiscount(e.target.value)}
                className="w-full min-h-[42px] rounded-lg border border-slate-200 px-3 py-2 font-mono text-sm focus:border-indigo-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                পেমেন্ট মাধ্যম
              </label>
              <select
                value={paymentMethod}
                onChange={(e) =>
                  setPaymentMethod(
                    e.target.value as 'CASH' | 'BKASH' | 'NAGAD' | 'BANK'
                  )
                }
                className="w-full min-h-[42px] rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-600 focus:outline-none"
              >
                <option value="CASH">Cash (নগদ)</option>
                <option value="BKASH">bKash</option>
                <option value="NAGAD">Nagad</option>
                <option value="BANK">Bank Transfer</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              জমা টাকা (খালি রাখলে পুরো বিল)
            </label>
            <input
              type="number"
              min="0"
              step="0.01"
              value={paidAmount}
              onChange={(e) => setPaidAmount(e.target.value)}
              placeholder={String(netTotal)}
              className="w-full min-h-[42px] rounded-lg border border-slate-200 px-3 py-2 font-mono text-sm focus:border-indigo-600 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              মন্তব্য / সাইট ঠিকানা
            </label>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="গাড়ি / মিস্ত্রির তথ্য বা নোট..."
              className="w-full min-h-[42px] rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-600 focus:outline-none"
            />
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2 text-sm">
            <div className="flex justify-between text-slate-600">
              <span>সাব-টোটাল</span>
              <span className="font-mono">{formatBDT(subtotal)}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>ডিসকাউন্ট</span>
              <span className="font-mono">-{formatBDT(discountVal)}</span>
            </div>
            <div className="flex justify-between font-bold text-slate-900 border-t border-slate-200 pt-2">
              <span>মোট বিল (Net Total)</span>
              <span className="font-mono text-base">{formatBDT(netTotal)}</span>
            </div>
            <div className="flex justify-between text-emerald-700 font-medium">
              <span>জমা (Paid)</span>
              <span className="font-mono">{formatBDT(paidVal)}</span>
            </div>
            <div className="flex justify-between text-amber-700 font-medium">
              <span>বর্তমান বিলের বাকি</span>
              <span className="font-mono">{formatBDT(invoiceDue)}</span>
            </div>
            {selectedCustomer && (
              <div className="flex justify-between border-t border-dashed border-slate-300 pt-2 text-slate-900 font-semibold">
                <span>নতুন সর্বমোট বকেয়া</span>
                <span className="font-mono">
                  {formatBDT(selectedCustomer.currentBalance + invoiceDue)}
                </span>
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={submitting || cart.length === 0}
            className="w-full min-h-[48px] rounded-lg bg-indigo-600 px-4 py-3 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50 transition-colors"
          >
            {submitting
              ? 'ইনভয়েস তৈরি হচ্ছে...'
              : 'ইনভয়েস কনফার্ম ও প্রিন্ট করুন'}
          </button>
        </form>
      </div>

      {quickCustOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 overflow-y-auto">
          <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xl max-h-[90vh] overflow-y-auto">
            <h3 className="text-base font-semibold text-slate-900">
              নতুন কাস্টমার যোগ করুন
            </h3>
            <form onSubmit={handleQuickCreateCustomer} className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  নাম *
                </label>
                <input
                  required
                  type="text"
                  value={newCustName}
                  onChange={(e) => setNewCustName(e.target.value)}
                  className="w-full min-h-[42px] rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-600 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  ফোন
                </label>
                <input
                  type="text"
                  value={newCustPhone}
                  onChange={(e) => setNewCustPhone(e.target.value)}
                  className="w-full min-h-[42px] rounded-lg border border-slate-200 px-3 py-2 font-mono text-sm focus:border-indigo-600 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  ঠিকানা
                </label>
                <input
                  type="text"
                  value={newCustAddr}
                  onChange={(e) => setNewCustAddr(e.target.value)}
                  className="w-full min-h-[42px] rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-600 focus:outline-none"
                />
              </div>
              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setQuickCustOpen(false)}
                  className="min-h-[40px] rounded-lg border border-slate-200 px-4 py-2 text-sm text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="min-h-[40px] inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
                >
                  <Plus className="h-4 w-4" /> Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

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
