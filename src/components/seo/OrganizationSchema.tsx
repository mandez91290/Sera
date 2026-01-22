export function OrganizationSchema() {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'Séra',
    url: 'https://sera.fr',
    logo: 'https://sera.fr/logo.png',
    description:
      'Application de gestion fiscale pour auto-entrepreneurs français',
    foundingDate: '2026',
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'customer support',
      email: 'support@sera.fr',
      availableLanguage: ['French', 'English'],
    },
    sameAs: [
      'https://twitter.com/sera_app',
      'https://linkedin.com/company/sera-app',
    ],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}
