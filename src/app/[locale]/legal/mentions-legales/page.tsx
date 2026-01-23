import { Navigation } from '@/components/landing/Navigation';
import { Footer } from '@/components/landing/Footer';
import { setRequestLocale } from 'next-intl/server';
import type { Metadata } from 'next';

type Props = {
  params: Promise<{ locale: string }>;
};

export const metadata: Metadata = {
  title: 'Mentions Légales',
  description: 'Mentions légales de VSME-Easy - Informations sur l\'éditeur et l\'hébergeur du site.',
};

export default async function MentionsLegalesPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
      <Navigation />

      <div className="pt-32 pb-24 px-6">
        <div className="max-w-3xl mx-auto">
          <h1 className="text-4xl font-bold text-slate-900 mb-8">Mentions Légales</h1>

          <div className="bg-white rounded-2xl p-8 md:p-12 border border-slate-200 space-y-8">
            <section className="space-y-4">
              <h2 className="text-2xl font-bold text-slate-900">1. Éditeur du site</h2>
              <div className="text-slate-600 font-medium leading-relaxed space-y-2">
                <p><strong>Raison sociale :</strong> VSME-Easy SAS</p>
                <p><strong>Siège social :</strong> [Adresse à compléter]</p>
                <p><strong>SIRET :</strong> [Numéro à compléter]</p>
                <p><strong>Capital social :</strong> [Montant à compléter]</p>
                <p><strong>RCS :</strong> [Ville à compléter]</p>
                <p><strong>Directeur de la publication :</strong> [Nom à compléter]</p>
                <p><strong>Contact :</strong> contact@vsme-easy.fr</p>
              </div>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl font-bold text-slate-900">2. Hébergement</h2>
              <div className="text-slate-600 font-medium leading-relaxed space-y-2">
                <p><strong>Hébergeur :</strong> Vercel Inc.</p>
                <p><strong>Adresse :</strong> 440 N Barranca Ave #4133, Covina, CA 91723, USA</p>
                <p><strong>Site web :</strong> https://vercel.com</p>
              </div>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl font-bold text-slate-900">3. Propriété intellectuelle</h2>
              <p className="text-slate-600 font-medium leading-relaxed">
                L'ensemble du contenu de ce site (textes, images, vidéos, logos, graphismes, icônes,
                logiciels) est la propriété exclusive de VSME-Easy SAS ou de ses partenaires et est
                protégé par les lois françaises et internationales relatives à la propriété intellectuelle.
              </p>
              <p className="text-slate-600 font-medium leading-relaxed">
                Toute reproduction, représentation, modification, publication, transmission ou dénaturation
                du site ou de son contenu, par quelque procédé que ce soit, sans autorisation préalable
                écrite de VSME-Easy SAS, est interdite et constitue une contrefaçon sanctionnée par le
                Code de la propriété intellectuelle.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl font-bold text-slate-900">4. Données personnelles</h2>
              <p className="text-slate-600 font-medium leading-relaxed">
                Conformément au Règlement Général sur la Protection des Données (RGPD) et à la loi
                Informatique et Libertés, vous disposez d'un droit d'accès, de rectification,
                d'effacement et de portabilité de vos données personnelles.
              </p>
              <p className="text-slate-600 font-medium leading-relaxed">
                Pour plus d'informations sur le traitement de vos données, consultez notre{' '}
                <a href="/legal/confidentialite" className="text-emerald-600 hover:underline font-semibold">
                  Politique de confidentialité
                </a>.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl font-bold text-slate-900">5. Cookies</h2>
              <p className="text-slate-600 font-medium leading-relaxed">
                Le site VSME-Easy utilise des cookies pour améliorer l'expérience utilisateur et
                analyser le trafic. En naviguant sur ce site, vous acceptez l'utilisation de cookies
                conformément à notre politique de confidentialité.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl font-bold text-slate-900">6. Loi applicable</h2>
              <p className="text-slate-600 font-medium leading-relaxed">
                Les présentes mentions légales sont régies par la loi française. En cas de litige,
                les tribunaux français seront seuls compétents.
              </p>
            </section>

            <p className="text-sm text-slate-400 pt-4 border-t border-slate-100">
              Dernière mise à jour : Janvier 2026
            </p>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}
