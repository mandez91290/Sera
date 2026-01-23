import { Navigation } from '@/components/landing/Navigation';
import { Footer } from '@/components/landing/Footer';
import { CTA } from '@/components/landing/CTA';
import { useTranslations } from 'next-intl';
import { setRequestLocale } from 'next-intl/server';
import { Target, Shield, Lightbulb, Users } from 'lucide-react';
import type { Metadata } from 'next';

type Props = {
  params: Promise<{ locale: string }>;
};

export const metadata: Metadata = {
  title: 'À propos',
  description:
    'Découvrez VSME-Easy : notre mission est de simplifier le reporting ESG pour les PME françaises avec une solution conforme aux normes EFRAG.',
};

export default async function AboutPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <>
      <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
        <Navigation />

        <div className="pt-32 pb-24 px-6">
          <div className="max-w-5xl mx-auto">
            <AboutHeader />
            <AboutStory />
            <AboutMission />
            <AboutValues />
            <AboutTeam />
          </div>
        </div>

        <CTA />
        <Footer />
      </div>
    </>
  );
}

function AboutHeader() {
  const t = useTranslations('About');

  return (
    <div className="text-center max-w-3xl mx-auto mb-20 space-y-6">
      <h1 className="text-5xl md:text-6xl font-bold tracking-tight text-slate-900">
        {t('title')}
      </h1>
      <p className="text-xl text-slate-600 font-medium leading-relaxed">
        {t('subtitle')}
      </p>
    </div>
  );
}

function AboutStory() {
  const t = useTranslations('About.story');

  return (
    <section className="mb-24">
      <div className="bg-white rounded-3xl p-12 border border-slate-200">
        <h2 className="text-3xl font-bold text-slate-900 mb-8">
          {t('title')}
        </h2>
        <div className="space-y-6 text-lg text-slate-600 font-medium leading-relaxed">
          <p>{t('p1')}</p>
          <p>{t('p2')}</p>
          <p>{t('p3')}</p>
        </div>
      </div>
    </section>
  );
}

function AboutMission() {
  const t = useTranslations('About.mission');

  return (
    <section className="mb-24">
      <div className="bg-gradient-to-br from-emerald-600 to-emerald-700 rounded-3xl p-12 text-white">
        <div className="flex items-start gap-6 mb-6">
          <div className="w-16 h-16 bg-white/10 rounded-2xl flex items-center justify-center flex-shrink-0">
            <Target size={32} />
          </div>
          <div>
            <h2 className="text-3xl font-bold mb-4">{t('title')}</h2>
            <p className="text-xl text-emerald-100 font-medium leading-relaxed">
              {t('description')}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

function AboutValues() {
  const t = useTranslations('About.values');

  const values = [
    {
      icon: Shield,
      title: t('precision.title'),
      description: t('precision.description'),
      color: 'emerald',
    },
    {
      icon: Lightbulb,
      title: t('transparency.title'),
      description: t('transparency.description'),
      color: 'teal',
    },
    {
      icon: Target,
      title: t('simplicity.title'),
      description: t('simplicity.description'),
      color: 'amber',
    },
  ];

  const colorClasses = {
    emerald: 'bg-emerald-100 text-emerald-600',
    teal: 'bg-teal-100 text-teal-600',
    amber: 'bg-amber-100 text-amber-600',
  };

  return (
    <section className="mb-24">
      <h2 className="text-3xl font-bold text-slate-900 mb-12 text-center">
        {t('title')}
      </h2>
      <div className="grid md:grid-cols-3 gap-8">
        {values.map((value, i) => (
          <div
            key={i}
            className="bg-white rounded-2xl p-8 border border-slate-200 hover:saas-shadow-md transition-all"
          >
            <div
              className={`w-14 h-14 rounded-xl flex items-center justify-center mb-6 ${colorClasses[value.color as keyof typeof colorClasses]}`}
            >
              <value.icon size={28} />
            </div>
            <h3 className="text-xl font-bold text-slate-900 mb-3">
              {value.title}
            </h3>
            <p className="text-slate-600 font-medium leading-relaxed">
              {value.description}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}

function AboutTeam() {
  const t = useTranslations('About.team');

  return (
    <section>
      <div className="bg-slate-900 text-white rounded-3xl p-12">
        <div className="flex items-start gap-6">
          <div className="w-16 h-16 bg-white/10 rounded-2xl flex items-center justify-center flex-shrink-0">
            <Users size={32} />
          </div>
          <div>
            <h2 className="text-3xl font-bold mb-4">{t('title')}</h2>
            <p className="text-xl text-slate-300 font-medium leading-relaxed">
              {t('description')}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
