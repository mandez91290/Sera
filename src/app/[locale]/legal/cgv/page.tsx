import { Navigation } from '@/components/landing/Navigation';
import { Footer } from '@/components/landing/Footer';
import { setRequestLocale } from 'next-intl/server';
import type { Metadata } from 'next';

type Props = {
  params: Promise<{ locale: string }>;
};

export const metadata: Metadata = {
  title: 'Conditions Générales de Vente',
  description: 'Conditions générales de vente de VSME-Easy - Modalités d\'abonnement et d\'utilisation du service.',
};

export default async function CGVPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
      <Navigation />

      <div className="pt-32 pb-24 px-6">
        <div className="max-w-3xl mx-auto">
          <h1 className="text-4xl font-bold text-slate-900 mb-8">Conditions Générales de Vente</h1>

          <div className="bg-white rounded-2xl p-8 md:p-12 border border-slate-200 space-y-8">
            <section className="space-y-4">
              <h2 className="text-2xl font-bold text-slate-900">1. Objet</h2>
              <p className="text-slate-600 font-medium leading-relaxed">
                Les présentes Conditions Générales de Vente (CGV) régissent les relations contractuelles
                entre VSME-Easy SAS, éditeur de la plateforme VSME-Easy, et tout utilisateur souhaitant
                souscrire à un abonnement pour accéder aux services de reporting ESG proposés.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl font-bold text-slate-900">2. Description des services</h2>
              <p className="text-slate-600 font-medium leading-relaxed">
                VSME-Easy propose une solution SaaS de reporting ESG conforme au standard VSME de l'EFRAG,
                permettant aux PME françaises de :
              </p>
              <ul className="list-disc list-inside text-slate-600 font-medium leading-relaxed space-y-2 ml-4">
                <li>Répondre au questionnaire VSME guidé</li>
                <li>Calculer automatiquement les émissions de CO2</li>
                <li>Générer des rapports PDF et Excel conformes</li>
                <li>Exporter les données dans différents formats</li>
              </ul>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl font-bold text-slate-900">3. Tarifs et modalités de paiement</h2>
              <div className="text-slate-600 font-medium leading-relaxed space-y-4">
                <p>Les tarifs sont indiqués en euros TTC sur la page Tarifs du site.</p>
                <p><strong>Plan Gratuit :</strong> Accès limité avec export PDF en filigrane.</p>
                <p><strong>Plan Starter (49€/mois) :</strong> Questionnaire complet, export PDF/Excel, 1 rapport/an.</p>
                <p><strong>Plan Growth (99€/mois) :</strong> Rapports illimités, logo personnalisé, support dédié.</p>
                <p>Le paiement s'effectue par carte bancaire via notre prestataire Stripe. Les abonnements
                sont facturés mensuellement et renouvelés automatiquement.</p>
              </div>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl font-bold text-slate-900">4. Durée et résiliation</h2>
              <p className="text-slate-600 font-medium leading-relaxed">
                L'abonnement est souscrit pour une durée indéterminée avec une période de facturation
                mensuelle. L'utilisateur peut résilier son abonnement à tout moment depuis son espace
                client. La résiliation prend effet à la fin de la période de facturation en cours.
              </p>
              <p className="text-slate-600 font-medium leading-relaxed">
                VSME-Easy se réserve le droit de suspendre ou résilier l'accès d'un utilisateur en cas
                de non-respect des présentes CGV ou d'utilisation abusive du service.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl font-bold text-slate-900">5. Droit de rétractation</h2>
              <p className="text-slate-600 font-medium leading-relaxed">
                Conformément à l'article L221-28 du Code de la consommation, le droit de rétractation
                ne peut être exercé pour les contrats de fourniture d'un contenu numérique non fourni
                sur un support matériel dont l'exécution a commencé avec l'accord préalable exprès du
                consommateur.
              </p>
              <p className="text-slate-600 font-medium leading-relaxed">
                En créant un compte et en accédant immédiatement au service, l'utilisateur reconnaît
                renoncer expressément à son droit de rétractation.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl font-bold text-slate-900">6. Responsabilité</h2>
              <p className="text-slate-600 font-medium leading-relaxed">
                VSME-Easy s'engage à fournir un service conforme aux normes VSME de l'EFRAG. Toutefois,
                VSME-Easy ne saurait être tenu responsable de l'exactitude des données saisies par
                l'utilisateur ni des conséquences de leur utilisation.
              </p>
              <p className="text-slate-600 font-medium leading-relaxed">
                Les rapports générés sont fournis à titre informatif et ne constituent pas un conseil
                juridique ou comptable. L'utilisateur reste seul responsable de la véracité des
                informations déclarées.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl font-bold text-slate-900">7. Propriété des données</h2>
              <p className="text-slate-600 font-medium leading-relaxed">
                L'utilisateur reste propriétaire de toutes les données qu'il saisit sur la plateforme.
                VSME-Easy s'engage à ne pas utiliser ces données à d'autres fins que la fourniture du
                service, sauf accord explicite de l'utilisateur.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl font-bold text-slate-900">8. Support technique</h2>
              <p className="text-slate-600 font-medium leading-relaxed">
                Le support technique est disponible par email à support@vsme-easy.fr. Les délais de
                réponse varient selon le plan souscrit : 48h pour le plan Starter, 24h pour le plan Growth.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl font-bold text-slate-900">9. Modification des CGV</h2>
              <p className="text-slate-600 font-medium leading-relaxed">
                VSME-Easy se réserve le droit de modifier les présentes CGV à tout moment. Les
                utilisateurs seront informés par email de toute modification substantielle. La
                poursuite de l'utilisation du service après notification vaut acceptation des
                nouvelles conditions.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl font-bold text-slate-900">10. Loi applicable et juridiction</h2>
              <p className="text-slate-600 font-medium leading-relaxed">
                Les présentes CGV sont régies par le droit français. En cas de litige relatif à
                l'interprétation ou l'exécution des présentes, les parties s'efforceront de trouver
                une solution amiable. À défaut, les tribunaux de Paris seront seuls compétents.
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
