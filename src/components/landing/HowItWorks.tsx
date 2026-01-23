import { useTranslations } from 'next-intl';
import { UserPlus, Settings, Sparkles } from 'lucide-react';

export function HowItWorks() {
  const t = useTranslations('Landing.howItWorks');

  const steps = [
    {
      icon: UserPlus,
      title: t('step1.title'),
      description: t('step1.description'),
      color: 'bg-emerald-50 text-emerald-600',
    },
    {
      icon: Settings,
      title: t('step2.title'),
      description: t('step2.description'),
      color: 'bg-emerald-50 text-emerald-600',
    },
    {
      icon: Sparkles,
      title: t('step3.title'),
      description: t('step3.description'),
      color: 'bg-amber-50 text-amber-600',
    },
  ];

  return (
    <section className="py-24 px-6 bg-slate-50">
      <div className="max-w-7xl mx-auto">
        <div className="text-center max-w-3xl mx-auto mb-20 space-y-4">
          <h2 className="text-sm font-bold text-emerald-600 uppercase tracking-[0.2em]">
            {t('heading')}
          </h2>
          <h3 className="text-4xl md:text-5xl font-bold tracking-tight text-slate-900">
            {t('title')}
          </h3>
        </div>

        <div className="grid md:grid-cols-3 gap-12 relative">
          {/* Connection line */}
          <div className="hidden md:block absolute top-16 left-0 right-0 h-0.5 bg-gradient-to-r from-emerald-200 via-teal-200 to-amber-200" />

          {steps.map((step, i) => (
            <div key={i} className="relative">
              <div className="flex flex-col items-center text-center space-y-6">
                <div
                  className={`w-20 h-20 ${step.color} rounded-2xl flex items-center justify-center relative z-10`}
                >
                  <step.icon size={36} />
                </div>
                <div className="absolute top-8 left-1/2 -translate-x-1/2 w-12 h-12 bg-white rounded-full border-4 border-slate-50 z-20 flex items-center justify-center">
                  <span className="text-lg font-black text-slate-900">{i + 1}</span>
                </div>
                <div className="pt-8 space-y-3">
                  <h4 className="text-xl font-bold text-slate-900">{step.title}</h4>
                  <p className="text-slate-500 font-medium leading-relaxed">
                    {step.description}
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
