import { MetadataRoute } from 'next';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = 'https://sera.fr';

  const staticPages = [
    '',
    '/pricing',
    '/features',
    '/about',
    '/contact',
    '/legal/cgu',
    '/legal/privacy',
    '/legal/rgpd',
  ];

  const staticUrls = staticPages.map((path) => ({
    url: `${baseUrl}${path}`,
    lastModified: new Date(),
    changeFrequency: 'monthly' as const,
    priority: path === '' ? 1 : 0.8,
    alternates: {
      languages: {
        fr: `${baseUrl}${path}`,
        en: `${baseUrl}/en${path}`,
      },
    },
  }));

  return staticUrls;
}
