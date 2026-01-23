import { Navigation } from '@/components/landing/Navigation';
import { Hero } from '@/components/landing/Hero';
import { Features } from '@/components/landing/Features';
import { HowItWorks } from '@/components/landing/HowItWorks';
import { Benefits } from '@/components/landing/Benefits';
import { PricingSection } from '@/components/landing/PricingSection';
import { Testimonials } from '@/components/landing/Testimonials';
import { FAQ } from '@/components/landing/FAQ';
import { CTA } from '@/components/landing/CTA';
import { SocialProof } from '@/components/landing/SocialProof';
import { Footer } from '@/components/landing/Footer';
import { OrganizationSchema } from '@/components/seo/OrganizationSchema';
import { SoftwareSchema } from '@/components/seo/SoftwareSchema';
import { setRequestLocale } from 'next-intl/server';

type Props = {
  params: Promise<{ locale: string }>;
};

export default async function LandingPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <>
      <OrganizationSchema />
      <SoftwareSchema />
      <div className="min-h-screen bg-slate-50 font-sans text-slate-900 selection:bg-emerald-100 overflow-x-hidden">
        <Navigation />
        <Hero />
        <SocialProof />
        <Features />
        <HowItWorks />
        <Benefits />
        <PricingSection />
        <Testimonials />
        <FAQ />
        <CTA />
        <Footer />
      </div>
    </>
  );
}
