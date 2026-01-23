'use client';

import { Link } from '@/i18n/routing';
import { Button } from '@/components/ui/button';
import { ArrowRight } from 'lucide-react';
import { useTranslations } from 'next-intl';

export function Navigation() {
  const t = useTranslations('Landing.nav');

  return (
    <nav className="fixed top-0 left-0 right-0 z-[100] px-6 py-6 transition-all duration-300">
      <div className="max-w-7xl mx-auto flex items-center justify-between px-8 py-4 bg-white/80 backdrop-blur-md rounded-2xl border border-slate-200 saas-shadow-md">
        <Link href="/" className="flex items-center gap-3 group">
          <div className="w-9 h-9 bg-emerald-600 rounded-lg flex items-center justify-center text-white font-bold text-xl">
            V
          </div>
          <span className="text-xl font-bold tracking-tight text-slate-900">
            VSME-Easy
          </span>
        </Link>

        <div className="hidden md:flex items-center gap-10 text-sm font-semibold">
          <a
            href="#features"
            className="text-slate-500 hover:text-indigo-600 transition-colors"
          >
            {t('features')}
          </a>
          <a
            href="#pricing"
            className="text-slate-500 hover:text-indigo-600 transition-colors"
          >
            {t('pricing')}
          </a>
          <Link
            href="/about"
            className="text-slate-500 hover:text-indigo-600 transition-colors"
          >
            {t('about')}
          </Link>
          <Link
            href="/contact"
            className="text-slate-500 hover:text-indigo-600 transition-colors"
          >
            {t('contact')}
          </Link>
          <Link
            href="/login"
            className="text-slate-500 hover:text-emerald-600 transition-colors"
          >
            {t('login')}
          </Link>
          <Link href="/register">
            <Button className="bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl px-6 h-10 font-bold transition-all">
              {t('start')}
            </Button>
          </Link>
        </div>

        <button className="md:hidden p-2 text-slate-600" aria-label="Menu">
          <ArrowRight size={24} />
        </button>
      </div>
    </nav>
  );
}
