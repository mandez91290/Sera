import { useTranslations } from 'next-intl';
import { Shield, Award, Leaf, FileCheck } from 'lucide-react';

export function SocialProof() {
  const t = useTranslations('Landing.social');

  const badges = [
    { icon: Shield, label: 'RGPD' },
    { icon: Leaf, label: 'ADEME' },
    { icon: Award, label: 'EFRAG' },
    { icon: FileCheck, label: 'VSME' },
  ];

  return (
    <section className="py-16 px-6 bg-white border-y border-slate-100">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-8">
        <div className="space-y-2 text-center md:text-left">
          <h3 className="text-xl font-bold text-slate-900">{t('title')}</h3>
          <p className="text-slate-500 text-sm font-medium">{t('subtitle')}</p>
        </div>
        <div className="flex flex-wrap justify-center gap-8">
          {badges.map((badge, i) => (
            <div
              key={i}
              className="flex items-center gap-2 px-4 py-2 bg-slate-50 rounded-full"
            >
              <badge.icon className="w-5 h-5 text-emerald-600" />
              <span className="text-sm font-bold text-slate-700">
                {badge.label}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
