import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { StorefrontLayout } from '../../components/storefront/StorefrontLayout';
import { SafeImage } from '../../components/storefront/SafeImage';
import {
  BLOG_ARTICLES,
  SHOWCASE_CATEGORIES,
  STOREFRONT_MEDIA,
} from '../../data/storefrontContent';
import { useSitePrefs } from '../../context/SitePrefsContext';
import { useAuth } from '../../context/AuthContext';

export function HomePage() {
  const { lang } = useSitePrefs();
  const { dbUser } = useAuth();

  return (
    <StorefrontLayout>
      {/* Section 1: Hero */}
      <section className="relative bg-slate-950 text-white overflow-hidden">
        <div className="absolute inset-0">
          <SafeImage
            src={STOREFRONT_MEDIA.hero}
            alt="Tarif Enterprise hardware and construction materials depot"
            className="h-full w-full object-cover opacity-50"
            fallbackTitle="Tarif Enterprise Depot"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-slate-950/90 via-slate-950/70 to-slate-950/35" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-24 lg:py-32">
          <div className="max-w-2xl">
            <p className="text-xs sm:text-sm font-semibold text-teal-300 tracking-wide">
              {lang === 'bn'
                ? 'নির্মাণ সামগ্রী ও হার্ডওয়্যার সরবরাহকারী'
                : 'Construction Materials & Hardware Supply'}
            </p>
            <h1 className="mt-3 text-2xl sm:text-5xl font-bold tracking-tight text-white leading-[1.2] sm:leading-[1.15] [text-wrap:balance]">
              {lang === 'bn'
                ? 'মানসম্মত রড, সিমেন্ট ও হার্ডওয়্যার — এক বিশ্বস্ত ঠিকানায়'
                : 'Quality Steel, Cement & Hardware — Delivered With Precision'}
            </h1>
            <p className="mt-4 text-sm sm:text-base text-slate-200 leading-relaxed max-w-xl">
              {lang === 'bn'
                ? 'বাড়ি, দোকান ও বড় নির্মাণ প্রকল্পের জন্য সঠিক ওজনের টিএমটি রড, ফ্রেশ সিমেন্ট, ঢেউটিন, পাইপ ও ওয়ারেন্টিযুক্ত পানির পাম্প সরাসরি ডিপো থেকে সরবরাহ।'
                : 'Accurately weighed TMT steel, dry-stored cement, corrugated roofing sheets, pipes, and warranty-tracked water pumps supplied directly from our depot.'}
            </p>

            <div className="mt-7 sm:mt-8 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3">
              <Link
                to={dbUser ? '/dashboard' : '/register'}
                className="w-full sm:w-auto min-h-[46px] inline-flex items-center justify-center gap-2 rounded-xl bg-teal-600 px-6 py-3 text-sm font-semibold text-white hover:bg-teal-500 transition-colors whitespace-nowrap"
              >
                <span>
                  {dbUser
                    ? lang === 'bn'
                      ? 'ERP ড্যাশবোর্ডে যান'
                      : 'Open ERP Dashboard'
                    : lang === 'bn'
                      ? 'অ্যাকাউন্ট খুলুন'
                      : 'Create Account'}
                </span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/about"
                className="w-full sm:w-auto min-h-[46px] inline-flex items-center justify-center rounded-xl border border-white/25 bg-white/10 px-6 py-3 text-sm font-semibold text-white hover:bg-white/20 transition-colors whitespace-nowrap"
              >
                {lang === 'bn' ? 'আমাদের সম্পর্কে জানুন' : 'Learn About Us'}
              </Link>
            </div>

            <div className="mt-10 pt-6 border-t border-white/15 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs sm:text-sm text-slate-300">
              <span>{lang === 'bn' ? 'সঠিক ওজন ও ইউনিট কনভার্সন' : 'Exact KG / TON billing'}</span>
              <span aria-hidden="true">·</span>
              <span>{lang === 'bn' ? 'ডিজিটাল A4 ইনভয়েস ও চালান' : 'Digital A4 invoice & challan'}</span>
              <span aria-hidden="true">·</span>
              <span>{lang === 'bn' ? 'মোটরের সিরিয়াল ও ওয়ারেন্টি ট্র্যাকিং' : 'Serial & warranty tracking'}</span>
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: Featured Product Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              {lang === 'bn' ? 'আমাদের প্রধান পণ্যসমূহ' : 'Core Material Categories'}
            </h2>
            <p className="mt-2 text-sm sm:text-base text-slate-600 max-w-xl">
              {lang === 'bn'
                ? 'খুচরা ক্রেতা ও ঠিকাদারদের জন্য অনুমোদিত ব্র্যান্ডের আসল নির্মাণ সামগ্রী।'
                : 'Authentic building materials from trusted national brands for homeowners and contractors.'}
            </p>
          </div>
          <Link
            to={dbUser ? '/products' : '/login'}
            className="text-sm font-semibold text-slate-900 hover:text-teal-700 inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            <span>
              {lang === 'bn' ? 'স্টক ও তালিকা দেখুন' : 'View stock catalog'}
            </span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {SHOWCASE_CATEGORIES.map((cat) => (
            <article
              key={cat.id}
              className="group flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="aspect-[4/3] bg-slate-100 overflow-hidden">
                <SafeImage
                  src={cat.image}
                  alt={cat.title[lang]}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  fallbackTitle={cat.title[lang]}
                />
              </div>
              <div className="flex-1 flex flex-col p-5">
                <p className="text-xs font-medium text-slate-500">
                  {cat.unitNote[lang]} · {cat.spec[lang]}
                </p>
                <h3 className="mt-1.5 text-base font-bold text-slate-900">
                  {cat.title[lang]}
                </h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed flex-1">
                  {cat.subtitle[lang]}
                </p>
                <p className="mt-4 pt-3 border-t border-slate-100 text-xs font-semibold text-teal-800">
                  {cat.brands}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Section 3: Trust / Operations Strip */}
      <section className="border-y border-slate-200 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-12">
            <div>
              <p className="font-mono text-xs font-semibold text-teal-700">01</p>
              <h3 className="mt-2 text-lg font-bold text-slate-900">
                {lang === 'bn'
                  ? 'স্বচ্ছ ওজন ও মাল্টি-ইউনিট বিলিং'
                  : 'Accurate Multi-Unit Billing'}
              </h3>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                {lang === 'bn'
                  ? 'টন থেকে কেজি বা বান্ডিল থেকে পিস — প্রতিটি চালান ডিজিটাল হিসাবের মাধ্যমে নির্ভুলভাবে তৈরি করা হয়।'
                  : 'Whether ordering by ton, bundle, foot, or single piece, every invoice converts stock transparently.'}
              </p>
            </div>
            <div>
              <p className="font-mono text-xs font-semibold text-teal-700">02</p>
              <h3 className="mt-2 text-lg font-bold text-slate-900">
                {lang === 'bn'
                  ? 'সরাসরি অনুমোদিত ব্র্যান্ড সরবরাহ'
                  : 'Authorized National Brands'}
              </h3>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                {lang === 'bn'
                  ? 'BSRM, Shah Cement, PHP, RFL ও Pedrollo সহ শীর্ষ ব্র্যান্ডের আসল পণ্য ও অফিসিয়াল ওয়ারেন্টি নিশ্চিত করি।'
                  : 'Direct depot stock from BSRM, Shah Cement, PHP, RFL, and Pedrollo with genuine manufacturer warranties.'}
              </p>
            </div>
            <div>
              <p className="font-mono text-xs font-semibold text-teal-700">03</p>
              <h3 className="mt-2 text-lg font-bold text-slate-900">
                {lang === 'bn'
                  ? 'ডিজিটাল লেজার ও বকেয়া ব্যবস্থাপনা'
                  : 'Clear Account Ledger'}
              </h3>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                {lang === 'bn'
                  ? 'কাস্টমার ও ঠিকাদারদের প্রতিটি বিল, জমা এবং পূর্ববর্তী বকেয়া স্পষ্টভাবে A4 ইনভয়েসে সংরক্ষিত থাকে।'
                  : 'Every invoice, partial payment, and running balance is documented clearly for contractors and families.'}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Section 4: Latest Blog Guides */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              {lang === 'bn' ? 'নির্মাণ গাইড ও ব্লগ' : 'Construction Guides & Blog'}
            </h2>
            <p className="mt-2 text-sm sm:text-base text-slate-600">
              {lang === 'bn'
                ? 'সঠিক পণ্য বাছাই, হিসাব ও সংরক্ষণের ব্যবহারিক পরামর্শ।'
                : 'Practical buying tips, weight formulas, and maintenance guides.'}
            </p>
          </div>
          <Link
            to="/blog"
            className="text-sm font-semibold text-slate-900 hover:text-teal-700 inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            <span>{lang === 'bn' ? 'সব লেখা পড়ুন' : 'Read all articles'}</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {BLOG_ARTICLES.slice(0, 3).map((post) => (
            <Link
              key={post.id}
              to={`/blog?article=${post.id}`}
              className="group flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="aspect-[4/3] bg-slate-100 overflow-hidden">
                <SafeImage
                  src={post.image}
                  alt={post.title[lang]}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  fallbackTitle={post.categoryLabel[lang]}
                />
              </div>
              <div className="flex-1 flex flex-col p-5">
                <p className="text-xs text-slate-500">
                  {post.categoryLabel[lang]} · {post.readTime[lang]} · {post.date[lang]}
                </p>
                <h3 className="mt-2 text-base font-bold text-slate-900 group-hover:text-teal-800 transition-colors leading-snug">
                  {post.title[lang]}
                </h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed flex-1">
                  {post.excerpt[lang]}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </StorefrontLayout>
  );
}
