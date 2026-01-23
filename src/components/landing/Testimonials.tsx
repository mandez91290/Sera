import { useTranslations } from 'next-intl';
import { Quote } from 'lucide-react';

export function Testimonials() {
  const t = useTranslations('Landing.testimonials');

  const testimonials = [
    {
      quote: t('t1.quote'),
      author: t('t1.author'),
      role: t('t1.role'),
    },
    {
      quote: t('t2.quote'),
      author: t('t2.author'),
      role: t('t2.role'),
    },
    {
      quote: t('t3.quote'),
      author: t('t3.author'),
      role: t('t3.role'),
    },
  ];

  return (
    <section className="py-24 px-6 bg-slate-50">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16 space-y-4">
          <h2 className="text-sm font-bold text-emerald-600 uppercase tracking-[0.2em]">
            {t('heading')}
          </h2>
          <h3 className="text-4xl md:text-5xl font-bold tracking-tight text-slate-900">
            {t('title')}
          </h3>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {testimonials.map((testimonial, i) => (
            <div
              key={i}
              className="rounded-3xl p-8 bg-white border border-slate-200 hover:saas-shadow-md transition-all"
            >
              <Quote size={32} className="text-emerald-600 mb-6" />
              <blockquote className="space-y-6">
                <p className="text-slate-600 font-medium leading-relaxed italic">
                  "{testimonial.quote}"
                </p>
                <footer className="pt-6 border-t border-slate-100">
                  <div className="font-bold text-slate-900">{testimonial.author}</div>
                  <div className="text-sm text-slate-500 font-medium mt-1">
                    {testimonial.role}
                  </div>
                </footer>
              </blockquote>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
