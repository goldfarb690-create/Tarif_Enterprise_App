import React, { useCallback, useEffect, useState } from 'react';
import { ShieldCheck, Trash2, UserPlus, X } from 'lucide-react';
import { apiFetch } from '../lib/api';
import { AppUser } from '../types/erp';
import { PageHeader } from '../components/ui/PageHeader';

export function TeamPage({ currentUserId }: { currentUserId: number }) {
  const [users, setUsers] = useState<AppUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const [showAddModal, setShowAddModal] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<'STAFF' | 'ADMIN'>('STAFF');
  const [submitting, setSubmitting] = useState(false);

  const loadUsers = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await apiFetch<{ users: AppUser[] }>('/api/users');
      setUsers(res.users);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load team.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const changeRole = async (id: number, newRole: 'ADMIN' | 'STAFF') => {
    try {
      setError(null);
      setSuccessMsg(null);
      await apiFetch(`/api/users/${id}/role`, {
        method: 'PATCH',
        body: JSON.stringify({ role: newRole }),
      });
      await loadUsers();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update role.');
    }
  };

  const handleAddStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;
    try {
      setSubmitting(true);
      setError(null);
      setSuccessMsg(null);
      await apiFetch('/api/users', {
        method: 'POST',
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          role,
        }),
      });
      setName('');
      setEmail('');
      setRole('STAFF');
      setShowAddModal(false);
      setSuccessMsg(
        'নতুন টিম মেম্বার যুক্ত হয়েছে। তিনি ওই Google ইমেইল দিয়ে সাইন-ইন করলেই নির্ধারিত রোলে অ্যাক্সেস পাবেন।'
      );
      await loadUsers();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not add staff.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteUser = async (u: AppUser) => {
    try {
      setError(null);
      setSuccessMsg(null);
      await apiFetch(`/api/users/${u.id}`, {
        method: 'DELETE',
      });
      setSuccessMsg(`${u.name} কে টিম তালিকা থেকে সরানো হয়েছে।`);
      await loadUsers();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not remove user.');
    }
  };

  const isPending = (u: AppUser) => u.uid.startsWith('invited:');

  return (
    <div className="space-y-5 sm:space-y-6">
      <PageHeader
        title="টিম ও রোল অ্যাক্সেস কন্ট্রোল"
        subtitle="STAFF অ্যাকাউন্টগুলো পণ্যের ক্রয়মূল্য, পারচেজ এন্ট্রি এবং লাভ-ক্ষতির রিপোর্ট দেখতে পারবে না"
        theme="slate"
        actions={
          <button
            type="button"
            onClick={() => {
              setError(null);
              setShowAddModal(true);
            }}
            className="w-full sm:w-auto min-h-[42px] inline-flex items-center justify-center gap-2 rounded-lg bg-teal-600 px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-teal-500 transition-colors shadow-xs"
          >
            <UserPlus className="h-4 w-4" />
            <span>নতুন স্টাফ যুক্ত করুন</span>
          </button>
        }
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

      <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div className="flex items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-4 sm:px-5 py-3.5">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-teal-700" />
            <span className="text-sm font-semibold text-slate-900">
              নিবন্ধিত ব্যবহারকারী ({users.length})
            </span>
          </div>
        </div>

        {loading ? (
          <div className="p-8 text-center text-sm text-slate-500">লোড হচ্ছে...</div>
        ) : (
          <>
            <div className="md:hidden divide-y divide-slate-100">
              {users.map((u) => (
                <div
                  key={u.id}
                  className="flex flex-col gap-3 p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-semibold text-sm text-slate-900 truncate">
                        {u.name} {u.id === currentUserId ? '(You)' : ''}
                      </p>
                      <p className="font-mono text-xs text-slate-500 truncate mt-0.5">
                        {u.email}
                      </p>
                      <p className="text-[11px] text-slate-500 mt-1">
                        {isPending(u)
                          ? 'অবস্থা: প্রথম লগইনের অপেক্ষায়'
                          : 'অবস্থা: সক্রিয় অ্যাকাউন্ট'}
                      </p>
                    </div>
                    {u.id !== currentUserId && (
                      <button
                        type="button"
                        onClick={() => handleDeleteUser(u)}
                        aria-label={`Remove ${u.name}`}
                        className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-lg border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100 shrink-0"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-1">
                    <span className="text-xs font-medium text-slate-600">
                      রোল নির্ধারণ:
                    </span>
                    <select
                      disabled={u.id === currentUserId}
                      value={u.role}
                      onChange={(e) =>
                        changeRole(u.id, e.target.value as 'ADMIN' | 'STAFF')
                      }
                      className="min-h-[40px] rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold focus:border-teal-600 focus:outline-none disabled:opacity-50"
                    >
                      <option value="ADMIN">ADMIN</option>
                      <option value="STAFF">STAFF</option>
                    </select>
                  </div>
                </div>
              ))}
            </div>

            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-800 text-xs font-semibold text-white">
                    <th className="px-5 py-3">ব্যবহারকারী</th>
                    <th className="px-4 py-3">ইমেইল</th>
                    <th className="px-4 py-3">অবস্থা</th>
                    <th className="px-4 py-3">বর্তমান রোল</th>
                    <th className="px-5 py-3 text-right">রোল ও অ্যাকশন</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {users.map((u) => (
                    <tr key={u.id} className="hover:bg-slate-50">
                      <td className="px-5 py-3 font-semibold text-slate-900">
                        {u.name} {u.id === currentUserId ? '(You)' : ''}
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-slate-600">
                        {u.email}
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-600">
                        {isPending(u)
                          ? 'প্রথম লগইনের অপেক্ষায়'
                          : 'সক্রিয়'}
                      </td>
                      <td className="px-4 py-3 text-xs font-bold text-teal-800">
                        {u.role}
                      </td>
                      <td className="px-5 py-3 text-right">
                        <div className="inline-flex items-center gap-2">
                          <select
                            disabled={u.id === currentUserId}
                            value={u.role}
                            onChange={(e) =>
                              changeRole(
                                u.id,
                                e.target.value as 'ADMIN' | 'STAFF'
                              )
                            }
                            className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs focus:border-teal-600 focus:outline-none disabled:opacity-50"
                          >
                            <option value="ADMIN">ADMIN</option>
                            <option value="STAFF">STAFF</option>
                          </select>
                          {u.id !== currentUserId && (
                            <button
                              type="button"
                              onClick={() => handleDeleteUser(u)}
                              title="মুছে ফেলুন"
                              className="rounded-lg border border-rose-200 bg-rose-50 p-1.5 text-rose-700 hover:bg-rose-100"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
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

      {/* Add Staff Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-3 sm:p-4 backdrop-blur-xs">
          <div className="w-full max-w-md max-h-[90vh] overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-2xl">
            <div className="sticky top-0 flex items-center justify-between border-b border-slate-200 bg-slate-900 px-5 py-4 text-white">
              <div>
                <h2 className="text-base font-bold">নতুন স্টাফ যুক্ত করুন</h2>
                <p className="text-xs text-slate-300 mt-0.5">
                  স্টাফের Google ইমেইল দিয়ে রোল নির্ধারণ করুন
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                aria-label="Close modal"
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-slate-300 hover:bg-slate-800 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleAddStaff} className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  স্টাফের নাম *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="যেমন: মোঃ করিম উদ্দিন"
                  className="w-full min-h-[44px] rounded-xl border border-slate-200 px-3.5 py-2.5 text-base sm:text-sm focus:border-teal-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Google ইমেইল ঠিকানা *
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="staff@gmail.com"
                  className="w-full min-h-[44px] rounded-xl border border-slate-200 px-3.5 py-2.5 text-base sm:text-sm font-mono focus:border-teal-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  অ্যাকাউন্ট রোল
                </label>
                <select
                  value={role}
                  onChange={(e) =>
                    setRole(e.target.value as 'STAFF' | 'ADMIN')
                  }
                  className="w-full min-h-[44px] rounded-xl border border-slate-200 px-3.5 py-2.5 text-base sm:text-sm font-semibold focus:border-teal-600 focus:outline-none"
                >
                  <option value="STAFF">
                    STAFF (বিল, স্টক দেখা, কাস্টমার ও বকেয়া)
                  </option>
                  <option value="ADMIN">
                    ADMIN (ক্রয়মূল্য ও লাভ-ক্ষতিসহ সম্পূর্ণ অ্যাক্সেস)
                  </option>
                </select>
              </div>

              <p className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-600 leading-relaxed">
                স্টাফ এই ইমেইল ব্যবহার করে Google সাইন-ইন করলেই স্বয়ংক্রিয়ভাবে
                তার অ্যাকাউন্টটি সক্রিয় হয়ে যাবে।
              </p>

              <div className="flex flex-col-reverse sm:flex-row justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="w-full sm:w-auto min-h-[44px] rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  বাতিল
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full sm:w-auto min-h-[44px] rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-800 disabled:opacity-50"
                >
                  {submitting ? 'সংরক্ষণ হচ্ছে...' : 'স্টাফ যুক্ত করুন'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
