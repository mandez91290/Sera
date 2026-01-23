import { Navigation } from '@/components/landing/Navigation';
import { Footer } from '@/components/landing/Footer';
import { ContactForm } from '@/components/contact/ContactForm';
import { useTranslations } from 'next-intl';
import { setRequestLocale } from 'next-intl/server';
import { Mail, MessageSquare, HelpCircle } from 'lucide-react';
import { Link } from '@/i18n/routing';
import type { Metadata } from 'next';

type Props = {
  params: Promise<{ locale: string }>;
};

export const metadata: Metadata = {
  title: 'Contact',
  description:
    'Contactez l'équipe VSME-Easy. Support technique, questions commerciales, ou suggestions. Nous répondons sous 24h.',
};

export default async function ContactPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <>
      <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
        <Navigation />

        <div className="pt-32 pb-24 px-6">
          <div className="max-w-6xl mx-auto">
            <ContactHeader />

            <div className="grid lg:grid-cols-3 gap-12 mb-16">
              <div className="lg:col-span-2">
                <ContactForm />
              </div>
              <div className="space-y-6">
                <ContactInfo />
              </div>
            </div>
          </div>
        </div>

        <Footer />
      </div>
    </>
  );
}

function ContactHeader() {
  const t = useTranslations('Contact');

  return (
    <div className="text-center max-w-3xl mx-auto mb-16 space-y-6">
      <h1 className="text-5xl md:text-6xl font-bold tracking-tight text-slate-900">
        {t('title')}
      </h1>
      <p className="text-xl text-slate-600 font-medium leading-relaxed">
        {t('description')}
      </p>
    </div>
  );
}

function ContactInfo() {
  const t = useTranslations('Contact');

  const contacts = [
    {
      icon: MessageSquare,
      title: t('support.title'),
      email: t('support.email'),
      description: t('support.description'),
      color: 'emerald',
    },
    {
      icon: Mail,
      title: t('sales.title'),
      email: t('sales.email'),
      description: t('sales.description'),
      color: 'teal',
    },
  ];

  const colorClasses = {
    emerald: 'bg-emerald-100 text-emerald-600',
    teal: 'bg-teal-100 text-teal-600',
  };

  return (
    <>
      {contacts.map((contact, i) => (
        <div
          key={i}
          className="bg-white rounded-2xl p-6 border border-slate-200"
        >
          <div
            className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 ${colorClasses[contact.color as keyof typeof colorClasses]}`}
          >
            <contact.icon size={24} />
          </div>
          <h3 className="text-lg font-bold text-slate-900 mb-2">
            {contact.title}
          </h3>
          <a
            href={`mailto:${contact.email}`}
            className="text-emerald-600 font-semibold hover:underline block mb-2"
          >
            {contact.email}
          </a>
          <p className="text-sm text-slate-600 font-medium">
            {contact.description}
          </p>
        </div>
      ))}

      <div className="bg-slate-900 text-white rounded-2xl p-6">
        <div className="flex items-start gap-3 mb-4">
          <HelpCircle size={24} className="flex-shrink-0 mt-0.5" />
          <div>
            <h3 className="text-lg font-bold mb-2">
              {t('faq.title')}
            </h3>
            <p className="text-sm text-slate-300 font-medium mb-4">
              {t('faq.description')}
            </p>
            <Link
              href="/#faq"
              className="inline-block text-sm font-bold text-emerald-400 hover:text-emerald-300 transition-colors"
            >
              Voir la FAQ →
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
