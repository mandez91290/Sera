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
  metadataBase: new URL('https://sera.fr'),
  title: {
    default: 'Séra - Gestion fiscale simplifiée pour auto-entrepreneurs',
    template: '%s | Séra',
  },
  description:
    "Calculez votre CFE, suivez vos échéances URSSAF et gérez vos déclarations en toute sérénité. L'application qui simplifie la vie des auto-entrepreneurs.",
  keywords: [
    'CFE',
    'auto-entrepreneur',
    'URSSAF',
    'déclaration',
    'micro-entreprise',
    'impôts',
    'TVA',
    'ACRE',
    'cotisations',
  ],
  authors: [{ name: 'Séra' }],
  creator: 'Séra',
  publisher: 'Séra',
  formatDetection: {
    email: false,
    telephone: false,
  },
  openGraph: {
    type: 'website',
    locale: 'fr_FR',
    url: 'https://sera.fr',
    siteName: 'Séra',
    title: 'Séra - Gestion fiscale pour auto-entrepreneurs',
    description: 'Simplifiez votre gestion CFE et déclarations URSSAF',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'Séra - Gestion fiscale simplifiée',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Séra - Gestion fiscale pour auto-entrepreneurs',
    description: 'Simplifiez votre gestion CFE et déclarations URSSAF',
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
    canonical: 'https://sera.fr',
    languages: {
      'fr-FR': 'https://sera.fr',
      en: 'https://sera.fr/en',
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
