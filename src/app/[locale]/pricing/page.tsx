import { Navigation } from '@/components/landing/Navigation';
import { Footer } from '@/components/landing/Footer';
import { PricingSection } from '@/components/landing/PricingSection';
import { CTA } from '@/components/landing/CTA';
import { useTranslations } from 'next-intl';
import { setRequestLocale } from 'next-intl/server';
import { Check } from 'lucide-react';
import type { Metadata } from 'next';

type Props = {
  params: Promise<{ locale: string }>;
};

export const metadata: Metadata = {
  title: 'Tarifs',
  description:
    'Tarifs simples et transparents pour votre reporting ESG VSME. Commencez gratuitement et exportez vos rapports conformes EFRAG.',
};

export default async function PricingPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <>
      <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
        <Navigation />

        <div className="pt-32 pb-24 px-6">
          <div className="max-w-7xl mx-auto">
            <PricingHeader />
            <PricingSection />
            <PricingFAQ />
          </div>
        </div>

        <CTA />
        <Footer />
      </div>
    </>
  );
}

function PricingHeader() {
  const t = useTranslations('Pricing');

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

function PricingFAQ() {
  const t = useTranslations('Pricing.faq');

  const faqs = [
    { question: t('q1.question'), answer: t('q1.answer') },
    { question: t('q2.question'), answer: t('q2.answer') },
  ];

  return (
    <div className="mt-24 max-w-3xl mx-auto">
      <h2 className="text-3xl font-bold text-slate-900 mb-8 text-center">
        {t('title')}
      </h2>
      <div className="space-y-6">
        {faqs.map((faq, i) => (
          <div
            key={i}
            className="bg-white rounded-2xl p-8 border border-slate-200"
          >
            <h3 className="text-lg font-bold text-slate-900 mb-3">
              <Check size={20} className="inline mr-2 text-emerald-600" />
              {faq.question}
            </h3>
            <p className="text-slate-600 font-medium leading-relaxed ml-7">
              {faq.answer}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
