import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { ArrowRight, CheckCircle2, Sparkles } from 'lucide-react';

export function CTA() {
  const t = useTranslations('Landing.cta');

  return (
    <section className="relative py-24 px-6 bg-gradient-to-br from-emerald-600 via-emerald-600 to-teal-600 overflow-hidden">
      {/* Decorative background elements */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 left-0 w-96 h-96 bg-white/5 rounded-full -translate-x-1/2 -translate-y-1/2" />
        <div className="absolute bottom-0 right-0 w-80 h-80 bg-white/5 rounded-full translate-x-1/3 translate-y-1/3" />
        <div className="absolute top-1/2 left-1/4 w-4 h-4 bg-white/20 rounded-full animate-pulse" />
        <div className="absolute top-1/3 right-1/4 w-3 h-3 bg-white/20 rounded-full animate-pulse" style={{ animationDelay: '0.5s' }} />
        <div className="absolute bottom-1/3 left-1/3 w-2 h-2 bg-white/30 rounded-full animate-pulse" style={{ animationDelay: '1s' }} />
      </div>

      <div className="relative max-w-4xl mx-auto text-center space-y-8">
        <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/10 text-white rounded-full text-xs font-bold uppercase tracking-wider mb-4">
          <Sparkles size={14} />
          Commencez gratuitement
        </div>

        <h2 className="text-4xl md:text-6xl font-extrabold text-white leading-tight">
          {t('title')}
        </h2>
        <p className="text-xl text-emerald-100 font-medium max-w-2xl mx-auto">
          {t('subtitle')}
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
          <Button
            size="lg"
            className="group w-full sm:w-auto h-16 px-10 bg-white text-emerald-600 hover:bg-emerald-50 rounded-xl text-lg font-bold shadow-xl hover:shadow-2xl transition-all hover:-translate-y-0.5"
          >
            {t('button')}
            <ArrowRight size={20} className="ml-2 group-hover:translate-x-1 transition-transform" />
          </Button>
        </div>

        {/* Trust badges */}
        <div className="flex flex-wrap items-center justify-center gap-6 pt-4 text-sm text-emerald-100 font-medium">
          <div className="flex items-center gap-2">
            <CheckCircle2 size={16} className="text-emerald-300" />
            <span>Sans carte bancaire</span>
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle2 size={16} className="text-emerald-300" />
            <span>Configuration en 5 min</span>
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle2 size={16} className="text-emerald-300" />
            <span>Support inclus</span>
          </div>
        </div>

        <p className="text-sm text-emerald-200 font-medium">{t('note')}</p>
      </div>
    </section>
  );
}
