import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/routing';
import Image from 'next/image';
import { Calculator, Bell, Shield, ArrowRight, Menu, Check, Star } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function LandingPage() {
  const t = useTranslations('Landing');

  return (
    <div className="min-h-screen bg-stone-50 font-sans text-navy-900 selection:bg-sage-200 overflow-x-hidden">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 py-4 glass mx-6 mt-4 rounded-3xl shadow-lg border border-white/40">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 bg-navy-600 rounded-xl flex items-center justify-center text-white font-bold text-xl shadow-inner italic">S</div>
          <span className="text-2xl font-black tracking-tighter text-navy-800">Séra</span>
        </div>

        <div className="hidden md:flex items-center gap-10 text-sm font-bold tracking-tight">
          <a href="#features" className="text-navy-500 hover:text-navy-900 transition-colors">Fonctionnalités</a>
          <a href="#pricing" className="text-navy-500 hover:text-navy-900 transition-colors">Tarifs</a>
          <Link href="/dashboard">
            <Button className="bg-navy-600 hover:bg-navy-700 text-white rounded-2xl px-6 h-11 font-bold shadow-md shadow-navy-100 transition-all hover:scale-105">
              Accès Membre
            </Button>
          </Link>
        </div>

        <button className="md:hidden p-2 text-navy-600">
          <Menu size={24} />
        </button>
      </nav>

      {/* Hero Section */}
      <section className="relative px-6 pt-40 pb-32">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-16 items-center">
          <div className="animate-fade-in space-y-8">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-sage-50 border border-sage-100 text-sage-700 rounded-2xl text-[13px] font-bold shadow-sm">
              <Star size={14} fill="currentColor" />
              La sérénité fiscale commence ici
            </div>

            <h1 className="text-6xl md:text-8xl font-black tracking-tightest leading-[0.95] text-navy-900">
              {t('hero.title')}
            </h1>

            <p className="text-xl text-navy-400 font-medium leading-relaxed max-w-lg">
              {t('hero.subtitle')}
            </p>

            <div className="flex flex-col sm:flex-row items-center gap-5">
              <Button size="lg" className="w-full sm:w-auto h-16 px-10 bg-navy-600 hover:bg-navy-800 text-white rounded-2xl text-lg font-black group shadow-xl shadow-navy-100 transition-all active:scale-95">
                {t('hero.cta')}
                <ArrowRight size={20} className="ml-2 group-hover:translate-x-1 transition-transform" />
              </Button>
              <Button variant="ghost" size="lg" className="w-full sm:w-auto h-16 px-10 border-2 border-stone-200 text-navy-600 rounded-2xl text-lg font-black hover:bg-stone-100 transition-all">
                {t('hero.secondaryCta')}
              </Button>
            </div>

            <div className="flex items-center gap-6 pt-4">
              <div className="flex -space-x-3">
                {[1, 2, 3, 4].map(i => (
                  <div key={i} className="w-10 h-10 rounded-full border-4 border-white bg-stone-200 overflow-hidden shadow-sm">
                    <div className="w-full h-full bg-gradient-to-tr from-navy-100 to-sage-100" />
                  </div>
                ))}
              </div>
              <p className="text-xs font-bold text-navy-300">
                Joint par <span className="text-navy-600">+1,200</span> entrepreneurs ce mois-ci
              </p>
            </div>
          </div>

          <div className="relative animate-fade-in [animation-delay:200ms]">
            {/* The Generated 3D Hero Image */}
            <div className="relative z-10 rounded-[60px] overflow-hidden border-[12px] border-white shadow-2xl shadow-navy-100/50 rotate-2 hover:rotate-0 transition-transform duration-700 aspect-[4/3] w-full">
              <Image
                src="/assets/hero.png"
                alt="Séra Workspace Visualization"
                fill
                className="object-cover"
                priority
              />
            </div>
            {/* Decorative background glass */}
            <div className="absolute -top-10 -right-10 w-64 h-64 glass rounded-full blur-2xl opacity-40 -z-10"></div>
            <div className="absolute -bottom-20 -left-20 w-80 h-80 bg-sage-300 rounded-full blur-[100px] opacity-20 -z-10"></div>
          </div>
        </div>
      </section>

      {/* Bento Grid Features Section */}
      <section id="features" className="px-6 py-32 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-24 max-w-2xl mx-auto">
            <h2 className="text-4xl md:text-6xl font-black text-navy-900 mb-6 tracking-tight">{t('features.title')}</h2>
            <p className="text-navy-400 font-bold">Un écosystème conçu pour éliminer la charge mentale administrative.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 grid-rows-2 gap-6 h-auto md:h-[700px]">
            {/* Bento Card 1: CFE Calculator (Big) */}
            <div className="md:col-span-7 md:row-span-2 bg-stone-50 rounded-[48px] p-10 flex flex-col justify-between border border-stone-100 hover:border-sage-200 transition-all group overflow-hidden relative">
              <div className="relative z-10">
                <div className="p-4 bg-white rounded-[24px] inline-flex mb-8 shadow-sm group-hover:bg-sage-600 group-hover:text-white transition-colors">
                  <Calculator size={32} />
                </div>
                <h3 className="text-3xl font-black mb-4">{t('features.cfe.title')}</h3>
                <p className="text-lg text-navy-500 font-medium max-w-md">
                  {t('features.cfe.description')}
                </p>
              </div>

              {/* 3D Asset Mockup */}
              <div className="absolute -bottom-10 -right-10 w-80 h-80 opacity-40 group-hover:opacity-100 transition-opacity duration-700 grayscale group-hover:grayscale-0">
                <Image src="/assets/cfe.png" alt="CFE" fill className="object-contain" />
              </div>
            </div>

            {/* Bento Card 2: TVA Monitor */}
            <div className="md:col-span-5 bg-navy-600 rounded-[48px] p-10 flex flex-col justify-end border border-navy-500 hover:shadow-2xl shadow-navy-200 transition-all group relative overflow-hidden">
              <div className="absolute top-0 right-0 w-40 h-40 opacity-20 rotate-12 group-hover:rotate-0 transition-transform">
                <Image src="/assets/tva.png" alt="TVA" fill className="object-contain brightness-0 invert" />
              </div>
              <div className="relative z-10">
                <h3 className="text-2xl font-black text-white mb-2">{t('features.tva.title')}</h3>
                <p className="text-navy-100 text-sm font-bold opacity-80">
                  {t('features.tva.description')}
                </p>
              </div>
            </div>

            {/* Bento Card 3: Deadlines */}
            <div className="md:col-span-5 bg-sage-400 rounded-[48px] p-10 flex flex-col justify-end border border-sage-300 hover:shadow-2xl shadow-sage-200 transition-all group overflow-hidden relative">
              <div className="absolute top-6 right-6 p-4 glass rounded-3xl text-sage-900 font-black text-2xl group-hover:scale-110 transition-transform">
                31
              </div>
              <div className="relative z-10">
                <h3 className="text-2xl font-black text-sage-900 mb-2">{t('features.deadlines.title')}</h3>
                <p className="text-sage-800 text-sm font-bold opacity-80">
                  {t('features.deadlines.description')}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Social Proof (Trust) */}
      <section className="px-6 py-20 bg-stone-100">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-center gap-12 opacity-40 grayscale hover:grayscale-0 transition-all">
          {/* Mockup Logos */}
          <span className="text-2xl font-black italic">URSSAF</span>
          <span className="text-2xl font-black italic">IMPOTS.GOUV</span>
          <span className="text-2xl font-black italic">AUTO-ENTREPRENEUR.APP</span>
          <span className="text-2xl font-black italic">BNC+</span>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="px-6 py-32">
        <div className="max-w-4xl mx-auto">
          <div className="bg-white rounded-[60px] shadow-2xl border border-stone-200 p-12 md:p-20 relative overflow-hidden">
            <div className="absolute -top-10 -right-10 w-40 h-40 bg-sage-400/20 rounded-full blur-3xl"></div>

            <div className="text-center">
              <span className="px-5 py-2 bg-sage-50 text-sage-600 text-sm font-black rounded-full uppercase tracking-widest mb-10 inline-block">Offre Lancement</span>
              <h2 className="text-4xl md:text-6xl font-black text-navy-900 mb-8 tracking-tighter italic">Pour le prix de deux cafés par mois.</h2>
              <div className="flex items-baseline justify-center gap-2 mb-12">
                <span className="text-8xl font-black text-navy-900">9€</span>
                <span className="text-2xl text-navy-300 font-bold">/ mois</span>
              </div>

              <div className="grid md:grid-cols-2 gap-6 text-left mb-16 max-w-2xl mx-auto">
                {['Accès complet au calculateur CFE', 'Alertes seuils TVA temps réel', 'Export données fiscalité', 'Support expert sous 24h'].map((item, i) => (
                  <div key={i} className="flex items-center gap-4 p-4 bg-stone-50 rounded-2xl border border-stone-100">
                    <div className="w-6 h-6 bg-sage-500 rounded-full flex items-center justify-center text-white shrink-0">
                      <Check size={14} />
                    </div>
                    <span className="font-bold text-navy-700 text-sm">{item}</span>
                  </div>
                ))}
              </div>

              <Button className="w-full h-20 bg-navy-600 hover:bg-navy-900 text-white rounded-3xl text-2xl font-black shadow-2xl shadow-navy-200 transition-all hover:scale-[1.02]">
                Commencer l'essai gratuit
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="px-6 py-20 bg-navy-950 text-navy-100">
        <div className="max-w-7xl mx-auto grid md:grid-cols-4 gap-12">
          <div className="md:col-span-2 space-y-6">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-white/10 rounded-lg flex items-center justify-center font-bold italic">S</div>
              <span className="text-2xl font-black italic tracking-tighter">Séra</span>
            </div>
            <p className="text-navy-400 font-medium max-w-sm">
              La tranquillité d'esprit pour les auto-entrepreneurs qui veulent se concentrer sur leur métier, pas sur leurs taxes.
            </p>
          </div>

          <div>
            <h4 className="text-sm font-black uppercase tracking-widest text-white mb-6">Liens</h4>
            <ul className="space-y-4 text-navy-400 font-bold text-sm">
              <li><a href="#" className="hover:text-white transition-colors">Fonctionnalités</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Tarifs</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Dashboard</a></li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-black uppercase tracking-widest text-white mb-6">Légal</h4>
            <ul className="space-y-4 text-navy-400 font-bold text-sm">
              <li><a href="#" className="hover:text-white transition-colors">Mentions Légales</a></li>
              <li><a href="#" className="hover:text-white transition-colors">RGPD</a></li>
              <li><a href="#" className="hover:text-white transition-colors">CGU</a></li>
            </ul>
          </div>
        </div>

        <div className="max-w-7xl mx-auto mt-20 pt-10 border-t border-navy-900 text-center text-xs font-bold text-navy-600">
          © {new Date().getFullYear()} Séra. Imaginé et développé avec passion en France.
        </div>
      </footer>
    </div>
  );
}
