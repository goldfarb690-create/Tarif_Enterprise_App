import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Edit2, Plus, Search, Trash2, X } from 'lucide-react';
import { apiFetch } from '../lib/api';
import {
  formatBDT,
  formatQty,
  fromBaseQuantity,
} from '../lib/unit-converter';
import { Product, ProductUnit, UserRole } from '../types/erp';
import { PageHeader } from '../components/ui/PageHeader';

const CATEGORIES = ['সব', 'রড', 'সিমেন্ট', 'টিন', 'পাইপ', 'মোটর', 'অন্যান্য'];
const BASE_UNITS: Array<Product['baseUnit']> = ['KG', 'BAG', 'PIECE', 'FEET'];

export function ProductsPage({ role }: { role: UserRole }) {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('সব');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const [name, setName] = useState('');
  const [category, setCategory] = useState('রড');
  const [brand, setBrand] = useState('');
  const [baseUnit, setBaseUnit] = useState<Product['baseUnit']>('KG');
  const [currentStock, setCurrentStock] = useState('0');
  const [alertQty, setAlertQty] = useState('10');
  const [avgPurchasePrice, setAvgPurchasePrice] = useState('0');
  const [sellingPrice, setSellingPrice] = useState('0');
  const [warrantyMonths, setWarrantyMonths] = useState('');
  const [serialTracking, setSerialTracking] = useState(false);
  const [units, setUnits] = useState<ProductUnit[]>([]);

  const loadProducts = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await apiFetch<{ products: Product[] }>('/api/products');
      setProducts(res.products);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load products.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const openCreateModal = () => {
    setEditingProduct(null);
    setName('');
    setCategory('রড');
    setBrand('');
    setBaseUnit('KG');
    setCurrentStock('0');
    setAlertQty('10');
    setAvgPurchasePrice('0');
    setSellingPrice('0');
    setWarrantyMonths('');
    setSerialTracking(false);
    setUnits([{ unitName: 'TON', conversionFactor: 1000 }]);
    setFormError(null);
    setModalOpen(true);
  };

  const openEditModal = (p: Product) => {
    setEditingProduct(p);
    setName(p.name);
    setCategory(p.category);
    setBrand(p.brand);
    setBaseUnit(p.baseUnit);
    setCurrentStock(String(p.currentStock));
    setAlertQty(String(p.alertQty));
    setAvgPurchasePrice(String(p.avgPurchasePrice ?? 0));
    setSellingPrice(String(p.sellingPrice));
    setWarrantyMonths(p.warrantyMonths ? String(p.warrantyMonths) : '');
    setSerialTracking(p.serialTracking);
    setUnits(p.units.map((u) => ({ ...u })));
    setFormError(null);
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSaving(true);
      setFormError(null);

      const cleanUnits = units
        .filter((u) => u.unitName.trim() !== '' && Number(u.conversionFactor) > 0)
        .map((u) => ({
          unitName: u.unitName.trim().toUpperCase(),
          conversionFactor: Number(u.conversionFactor),
        }));

      const payload = {
        name,
        category,
        brand,
        baseUnit,
        currentStock: editingProduct ? undefined : Number(currentStock),
        alertQty: Number(alertQty),
        avgPurchasePrice: Number(avgPurchasePrice),
        sellingPrice: Number(sellingPrice),
        warrantyMonths: warrantyMonths ? Number(warrantyMonths) : null,
        serialTracking,
        units: cleanUnits,
      };

      if (editingProduct) {
        await apiFetch(`/api/products/${editingProduct.id}`, {
          method: 'PATCH',
          body: JSON.stringify(payload),
        });
      } else {
        await apiFetch('/api/products', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
      }
      setModalOpen(false);
      await loadProducts();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Failed to save product.');
    } finally {
      setSaving(false);
    }
  };

  const filtered = useMemo(() => {
    return products.filter((p) => {
      const matchesCat =
        categoryFilter === 'সব' || p.category === categoryFilter;
      const q = search.trim().toLowerCase();
      const matchesQuery =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [products, categoryFilter, search]);

  return (
    <div className="space-y-4 sm:space-y-6">
      <PageHeader
        title="প্রোডাক্ট ও মাল্টি-ইউনিট ইনভেন্টরি"
        subtitle="রড, সিমেন্ট, টিন, পাইপ ও মোটরের স্টক, ইউনিট কনভার্সন এবং ওয়ারেন্টি তথ্য"
        theme="emerald"
        actions={
          role === 'ADMIN' ? (
            <button
              type="button"
              onClick={openCreateModal}
              className="w-full sm:w-auto inline-flex min-h-[40px] items-center justify-center gap-2 rounded-lg bg-emerald-400 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-emerald-300 whitespace-nowrap"
            >
              <Plus className="h-4 w-4" />
              নতুন প্রোডাক্ট যোগ করুন
            </button>
          ) : undefined
        }
      />

      {/* Filter & Search Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2.5 sm:gap-4 rounded-xl border border-slate-200 bg-white p-3 sm:p-4 shadow-sm">
        <div className="flex flex-nowrap overflow-x-auto no-scrollbar sm:flex-wrap items-center gap-1.5 pb-0.5 sm:pb-0">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`min-h-[36px] rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                categoryFilter === cat
                  ? 'bg-emerald-700 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative w-full lg:w-72 shrink-0">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="পণ্য বা ব্র্যান্ড খুঁজুন..."
            className="w-full min-h-[40px] rounded-lg border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-base sm:text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:bg-white focus:outline-none"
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
            কোনো প্রোডাক্ট পাওয়া যায়নি।
          </div>
        ) : (
          <>
            {/* Mobile Card List */}
            <div className="md:hidden divide-y divide-slate-100">
              {filtered.map((p) => {
                const isLow = p.currentStock <= p.alertQty;
                const altUnit = p.units[0];
                return (
                  <div
                    key={p.id}
                    className={`p-3.5 space-y-2 ${
                      isLow ? 'bg-rose-50/40' : ''
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="font-semibold text-sm text-slate-900">
                          {p.name}
                        </p>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {p.category}
                          {p.brand ? ` · ${p.brand}` : ''}
                          {p.warrantyMonths
                            ? ` · ${p.warrantyMonths}m Warranty`
                            : ''}
                        </p>
                      </div>
                      <div className="text-right font-mono shrink-0">
                        <p
                          className={`text-sm font-bold ${
                            isLow ? 'text-rose-600' : 'text-slate-900'
                          }`}
                        >
                          {formatQty(p.currentStock)} {p.baseUnit}
                        </p>
                        {altUnit && (
                          <p className="text-[11px] text-slate-500">
                            ≈{' '}
                            {formatQty(
                              fromBaseQuantity(
                                p.currentStock,
                                altUnit.conversionFactor
                              )
                            )}{' '}
                            {altUnit.unitName}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-100 text-xs">
                      <div className="font-mono space-y-0.5">
                        <p className="font-semibold text-emerald-800">
                          বিক্রয়: {formatBDT(p.sellingPrice)} / {p.baseUnit}
                        </p>
                        {role === 'ADMIN' && (
                          <p className="text-slate-500">
                            গড় ক্রয়: {formatBDT(p.avgPurchasePrice ?? 0)}
                          </p>
                        )}
                      </div>
                      {role === 'ADMIN' && (
                        <button
                          type="button"
                          onClick={() => openEditModal(p)}
                          className="min-h-[36px] inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700"
                        >
                          <Edit2 className="h-3.5 w-3.5" /> Edit
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-800 text-xs font-semibold text-white">
                    <th className="px-5 py-3.5">পণ্য ও ক্যাটাগরি</th>
                    <th className="px-4 py-3.5">মাল্টি-ইউনিট কনভার্সন</th>
                    <th className="px-4 py-3.5 text-right">বর্তমান স্টক</th>
                    {role === 'ADMIN' && (
                      <th className="px-4 py-3.5 text-right">গড় ক্রয়মূল্য</th>
                    )}
                    <th className="px-4 py-3.5 text-right">বিক্রয়মূল্য</th>
                    {role === 'ADMIN' && (
                      <th className="px-5 py-3.5 text-right">অ্যাকশন</th>
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtered.map((p) => {
                    const isLow = p.currentStock <= p.alertQty;
                    const altUnit = p.units[0];
                    return (
                      <tr
                        key={p.id}
                        className={
                          isLow
                            ? 'bg-rose-50/40 hover:bg-rose-50/70'
                            : 'hover:bg-emerald-50/30'
                        }
                      >
                        <td className="px-5 py-3.5">
                          <p className="font-semibold text-slate-900">{p.name}</p>
                          <p className="mt-0.5 text-xs text-slate-500">
                            {p.category}
                            {p.brand ? ` · ${p.brand}` : ''}
                            {p.warrantyMonths
                              ? ` · Warranty ${p.warrantyMonths}m`
                              : ''}
                            {p.serialTracking ? ' · Serial Tracked' : ''}
                          </p>
                        </td>
                        <td className="px-4 py-3.5 text-xs text-slate-600">
                          <span className="font-mono font-semibold text-emerald-800">
                            Base: {p.baseUnit}
                          </span>
                          {p.units.length > 0 && (
                            <span className="block text-slate-500 mt-0.5 font-mono">
                              {p.units
                                .map(
                                  (u) =>
                                    `1 ${u.unitName} = ${formatQty(u.conversionFactor)} ${p.baseUnit}`
                                )
                                .join(' · ')}
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3.5 text-right font-mono whitespace-nowrap">
                          <p
                            className={`font-bold ${
                              isLow ? 'text-rose-600' : 'text-slate-900'
                            }`}
                          >
                            {formatQty(p.currentStock)} {p.baseUnit}
                          </p>
                          {altUnit && (
                            <p className="text-xs text-slate-500">
                              ≈{' '}
                              {formatQty(
                                fromBaseQuantity(
                                  p.currentStock,
                                  altUnit.conversionFactor
                                )
                              )}{' '}
                              {altUnit.unitName}
                            </p>
                          )}
                          {isLow && (
                            <p className="text-xs font-medium text-rose-600">
                              Low Stock
                            </p>
                          )}
                        </td>
                        {role === 'ADMIN' && (
                          <td className="px-4 py-3.5 text-right font-mono text-slate-700 whitespace-nowrap">
                            {formatBDT(p.avgPurchasePrice ?? 0)} / {p.baseUnit}
                          </td>
                        )}
                        <td className="px-4 py-3.5 text-right font-mono font-semibold text-emerald-800 whitespace-nowrap">
                          {formatBDT(p.sellingPrice)} / {p.baseUnit}
                        </td>
                        {role === 'ADMIN' && (
                          <td className="px-5 py-3.5 text-right whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => openEditModal(p)}
                              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                            >
                              <Edit2 className="h-3 w-3" /> Edit
                            </button>
                          </td>
                        )}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>

      {/* Add/Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-3 sm:p-4 overflow-y-auto">
          <div className="w-full max-w-2xl rounded-xl border border-slate-200 bg-white shadow-xl my-4 max-h-[92vh] overflow-y-auto">
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-slate-900 px-5 py-4 text-white">
              <h3 className="text-sm sm:text-base font-semibold">
                {editingProduct
                  ? 'প্রোডাক্ট আপডেট করুন'
                  : 'নতুন হার্ডওয়্যার প্রোডাক্ট যোগ করুন'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded text-slate-300 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-4 sm:p-6 space-y-4">
              {formError && (
                <div className="rounded border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">
                  {formError}
                </div>
              )}

              <div className="grid grid-cols-2 gap-3 sm:gap-4">
                <div className="col-span-2">
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    পণ্যের নাম (Product Name) *
                  </label>
                  <input
                    required
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="যেমন: BSRM Xtreme 500W Rod 12mm"
                    className="w-full min-h-[42px] rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    ক্যাটাগরি
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full min-h-[42px] rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
                  >
                    {CATEGORIES.filter((c) => c !== 'সব').map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    ব্র্যান্ড
                  </label>
                  <input
                    type="text"
                    value={brand}
                    onChange={(e) => setBrand(e.target.value)}
                    className="w-full min-h-[42px] rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    বেস ইউনিট *
                  </label>
                  <select
                    value={baseUnit}
                    onChange={(e) =>
                      setBaseUnit(e.target.value as Product['baseUnit'])
                    }
                    className="w-full min-h-[42px] rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
                  >
                    {BASE_UNITS.map((u) => (
                      <option key={u} value={u}>
                        {u}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    লো-স্টক অ্যালার্ট ({baseUnit})
                  </label>
                  <input
                    type="number"
                    step="0.001"
                    min="0"
                    value={alertQty}
                    onChange={(e) => setAlertQty(e.target.value)}
                    className="w-full min-h-[42px] rounded-lg border border-slate-200 px-3 py-2 font-mono text-sm focus:border-emerald-600 focus:outline-none"
                  />
                </div>

                {!editingProduct && (
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      প্রারম্ভিক স্টক ({baseUnit})
                    </label>
                    <input
                      type="number"
                      step="0.001"
                      min="0"
                      value={currentStock}
                      onChange={(e) => setCurrentStock(e.target.value)}
                      className="w-full min-h-[42px] rounded-lg border border-slate-200 px-3 py-2 font-mono text-sm focus:border-emerald-600 focus:outline-none"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    ক্রয়মূল্য প্রতি {baseUnit}
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={avgPurchasePrice}
                    onChange={(e) => setAvgPurchasePrice(e.target.value)}
                    className="w-full min-h-[42px] rounded-lg border border-slate-200 px-3 py-2 font-mono text-sm focus:border-emerald-600 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    বিক্রয়মূল্য প্রতি {baseUnit} *
                  </label>
                  <input
                    required
                    type="number"
                    step="0.01"
                    min="0"
                    value={sellingPrice}
                    onChange={(e) => setSellingPrice(e.target.value)}
                    className="w-full min-h-[42px] rounded-lg border border-slate-200 px-3 py-2 font-mono text-sm focus:border-emerald-600 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    ওয়ারেন্টি (মাস - মোটরের জন্য)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={warrantyMonths}
                    onChange={(e) => setWarrantyMonths(e.target.value)}
                    className="w-full min-h-[42px] rounded-lg border border-slate-200 px-3 py-2 font-mono text-sm focus:border-emerald-600 focus:outline-none"
                  />
                </div>

                <div className="col-span-2 sm:col-span-1 flex items-center gap-2 sm:pt-5">
                  <input
                    id="serialTracking"
                    type="checkbox"
                    checked={serialTracking}
                    onChange={(e) => setSerialTracking(e.target.checked)}
                    className="h-5 w-5 rounded border-slate-300 text-emerald-700 focus:ring-emerald-600"
                  />
                  <label
                    htmlFor="serialTracking"
                    className="text-sm text-slate-700"
                  >
                    মোটরের সিরিয়াল নম্বর ট্র্যাক করুন
                  </label>
                </div>
              </div>

              <div className="border-t border-slate-200 pt-4">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <p className="text-xs font-semibold text-slate-800">
                    মাল্টি-ইউনিট কনভার্সন (1 TON = 1000 KG)
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      setUnits([
                        ...units,
                        { unitName: '', conversionFactor: 1 },
                      ])
                    }
                    className="inline-flex min-h-[36px] items-center gap-1 rounded border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add Unit
                  </button>
                </div>

                <div className="space-y-2">
                  {units.map((u, idx) => (
                    <div key={idx} className="flex flex-wrap items-center gap-2">
                      <span className="text-xs text-slate-500 font-mono">1</span>
                      <input
                        type="text"
                        value={u.unitName}
                        onChange={(e) => {
                          const next = [...units];
                          next[idx].unitName = e.target.value;
                          setUnits(next);
                        }}
                        placeholder="TON / BUNDLE"
                        className="w-28 sm:w-32 min-h-[38px] rounded border border-slate-200 px-2.5 py-1.5 text-xs uppercase focus:border-emerald-600 focus:outline-none"
                      />
                      <span className="text-xs text-slate-500">=</span>
                      <input
                        type="number"
                        step="0.0001"
                        min="0.0001"
                        value={u.conversionFactor}
                        onChange={(e) => {
                          const next = [...units];
                          next[idx].conversionFactor = Number(e.target.value);
                          setUnits(next);
                        }}
                        className="w-24 sm:w-28 min-h-[38px] rounded border border-slate-200 px-2.5 py-1.5 font-mono text-xs focus:border-emerald-600 focus:outline-none"
                      />
                      <span className="text-xs font-mono text-slate-600">
                        {baseUnit}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setUnits(units.filter((_, i) => i !== idx))
                        }
                        className="min-h-[36px] min-w-[36px] flex items-center justify-center text-slate-400 hover:text-rose-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex flex-col-reverse sm:flex-row justify-end gap-2.5 border-t border-slate-200 pt-4">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="min-h-[42px] rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="min-h-[42px] rounded-lg bg-emerald-700 px-5 py-2 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-60"
                >
                  {saving ? 'Saving...' : 'Save Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
