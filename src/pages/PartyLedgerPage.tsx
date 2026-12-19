import React, { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CreditCard } from 'lucide-react';
import { apiFetch } from '../lib/api';
import { formatBDT } from '../lib/unit-converter';
import { LedgerEntry, Party } from '../types/erp';
import { PageHeader } from '../components/ui/PageHeader';

export function PartyLedgerPage() {
  const { id } = useParams<{ id: string }>();
  const [party, setParty] = useState<Party | null>(null);
  const [ledger, setLedger] = useState<LedgerEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [payAmount, setPayAmount] = useState('');
  const [payNote, setPayNote] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadLedger = useCallback(async () => {
    if (!id) return;
    try {
      setLoading(true);
      setError(null);
      const res = await apiFetch<{ party: Party; ledger: LedgerEntry[] }>(
        `/api/parties/${id}/ledger`
      );
      setParty(res.party);
      setLedger(res.ledger);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load ledger.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadLedger();
  }, [loadLedger]);

  const handlePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!party) return;
    try {
      setSubmitting(true);
      setError(null);
      await apiFetch(`/api/parties/${party.id}/payments`, {
        method: 'POST',
        body: JSON.stringify({
          amount: Number(payAmount),
          note: payNote,
        }),
      });
      setPayAmount('');
      setPayNote('');
      await loadLedger();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Payment failed.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="p-8 text-center text-sm text-slate-500">
        লেজার লোড হচ্ছে...
      </div>
    );
  }

  if (error || !party) {
    return (
      <div className="rounded-xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-800">
        {error || 'Party not found.'}
      </div>
    );
  }

  const isCustomer = party.type === 'CUSTOMER';
  const totalDebit = ledger.reduce((sum, r) => sum + r.debit, 0);
  const totalCredit = ledger.reduce((sum, r) => sum + r.credit, 0);

  return (
    <div className="space-y-4 sm:space-y-6">
      <PageHeader
        title={`পার্টি লেজার — ${party.name}`}
        subtitle={`${isCustomer ? 'কাস্টমার' : 'সাপ্লায়ার'} স্টেটমেন্ট · ${party.phone || 'ফোন নেই'}${party.address ? ` · ${party.address}` : ''}`}
        theme={isCustomer ? 'amber' : 'indigo'}
        actions={
          <Link
            to={isCustomer ? '/customers' : '/suppliers'}
            className="w-full sm:w-auto inline-flex min-h-[40px] items-center justify-center gap-2 rounded-lg border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold text-white hover:bg-white/20 whitespace-nowrap"
          >
            <ArrowLeft className="h-4 w-4" />
            তালিকায় ফিরে যান
          </Link>
        }
      />

      <div className="grid grid-cols-3 gap-2 sm:gap-4">
        <div className="rounded-xl border border-amber-200 bg-gradient-to-br from-amber-50 to-white p-2.5 sm:p-5 shadow-sm min-w-0">
          <p className="text-[11px] sm:text-xs font-medium text-amber-900 truncate">
            {isCustomer ? 'বকেয়া' : 'দেনা'}
            <span className="hidden sm:inline"> ব্যালেন্স</span>
          </p>
          <p className="mt-1 sm:mt-1.5 font-mono tabular-nums text-xs sm:text-2xl font-bold text-slate-900 truncate">
            {formatBDT(party.currentBalance)}
          </p>
        </div>
        <div className="rounded-xl border border-sky-200 bg-gradient-to-br from-sky-50 to-white p-2.5 sm:p-5 shadow-sm min-w-0">
          <p className="text-[11px] sm:text-xs font-medium text-sky-900 truncate">
            মোট ডেবিট
          </p>
          <p className="mt-1 sm:mt-1.5 font-mono tabular-nums text-xs sm:text-2xl font-bold text-slate-900 truncate">
            {formatBDT(totalDebit)}
          </p>
        </div>
        <div className="rounded-xl border border-emerald-200 bg-gradient-to-br from-emerald-50 to-white p-2.5 sm:p-5 shadow-sm min-w-0">
          <p className="text-[11px] sm:text-xs font-medium text-emerald-900 truncate">
            মোট ক্রেডিট
          </p>
          <p className="mt-1 sm:mt-1.5 font-mono tabular-nums text-xs sm:text-2xl font-bold text-emerald-700 truncate">
            {formatBDT(totalCredit)}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 items-start">
        <form
          onSubmit={handlePayment}
          className="lg:col-span-4 rounded-xl border border-slate-200 bg-white p-4 sm:p-5 shadow-sm space-y-4"
        >
          <div className="flex items-center gap-2 border-b border-slate-200 pb-3">
            <CreditCard className="h-4 w-4 text-teal-700" />
            <h3 className="text-sm font-semibold text-slate-900">
              {isCustomer ? 'বাকি টাকা আদায় করুন' : 'সাপ্লায়ার পেমেন্ট করুন'}
            </h3>
          </div>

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
              placeholder={
                party.currentBalance > 0 ? String(party.currentBalance) : '0.00'
              }
              className="w-full min-h-[42px] rounded-lg border border-slate-200 px-3 py-2 font-mono text-sm focus:border-teal-600 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              মন্তব্য / মাধ্যম
            </label>
            <input
              type="text"
              value={payNote}
              onChange={(e) => setPayNote(e.target.value)}
              placeholder="নগদ / বিকাশ / চেক..."
              className="w-full min-h-[42px] rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full min-h-[44px] rounded-lg bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-800 disabled:opacity-60"
          >
            {submitting ? 'Processing...' : 'পেমেন্ট কনফার্ম করুন'}
          </button>
        </form>

        <div className="lg:col-span-8 rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
          <div className="md:hidden divide-y divide-slate-100">
            {ledger.length === 0 ? (
              <div className="p-8 text-center text-sm text-slate-500">
                কোনো লেনদেন পাওয়া যায়নি।
              </div>
            ) : (
              ledger.map((row) => (
                <div key={row.id} className="p-3.5 space-y-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-mono text-xs font-bold text-slate-900">
                        {row.referenceNo} · {row.type}
                      </p>
                      <p className="text-xs text-slate-500">
                        {new Date(row.createdAt).toLocaleDateString('en-BD')}
                        {row.note ? ` · ${row.note}` : ''}
                      </p>
                    </div>
                    <div className="text-right font-mono shrink-0">
                      {row.debit > 0 && (
                        <p className="text-xs text-slate-700">
                          Dr: {formatBDT(row.debit)}
                        </p>
                      )}
                      {row.credit > 0 && (
                        <p className="text-xs text-emerald-700">
                          Cr: {formatBDT(row.credit)}
                        </p>
                      )}
                      <p className="text-sm font-bold text-slate-900 mt-0.5">
                        Bal: {formatBDT(row.balanceAfter)}
                      </p>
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
                  <th className="px-5 py-3.5">তারিখ ও রেফারেন্স</th>
                  <th className="px-4 py-3.5">বিবরণ</th>
                  <th className="px-4 py-3.5 text-right">ডেবিট</th>
                  <th className="px-4 py-3.5 text-right">ক্রেডিট</th>
                  <th className="px-5 py-3.5 text-right">ব্যালেন্স</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {ledger.length === 0 ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-5 py-8 text-center text-slate-500"
                    >
                      কোনো লেনদেন পাওয়া যায়নি।
                    </td>
                  </tr>
                ) : (
                  ledger.map((row) => (
                    <tr key={row.id} className="hover:bg-slate-50">
                      <td className="px-5 py-3">
                        <p className="font-mono text-xs font-semibold text-slate-900">
                          {row.referenceNo}
                        </p>
                        <p className="text-xs text-slate-500">
                          {new Date(row.createdAt).toLocaleDateString('en-BD')}
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        <p className="text-xs font-semibold text-slate-800">
                          {row.type}
                        </p>
                        {row.note && (
                          <p className="text-xs text-slate-500">{row.note}</p>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right font-mono text-slate-700">
                        {row.debit > 0 ? formatBDT(row.debit) : '-'}
                      </td>
                      <td className="px-4 py-3 text-right font-mono text-emerald-700 font-medium">
                        {row.credit > 0 ? formatBDT(row.credit) : '-'}
                      </td>
                      <td className="px-5 py-3 text-right font-mono font-bold text-slate-900">
                        {formatBDT(row.balanceAfter)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
