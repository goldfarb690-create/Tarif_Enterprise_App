import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  ExternalLink,
  Globe,
  RotateCcw,
  Save,
  ShieldCheck,
  Store,
} from 'lucide-react';
import { PageHeader } from '../components/ui/PageHeader';
import { useSitePrefs } from '../context/SitePrefsContext';
import { apiFetch } from '../lib/api';
import {
  DEFAULT_SITE_SETTINGS,
  type SiteSettings,
} from '../types/site-settings';

export function SettingsPage() {
  const { siteSettings, setSiteSettings } = useSitePrefs();
  const [form, setForm] = useState<SiteSettings>(siteSettings);
  const [activeTab, setActiveTab] = useState<
    'business' | 'admin' | 'hero' | 'about'
  >('business');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  useEffect(() => {
    setForm(siteSettings);
  }, [siteSettings]);

  const updateField = (key: keyof SiteSettings, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setSavedMsg(null);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSavedMsg(null);
    try {
      setSaving(true);
      const res = await apiFetch<{ settings: SiteSettings }>('/api/settings', {
        method: 'PUT',
        body: JSON.stringify(form),
      });
      setSiteSettings(res.settings);
      setForm(res.settings);
      setSavedMsg(
        'ওয়েবসাইটের তথ্য সফলভাবে সংরক্ষণ করা হয়েছে। স্টোরফ্রন্ট ও প্রিন্ট ইনভয়েসে এখন নতুন তথ্য দেখা যাবে।'
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'সেটিংস সংরক্ষণ করা যায়নি।'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleResetDefaults = () => {
    setForm(DEFAULT_SITE_SETTINGS);
    setSavedMsg(null);
  };

  const inputClass =
    'w-full min-h-[42px] rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none';
  const textareaClass =
    'w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none resize-y';

  return (
    <div className="space-y-5 sm:space-y-6">
      <PageHeader
        title="ওয়েবসাইট ও অ্যাডমিন প্যানেল সেটিংস"
        subtitle="স্টোরফ্রন্ট ওয়েবসাইট, অ্যাডমিন প্যানেলের নাম ও শিরোনাম, যোগাযোগের তথ্য এবং ইনভয়েস/চালান এখান থেকে পরিবর্তন করুন"
        theme="indigo"
        actions={
          <Link
            to="/"
            className="w-full sm:w-auto inline-flex min-h-[40px] items-center justify-center gap-2 rounded-lg border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold text-white hover:bg-white/20 transition-colors whitespace-nowrap"
          >
            <ExternalLink className="h-4 w-4" />
            স্টোরফ্রন্ট দেখুন
          </Link>
        }
      />

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
          {error}
        </div>
      )}

      {savedMsg && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{savedMsg}</span>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-4 sm:space-y-5">
        {/* Section Tabs */}
        <div className="flex w-full overflow-x-auto no-scrollbar flex-nowrap items-center gap-1 rounded-xl border border-slate-200 bg-white p-1.5 shadow-sm sm:w-fit">
          {[
            { id: 'business' as const, label: 'প্রতিষ্ঠান ও যোগাযোগ', icon: Store },
            { id: 'admin' as const, label: 'অ্যাডমিন প্যানেল', icon: ShieldCheck },
            { id: 'hero' as const, label: 'হোমপেজ ও হিরো', icon: Globe },
            { id: 'about' as const, label: 'আমাদের সম্পর্কে ও ফুটার', icon: CheckCircle2 },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex min-h-[38px] items-center gap-1.5 sm:gap-2 rounded-lg px-3.5 sm:px-4 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Icon className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Tab 1: Business & Contact */}
        {activeTab === 'business' && (
          <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 shadow-sm space-y-4 sm:space-y-5">
            <h2 className="text-base font-bold text-slate-900">
              প্রতিষ্ঠান, যোগাযোগ ও ইনভয়েস তথ্য
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  প্রতিষ্ঠানের নাম *
                </label>
                <input
                  type="text"
                  required
                  value={form.businessName}
                  onChange={(e) => updateField('businessName', e.target.value)}
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  ফোন নম্বর
                </label>
                <input
                  type="text"
                  value={form.phone}
                  onChange={(e) => updateField('phone', e.target.value)}
                  placeholder="যেমন: 017XX-XXXXXX"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  WhatsApp নম্বর
                </label>
                <input
                  type="text"
                  value={form.whatsapp}
                  onChange={(e) => updateField('whatsapp', e.target.value)}
                  placeholder="যেমন: 88017XXXXXXXX"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  অফিসিয়াল ইমেইল
                </label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => updateField('email', e.target.value)}
                  placeholder="info@example.com"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  খোলার সময় (বাংলা)
                </label>
                <input
                  type="text"
                  value={form.hoursBn}
                  onChange={(e) => updateField('hoursBn', e.target.value)}
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Business Hours (English)
                </label>
                <input
                  type="text"
                  value={form.hoursEn}
                  onChange={(e) => updateField('hoursEn', e.target.value)}
                  className={inputClass}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  দোকান/শোরুমের ঠিকানা (বাংলা)
                </label>
                <textarea
                  rows={2}
                  value={form.addressBn}
                  onChange={(e) => updateField('addressBn', e.target.value)}
                  placeholder="রোড, বাজার, এলাকা, জেলা"
                  className={textareaClass}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Showroom Address (English)
                </label>
                <textarea
                  rows={2}
                  value={form.addressEn}
                  onChange={(e) => updateField('addressEn', e.target.value)}
                  placeholder="Road, Market, Area, District"
                  className={textareaClass}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  ইনভয়েস/চালান সাবটাইটেল (পণ্যের তালিকা)
                </label>
                <input
                  type="text"
                  value={form.invoiceSubtitle}
                  onChange={(e) =>
                    updateField('invoiceSubtitle', e.target.value)
                  }
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  ইনভয়েস/চালান ছোট নোট
                </label>
                <input
                  type="text"
                  value={form.invoiceSubnote}
                  onChange={(e) => updateField('invoiceSubnote', e.target.value)}
                  className={inputClass}
                />
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Admin Panel Info */}
        {activeTab === 'admin' && (
          <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 shadow-sm space-y-4 sm:space-y-5">
            <h2 className="text-base font-bold text-slate-900">
              অ্যাডমিন প্যানেল ও ইনভয়েস/চালান তথ্য
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  সাইডবার ও হেডার ব্র্যান্ড নাম
                </label>
                <input
                  type="text"
                  value={form.adminBrandTitle}
                  onChange={(e) =>
                    updateField('adminBrandTitle', e.target.value)
                  }
                  placeholder="যেমন: Tarif Enterprise"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  ড্যাশবোর্ডের মূল শিরোনাম
                </label>
                <input
                  type="text"
                  value={form.dashboardTitle}
                  onChange={(e) =>
                    updateField('dashboardTitle', e.target.value)
                  }
                  placeholder="যেমন: Tarif Enterprise — ড্যাশবোর্ড ওভারভিউ"
                  className={inputClass}
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  ড্যাশবোর্ডের সাবটাইটেল (সংক্ষিপ্ত বিবরণ)
                </label>
                <input
                  type="text"
                  value={form.dashboardSubtitle}
                  onChange={(e) =>
                    updateField('dashboardSubtitle', e.target.value)
                  }
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  প্রিন্ট ইনভয়েস/চালানের স্বাক্ষরের নাম
                </label>
                <input
                  type="text"
                  value={form.invoiceSignatureLabel}
                  onChange={(e) =>
                    updateField('invoiceSignatureLabel', e.target.value)
                  }
                  placeholder="যেমন: Tarif Enterprise (Authorized)"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  ডেলিভারি চালানের গ্রহণযোগ্যতা নোট
                </label>
                <textarea
                  rows={2}
                  value={form.challanNote}
                  onChange={(e) => updateField('challanNote', e.target.value)}
                  className={textareaClass}
                />
              </div>
            </div>
          </div>
        )}

        {/* Tab 3: Homepage Hero */}
        {activeTab === 'hero' && (
          <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 shadow-sm space-y-4 sm:space-y-5">
            <h2 className="text-base font-bold text-slate-900">
              হোমপেজের হিরো ব্যানার (বাংলা ও ইংরেজি)
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  উপরের ছোট শিরোনাম (বাংলা)
                </label>
                <input
                  type="text"
                  value={form.heroEyebrowBn}
                  onChange={(e) => updateField('heroEyebrowBn', e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Hero Eyebrow (English)
                </label>
                <input
                  type="text"
                  value={form.heroEyebrowEn}
                  onChange={(e) => updateField('heroEyebrowEn', e.target.value)}
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  মূল শিরোনাম (বাংলা)
                </label>
                <textarea
                  rows={2}
                  value={form.heroTitleBn}
                  onChange={(e) => updateField('heroTitleBn', e.target.value)}
                  className={textareaClass}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Hero Headline (English)
                </label>
                <textarea
                  rows={2}
                  value={form.heroTitleEn}
                  onChange={(e) => updateField('heroTitleEn', e.target.value)}
                  className={textareaClass}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  বিস্তারিত বিবরণ (বাংলা)
                </label>
                <textarea
                  rows={3}
                  value={form.heroSubtitleBn}
                  onChange={(e) =>
                    updateField('heroSubtitleBn', e.target.value)
                  }
                  className={textareaClass}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Hero Description (English)
                </label>
                <textarea
                  rows={3}
                  value={form.heroSubtitleEn}
                  onChange={(e) =>
                    updateField('heroSubtitleEn', e.target.value)
                  }
                  className={textareaClass}
                />
              </div>
            </div>
          </div>
        )}

        {/* Tab 3: About & Footer */}
        {activeTab === 'about' && (
          <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 shadow-sm space-y-4 sm:space-y-5">
            <h2 className="text-base font-bold text-slate-900">
              আমাদের সম্পর্কে ও ফুটার তথ্য
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  About শিরোনাম (বাংলা)
                </label>
                <textarea
                  rows={2}
                  value={form.aboutTitleBn}
                  onChange={(e) => updateField('aboutTitleBn', e.target.value)}
                  className={textareaClass}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  About Headline (English)
                </label>
                <textarea
                  rows={2}
                  value={form.aboutTitleEn}
                  onChange={(e) => updateField('aboutTitleEn', e.target.value)}
                  className={textareaClass}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  About বিবরণ (বাংলা)
                </label>
                <textarea
                  rows={4}
                  value={form.aboutDescriptionBn}
                  onChange={(e) =>
                    updateField('aboutDescriptionBn', e.target.value)
                  }
                  className={textareaClass}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  About Description (English)
                </label>
                <textarea
                  rows={4}
                  value={form.aboutDescriptionEn}
                  onChange={(e) =>
                    updateField('aboutDescriptionEn', e.target.value)
                  }
                  className={textareaClass}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  ফুটার পরিচিতি (বাংলা)
                </label>
                <textarea
                  rows={2}
                  value={form.taglineBn}
                  onChange={(e) => updateField('taglineBn', e.target.value)}
                  className={textareaClass}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Footer Tagline (English)
                </label>
                <textarea
                  rows={2}
                  value={form.taglineEn}
                  onChange={(e) => updateField('taglineEn', e.target.value)}
                  className={textareaClass}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  ফুটার নিচের ছোট নোট (বাংলা)
                </label>
                <input
                  type="text"
                  value={form.footerNoteBn}
                  onChange={(e) => updateField('footerNoteBn', e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Footer Bottom Note (English)
                </label>
                <input
                  type="text"
                  value={form.footerNoteEn}
                  onChange={(e) => updateField('footerNoteEn', e.target.value)}
                  className={inputClass}
                />
              </div>
            </div>
          </div>
        )}

        <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-2.5">
          <button
            type="button"
            onClick={handleResetDefaults}
            className="w-full sm:w-auto inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 text-xs sm:text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
          >
            <RotateCcw className="h-4 w-4" />
            ডিফল্ট লেখায় ফিরুন
          </button>

          <button
            type="submit"
            disabled={saving}
            className="w-full sm:w-auto inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-teal-600 px-6 text-sm font-semibold text-white hover:bg-teal-700 disabled:opacity-60 transition-colors shadow-sm"
          >
            <Save className="h-4 w-4" />
            {saving ? 'সংরক্ষণ হচ্ছে...' : 'পরিবর্তন সংরক্ষণ করুন'}
          </button>
        </div>
      </form>
    </div>
  );
}
