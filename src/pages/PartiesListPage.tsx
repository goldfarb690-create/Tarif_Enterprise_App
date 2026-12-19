import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, CreditCard, Plus, Search, X } from 'lucide-react';
import { apiFetch } from '../lib/api';
import { formatBDT } from '../lib/unit-converter';
import { Party } from '../types/erp';
import { PageHeader } from '../components/ui/PageHeader';

interface PartiesListPageProps {
  partyType: 'CUSTOMER' | 'SUPPLIER';
}

export function PartiesListPage({ partyType }: PartiesListPageProps) {
  const [parties, setParties] = useState<Party[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');

  const [addOpen, setAddOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newAddr, setNewAddr] = useState('');
  const [openingBal, setOpeningBal] = useState('0');
  const [savingParty, setSavingParty] = useState(false);

  const [payParty, setPayParty] = useState<Party | null>(null);
  const [payAmount, setPayAmount] = useState('');
  const [payNote, setPayNote] = useState('');
  const [savingPay, setSavingPay] = useState(false);

  const isCustomer = partyType === 'CUSTOMER';

  const loadParties = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await apiFetch<{ parties: Party[] }>(
        `/api/parties?type=${partyType}`
      );
      setParties(res.parties);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load parties.');
    } finally {
      setLoading(false);
    }
  }, [partyType]);

  useEffect(() => {
    loadParties();
  }, [loadParties]);

  const handleAddParty = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSavingParty(true);
      await apiFetch('/api/parties', {
        method: 'POST',
        body: JSON.stringify({
          type: partyType,
          name: newName,
          phone: newPhone,
          address: newAddr,
          openingBalance: Number(openingBal) || 0,
        }),
      });
      setAddOpen(false);
      setNewName('');
      setNewPhone('');
      setNewAddr('');
      setOpeningBal('0');
      await loadParties();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not add party.');
    } finally {
      setSavingParty(false);
    }
  };

  const handleRecordPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!payParty) return;
    try {
      setSavingPay(true);
      await apiFetch(`/api/parties/${payParty.id}/payments`, {
        method: 'POST',
        body: JSON.stringify({
          amount: Number(payAmount),
          note: payNote,
        }),
      });
      setPayParty(null);
      setPayAmount('');
      setPayNote('');
      await loadParties();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Payment failed.');
    } finally {
      setSavingPay(false);
    }
  };

  const filtered = parties.filter((p) => {
    const q = search.trim().toLowerCase();
    return (
      !q ||
      p.name.toLowerCase().includes(q) ||
      p.phone.toLowerCase().includes(q) ||
      p.address.toLowerCase().includes(q)
    );
  });

  const totalBalance = filtered.reduce(
    (sum, p) => sum + Math.max(0, p.currentBalance),
    0
  );

  return (
    <div className="space-y-4 sm:space-y-6">
      <PageHeader
        title={
          isCustomer
            ? 'কাস্টমার তালিকা ও বাকি আদায়'
            : 'সাপ্লায়ার তালিকা ও পেমেন্ট'
        }
        subtitle={
          isCustomer
            ? 'কাস্টমারের বকেয়া হিসাব, বাকি টাকা জমা নেওয়া এবং বিস্তারিত লেজার স্টেটমেন্ট'
            : 'সাপ্লায়ারের দেনা হিসাব, পেমেন্ট পরিশোধ এবং ক্রয় লেজার স্টেটমেন্ট'
        }
        theme={isCustomer ? 'amber' : 'indigo'}
        actions={
          <button
            type="button"
            onClick={() => setAddOpen(true)}
            className={`w-full sm:w-auto inline-flex min-h-[40px] items-center justify-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold whitespace-nowrap ${
              isCustomer
                ? 'bg-amber-400 text-slate-950 hover:bg-amber-300'
                : 'bg-indigo-400 text-slate-950 hover:bg-indigo-300'
            }`}
          >
            <Plus className="h-4 w-4" />
            {isCustomer ? 'নতুন কাস্টমার যোগ' : 'নতুন সাপ্লায়ার যোগ'}
          </button>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-4 items-center">
        <div
          className={`rounded-xl border p-4 shadow-sm ${
            isCustomer
              ? 'border-amber-200 bg-gradient-to-r from-amber-50 to-white'
              : 'border-indigo-200 bg-gradient-to-r from-indigo-50 to-white'
          }`}
        >
          <p className="text-xs font-medium text-slate-600">
            {isCustomer
              ? `মোট কাস্টমার পাওনা (${filtered.length} জন)`
              : `মোট সাপ্লায়ার দেনা (${filtered.length} জন)`}
          </p>
          <p className="mt-1 font-mono text-xl font-bold text-slate-900">
            {formatBDT(totalBalance)}
          </p>
        </div>

        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="নাম, ফোন বা ঠিকানা দিয়ে খুঁজুন..."
            className="w-full min-h-[44px] rounded-xl border border-slate-200 bg-white py-3 pl-9 pr-3 text-base sm:text-sm shadow-sm focus:border-teal-600 focus:outline-none"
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
            কোনো {isCustomer ? 'কাস্টমার' : 'সাপ্লায়ার'} পাওয়া যায়নি।
          </div>
        ) : (
          <>
            {/* Mobile Card List */}
            <div className="md:hidden divide-y divide-slate-100">
              {filtered.map((p) => (
                <div key={p.id} className="p-3.5 space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <Link
                        to={`/parties/${p.id}`}
                        className="font-semibold text-sm text-slate-900 hover:text-teal-700 block truncate"
                      >
                        {p.name}
                      </Link>
                      <p className="text-xs text-slate-500 font-mono mt-0.5">
                        {p.phone || 'ফোন নেই'}
                        {p.address ? ` · ${p.address}` : ''}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-[11px] text-slate-500">
                        {isCustomer ? 'বকেয়া' : 'দেনা'}
                      </p>
                      <p
                        className={`font-mono text-sm font-bold ${
                          p.currentBalance > 0
                            ? 'text-amber-700'
                            : 'text-emerald-700'
                        }`}
                      >
                        {formatBDT(p.currentBalance)}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setPayParty(p);
                        setPayAmount(
                          p.currentBalance > 0 ? String(p.currentBalance) : ''
                        );
                        setPayNote('');
                      }}
                      className="flex-1 min-h-[40px] inline-flex items-center justify-center gap-1.5 rounded-lg border border-teal-200 bg-teal-50 px-3 py-2 text-xs font-semibold text-teal-800"
                    >
                      <CreditCard className="h-3.5 w-3.5" />
                      {isCustomer ? 'বাকি আদায়' : 'পেমেন্ট'}
                    </button>
                    <Link
                      to={`/parties/${p.id}`}
                      className="flex-1 min-h-[40px] inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700"
                    >
                      <BookOpen className="h-3.5 w-3.5" /> লেজার পেজ
                    </Link>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-800 text-xs font-semibold text-white">
                    <th className="px-5 py-3.5">নাম ও ঠিকানা</th>
                    <th className="px-4 py-3.5">ফোন</th>
                    <th className="px-4 py-3.5 text-right">
                      {isCustomer ? 'বকেয়া (Due)' : 'দেনা (Payable)'}
                    </th>
                    <th className="px-5 py-3.5 text-right">অ্যাকশন</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtered.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-50">
                      <td className="px-5 py-3.5">
                        <Link
                          to={`/parties/${p.id}`}
                          className="font-semibold text-slate-900 hover:text-teal-700"
                        >
                          {p.name}
                        </Link>
                        {p.address && (
                          <p className="text-xs text-slate-500">{p.address}</p>
                        )}
                      </td>
                      <td className="px-4 py-3.5 font-mono text-xs text-slate-600">
                        {p.phone || '-'}
                      </td>
                      <td
                        className={`px-4 py-3.5 text-right font-mono font-bold whitespace-nowrap ${
                          p.currentBalance > 0
                            ? 'text-amber-700'
                            : 'text-emerald-700'
                        }`}
                      >
                        {formatBDT(p.currentBalance)}
                      </td>
                      <td className="px-5 py-3.5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setPayParty(p);
                              setPayAmount(
                                p.currentBalance > 0
                                  ? String(p.currentBalance)
                                  : ''
                              );
                              setPayNote('');
                            }}
                            className="inline-flex items-center gap-1 rounded-lg border border-teal-200 bg-teal-50 px-2.5 py-1.5 text-xs font-semibold text-teal-800 hover:bg-teal-100"
                          >
                            <CreditCard className="h-3.5 w-3.5" />
                            {isCustomer ? 'বাকি আদায়' : 'পেমেন্ট'}
                          </button>
                          <Link
                            to={`/parties/${p.id}`}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                          >
                            <BookOpen className="h-3.5 w-3.5" /> লেজার পেজ
                          </Link>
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

      {addOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 overflow-y-auto">
          <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-semibold text-slate-900">
                {isCustomer ? 'নতুন কাস্টমার' : 'নতুন সাপ্লায়ার'}
              </h3>
              <button
                type="button"
                onClick={() => setAddOpen(false)}
                className="min-h-[36px] min-w-[36px] flex items-center justify-center text-slate-400 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleAddParty} className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  নাম *
                </label>
                <input
                  required
                  type="text"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="w-full min-h-[42px] rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  ফোন নম্বর
                </label>
                <input
                  type="text"
                  value={newPhone}
                  onChange={(e) => setNewPhone(e.target.value)}
                  className="w-full min-h-[42px] rounded-lg border border-slate-200 px-3 py-2 font-mono text-sm focus:border-teal-600 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  ঠিকানা
                </label>
                <input
                  type="text"
                  value={newAddr}
                  onChange={(e) => setNewAddr(e.target.value)}
                  className="w-full min-h-[42px] rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  পূর্বের বকেয়া / দেনা (৳)
                </label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={openingBal}
                  onChange={(e) => setOpeningBal(e.target.value)}
                  className="w-full min-h-[42px] rounded-lg border border-slate-200 px-3 py-2 font-mono text-sm focus:border-teal-600 focus:outline-none"
                />
              </div>
              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setAddOpen(false)}
                  className="min-h-[40px] rounded-lg border border-slate-200 px-4 py-2 text-sm text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingParty}
                  className="min-h-[40px] rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800"
                >
                  {savingParty ? 'Saving...' : 'Save'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {payParty && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 overflow-y-auto">
          <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-base font-semibold text-slate-900">
                  {isCustomer ? 'কাস্টমার বাকি আদায়' : 'সাপ্লায়ার পেমেন্ট'}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  {payParty.name} · ব্যালেন্স:{' '}
                  <span className="font-mono font-semibold">
                    {formatBDT(payParty.currentBalance)}
                  </span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPayParty(null)}
                className="min-h-[36px] min-w-[36px] flex items-center justify-center text-slate-400 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleRecordPayment} className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  টাকার পরিমাণ (৳) *
                </label>
                <input
                  required
                  type="number"
                  min="1"
                  step="0.01"
                  value={payAmount}
                  onChange={(e) => setPayAmount(e.target.value)}
                  className="w-full min-h-[42px] rounded-lg border border-slate-200 px-3 py-2 font-mono text-sm focus:border-teal-600 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  মন্তব্য / রসিদ নং
                </label>
                <input
                  type="text"
                  value={payNote}
                  onChange={(e) => setPayNote(e.target.value)}
                  placeholder="নগদ / বিকাশ / ব্যাংক..."
                  className="w-full min-h-[42px] rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                />
              </div>
              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setPayParty(null)}
                  className="min-h-[40px] rounded-lg border border-slate-200 px-4 py-2 text-sm text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingPay}
                  className="min-h-[40px] rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800"
                >
                  {savingPay ? 'Processing...' : 'Confirm Payment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
