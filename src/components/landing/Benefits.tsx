import { useTranslations } from 'next-intl';
import { Clock, Award, RefreshCw, HeadphonesIcon } from 'lucide-react';

export function Benefits() {
  const t = useTranslations('Landing.benefits');

  const benefits = [
    {
      icon: Clock,
      title: t('time.title'),
      description: t('time.description'),
    },
    {
      icon: Award,
      title: t('quality.title'),
      description: t('quality.description'),
    },
    {
      icon: RefreshCw,
      title: t('updates.title'),
      description: t('updates.description'),
    },
    {
      icon: HeadphonesIcon,
      title: t('support.title'),
      description: t('support.description'),
    },
  ];

  return (
    <section className="py-24 px-6 bg-white">
      <div className="max-w-7xl mx-auto">
        <div className="text-center max-w-3xl mx-auto mb-20 space-y-4">
          <h2 className="text-sm font-bold text-indigo-600 uppercase tracking-[0.2em]">
            {t('heading')}
          </h2>
          <h3 className="text-4xl md:text-5xl font-bold tracking-tight text-slate-900">
            {t('title')}
          </h3>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          {benefits.map((benefit, i) => (
            <div
              key={i}
              className="p-10 rounded-3xl bg-gradient-to-br from-slate-50 to-white border border-slate-200 hover:saas-shadow-md transition-all"
            >
              <div className="flex gap-6">
                <div className="flex-shrink-0">
                  <div className="w-14 h-14 bg-indigo-600 text-white rounded-2xl flex items-center justify-center">
                    <benefit.icon size={28} />
                  </div>
                </div>
                <div className="space-y-3">
                  <h4 className="text-xl font-bold text-slate-900">{benefit.title}</h4>
                  <p className="text-slate-500 font-medium leading-relaxed">
                    {benefit.description}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
