import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Check } from 'lucide-react';

export function PricingSection() {
  const t = useTranslations('Landing.pricing');

  const plans = [
    {
      name: t('free.name'),
      price: t('free.price'),
      period: t('free.period'),
      description: t('free.description'),
      cta: t('free.cta'),
      features: [
        t('free.features.1'),
        t('free.features.2'),
        t('free.features.3'),
        t('free.features.4'),
        t('free.features.5'),
      ],
    },
    {
      name: t('starter.name'),
      price: t('starter.price'),
      period: t('starter.period'),
      description: t('starter.description'),
      cta: t('starter.cta'),
      badge: t('starter.badge'),
      popular: true,
      features: [
        t('starter.features.1'),
        t('starter.features.2'),
        t('starter.features.3'),
        t('starter.features.4'),
        t('starter.features.5'),
        t('starter.features.6'),
      ],
    },
    {
      name: t('growth.name'),
      price: t('growth.price'),
      period: t('growth.period'),
      description: t('growth.description'),
      cta: t('growth.cta'),
      features: [
        t('growth.features.1'),
        t('growth.features.2'),
        t('growth.features.3'),
        t('growth.features.4'),
        t('growth.features.5'),
        t('growth.features.6'),
        t('growth.features.7'),
      ],
    },
  ];

  return (
    <section id="pricing" className="py-24 px-6 bg-slate-50">
      <div className="max-w-7xl mx-auto">
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
          <h2 className="text-sm font-bold text-emerald-600 uppercase tracking-[0.2em]">
            {t('heading')}
          </h2>
          <h3 className="text-4xl md:text-5xl font-bold tracking-tight text-slate-900">
            {t('title')}
          </h3>
          <p className="text-lg text-slate-500">{t('subtitle')}</p>
        </div>

        <div className="grid md:grid-cols-3 gap-8 items-start">
          {plans.map((plan, i) => (
            <div
              key={i}
              className={`relative rounded-3xl p-8 transition-all ${
                plan.popular
                  ? 'bg-emerald-600 text-white scale-105 saas-shadow-lg'
                  : 'bg-white border border-slate-200 hover:saas-shadow-md'
              }`}
            >
              {plan.badge && (
                <Badge className="absolute -top-3 left-1/2 -translate-x-1/2 bg-amber-500 text-white border-none">
                  {plan.badge}
                </Badge>
              )}

              <div className="space-y-6">
                <div>
                  <h4
                    className={`text-sm font-bold uppercase tracking-widest ${
                      plan.popular ? 'text-emerald-200' : 'text-slate-400'
                    }`}
                  >
                    {plan.name}
                  </h4>
                  <div className="mt-4 flex items-baseline gap-2">
                    <span className="text-5xl font-black">{plan.price}</span>
                    <span
                      className={`text-sm font-semibold ${
                        plan.popular ? 'text-emerald-200' : 'text-slate-400'
                      }`}
                    >
                      {plan.period}
                    </span>
                  </div>
                  <p
                    className={`mt-3 text-sm font-medium ${
                      plan.popular ? 'text-emerald-100' : 'text-slate-500'
                    }`}
                  >
                    {plan.description}
                  </p>
                </div>

                <Button
                  className={`w-full h-12 rounded-xl font-bold transition-all ${
                    plan.popular
                      ? 'bg-white text-emerald-600 hover:bg-emerald-50'
                      : 'bg-emerald-600 hover:bg-emerald-700 text-white'
                  }`}
                >
                  {plan.cta}
                </Button>

                <ul className="space-y-4 pt-6 border-t border-current/10">
                  {plan.features.map((feature, j) => (
                    <li key={j} className="flex items-start gap-3">
                      <Check
                        size={20}
                        className={`flex-shrink-0 mt-0.5 ${
                          plan.popular ? 'text-emerald-300' : 'text-emerald-500'
                        }`}
                      />
                      <span
                        className={`text-sm font-medium ${
                          plan.popular ? 'text-white' : 'text-slate-600'
                        }`}
                      >
                        {feature}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
