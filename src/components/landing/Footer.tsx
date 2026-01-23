import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/routing';

export function Footer() {
  const t = useTranslations('Footer');
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-slate-900 text-white pt-20 pb-10 px-6">
      <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-12 mb-20">
        <div className="col-span-2 lg:col-span-2 space-y-8">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center text-white font-bold">
              V
            </div>
            <span className="text-xl font-bold tracking-tight">VSME-Easy</span>
          </div>
          <p className="text-slate-400 max-w-sm font-medium leading-relaxed">
            {t('description')}
          </p>
        </div>

        <div className="space-y-6">
          <h5 className="font-bold text-sm uppercase tracking-widest text-slate-500">
            {t('product.title')}
          </h5>
          <ul className="space-y-4 text-slate-300 font-medium text-sm">
            <li>
              <Link href="/features" className="hover:text-white transition-colors">
                {t('product.features')}
              </Link>
            </li>
            <li>
              <Link href="/pricing" className="hover:text-white transition-colors">
                {t('product.pricing')}
              </Link>
            </li>
            <li>
              <a href="#" className="hover:text-white transition-colors">
                {t('product.vsmeGuide')}
              </a>
            </li>
          </ul>
        </div>

        <div className="space-y-6">
          <h5 className="font-bold text-sm uppercase tracking-widest text-slate-500">
            {t('company.title')}
          </h5>
          <ul className="space-y-4 text-slate-300 font-medium text-sm">
            <li>
              <Link href="/about" className="hover:text-white transition-colors">
                {t('company.about')}
              </Link>
            </li>
            <li>
              <Link href="/contact" className="hover:text-white transition-colors">
                {t('company.contact')}
              </Link>
            </li>
            <li>
              <a href="#" className="hover:text-white transition-colors">
                {t('company.support')}
              </a>
            </li>
          </ul>
        </div>

        <div className="space-y-6">
          <h5 className="font-bold text-sm uppercase tracking-widest text-slate-500">
            {t('legal.title')}
          </h5>
          <ul className="space-y-4 text-slate-300 font-medium text-sm">
            <li>
              <Link href="/legal/confidentialite" className="hover:text-white transition-colors">
                {t('legal.privacy')}
              </Link>
            </li>
            <li>
              <Link href="/legal/cgv" className="hover:text-white transition-colors">
                {t('legal.terms')}
              </Link>
            </li>
            <li>
              <Link href="/legal/mentions-legales" className="hover:text-white transition-colors">
                {t('legal.gdpr')}
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="max-w-7xl mx-auto pt-8 border-t border-slate-800 flex flex-col md:flex-row justify-between items-center gap-6 text-xs font-bold text-slate-500 uppercase tracking-widest">
        <span>{t('copyright', { year: currentYear })}</span>
        <div className="flex gap-8">
          <span className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full" />
            {t('status')}
          </span>
          <span className="hidden md:inline">{t('tagline')}</span>
        </div>
      </div>
    </footer>
  );
}
