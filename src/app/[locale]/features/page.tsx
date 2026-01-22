import { Navigation } from '@/components/landing/Navigation';
import { Footer } from '@/components/landing/Footer';
import { CTA } from '@/components/landing/CTA';
import { useTranslations } from 'next-intl';
import { setRequestLocale } from 'next-intl/server';
import {
  Calculator,
  TrendingUp,
  DollarSign,
  Calendar,
  Check,
} from 'lucide-react';
import type { Metadata } from 'next';

type Props = {
  params: Promise<{ locale: string }>;
};

export const metadata: Metadata = {
  title: 'Fonctionnalités',
  description:
    'Découvrez toutes les fonctionnalités de Séra : calculateur CFE, suivi TVA, provisions URSSAF, calendrier fiscal unifié.',
};

export default async function FeaturesPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <>
      <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
        <Navigation />

        <div className="pt-32 pb-24 px-6">
          <div className="max-w-7xl mx-auto">
            <FeaturesHeader />
            <FeaturesList />
          </div>
        </div>

        <CTA />
        <Footer />
      </div>
    </>
  );
}

function FeaturesHeader() {
  const t = useTranslations('Features');

  return (
    <div className="text-center max-w-3xl mx-auto mb-20 space-y-6">
      <h1 className="text-5xl md:text-6xl font-bold tracking-tight text-slate-900">
        {t('title')}
      </h1>
      <p className="text-xl text-slate-600 font-medium leading-relaxed">
        {t('description')}
      </p>
    </div>
  );
}

function FeaturesList() {
  const t = useTranslations('Features');

  const features = [
    {
      icon: Calculator,
      title: t('cfe.title'),
      description: t('cfe.description'),
      features: [t('cfe.feature1'), t('cfe.feature2'), t('cfe.feature3')],
      color: 'indigo',
    },
    {
      icon: TrendingUp,
      title: t('tva.title'),
      description: t('tva.description'),
      features: [t('tva.feature1'), t('tva.feature2'), t('tva.feature3')],
      color: 'emerald',
    },
    {
      icon: DollarSign,
      title: t('urssaf.title'),
      description: t('urssaf.description'),
      features: [
        t('urssaf.feature1'),
        t('urssaf.feature2'),
        t('urssaf.feature3'),
      ],
      color: 'amber',
    },
    {
      icon: Calendar,
      title: t('calendar.title'),
      description: t('calendar.description'),
      features: [
        t('calendar.feature1'),
        t('calendar.feature2'),
        t('calendar.feature3'),
      ],
      color: 'rose',
    },
  ];

  const colorClasses = {
    indigo: 'bg-indigo-100 text-indigo-600',
    emerald: 'bg-emerald-100 text-emerald-600',
    amber: 'bg-amber-100 text-amber-600',
    rose: 'bg-rose-100 text-rose-600',
  };

  return (
    <div className="space-y-16">
      {features.map((feature, i) => (
        <div
          key={i}
          className="bg-white rounded-3xl p-12 border border-slate-200 hover:saas-shadow-lg transition-all"
        >
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
              <div
                className={`w-16 h-16 rounded-2xl flex items-center justify-center ${colorClasses[feature.color as keyof typeof colorClasses]}`}
              >
                <feature.icon size={32} />
              </div>
              <h2 className="text-3xl font-bold text-slate-900">
                {feature.title}
              </h2>
              <p className="text-lg text-slate-600 font-medium leading-relaxed">
                {feature.description}
              </p>
            </div>
            <div className="space-y-4">
              {feature.features.map((f, j) => (
                <div key={j} className="flex items-start gap-3">
                  <Check size={20} className="flex-shrink-0 mt-1 text-emerald-500" />
                  <span className="text-slate-700 font-medium">{f}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
