import React, { useCallback, useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { apiFetch } from '../lib/api';
import { formatBDT } from '../lib/unit-converter';
import { ExpenseRecord, UserRole } from '../types/erp';
import { PageHeader } from '../components/ui/PageHeader';

const EXPENSE_CATEGORIES = [
  'নাস্তা',
  'বিদ্যুৎ বিল',
  'লেবার খরচ',
  'বেতন',
  'ভাড়া ও পরিবহন',
  'অন্যান্য',
];

export function ExpensesPage({ role }: { role: UserRole }) {
  const [expenses, setExpenses] = useState<ExpenseRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [category, setCategory] = useState('নাস্তা');
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [expenseDate, setExpenseDate] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [saving, setSaving] = useState(false);

  const loadExpenses = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await apiFetch<{ expenses: ExpenseRecord[] }>('/api/expenses');
      setExpenses(res.expenses);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load expenses.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadExpenses();
  }, [loadExpenses]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSaving(true);
      setError(null);
      await apiFetch('/api/expenses', {
        method: 'POST',
        body: JSON.stringify({
          category,
          amount: Number(amount),
          description,
          expenseDate,
        }),
      });
      setAmount('');
      setDescription('');
      await loadExpenses();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save expense.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await apiFetch(`/api/expenses/${id}`, { method: 'DELETE' });
      await loadExpenses();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to delete expense.'
      );
    }
  };

  const totalAmount = expenses.reduce((sum, e) => sum + e.amount, 0);

  return (
    <div className="space-y-4 sm:space-y-6">
      <PageHeader
        title="দৈনিক দোকান খরচ (Shop Expenses)"
        subtitle="নাস্তা, বিদ্যুৎ বিল, লেবার খরচ, কর্মচারী বেতন এবং দোকান পরিচালনা ব্যয়"
        theme="rose"
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 items-start">
        <form
          onSubmit={handleAdd}
          className="lg:col-span-4 rounded-xl border border-slate-200 bg-white p-3.5 sm:p-5 shadow-sm space-y-3 sm:space-y-4"
        >
          <h3 className="text-sm font-semibold text-slate-900 border-b border-slate-200 pb-2.5">
            নতুন খরচ এন্ট্রি করুন
          </h3>

          {error && (
            <div className="rounded border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              খরচের খাত
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full min-h-[42px] rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-rose-600 focus:outline-none"
            >
              {EXPENSE_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                টাকার পরিমাণ (৳) *
              </label>
              <input
                required
                type="number"
                min="1"
                step="0.01"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0.00"
                className="w-full min-h-[42px] rounded-lg border border-slate-200 px-3 py-2 font-mono text-sm focus:border-rose-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                তারিখ
              </label>
              <input
                type="date"
                value={expenseDate}
                onChange={(e) => setExpenseDate(e.target.value)}
                className="w-full min-h-[42px] rounded-lg border border-slate-200 px-2.5 py-2 font-mono text-xs sm:text-sm focus:border-rose-600 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              বিবরণ
            </label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="যেমন: ২ জন লেবার রড আনলোড"
              className="w-full min-h-[42px] rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-rose-600 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-lg bg-rose-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-rose-800 disabled:opacity-60"
          >
            <Plus className="h-4 w-4" />
            {saving ? 'সংরক্ষণ হচ্ছে...' : 'খরচ সংরক্ষণ করুন'}
          </button>
        </form>

        <div className="lg:col-span-8 rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-200 bg-rose-50/70 px-4 sm:px-5 py-4">
            <h3 className="text-sm font-semibold text-slate-900">
              খরচের তালিকা ({expenses.length})
            </h3>
            <span className="font-mono text-sm font-bold text-rose-800">
              মোট: {formatBDT(totalAmount)}
            </span>
          </div>

          {loading ? (
            <div className="p-8 text-center text-sm text-slate-500">লোড হচ্ছে...</div>
          ) : expenses.length === 0 ? (
            <div className="p-10 text-center text-sm text-slate-500">
              এখনো কোনো খরচ যোগ করা হয়নি।
            </div>
          ) : (
            <>
              <div className="md:hidden divide-y divide-slate-100">
                {expenses.map((e) => (
                  <div
                    key={e.id}
                    className="flex items-center justify-between gap-3 p-3.5"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold text-sm text-slate-900">
                        {e.category}
                      </p>
                      <p className="text-xs text-slate-500 truncate">
                        {new Date(e.expenseDate).toLocaleDateString('en-BD')}
                        {e.description ? ` · ${e.description}` : ''}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="font-mono text-sm font-bold text-rose-700">
                        {formatBDT(e.amount)}
                      </span>
                      {role === 'ADMIN' && (
                        <button
                          type="button"
                          onClick={() => handleDelete(e.id)}
                          className="min-h-[36px] min-w-[36px] flex items-center justify-center text-slate-400 hover:text-rose-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-800 text-xs font-semibold text-white">
                      <th className="px-5 py-3">তারিখ</th>
                      <th className="px-4 py-3">খাত ও বিবরণ</th>
                      <th className="px-4 py-3 text-right">পরিমাণ</th>
                      {role === 'ADMIN' && (
                        <th className="px-5 py-3 text-right">মুছুন</th>
                      )}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {expenses.map((e) => (
                      <tr key={e.id} className="hover:bg-rose-50/30">
                        <td className="px-5 py-3 font-mono text-xs text-slate-600 whitespace-nowrap">
                          {new Date(e.expenseDate).toLocaleDateString('en-BD')}
                        </td>
                        <td className="px-4 py-3">
                          <p className="font-semibold text-slate-900">
                            {e.category}
                          </p>
                          {e.description && (
                            <p className="text-xs text-slate-500">
                              {e.description}
                            </p>
                          )}
                        </td>
                        <td className="px-4 py-3 text-right font-mono font-bold text-rose-700 whitespace-nowrap">
                          {formatBDT(e.amount)}
                        </td>
                        {role === 'ADMIN' && (
                          <td className="px-5 py-3 text-right">
                            <button
                              type="button"
                              onClick={() => handleDelete(e.id)}
                              className="p-1 text-slate-400 hover:text-rose-600"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
