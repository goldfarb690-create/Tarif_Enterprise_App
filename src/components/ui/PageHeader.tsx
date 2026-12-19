import React from 'react';

type AccentTheme = 'teal' | 'indigo' | 'amber' | 'emerald' | 'rose' | 'slate';

const THEME_STYLES: Record<AccentTheme, string> = {
  teal: 'bg-gradient-to-r from-slate-900 via-teal-900 to-teal-800 border-teal-800/60',
  indigo: 'bg-gradient-to-r from-slate-900 via-indigo-950 to-blue-900 border-indigo-800/60',
  amber: 'bg-gradient-to-r from-slate-900 via-amber-950 to-orange-900 border-amber-800/60',
  emerald: 'bg-gradient-to-r from-slate-900 via-emerald-950 to-teal-900 border-emerald-800/60',
  rose: 'bg-gradient-to-r from-slate-900 via-rose-950 to-slate-900 border-rose-900/60',
  slate: 'bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 border-slate-800',
};

interface PageHeaderProps {
  title: string;
  subtitle: string;
  theme?: AccentTheme;
  actions?: React.ReactNode;
}

export function PageHeader({
  title,
  subtitle,
  theme = 'teal',
  actions,
}: PageHeaderProps) {
  return (
    <div
      className={`rounded-xl border px-3.5 py-3.5 sm:px-6 sm:py-5 text-white shadow-sm ${THEME_STYLES[theme]}`}
    >
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 sm:gap-4">
        <div className="min-w-0">
          <h1 className="text-base sm:text-xl font-bold tracking-tight text-white leading-snug">
            {title}
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-slate-200/90 leading-relaxed line-clamp-2 sm:line-clamp-none">
            {subtitle}
          </p>
        </div>
        {actions && (
          <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 shrink-0 w-full md:w-auto">
            {actions}
          </div>
        )}
      </div>
    </div>
  );
}
