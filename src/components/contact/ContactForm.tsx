'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';

export function ContactForm() {
  const t = useTranslations('Contact.form');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle');

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setIsSubmitting(true);
    setStatus('idle');

    const formData = new FormData(e.currentTarget);
    const data = {
      name: formData.get('name'),
      email: formData.get('email'),
      subject: formData.get('subject'),
      message: formData.get('message'),
    };

    try {
      // TODO: Replace with actual API call
      await new Promise((resolve) => setTimeout(resolve, 1000));
      console.log('Form data:', data);
      setStatus('success');
      e.currentTarget.reset();
    } catch {
      setStatus('error');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="bg-white rounded-3xl p-8 md:p-12 border border-slate-200">
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label
              htmlFor="name"
              className="text-sm font-bold text-slate-700 uppercase tracking-wider"
            >
              {t('name')}
            </label>
            <Input
              id="name"
              name="name"
              type="text"
              required
              className="h-12 rounded-xl border-slate-300 focus:border-emerald-500 focus:ring-emerald-500"
            />
          </div>
          <div className="space-y-2">
            <label
              htmlFor="email"
              className="text-sm font-bold text-slate-700 uppercase tracking-wider"
            >
              {t('email')}
            </label>
            <Input
              id="email"
              name="email"
              type="email"
              required
              className="h-12 rounded-xl border-slate-300 focus:border-emerald-500 focus:ring-emerald-500"
            />
          </div>
        </div>

        <div className="space-y-2">
          <label
            htmlFor="subject"
            className="text-sm font-bold text-slate-700 uppercase tracking-wider"
          >
            {t('subject')}
          </label>
          <Input
            id="subject"
            name="subject"
            type="text"
            required
            className="h-12 rounded-xl border-slate-300 focus:border-emerald-500 focus:ring-emerald-500"
          />
        </div>

        <div className="space-y-2">
          <label
            htmlFor="message"
            className="text-sm font-bold text-slate-700 uppercase tracking-wider"
          >
            {t('message')}
          </label>
          <Textarea
            id="message"
            name="message"
            required
            rows={6}
            className="rounded-xl border-slate-300 focus:border-emerald-500 focus:ring-emerald-500 resize-none"
          />
        </div>

        {status === 'success' && (
          <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 text-emerald-700 font-medium">
            {t('success')}
          </div>
        )}

        {status === 'error' && (
          <div className="rounded-xl bg-red-50 border border-red-200 p-4 text-red-700 font-medium">
            {t('error')}
          </div>
        )}

        <Button
          type="submit"
          disabled={isSubmitting}
          className="w-full h-14 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-lg transition-all"
        >
          {isSubmitting ? 'Envoi...' : t('send')}
        </Button>
      </form>
    </div>
  );
}
