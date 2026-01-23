import { Navigation } from '@/components/landing/Navigation';
import { Footer } from '@/components/landing/Footer';
import { setRequestLocale } from 'next-intl/server';
import type { Metadata } from 'next';

type Props = {
  params: Promise<{ locale: string }>;
};

export const metadata: Metadata = {
  title: 'Politique de Confidentialité',
  description: 'Politique de confidentialité de VSME-Easy - Comment nous protégeons vos données personnelles.',
};

export default async function ConfidentialitePage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
      <Navigation />

      <div className="pt-32 pb-24 px-6">
        <div className="max-w-3xl mx-auto">
          <h1 className="text-4xl font-bold text-slate-900 mb-8">Politique de Confidentialité</h1>

          <div className="bg-white rounded-2xl p-8 md:p-12 border border-slate-200 space-y-8">
            <section className="space-y-4">
              <h2 className="text-2xl font-bold text-slate-900">1. Introduction</h2>
              <p className="text-slate-600 font-medium leading-relaxed">
                VSME-Easy SAS s'engage à protéger la vie privée de ses utilisateurs. Cette politique
                de confidentialité explique comment nous collectons, utilisons et protégeons vos
                données personnelles conformément au Règlement Général sur la Protection des Données
                (RGPD) et à la loi Informatique et Libertés.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl font-bold text-slate-900">2. Responsable du traitement</h2>
              <div className="text-slate-600 font-medium leading-relaxed space-y-2">
                <p><strong>Responsable :</strong> VSME-Easy SAS</p>
                <p><strong>Adresse :</strong> [Adresse à compléter]</p>
                <p><strong>Contact DPO :</strong> dpo@vsme-easy.fr</p>
              </div>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl font-bold text-slate-900">3. Données collectées</h2>
              <p className="text-slate-600 font-medium leading-relaxed">
                Nous collectons les catégories de données suivantes :
              </p>
              <ul className="list-disc list-inside text-slate-600 font-medium leading-relaxed space-y-2 ml-4">
                <li><strong>Données d'identification :</strong> nom, prénom, adresse email</li>
                <li><strong>Données d'entreprise :</strong> raison sociale, SIRET, secteur d'activité,
                effectifs, chiffre d'affaires</li>
                <li><strong>Données ESG :</strong> consommations énergétiques, émissions, données
                sociales et de gouvernance saisies dans le questionnaire VSME</li>
                <li><strong>Données de connexion :</strong> adresse IP, logs de connexion, type de navigateur</li>
                <li><strong>Données de paiement :</strong> traitées directement par Stripe (nous ne
                stockons pas vos données bancaires)</li>
              </ul>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl font-bold text-slate-900">4. Finalités du traitement</h2>
              <p className="text-slate-600 font-medium leading-relaxed">
                Vos données sont collectées pour les finalités suivantes :
              </p>
              <ul className="list-disc list-inside text-slate-600 font-medium leading-relaxed space-y-2 ml-4">
                <li>Fourniture du service de reporting ESG</li>
                <li>Gestion de votre compte utilisateur</li>
                <li>Traitement des paiements et facturation</li>
                <li>Communication de mises à jour et informations importantes</li>
                <li>Amélioration du service et analyse d'usage (statistiques anonymisées)</li>
                <li>Respect de nos obligations légales</li>
              </ul>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl font-bold text-slate-900">5. Base légale du traitement</h2>
              <p className="text-slate-600 font-medium leading-relaxed">
                Le traitement de vos données repose sur :
              </p>
              <ul className="list-disc list-inside text-slate-600 font-medium leading-relaxed space-y-2 ml-4">
                <li><strong>L'exécution du contrat :</strong> pour fournir le service auquel vous avez souscrit</li>
                <li><strong>Le consentement :</strong> pour les communications marketing (optionnel)</li>
                <li><strong>L'intérêt légitime :</strong> pour l'amélioration du service et la sécurité</li>
                <li><strong>L'obligation légale :</strong> pour la conservation des factures et données comptables</li>
              </ul>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl font-bold text-slate-900">6. Durée de conservation</h2>
              <p className="text-slate-600 font-medium leading-relaxed">
                Vos données sont conservées pendant les durées suivantes :
              </p>
              <ul className="list-disc list-inside text-slate-600 font-medium leading-relaxed space-y-2 ml-4">
                <li><strong>Données de compte :</strong> pendant la durée de la relation contractuelle,
                puis 3 ans après la dernière activité</li>
                <li><strong>Données ESG :</strong> pendant la durée de l'abonnement, puis exportables
                pendant 6 mois après résiliation</li>
                <li><strong>Données de facturation :</strong> 10 ans (obligation légale)</li>
                <li><strong>Logs de connexion :</strong> 12 mois</li>
              </ul>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl font-bold text-slate-900">7. Destinataires des données</h2>
              <p className="text-slate-600 font-medium leading-relaxed">
                Vos données peuvent être partagées avec :
              </p>
              <ul className="list-disc list-inside text-slate-600 font-medium leading-relaxed space-y-2 ml-4">
                <li><strong>Stripe :</strong> pour le traitement des paiements (certifié PCI-DSS)</li>
                <li><strong>Vercel :</strong> pour l'hébergement (serveurs en Europe)</li>
                <li><strong>Services d'analyse :</strong> statistiques anonymisées uniquement</li>
              </ul>
              <p className="text-slate-600 font-medium leading-relaxed">
                Nous ne vendons jamais vos données à des tiers.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl font-bold text-slate-900">8. Transferts hors UE</h2>
              <p className="text-slate-600 font-medium leading-relaxed">
                Certains de nos prestataires (Vercel, Stripe) peuvent traiter des données aux États-Unis.
                Ces transferts sont encadrés par des clauses contractuelles types approuvées par la
                Commission européenne et/ou la certification au Data Privacy Framework.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl font-bold text-slate-900">9. Vos droits</h2>
              <p className="text-slate-600 font-medium leading-relaxed">
                Conformément au RGPD, vous disposez des droits suivants :
              </p>
              <ul className="list-disc list-inside text-slate-600 font-medium leading-relaxed space-y-2 ml-4">
                <li><strong>Droit d'accès :</strong> obtenir une copie de vos données</li>
                <li><strong>Droit de rectification :</strong> corriger vos données inexactes</li>
                <li><strong>Droit à l'effacement :</strong> supprimer vos données (sous certaines conditions)</li>
                <li><strong>Droit à la portabilité :</strong> recevoir vos données dans un format structuré</li>
                <li><strong>Droit d'opposition :</strong> vous opposer au traitement pour motif légitime</li>
                <li><strong>Droit à la limitation :</strong> restreindre temporairement le traitement</li>
              </ul>
              <p className="text-slate-600 font-medium leading-relaxed">
                Pour exercer ces droits, contactez-nous à : dpo@vsme-easy.fr
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl font-bold text-slate-900">10. Sécurité</h2>
              <p className="text-slate-600 font-medium leading-relaxed">
                Nous mettons en œuvre des mesures de sécurité appropriées pour protéger vos données :
              </p>
              <ul className="list-disc list-inside text-slate-600 font-medium leading-relaxed space-y-2 ml-4">
                <li>Chiffrement des données en transit (HTTPS/TLS)</li>
                <li>Chiffrement des données sensibles au repos</li>
                <li>Authentification sécurisée</li>
                <li>Accès restreint aux données par le personnel autorisé</li>
                <li>Audits de sécurité réguliers</li>
              </ul>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl font-bold text-slate-900">11. Cookies</h2>
              <p className="text-slate-600 font-medium leading-relaxed">
                Notre site utilise des cookies pour :
              </p>
              <ul className="list-disc list-inside text-slate-600 font-medium leading-relaxed space-y-2 ml-4">
                <li><strong>Cookies essentiels :</strong> authentification, session utilisateur</li>
                <li><strong>Cookies analytiques :</strong> mesure d'audience (anonymisée)</li>
              </ul>
              <p className="text-slate-600 font-medium leading-relaxed">
                Vous pouvez gérer vos préférences de cookies via les paramètres de votre navigateur.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl font-bold text-slate-900">12. Réclamation</h2>
              <p className="text-slate-600 font-medium leading-relaxed">
                Si vous estimez que le traitement de vos données ne respecte pas la réglementation,
                vous pouvez introduire une réclamation auprès de la CNIL :
              </p>
              <p className="text-slate-600 font-medium leading-relaxed">
                Commission Nationale de l'Informatique et des Libertés<br />
                3 Place de Fontenoy - TSA 80715<br />
                75334 PARIS CEDEX 07<br />
                www.cnil.fr
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl font-bold text-slate-900">13. Modifications</h2>
              <p className="text-slate-600 font-medium leading-relaxed">
                Cette politique de confidentialité peut être mise à jour périodiquement. En cas de
                modification substantielle, nous vous en informerons par email ou via une notification
                sur la plateforme.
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
