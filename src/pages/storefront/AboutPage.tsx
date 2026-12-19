import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { StorefrontLayout } from '../../components/storefront/StorefrontLayout';
import { SafeImage } from '../../components/storefront/SafeImage';
import {
  PARTNER_BRANDS,
  STOREFRONT_MEDIA,
} from '../../data/storefrontContent';
import { useSitePrefs } from '../../context/SitePrefsContext';
import { useAuth } from '../../context/AuthContext';

export function AboutPage() {
  const { lang, siteSettings } = useSitePrefs();
  const { dbUser } = useAuth();

  return (
    <StorefrontLayout>
      {/* Hero / Story Intro */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-20">
        <div className="max-w-3xl">
          <p className="text-xs sm:text-sm font-semibold text-teal-700">
            {lang === 'bn'
              ? 'আমাদের সম্পর্কে'
              : `About ${siteSettings.businessName}`}
          </p>
          <h1 className="mt-2 text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 leading-tight [text-wrap:balance]">
            {lang === 'bn'
              ? siteSettings.aboutTitleBn
              : siteSettings.aboutTitleEn}
          </h1>
          <p className="mt-4 text-sm sm:text-base text-slate-600 leading-relaxed">
            {lang === 'bn'
              ? siteSettings.aboutDescriptionBn
              : siteSettings.aboutDescriptionEn}
          </p>
        </div>

        <div className="mt-10 aspect-[16/9] max-h-[520px] w-full overflow-hidden rounded-2xl border border-slate-200 bg-slate-100">
          <SafeImage
            src={STOREFRONT_MEDIA.showroom}
            alt="Tarif Enterprise modern hardware supply showroom"
            className="h-full w-full object-cover"
            fallbackTitle="Tarif Enterprise Showroom"
          />
        </div>
      </section>

      {/* Metrics Strip */}
      <section className="border-y border-slate-200 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-8">
            <div>
              <p className="font-mono tabular-nums text-2xl sm:text-3xl font-bold text-slate-900">
                {lang === 'bn' ? '৫+' : '5+'}
              </p>
              <p className="mt-1 text-xs sm:text-sm text-slate-600">
                {lang === 'bn' ? 'প্রধান পণ্য ক্যাটাগরি' : 'Core material lines'}
              </p>
            </div>
            <div>
              <p className="font-mono tabular-nums text-2xl sm:text-3xl font-bold text-slate-900">
                {lang === 'bn' ? '১৫+' : '15+'}
              </p>
              <p className="mt-1 text-xs sm:text-sm text-slate-600">
                {lang === 'bn' ? 'অনুমোদিত জাতীয় ব্র্যান্ড' : 'Authorized brands'}
              </p>
            </div>
            <div>
              <p className="font-mono tabular-nums text-2xl sm:text-3xl font-bold text-slate-900">
                A4
              </p>
              <p className="mt-1 text-xs sm:text-sm text-slate-600">
                {lang === 'bn' ? 'ডিজিটাল ইনভয়েস ও চালান' : 'Dual invoice & challan'}
              </p>
            </div>
            <div>
              <p className="font-mono tabular-nums text-2xl sm:text-3xl font-bold text-slate-900">
                100%
              </p>
              <p className="mt-1 text-xs sm:text-sm text-slate-600">
                {lang === 'bn' ? 'মোটরের ওয়ারেন্টি রেকর্ড' : 'Serial warranty tracking'}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Mission & Standards */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-20">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-7 sm:gap-10 lg:gap-16">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
              {lang === 'bn' ? 'আমাদের লক্ষ্য' : 'Our Mission'}
            </h2>
            <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed">
              {lang === 'bn'
                ? 'নির্মাণ কাজের প্রতিটি পর্যায়ে যেন ক্রেতারা ন্যায্য দামে আসল পণ্য এবং সম্পূর্ণ স্বচ্ছ হিসাব পান—এটাই আমাদের মূল লক্ষ্য। তাই আমরা ম্যানুয়াল খাতার বদলে আধুনিক ডিজিটাল ইনভেন্টরি ও লেজার সিস্টেম ব্যবহার করি।'
                : 'Our mission is to give every builder fair pricing, genuine materials, and transparent documentation. We replace error-prone paper ledgers with accurate digital inventory and billing.'}
            </p>
          </div>
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
              {lang === 'bn' ? 'মান নিয়ন্ত্রণ ও সেবা' : 'Quality & Service Standards'}
            </h2>
            <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed">
              {lang === 'bn'
                ? 'সিমেন্ট শুষ্ক প্যালেটে সংরক্ষণ করা হয়, রড ও টিন ওজন ও সংখ্যা মিলিয়ে ডেলিভারি দেওয়া হয়, এবং প্রতিটি পানির পাম্প মোটরের সিরিয়াল নম্বর সরাসরি ক্রেতার ইনভয়েসে যুক্ত থাকে।'
                : 'Cement is kept elevated in dry storage, steel and tin orders are verified by exact weight and count before dispatch, and pump serial numbers are printed directly onto customer invoices.'}
            </p>
          </div>
        </div>

        {/* Partner Brands */}
        <div className="mt-16 pt-12 border-t border-slate-200">
          <h2 className="text-lg font-bold text-slate-900">
            {lang === 'bn' ? 'যেসব ব্র্যান্ডের পণ্য আমরা সরবরাহ করি' : 'Brands We Carry'}
          </h2>
          <div className="mt-5 sm:mt-6 grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-4">
            {PARTNER_BRANDS.map((brand) => (
              <div
                key={brand}
                className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 sm:px-4 sm:py-4 text-center text-xs sm:text-sm font-semibold text-slate-800"
              >
                {brand}
              </div>
            ))}
          </div>
        </div>

        {/* Bottom CTA */}
        <div className="mt-10 sm:mt-16 rounded-2xl bg-slate-900 p-6 sm:p-10 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-5 sm:gap-6">
          <div>
            <h2 className="text-lg sm:text-2xl font-bold">
              {lang === 'bn'
                ? 'আমাদের সাথে যুক্ত হোন'
                : 'Ready to get started with Tarif Enterprise?'}
            </h2>
            <p className="mt-1.5 text-xs sm:text-sm text-slate-300 max-w-xl">
              {lang === 'bn'
                ? 'নতুন অ্যাকাউন্ট খুলুন অথবা আপনার টিম অ্যাকাউন্ট দিয়ে লগইন করে স্টক ও বিলিং পরিচালনা করুন।'
                : 'Create an account or sign in with your team credentials to manage orders and inventory.'}
            </p>
          </div>
          <Link
            to={dbUser ? '/dashboard' : '/register'}
            className="w-full sm:w-auto min-h-[46px] inline-flex items-center justify-center gap-2 rounded-xl bg-teal-600 px-6 py-3 text-sm font-semibold text-white hover:bg-teal-500 transition-colors whitespace-nowrap shrink-0"
          >
            <span>
              {dbUser
                ? lang === 'bn'
                  ? 'ড্যাশবোর্ডে যান'
                  : 'Go to Dashboard'
                : lang === 'bn'
                  ? 'রেজিস্ট্রেশন করুন'
                  : 'Register Now'}
            </span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </StorefrontLayout>
  );
}
