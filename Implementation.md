# Optimal tech stack for French auto-entrepreneur SaaS

Building a production-grade CFE tracking application for France's 2.9M+ auto-entrepreneurs requires a carefully selected stack that balances developer velocity, production reliability, and French regulatory compliance. **The recommended stack is Next.js 15 + NestJS + Neon + Cloudflare Pages + Hetzner**, providing enterprise-grade architecture at costs under €30/month for the first 10K users while ensuring full RGPD compliance.

This architecture positions CFE Tracker to scale from solo development to team growth without rewrites, maintain strict data residency in EU datacenters, and deliver the polished UX that French B2B customers expect. The combination leverages TypeScript throughout the entire stack for consistency, proven technologies with strong ecosystems, and explicit patterns that produce maintainable, human-like code.

---

## Executive summary and stack decision matrix

The selected stack prioritizes **solo-developer efficiency** that scales to enterprise teams, **RGPD compliance** through EU-hosted infrastructure, and **cost optimization** without sacrificing quality. NestJS provides the architectural guardrails that prevent technical debt accumulation, while Neon's serverless PostgreSQL eliminates database management overhead.

### Final technology selections

| Layer | Technology | Rationale |
|-------|------------|-----------|
| **Frontend** | Next.js 15 + App Router | Stable Turbopack, React 19, explicit caching control |
| **Backend** | NestJS + Fastify adapter | Enterprise architecture, ~42K req/sec, built-in DI |
| **Database** | Neon (serverless PostgreSQL) | EU regions, instant branching, $5/mo to start |
| **Frontend hosting** | Cloudflare Pages | Unlimited bandwidth, 300+ edge locations, free tier |
| **Backend hosting** | Hetzner VPS | €3.79/mo, German GDPR compliance, 20TB traffic |
| **State management** | TanStack Query + Zustand | Server state caching + lightweight UI state |
| **Forms** | React Hook Form + Zod | Performance, type-safe validation |
| **UI components** | shadcn/ui | Customizable, accessible, Tailwind-native |
| **i18n** | next-intl | App Router native, Server Components support |
| **ORM** | Prisma | Type-safe, excellent migrations, Neon-compatible |

### Cost projection at different scales

| Scale | Database | Frontend | Backend | **Total** |
|-------|----------|----------|---------|-----------|
| **MVP (1K users)** | Neon Free €0 | Cloudflare €0 | Hetzner CX22 €3.79 | **~€5/mo** |
| **Growth (10K users)** | Neon Launch €19 | Cloudflare €0 | Hetzner CX32 €6.80 | **~€26/mo** |
| **Scale (100K users)** | Neon Scale €69 | Cloudflare €0 | Hetzner CX42 €16.40 | **~€85/mo** |

---

## Frontend architecture with Next.js 15

Next.js 15 is recommended over version 14 for new projects starting in 2026. The **stable Turbopack** delivers 90% faster builds, **React 19** support enables the latest concurrent features, and the new **explicit caching model** gives developers precise control over data freshness—critical for a tax calculation app where stale data creates liability.

### Server Components and Client Components decision matrix

The App Router's component model requires explicit decisions about rendering location. Server Components should handle data fetching, secret access, and static rendering. Client Components manage interactivity, browser APIs, and real-time updates.

| Use case | Server Component | Client Component |
|----------|------------------|------------------|
| CFE deadline display | ✅ Fetch from API, render static | |
| Tax calculation form | | ✅ useState, real-time calculations |
| Revenue trend charts | | ✅ Interactive hover states |
| Settings page content | ✅ Static content, no interactivity | |
| Dashboard metrics | ✅ Initial render | ✅ Refresh button interaction |

The "use client" directive should be applied at the lowest possible component level. Pass Server Components as children to Client Components to maintain server rendering for as much content as possible.

### Recommended project structure

```
src/
├── app/
│   ├── [locale]/
│   │   ├── (auth)/login/page.tsx
│   │   ├── (dashboard)/
│   │   │   ├── layout.tsx        # Sidebar, navigation
│   │   │   ├── page.tsx          # Dashboard home
│   │   │   ├── declarations/
│   │   │   ├── cfe/
│   │   │   └── settings/
│   │   └── api/
├── components/
│   ├── ui/                       # shadcn/ui primitives
│   ├── layout/                   # Header, Sidebar, Footer
│   ├── forms/                    # CFEDeclarationForm, TaxCalculatorForm
│   └── features/                 # Domain-specific components
├── lib/
│   ├── api.ts                    # API client configuration
│   └── validations/              # Zod schemas
├── hooks/                        # TanStack Query hooks
├── stores/                       # Zustand stores
├── messages/                     # fr.json, en.json
└── types/
```

### State management architecture

The recommended combination separates concerns cleanly: **TanStack Query** manages all server state (API data, caching, background refetching), **Zustand** handles client-only UI state (sidebar toggle, modal states, user preferences), and **React Hook Form** owns form state (input values, validation, submission).

```typescript
// Server state: TanStack Query for CFE deadlines
export function useCFEDeadlines(year: number) {
  return useQuery({
    queryKey: ['cfe-deadlines', year],
    queryFn: () => fetchCFEDeadlines(year),
    staleTime: 1000 * 60 * 60, // 1 hour cache
  });
}

// Client state: Zustand for UI preferences
export const useUIStore = create<UIState>()(
  persist(
    (set) => ({
      sidebarOpen: true,
      toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
    }),
    { name: 'cfe-ui' }
  )
);
```

### Internationalization for French-first deployment

**next-intl** is the recommended i18n solution for App Router projects. It provides native Server Component support, built-in locale routing, and proper French number/date formatting through the standard Intl API.

Configure locale routing with French as default:
```typescript
export const routing = defineRouting({
  locales: ['fr', 'en'],
  defaultLocale: 'fr',
  localePrefix: 'as-needed' // /dashboard (fr), /en/dashboard (en)
});
```

---

## Backend architecture with NestJS

**NestJS with the Fastify adapter** is the optimal backend choice for CFE Tracker. It provides enterprise-grade architecture patterns from day one—dependency injection, modules, guards, interceptors—while achieving ~42K requests/second through Fastify's optimized HTTP handling. Over **18,926 companies** including Adidas, Roche, and GitLab use NestJS in production.

### Why NestJS outperforms alternatives

| Framework | Performance | Solo DX | Team Scale | TypeScript | Verdict |
|-----------|-------------|---------|------------|------------|---------|
| **NestJS** | 42K req/s | ⭐⭐⭐ | ⭐⭐⭐⭐⭐ | Native | **Recommended** |
| Fastify | 46K req/s | ⭐⭐⭐⭐ | ⭐⭐⭐ | Good | No architecture |
| Hono | 36K req/s | ⭐⭐⭐⭐⭐ | ⭐⭐ | Good | Too immature |
| Express | 9K req/s | ⭐⭐⭐⭐⭐ | ⭐⭐ | Bolted-on | Too slow |
| Go (Gin) | 75K req/s | ⭐⭐⭐ | ⭐⭐⭐⭐ | N/A | New language |

The initial learning curve of 2-3 weeks pays dividends: new team members understand the codebase immediately because modules, services, and controllers follow standardized patterns. NestJS's opinionated structure prevents the "architecture debt" that accumulates in Express or Fastify projects.

### Recommended NestJS folder structure

```
src/
├── main.ts                          # Bootstrap with Fastify adapter
├── app.module.ts
├── config/
│   ├── database.config.ts
│   └── jwt.config.ts
├── common/
│   ├── guards/jwt-auth.guard.ts
│   ├── interceptors/logging.interceptor.ts
│   ├── filters/http-exception.filter.ts
│   └── pipes/validation.pipe.ts
├── modules/
│   ├── users/
│   │   ├── users.module.ts
│   │   ├── users.controller.ts
│   │   ├── users.service.ts
│   │   ├── dto/
│   │   └── entities/
│   ├── auth/
│   │   ├── strategies/jwt.strategy.ts
│   │   └── strategies/magic-link.strategy.ts
│   ├── cfe/                         # Core CFE domain
│   ├── acre/                        # ACRE eligibility
│   ├── tva/                         # TVA thresholds
│   └── calendar/                    # Deadline tracking
└── shared/
    ├── mail/mail.service.ts
    └── queue/queue.module.ts
```

### Production security configuration

```typescript
async function bootstrap() {
  const app = await NestFactory.create(AppModule, new FastifyAdapter());
  
  app.register(helmet);
  app.enableCors({
    origin: process.env.FRONTEND_URL,
    credentials: true,
  });
  app.register(rateLimit, { max: 100, timeWindow: '1 minute' });
  app.useGlobalPipes(new ValidationPipe({ whitelist: true }));
  app.useGlobalFilters(new HttpExceptionFilter());
  
  await app.listen(3000, '0.0.0.0');
}
```

---

## Database selection with Neon

**Neon** is the recommended database for CFE Tracker, providing serverless PostgreSQL with **instant branching**, **built-in connection pooling**, and **EU data residency**. Following Databricks' acquisition in May 2025, prices dropped 15-25%, making Neon the clear price/performance leader at ~$5/month versus Supabase's $25/month Pro tier.

### Database comparison for CFE Tracker use case

| Feature | Neon | Supabase | PlanetScale |
|---------|------|----------|-------------|
| **Engine** | PostgreSQL | PostgreSQL | MySQL |
| **Free tier** | 0.5GB, 100 CU-hrs | 500MB, 50K MAUs | ❌ Removed |
| **Entry price** | $5/mo | $25/mo | $39/mo |
| **Serverless** | ✅ Scale to zero | ✅ Always on | ✅ Vitess |
| **Branching** | ✅ Instant | ✅ With GitHub | ✅ |
| **Connection pooling** | ✅ Built-in | ✅ PgBouncer | N/A |
| **EU regions** | ✅ Frankfurt | ✅ Frankfurt | ✅ |
| **Auth included** | ✅ Neon Auth (new) | ✅ Full suite | ❌ |

### Why Neon wins for this project

Neon's **scale-to-zero** capability means you only pay for actual compute usage—critical for a micro-SaaS where traffic may be sporadic during early growth. The **instant database branching** integrates perfectly with Vercel/Cloudflare preview deployments, giving each PR its own isolated database. Built-in connection pooling eliminates the serverless cold-start connection issues that plague self-managed PostgreSQL.

Configure Prisma with Neon pooling:
```typescript
// schema.prisma
datasource db {
  provider  = "postgresql"
  url       = env("DATABASE_URL")
  directUrl = env("DIRECT_URL") // For migrations
}
```

---

## Deployment architecture and cost optimization

The recommended deployment stack optimizes for **RGPD compliance** (German and French datacenters), **cost efficiency** (free or near-free for MVP), and **operational simplicity** (managed services where possible).

### Frontend hosting: Cloudflare Pages

Cloudflare Pages offers **unlimited bandwidth** on all tiers, **300+ global edge locations**, and **commercial use on the free tier**—unlike Vercel's Hobby plan which prohibits commercial use. The Next.js adapter requires minimal configuration.

| Feature | Cloudflare Pages | Vercel | Netlify |
|---------|------------------|--------|---------|
| Free bandwidth | Unlimited | 100GB | 100GB |
| Pro cost | $0-20/mo | $20/user/mo | $19/user/mo |
| Commercial free | ✅ | ❌ | ✅ |
| Edge locations | 300+ | 100+ | CDN |
| Next.js support | ✅ Adapter | ✅ Native | ✅ |

### Backend hosting: Hetzner Cloud VPS

**Hetzner** provides the best price/performance for European deployments with native GDPR compliance (German company, German datacenters). The CX22 tier at **€3.79/month** includes 2 vCPU, 4GB RAM, 40GB SSD, and **20TB traffic**—eliminating egress cost concerns.

| Server | Specs | Price | Use case |
|--------|-------|-------|----------|
| CX22 | 2 vCPU, 4GB RAM | €3.79/mo | MVP, 1-5K users |
| CX32 | 4 vCPU, 8GB RAM | €6.80/mo | Growth, 5-50K users |
| CX42 | 8 vCPU, 16GB RAM | €16.40/mo | Scale, 50-100K users |

Deploy with Docker Compose for simplicity:
```yaml
services:
  api:
    image: cfe-tracker-api:latest
    ports:
      - "3000:3000"
    environment:
      - DATABASE_URL=${DATABASE_URL}
      - NODE_ENV=production
```

---

## Clean code principles for human-like code

The following patterns ensure AI coding agents produce **maintainable, professional code** that passes code review by experienced developers. The goal is code that looks like it was written by a senior developer—pragmatic, focused, and free of over-engineering.

### Domain-Driven Design bounded contexts

CFE Tracker naturally divides into five bounded contexts, each owning its domain logic and data:

| Context | Responsibility | Key entities |
|---------|---------------|--------------|
| **User** | Identity, authentication, preferences | User, Session, MagicLink |
| **CFE** | CFE calculation, tracking, payments | CFEDeclaration, CFERate, Commune |
| **ACRE** | ACRE eligibility verification | ACREEligibility, ACREPeriod |
| **TVA** | TVA threshold monitoring | TVAThreshold, TVADeclaration |
| **Calendar** | Deadlines, reminders, notifications | Deadline, Reminder, Notification |

Each context should have its own module in NestJS with clearly defined interfaces for cross-context communication.

### SOLID principles implementation guidelines

**Single Responsibility**: Files under 300 lines, functions under 30 lines. If describing a class requires "and," split it.

**Open/Closed**: Use interfaces and dependency injection. Avoid switch statements for type selection—use strategy patterns instead.

**Liskov Substitution**: If a subclass would throw for an inherited method, the design is wrong. Prefer composition over inheritance.

**Interface Segregation**: Small, focused interfaces. A class should never implement methods it doesn't need.

**Dependency Inversion**: Never instantiate dependencies inside classes. Always inject through constructors.

### Complexity thresholds to enforce

| Metric | Maximum | Enforcement |
|--------|---------|-------------|
| Cyclomatic complexity | 10 | ESLint `complexity` rule |
| Function lines | 30 | ESLint `max-lines-per-function` |
| File lines | 300 | ESLint `max-lines` |
| Function parameters | 3 | Use object parameter |
| Nesting depth | 3 | Early returns pattern |

---

## Anti-AI code patterns to avoid

AI-generated code exhibits recognizable patterns that experienced developers immediately identify. The following guidelines ensure output looks human-written.

### Ten patterns that reveal AI-generated code

1. **Over-commenting**: Comments on every line explaining obvious operations
2. **Excessive type annotations**: `const name: string = "John"` when inference works
3. **Verbose naming**: `userAccountInformationDataObject` instead of `userInfo`
4. **Paranoid null checks**: Checking types at runtime when TypeScript guarantees them
5. **Over-abstraction**: Factory factory patterns, interfaces for single implementations
6. **Unnecessary try-catch**: Catching only to rethrow without handling
7. **Template comments**: JSDoc that repeats function names and parameter types
8. **Suspiciously uniform formatting**: Perfect alignment that no human maintains
9. **Unused imports and variables**: Declared but never referenced
10. **Generic error messages**: "An error occurred" instead of specific, actionable text

### Human developer patterns to follow

**Trust TypeScript inference**: Only annotate types when inference fails or for function parameters/returns at module boundaries.

```typescript
// Human pattern: inference trusted
const users = await fetchUsers();
const [first] = users;
const count = users.length;

// AI pattern: redundant annotations
const users: User[] = await fetchUsers();
const first: User = users[0];
const count: number = users.length;
```

**Comment philosophy**: Explain *why*, never *what*. If code needs a comment explaining what it does, rewrite the code to be self-documenting.

```typescript
// Human pattern: explains business rule
// CFE requires 80 credits within 24-month rolling window
function calculateDeadline(requirement: Requirement): Date {
  // implementation
}

// AI pattern: restates code
// This function calculates the deadline by taking a requirement parameter
// and returning a Date object representing when the deadline is
function calculateDeadline(requirement: Requirement): Date {
  // implementation
}
```

**Early returns over nesting**: Flatten control flow immediately.

```typescript
// Human pattern
function validateUser(user: User): Result {
  if (!user.email) return { valid: false, error: 'Email required' };
  if (!user.name) return { valid: false, error: 'Name required' };
  return { valid: true };
}

// AI pattern
function validateUser(user: User): Result {
  if (user) {
    if (user.email) {
      if (user.name) {
        return { valid: true };
      }
    }
  }
  return { valid: false, error: 'Validation failed' };
}
```

### ESLint configuration for human-like code

```javascript
{
  rules: {
    'complexity': ['error', { max: 10 }],
    'max-depth': ['error', 3],
    'max-lines-per-function': ['warn', { max: 50 }],
    'max-params': ['error', 3],
    '@typescript-eslint/no-inferrable-types': 'error',
    '@typescript-eslint/no-explicit-any': 'error',
    '@typescript-eslint/explicit-function-return-type': 'off',
    'no-unused-vars': 'error',
    'prefer-const': 'error',
  }
}
```

---

## Security architecture and RGPD compliance

French B2B SaaS handling auto-entrepreneur financial data requires rigorous security. The following checklist covers OWASP Top 10 mitigations and RGPD-specific requirements.

### Authentication security requirements

**Magic link implementation**:
- Token generation: `crypto.randomBytes(32)` minimum (256 bits)
- Token storage: Hash with SHA-256 before database storage
- Expiration: **15 minutes maximum**
- One-time use: Delete token immediately after successful verification
- Rate limiting: Maximum 5 requests per email per 15 minutes

**Session management**:
- Use **server-side sessions** (not JWT) for B2B SaaS—instant revocation capability
- Session expiration: 24 hours active, 7 days with "remember me"
- Cookie settings: `httpOnly: true, secure: true, sameSite: 'strict'`
- Regenerate session ID on privilege changes

### Security headers for Next.js

```typescript
const securityHeaders = [
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
];
```

### RGPD compliance checklist for French auto-entrepreneurs

| Requirement | Implementation |
|-------------|----------------|
| Data minimization | Collect only: email, name, SIRET, CA declarations |
| Lawful basis | Contract performance for core features, consent for marketing |
| EU data residency | Neon Frankfurt, Hetzner Germany |
| Right to access | Export all user data as JSON via settings |
| Right to erasure | "Delete Account" with cascade deletion within 30 days |
| Data portability | Machine-readable JSON export |
| Cookie consent | CNIL-compliant banner with equal "Accept/Reject" buttons |
| Privacy policy | French language, all required disclosures |

**Cookie consent (CNIL requirement)**: The "Accepter tout" and "Refuser tout" buttons must be **the same size and prominence**. Pre-checked consent boxes are prohibited.

---

## SEO optimization for French market

### Next.js metadata configuration

```typescript
export const metadata: Metadata = {
  metadataBase: new URL('https://cfe-tracker.fr'),
  title: {
    default: 'CFE Tracker - Gestion fiscale auto-entrepreneurs',
    template: '%s | CFE Tracker'
  },
  description: 'Simplifiez votre gestion CFE et déclarations URSSAF',
  openGraph: {
    type: 'website',
    locale: 'fr_FR',
    alternateLocale: 'en_US',
  },
  alternates: {
    languages: { 'fr': '/fr', 'en': '/en' },
  },
};
```

### SEO implementation checklist

- [ ] Implement `generateMetadata()` for dynamic pages
- [ ] Generate `sitemap.xml` via `app/sitemap.ts`
- [ ] Configure proper canonical URLs
- [ ] Add JSON-LD structured data for French business service
- [ ] Set hreflang tags for FR/EN
- [ ] Optimize images with `next/image` (priority for above-fold)
- [ ] Use semantic HTML (`<main>`, `<article>`, `<nav>`)
- [ ] Target Core Web Vitals: LCP < 2.5s, FID < 100ms, CLS < 0.1

### French-specific SEO considerations

Handle accented characters properly in URLs. Configure fonts with `latin-ext` subset for proper French character rendering. Ensure number formatting follows French conventions in structured data (space as thousands separator, comma as decimal).

---

## UX/UI design patterns for French B2B

### French formatting reference

| Format | Convention | Example |
|--------|------------|---------|
| Number | Space separator | 1 234 567 |
| Decimal | Comma | 1 234,56 |
| Currency | After number with space | 1 234,56 € |
| Date (numeric) | DD/MM/YYYY | 15/12/2025 |
| Date (written) | Lowercase month | 15 décembre 2025 |
| Phone | Groups of 2 | +33 1 23 45 67 89 |

### Form design for tax calculators

1. **Real-time calculation feedback**: Update outputs as users type
2. **Input masks**: Format currency automatically with French conventions
3. **No forced registration**: Show results before requiring account creation
4. **Mobile-optimized**: Numeric keyboard, large touch targets (44×44px minimum)
5. **Error prevention**: Validate inline, show format hints

### Dashboard layout priorities

| Priority | Component | Placement |
|----------|-----------|-----------|
| 1 | Key metrics (CFE due, deadline) | Above fold, top |
| 2 | Action alerts (overdue declarations) | High contrast, prominent |
| 3 | Timeline (payment schedule) | Below metrics |
| 4 | Charts (revenue trends) | Middle section |

### Responsive breakpoints (Tailwind defaults)

| Breakpoint | Width | Devices |
|------------|-------|---------|
| `sm` | 640px | Large phones |
| `md` | 768px | Tablets |
| `lg` | 1024px | Small laptops |
| `xl` | 1280px | Desktops |

---

## App naming recommendations

Based on competitor analysis (Shine, Freebe, Indy, Abby, Superindep, Georges), the ideal name is **4-7 characters**, **French-phonetic but internationally friendly**, and **suggests simplicity or peace of mind**.

### Top 5 recommended names

| Rank | Name | Pronunciation | Rationale | Domain strategy |
|------|------|---------------|-----------|-----------------|
| **1** | **Séra** | "say-rah" | Evokes "sérénité" (serenity), friendly assistant feel, 4 chars like Indy/Abby | sera-app.fr, getsera.fr |
| **2** | **Léon** | "lay-on" | Classic French name like Georges, approachable, memorable | monleon.fr, heyleon.fr |
| **3** | **Décliq** | "day-kleek" | "Déclaration" + "clic", directly references URSSAF/CFE | decliq.fr (likely available) |
| **4** | **Microzen** | "mee-kro-zen" | "Micro-entrepreneur" + "zen", clear target audience | microzen.fr |
| **5** | **Eclio** | "eh-klee-oh" | Evokes "échéance" (deadline), modern tech sound | eclio.fr, eclio.io |

**Primary recommendation: Séra** captures the emotional benefit (peace of mind about taxes), matches the successful 4-character pattern, and sounds distinctly French yet internationally accessible.

---

## Claude.md structure for AI coding guidelines

The following outline structures the documentation that will guide AI coding agents:

```markdown
# Claude.md - CFE Tracker Development Guidelines

## Project context
- Product description and target users
- Business constraints and revenue goals
- Technical constraints (stack selections)

## Architecture overview
- System diagram
- Bounded contexts (User, CFE, ACRE, TVA, Calendar)
- Data flow between frontend and backend

## Code style requirements
- TypeScript strict mode settings
- ESLint configuration (complexity limits, naming conventions)
- Anti-AI patterns to avoid (list of 10)
- Human patterns to follow (list of 10)

## File structure conventions
- Frontend organization (feature-based)
- Backend organization (domain modules)
- Shared types location

## Component patterns
- Server vs Client Component guidelines
- State management conventions
- Form handling patterns

## API conventions
- RESTful endpoint naming
- Request/response DTOs
- Error response format

## Security requirements
- Authentication flows
- CSRF protection
- Rate limiting configuration

## Testing expectations
- Unit test coverage targets
- Integration test patterns
- E2E test scenarios

## French localization
- Number/date/currency formatting
- Translation file structure
- UI text conventions
```

---

## Implementation roadmap

### Phase 1: Foundation (Weeks 1-2)
- Initialize Next.js 15 project with TypeScript
- Configure Tailwind CSS with design tokens
- Set up shadcn/ui component library
- Configure next-intl for French/English
- Deploy to Cloudflare Pages

### Phase 2: Backend (Weeks 3-4)
- Initialize NestJS with Fastify adapter
- Configure Neon database with Prisma
- Implement User and Auth modules
- Set up magic link authentication
- Deploy to Hetzner VPS

### Phase 3: Core features (Weeks 5-8)
- Build CFE calculation module
- Implement URSSAF deadline tracking
- Add TVA threshold monitoring
- Create ACRE eligibility checker
- Build dashboard with real-time updates

### Phase 4: Polish and launch (Weeks 9-10)
- RGPD compliance audit
- Cookie consent implementation
- Security penetration testing
- Performance optimization
- French SEO implementation
- Production launch

This architecture positions CFE Tracker for sustainable growth from solo developer to team scale, with clear patterns that produce maintainable, professional code and full compliance with French regulatory requirements.