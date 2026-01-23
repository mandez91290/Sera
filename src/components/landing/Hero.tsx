'use client';

import { useTranslations } from 'next-intl';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { ArrowRight, Zap, Shield, CheckCircle2, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';

const MotionDiv = motion.div;

export function Hero() {
  const t = useTranslations('Landing.hero');

  return (
    <section className="relative pt-48 pb-32 px-6 overflow-hidden">
      {/* Animated background elements */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-20 left-10 w-72 h-72 bg-emerald-200/30 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-teal-200/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-gradient-to-br from-emerald-100/20 to-transparent rounded-full blur-3xl" />
      </div>

      <div className="relative max-w-7xl mx-auto grid lg:grid-cols-2 gap-16 items-center">
        <MotionDiv
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
          className="space-y-8"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-50 text-emerald-700 rounded-full border border-emerald-200 text-xs font-bold uppercase tracking-wider shadow-sm">
            <Sparkles size={14} className="text-emerald-500" />
            {t('badge')}
            <span className="ml-1 px-2 py-0.5 bg-emerald-600 text-white rounded-full text-[10px]">NOUVEAU</span>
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
              className="group w-full sm:w-auto h-16 px-8 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-lg font-bold shadow-lg shadow-emerald-200 hover:shadow-xl hover:shadow-emerald-300 transition-all hover:-translate-y-0.5"
            >
              {t('ctaPrimary')}
              <ArrowRight size={20} className="ml-2 group-hover:translate-x-1 transition-transform" />
            </Button>
            <Button
              variant="outline"
              size="lg"
              className="w-full sm:w-auto h-16 px-8 rounded-xl text-lg font-bold border-slate-200 hover:bg-white hover:border-emerald-200 transition-all"
            >
              {t('ctaSecondary')}
            </Button>
          </div>

          {/* Trust indicators */}
          <div className="flex flex-wrap items-center gap-4 pt-4 text-sm text-slate-500 font-medium">
            <div className="flex items-center gap-2">
              <CheckCircle2 size={16} className="text-emerald-500" />
              <span>Conforme EFRAG</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 size={16} className="text-emerald-500" />
              <span>RGPD</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 size={16} className="text-emerald-500" />
              <span>Sans engagement</span>
            </div>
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
