import { useTranslations } from 'next-intl';
import { ClipboardList, Leaf, FileOutput } from 'lucide-react';

export function Features() {
  const t = useTranslations('Landing.features');

  const features = [
    {
      icon: ClipboardList,
      title: t('vsme.title'),
      description: t('vsme.description'),
      color: 'bg-indigo-50 text-indigo-600',
    },
    {
      icon: Leaf,
      title: t('emissions.title'),
      description: t('emissions.description'),
      color: 'bg-emerald-50 text-emerald-600',
    },
    {
      icon: FileOutput,
      title: t('export.title'),
      description: t('export.description'),
      color: 'bg-amber-50 text-amber-600',
    },
  ];

  return (
    <section
      id="features"
      className="py-24 px-6 bg-white border-y border-slate-200"
    >
      <div className="max-w-7xl mx-auto">
        <div className="text-center max-w-3xl mx-auto mb-20 space-y-4">
          <h2 className="text-sm font-bold text-indigo-600 uppercase tracking-[0.2em]">
            {t('heading')}
          </h2>
          <h3 className="text-4xl md:text-5xl font-bold tracking-tight text-slate-900">
            {t('title')}
          </h3>
          <p className="text-lg text-slate-500">{t('subtitle')}</p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {features.map((feature, i) => (
            <div
              key={i}
              className="p-10 rounded-3xl bg-slate-50 border border-slate-100 transition-all hover:saas-shadow-md hover:-translate-y-1"
            >
              <div
                className={`w-14 h-14 ${feature.color} rounded-2xl flex items-center justify-center mb-8`}
              >
                <feature.icon size={28} />
              </div>
              <h4 className="text-xl font-bold text-slate-900 mb-4">
                {feature.title}
              </h4>
              <p className="text-slate-500 font-medium leading-relaxed">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
