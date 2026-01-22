import { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/api/', '/dashboard/', '/settings/', '/verify'],
      },
    ],
    sitemap: 'https://sera.fr/sitemap.xml',
  };
}
