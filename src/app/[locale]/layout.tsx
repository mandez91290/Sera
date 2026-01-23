import { NextIntlClientProvider } from 'next-intl';
import { getMessages } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { locales, type Locale } from '@/i18n/routing';
import { Inter, Playfair_Display } from 'next/font/google';
import type { Metadata } from 'next';

const inter = Inter({
  subsets: ['latin', 'latin-ext'], // Include French characters (é, è, à, ç)
  variable: '--font-geist-sans',
  display: 'swap',
});

const playfair = Playfair_Display({
  subsets: ['latin', 'latin-ext'], // Include French characters
  variable: '--font-serif',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL('https://vsme-easy.fr'),
  title: {
    default: 'VSME-Easy - Reporting ESG simplifié pour PME françaises',
    template: '%s | VSME-Easy',
  },
  description:
    "Répondez une fois, exportez partout. Complétez votre reporting VSME et générez des rapports professionnels pour EcoVadis, banques et donneurs d'ordre. L'outil qui simplifie la durabilité des PME.",
  keywords: [
    'VSME',
    'ESG',
    'RSE',
    'PME',
    'reporting durabilité',
    'bilan carbone',
    'EcoVadis',
    'CSRD',
    'émissions GES',
    'développement durable',
  ],
  authors: [{ name: 'VSME-Easy' }],
  creator: 'VSME-Easy',
  publisher: 'VSME-Easy',
  formatDetection: {
    email: false,
    telephone: false,
  },
  openGraph: {
    type: 'website',
    locale: 'fr_FR',
    url: 'https://vsme-easy.fr',
    siteName: 'VSME-Easy',
    title: 'VSME-Easy - Reporting ESG pour PME',
    description: 'Répondez une fois, exportez partout. Votre rapport VSME professionnel en moins de 2 heures.',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'VSME-Easy - Reporting ESG simplifié',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'VSME-Easy - Reporting ESG pour PME',
    description: 'Répondez une fois, exportez partout. Votre rapport VSME professionnel.',
    images: ['/og-image.png'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  alternates: {
    canonical: 'https://vsme-easy.fr',
    languages: {
      'fr-FR': 'https://vsme-easy.fr',
      en: 'https://vsme-easy.fr/en',
    },
  },
};

function isValidLocale(locale: string): locale is Locale {
  return locales.includes(locale as Locale);
}

export default async function LocaleLayout({
  children,
  params
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  if (!isValidLocale(locale)) {
    notFound();
  }

  const messages = await getMessages();

  return (
    <html lang={locale}>
      <body className={`${inter.variable} ${playfair.variable} antialiased font-sans`}>
        <NextIntlClientProvider messages={messages}>
          {children}
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
