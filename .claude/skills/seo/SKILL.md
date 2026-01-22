---
name: seo
description: SEO optimization for Next.js including metadata API, structured data (JSON-LD), Core Web Vitals, French keyword targeting, sitemaps, robots.txt, image/font optimization, and performance monitoring
---

# SEO Skills

> Next.js SEO optimization for French market

## Core Principles

1. **Content is king** - Quality French content targeting real search queries
2. **Technical excellence** - Fast loading, mobile-first, accessible
3. **User experience signals** - Low bounce rate, high engagement
4. **Trust signals** - HTTPS, clear contact info, reviews

---

## Next.js Metadata API

### Root Layout Metadata

```typescript
// app/[locale]/layout.tsx
import type { Metadata } from 'next';

export const metadata: Metadata = {
  metadataBase: new URL('https://sera.fr'),
  title: {
    default: 'Séra - Gestion fiscale simplifiée pour auto-entrepreneurs',
    template: '%s | Séra',
  },
  description: 'Calculez votre CFE, suivez vos échéances URSSAF et gérez vos déclarations en toute sérénité. L\'application qui simplifie la vie des auto-entrepreneurs.',
  keywords: ['CFE', 'auto-entrepreneur', 'URSSAF', 'déclaration', 'micro-entreprise', 'impôts'],
  authors: [{ name: 'Séra' }],
  creator: 'Séra',
  publisher: 'Séra',
  formatDetection: {
    email: false,
    telephone: false,
  },
  openGraph: {
    type: 'website',
    locale: 'fr_FR',
    url: 'https://sera.fr',
    siteName: 'Séra',
    title: 'Séra - Gestion fiscale pour auto-entrepreneurs',
    description: 'Simplifiez votre gestion CFE et déclarations URSSAF',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'Séra - Gestion fiscale simplifiée',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Séra - Gestion fiscale pour auto-entrepreneurs',
    description: 'Simplifiez votre gestion CFE et déclarations URSSAF',
    images: ['/og-image.png'],
    creator: '@sera_app',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  verification: {
    google: 'google-site-verification-code',
  },
  alternates: {
    canonical: 'https://sera.fr',
    languages: {
      'fr-FR': 'https://sera.fr',
      'en': 'https://sera.fr/en',
    },
  },
};
```

### Dynamic Page Metadata

```typescript
// app/[locale]/(dashboard)/declarations/[id]/page.tsx
import type { Metadata } from 'next';

type Props = {
  params: Promise<{ id: string; locale: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id, locale } = await params;
  const declaration = await fetchDeclaration(id);

  if (!declaration) {
    return {
      title: 'Déclaration introuvable',
    };
  }

  const title = `Déclaration ${declaration.period}`;
  const description = `Détails de votre déclaration pour ${declaration.period}`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
    },
    // Don't index individual user declarations
    robots: {
      index: false,
      follow: false,
    },
  };
}
```

### Metadata for Public Pages

```typescript
// app/[locale]/(public)/pricing/page.tsx
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Tarifs',
  description: 'Découvrez nos offres : gratuit pour démarrer, 4,90€/mois pour toutes les fonctionnalités. Sans engagement, résiliable à tout moment.',
  openGraph: {
    title: 'Tarifs | Séra',
    description: 'Offre gratuite ou 4,90€/mois. Sans engagement.',
  },
  alternates: {
    canonical: 'https://sera.fr/pricing',
  },
};
```

---

## Sitemap Generation

```typescript
// app/sitemap.ts
import { MetadataRoute } from 'next';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = 'https://sera.fr';
  
  // Static pages
  const staticPages = [
    '',
    '/pricing',
    '/features',
    '/about',
    '/contact',
    '/legal/cgu',
    '/legal/privacy',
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

  // Blog posts (if applicable)
  const blogPosts = [
    { slug: 'cfe-guide-complet', date: '2025-12-01' },
    { slug: 'acre-nouveautes-2026', date: '2025-12-15' },
    { slug: 'tva-auto-entrepreneur', date: '2026-01-10' },
  ];

  const blogUrls = blogPosts.map((post) => ({
    url: `${baseUrl}/blog/${post.slug}`,
    lastModified: new Date(post.date),
    changeFrequency: 'yearly' as const,
    priority: 0.6,
  }));

  return [...staticUrls, ...blogUrls];
}
```

---

## Robots.txt

```typescript
// app/robots.ts
import { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: [
          '/api/',
          '/dashboard/',
          '/settings/',
          '/verify',
        ],
      },
    ],
    sitemap: 'https://sera.fr/sitemap.xml',
  };
}
```

---

## Structured Data (JSON-LD)

### Organization Schema

```typescript
// components/seo/OrganizationSchema.tsx
export function OrganizationSchema() {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'Séra',
    url: 'https://sera.fr',
    logo: 'https://sera.fr/logo.png',
    description: 'Application de gestion fiscale pour auto-entrepreneurs français',
    foundingDate: '2026',
    founders: [
      {
        '@type': 'Person',
        name: 'Fondateur Name',
      },
    ],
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
```

### Software Application Schema

```typescript
// components/seo/SoftwareSchema.tsx
export function SoftwareSchema() {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'Séra',
    applicationCategory: 'BusinessApplication',
    operatingSystem: 'Web',
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'EUR',
      description: 'Offre gratuite avec fonctionnalités de base',
    },
    aggregateRating: {
      '@type': 'AggregateRating',
      ratingValue: '4.8',
      ratingCount: '127',
    },
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}
```

### FAQ Schema

```typescript
// components/seo/FAQSchema.tsx
type FAQ = {
  question: string;
  answer: string;
};

export function FAQSchema({ faqs }: { faqs: FAQ[] }) {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}

// Usage
const faqs = [
  {
    question: 'Qu\'est-ce que la CFE ?',
    answer: 'La Cotisation Foncière des Entreprises (CFE) est un impôt local dû par toutes les entreprises...',
  },
  {
    question: 'Séra est-il gratuit ?',
    answer: 'Oui, Séra propose une offre gratuite avec les fonctionnalités essentielles...',
  },
];

<FAQSchema faqs={faqs} />
```

### Breadcrumb Schema

```typescript
// components/seo/BreadcrumbSchema.tsx
type Crumb = {
  name: string;
  url: string;
};

export function BreadcrumbSchema({ crumbs }: { crumbs: Crumb[] }) {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((crumb, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: crumb.name,
      item: crumb.url,
    })),
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}
```

---

## Core Web Vitals

### Target Metrics

| Metric | Target | What It Measures |
|--------|--------|------------------|
| LCP (Largest Contentful Paint) | < 2.5s | Loading performance |
| FID (First Input Delay) | < 100ms | Interactivity |
| CLS (Cumulative Layout Shift) | < 0.1 | Visual stability |
| INP (Interaction to Next Paint) | < 200ms | Responsiveness |

### Optimization Techniques

#### LCP Optimization

```typescript
// Preload critical resources
// app/[locale]/layout.tsx
export default function RootLayout({ children }) {
  return (
    <html>
      <head>
        {/* Preload hero image */}
        <link
          rel="preload"
          href="/hero-image.webp"
          as="image"
          type="image/webp"
        />
        {/* Preload critical font */}
        <link
          rel="preload"
          href="/fonts/inter-var.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
```

```typescript
// Use priority for above-fold images
import Image from 'next/image';

<Image
  src="/hero.webp"
  alt="Hero image"
  width={1200}
  height={600}
  priority // Disables lazy loading, preloads image
/>
```

#### CLS Prevention

```typescript
// Always specify dimensions for images
<Image
  src={imageSrc}
  alt={imageAlt}
  width={800}   // Required
  height={600}  // Required
/>

// Reserve space for dynamic content
<div className="min-h-[200px]">
  {isLoading ? <Skeleton /> : <Content />}
</div>

// Avoid inserting content above existing content
// BAD: Banner appears after page load, pushing content down
// GOOD: Reserve space for banner from the start
```

#### FID/INP Optimization

```typescript
// Use dynamic imports for heavy components
import dynamic from 'next/dynamic';

const HeavyChart = dynamic(() => import('@/components/HeavyChart'), {
  loading: () => <Skeleton className="h-64" />,
  ssr: false,
});

// Debounce user input handlers
import { useDebouncedCallback } from 'use-debounce';

function SearchInput() {
  const handleSearch = useDebouncedCallback((term: string) => {
    // Expensive search operation
  }, 300);

  return <Input onChange={(e) => handleSearch(e.target.value)} />;
}
```

---

## Image Optimization

### Next.js Image Component

```typescript
import Image from 'next/image';

// Responsive image with srcset
<Image
  src="/feature.png"
  alt="Feature description"
  width={800}
  height={600}
  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
/>

// Fill container
<div className="relative h-64 w-full">
  <Image
    src="/background.jpg"
    alt=""
    fill
    className="object-cover"
  />
</div>
```

### Image Formats

Prefer WebP or AVIF for better compression:

```typescript
// next.config.js
module.exports = {
  images: {
    formats: ['image/avif', 'image/webp'],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
  },
};
```

---

## Font Optimization

### Using next/font

```typescript
// app/[locale]/layout.tsx
import { Inter } from 'next/font/google';

const inter = Inter({
  subsets: ['latin', 'latin-ext'], // Include French characters
  display: 'swap',
  variable: '--font-inter',
});

export default function RootLayout({ children }) {
  return (
    <html lang="fr" className={inter.variable}>
      <body className="font-sans">{children}</body>
    </html>
  );
}
```

```css
/* tailwind.config.js */
module.exports = {
  theme: {
    extend: {
      fontFamily: {
        sans: ['var(--font-inter)', 'system-ui', 'sans-serif'],
      },
    },
  },
};
```

---

## French SEO Keywords

### Primary Keywords

| Keyword | Search Volume | Difficulty | Target Page |
|---------|---------------|------------|-------------|
| CFE auto-entrepreneur | 5,400/mo | Medium | /cfe |
| calcul CFE | 2,900/mo | Medium | /cfe/calculateur |
| déclaration URSSAF | 3,600/mo | High | /declarations |
| ACRE 2026 | 4,400/mo | Medium | /acre |
| seuil TVA auto-entrepreneur | 2,400/mo | Medium | /tva |

### Long-tail Keywords

- "comment calculer CFE auto-entrepreneur"
- "date paiement CFE 2026"
- "ACRE conditions éligibilité"
- "seuil TVA micro-entreprise 2026"
- "logiciel gestion auto-entrepreneur gratuit"

### Content Strategy

```
/blog/
├── cfe-guide-complet-auto-entrepreneur.mdx
│   → Target: "CFE auto-entrepreneur guide"
├── acre-2026-nouvelles-conditions.mdx
│   → Target: "ACRE 2026 conditions"
├── tva-auto-entrepreneur-seuils.mdx
│   → Target: "seuil TVA auto-entrepreneur"
├── calendrier-urssaf-2026.mdx
│   → Target: "date déclaration URSSAF"
└── micro-entreprise-vs-sasu.mdx
    → Target: "auto-entrepreneur ou SASU"
```

---

## Monitoring

### Google Search Console

Track:
- Index coverage
- Core Web Vitals
- Search performance (clicks, impressions, CTR)
- Mobile usability

### Lighthouse CI

```yaml
# .github/workflows/lighthouse.yml
name: Lighthouse CI
on: [push]
jobs:
  lighthouse:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: treosh/lighthouse-ci-action@v10
        with:
          urls: |
            https://sera.fr/
            https://sera.fr/pricing
            https://sera.fr/cfe
          budgetPath: ./lighthouse-budget.json
          uploadArtifacts: true
```

```json
// lighthouse-budget.json
[
  {
    "path": "/*",
    "timings": [
      { "metric": "largest-contentful-paint", "budget": 2500 },
      { "metric": "first-input-delay", "budget": 100 },
      { "metric": "cumulative-layout-shift", "budget": 0.1 }
    ],
    "resourceSizes": [
      { "resourceType": "script", "budget": 300 },
      { "resourceType": "total", "budget": 800 }
    ]
  }
]
```