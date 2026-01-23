'use client';

import { useTranslations } from 'next-intl';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { ArrowRight, Zap, Shield } from 'lucide-react';
import { Button } from '@/components/ui/button';

const MotionDiv = motion.div;

export function Hero() {
  const t = useTranslations('Landing.hero');

  return (
    <section className="relative pt-48 pb-32 px-6">
      <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-16 items-center">
        <MotionDiv
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
          className="space-y-8"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-50 text-emerald-700 rounded-full border border-emerald-100 text-xs font-bold uppercase tracking-wider">
            <Zap size={14} className="fill-current" />
            {t('badge')}
          </div>

          <h1 className="text-5xl md:text-7xl font-extrabold tracking-tightest leading-[1.1] text-slate-900">
            {t('title')}{' '}
            <span className="text-emerald-600">{t('titleHighlight')}</span>.
          </h1>

          <p className="text-xl text-slate-500 font-medium leading-relaxed max-w-lg">
            {t('subtitle')}
          </p>

          <div className="flex flex-col sm:flex-row items-center gap-4 pt-4">
            <Button
              size="lg"
              className="w-full sm:w-auto h-16 px-8 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-lg font-bold shadow-lg shadow-emerald-200 transition-all"
            >
              {t('ctaPrimary')}
              <ArrowRight size={20} className="ml-2" />
            </Button>
            <Button
              variant="outline"
              size="lg"
              className="w-full sm:w-auto h-16 px-8 rounded-xl text-lg font-bold border-slate-200 hover:bg-white transition-all"
            >
              {t('ctaSecondary')}
            </Button>
          </div>

          <div className="flex items-center gap-8 pt-8 border-t border-slate-200">
            <div className="flex flex-col">
              <span className="text-2xl font-bold text-slate-900">
                {t('metric1Value')}
              </span>
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-widest">
                {t('metric1Label')}
              </span>
            </div>
            <div className="w-px h-10 bg-slate-200" />
            <div className="flex flex-col">
              <span className="text-2xl font-bold text-slate-900">
                {t('metric2Value')}
              </span>
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-widest">
                {t('metric2Label')}
              </span>
            </div>
          </div>
        </MotionDiv>

        <MotionDiv
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="relative"
        >
          <div className="relative bg-white rounded-3xl p-4 saas-shadow-lg border border-slate-200 overflow-hidden group">
            <Image
              src="/assets/hero.png"
              alt="VSME-Easy Dashboard - ESG Reporting"
              width={800}
              height={600}
              className="rounded-2xl transition-transform duration-700 group-hover:scale-[1.02]"
              priority
            />
            <div className="absolute inset-0 bg-gradient-to-tr from-emerald-500/5 to-transparent pointer-events-none" />
          </div>

          <div className="absolute -bottom-8 -left-8 bg-white p-6 rounded-2xl saas-shadow-lg border border-slate-200 max-w-[240px] hidden md:block animate-fade-in">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center text-white">
                <Shield size={18} />
              </div>
              <span className="text-sm font-bold text-slate-900">
                {t('trustBadge')}
              </span>
            </div>
            <p className="text-xs text-slate-400 font-medium leading-relaxed">
              {t('trustDescription')}
            </p>
          </div>
        </MotionDiv>
      </div>
    </section>
  );
}
