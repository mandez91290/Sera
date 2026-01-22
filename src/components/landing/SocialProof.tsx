import { useTranslations } from 'next-intl';

export function SocialProof() {
  const t = useTranslations('Landing.social');

  return (
    <section className="py-24 px-6 bg-slate-50">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-12">
        <div className="space-y-4 text-center md:text-left">
          <h3 className="text-3xl font-bold text-slate-900">{t('title')}</h3>
          <p className="text-slate-500 font-medium">{t('subtitle')}</p>
        </div>
        <div className="flex flex-wrap justify-center gap-12 opacity-40 grayscale group hover:opacity-100 hover:grayscale-0 transition-all">
          <span className="text-2xl font-black tracking-tighter">
            Freelance.com
          </span>
          <span className="text-2xl font-black tracking-tighter">Malt</span>
          <span className="text-2xl font-black tracking-tighter">WTTJ</span>
        </div>
      </div>
    </section>
  );
}
