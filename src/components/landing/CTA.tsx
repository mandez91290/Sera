import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { ArrowRight } from 'lucide-react';

export function CTA() {
  const t = useTranslations('Landing.cta');

  return (
    <section className="py-24 px-6 bg-gradient-to-br from-emerald-600 to-emerald-700">
      <div className="max-w-4xl mx-auto text-center space-y-8">
        <h2 className="text-4xl md:text-6xl font-extrabold text-white leading-tight">
          {t('title')}
        </h2>
        <p className="text-xl text-emerald-100 font-medium max-w-2xl mx-auto">
          {t('subtitle')}
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
          <Button
            size="lg"
            className="w-full sm:w-auto h-16 px-10 bg-white text-emerald-600 hover:bg-emerald-50 rounded-xl text-lg font-bold shadow-xl transition-all"
          >
            {t('button')}
            <ArrowRight size={20} className="ml-2" />
          </Button>
        </div>
        <p className="text-sm text-emerald-200 font-medium">{t('note')}</p>
      </div>
    </section>
  );
}
