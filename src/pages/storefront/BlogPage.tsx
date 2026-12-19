import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ArrowRight, X } from 'lucide-react';
import { StorefrontLayout } from '../../components/storefront/StorefrontLayout';
import { SafeImage } from '../../components/storefront/SafeImage';
import { BLOG_ARTICLES, BlogArticle } from '../../data/storefrontContent';
import { useSitePrefs } from '../../context/SitePrefsContext';

type CategoryFilter = 'all' | BlogArticle['category'];

export function BlogPage() {
  const { lang } = useSitePrefs();
  const [searchParams, setSearchParams] = useSearchParams();
  const [filter, setFilter] = useState<CategoryFilter>('all');

  const activeArticleId = searchParams.get('article');
  const activeArticle = useMemo(
    () => BLOG_ARTICLES.find((a) => a.id === activeArticleId) || null,
    [activeArticleId]
  );

  const filtered = useMemo(
    () =>
      filter === 'all'
        ? BLOG_ARTICLES
        : BLOG_ARTICLES.filter((a) => a.category === filter),
    [filter]
  );

  const categories: Array<{ id: CategoryFilter; label: string }> = [
    { id: 'all', label: lang === 'bn' ? 'সবগুলো' : 'All' },
    { id: 'steel', label: lang === 'bn' ? 'রড ও স্টিল' : 'Steel' },
    { id: 'cement', label: lang === 'bn' ? 'সিমেন্ট' : 'Cement' },
    { id: 'roofing', label: lang === 'bn' ? 'টিন ও ছাদ' : 'Roofing' },
    { id: 'motor', label: lang === 'bn' ? 'মোটর ও পাম্প' : 'Motors' },
  ];

  const openArticle = (id: string) => {
    setSearchParams({ article: id });
  };

  const closeArticle = () => {
    setSearchParams({});
  };

  return (
    <StorefrontLayout>
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
        <div className="max-w-2xl">
          <p className="text-xs sm:text-sm font-semibold text-teal-700">
            {lang === 'bn' ? 'ব্লগ ও নির্মাণ গাইড' : 'Blog & Guides'}
          </p>
          <h1 className="mt-2 text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
            {lang === 'bn'
              ? 'সঠিক নির্মাণ সামগ্রী বাছাইয়ের ব্যবহারিক নির্দেশিকা'
              : 'Practical guides for choosing building materials'}
          </h1>
          <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed">
            {lang === 'bn'
              ? 'রডের ওজন হিসাব, সিমেন্ট সংরক্ষণ, ঢেউটিনের পুরুত্ব এবং পাম্প সিলেকশন নিয়ে আমাদের অভিজ্ঞ টিমের পরামর্শ।'
              : 'Clear advice on rebar weight formulas, cement storage, roofing sheet gauge, and water pump sizing.'}
          </p>
        </div>

        {/* Interactive Category Filter Tabs */}
        <div className="mt-8 flex flex-wrap gap-1.5 rounded-xl bg-slate-100 p-1 w-fit max-w-full">
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setFilter(cat.id)}
              className={`min-h-[38px] rounded-lg px-3.5 py-1.5 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap ${
                filter === cat.id
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Articles Grid */}
        <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {filtered.map((post) => (
            <article
              key={post.id}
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
              <div className="flex-1 flex flex-col p-5 sm:p-6">
                <p className="text-xs text-slate-500">
                  {post.categoryLabel[lang]} · {post.readTime[lang]} · {post.date[lang]}
                </p>
                <h2 className="mt-2 text-lg font-bold text-slate-900 leading-snug">
                  {post.title[lang]}
                </h2>
                <p className="mt-2.5 text-sm text-slate-600 leading-relaxed flex-1">
                  {post.excerpt[lang]}
                </p>
                <button
                  type="button"
                  onClick={() => openArticle(post.id)}
                  className="mt-5 pt-4 border-t border-slate-100 inline-flex items-center gap-1.5 text-sm font-semibold text-teal-700 hover:text-teal-900"
                >
                  <span>{lang === 'bn' ? 'সম্পূর্ণ পড়ুন' : 'Read full guide'}</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Article Reader Modal */}
      {activeArticle && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-3 sm:p-6 backdrop-blur-xs"
          onClick={closeArticle}
        >
          <div
            className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white/95 backdrop-blur px-5 py-3.5">
              <p className="text-xs text-slate-500 truncate">
                {activeArticle.categoryLabel[lang]} · {activeArticle.readTime[lang]} ·{' '}
                {activeArticle.date[lang]}
              </p>
              <button
                type="button"
                onClick={closeArticle}
                aria-label="Close article"
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 hover:text-slate-900 shrink-0"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="aspect-[16/9] w-full bg-slate-100 overflow-hidden">
              <SafeImage
                src={activeArticle.image}
                alt={activeArticle.title[lang]}
                className="h-full w-full object-cover"
                fallbackTitle={activeArticle.title[lang]}
              />
            </div>

            <div className="p-5 sm:p-8 space-y-6">
              <div>
                <h2 className="text-xl sm:text-2xl font-bold text-slate-900 leading-snug">
                  {activeArticle.title[lang]}
                </h2>
                <p className="mt-2.5 text-sm sm:text-base text-slate-600 leading-relaxed">
                  {activeArticle.excerpt[lang]}
                </p>
              </div>

              <div className="space-y-5 border-t border-slate-100 pt-5">
                {activeArticle.sections.map((sec, idx) => (
                  <section key={idx} className="space-y-2">
                    <h3 className="text-base sm:text-lg font-bold text-slate-900">
                      {sec.heading[lang]}
                    </h3>
                    <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
                      {sec.body[lang]}
                    </p>
                  </section>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </StorefrontLayout>
  );
}
