# CLAUDE.md - Séra Development Guidelines

> **Project**: Séra - CFE & Fiscal Management for French Auto-Entrepreneurs
> **Stack**: Next.js 15 + NestJS + Neon PostgreSQL + Cloudflare Pages + Hetzner
> **Language**: French-first (fr_FR), English support (en_US)

## Project Context

### What is Séra?

Séra is a B2B SaaS application helping French auto-entrepreneurs manage their fiscal obligations. The name evokes "sérénité" (serenity) - peace of mind about taxes.

**Core features:**
- CFE (Cotisation Foncière des Entreprises) calculator by commune
- URSSAF declaration deadline tracking
- TVA threshold monitoring with alerts
- ACRE eligibility verification
- Unified fiscal calendar with reminders

**Target users:** 2.9M+ French auto-entrepreneurs
**Revenue model:** Freemium + €4.90-9.90/month subscription
**Business goal:** €15-20K MRR within 12 months

### Technical Constraints

| Layer | Technology | Version |
|-------|------------|---------|
| Frontend | Next.js (App Router) | 15.x |
| Backend | NestJS + Fastify | 10.x |
| Database | PostgreSQL via Neon | 16.x |
| ORM | Prisma | 5.x |
| UI | shadcn/ui + Tailwind | Latest |
| State | TanStack Query + Zustand | v5 / v4 |
| Forms | React Hook Form + Zod | Latest |
| i18n | next-intl | Latest |
| Auth | Magic Link + Google OAuth | Custom |

---

## Golden Rules

### 1. Write Human Code, Not Robot Code

**You are a senior developer, not an AI assistant.** Your code should be indistinguishable from code written by an experienced human developer. This means:

- No over-commenting
- No unnecessary type annotations
- No paranoid null checks
- No over-engineering
- No template-style documentation
- No dead code or unused variables

### 2. Simplicity Over Cleverness

Always choose the simplest solution that works. If you can explain your code to a junior developer in one sentence, it's probably right. If you need a paragraph, simplify.

### 3. French Users First

Every UI decision, every error message, every date format must work perfectly for French users. International support is secondary.

### 4. Security is Non-Negotiable

This app handles sensitive fiscal data. Every feature must consider:
- Data protection (RGPD compliance)
- Authentication security
- Input validation
- Error handling that doesn't leak information

---

## Architecture Overview

### System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    CLOUDFLARE PAGES                         │
│  ┌─────────────────────────────────────────────────────┐   │
│  │              NEXT.JS 15 FRONTEND                     │   │
│  │  ┌──────────┐ ┌──────────┐ ┌──────────┐            │   │
│  │  │  Pages   │ │Components│ │  Hooks   │            │   │
│  │  └──────────┘ └──────────┘ └──────────┘            │   │
│  └─────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
                              │
                              │ HTTPS (REST API)
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                      HETZNER VPS                            │
│  ┌─────────────────────────────────────────────────────┐   │
│  │              NESTJS BACKEND                          │   │
│  │  ┌──────┐ ┌──────┐ ┌──────┐ ┌──────┐ ┌──────┐     │   │
│  │  │ User │ │ CFE  │ │ ACRE │ │ TVA  │ │Calendar│    │   │
│  │  └──────┘ └──────┘ └──────┘ └──────┘ └──────┘     │   │
│  └─────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
                              │
                              │ PostgreSQL Protocol
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                    NEON (Frankfurt)                         │
│  ┌─────────────────────────────────────────────────────┐   │
│  │              POSTGRESQL DATABASE                     │   │
│  └─────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
```

### Bounded Contexts (DDD)

The application is organized into five bounded contexts:

| Context | Responsibility | Owner |
|---------|---------------|-------|
| **User** | Identity, authentication, preferences, subscription | `modules/users` |
| **CFE** | CFE rates, commune data, calculations, declarations | `modules/cfe` |
| **ACRE** | Eligibility rules, verification, period tracking | `modules/acre` |
| **TVA** | Thresholds, monitoring, alerts, declarations | `modules/tva` |
| **Calendar** | Deadlines, reminders, notifications | `modules/calendar` |

Each context owns its data and exposes interfaces for cross-context communication. Never access another context's database tables directly.

---

## File Structure

### Frontend (Next.js)

```
src/
├── app/
│   ├── [locale]/
│   │   ├── (public)/              # Public pages (landing, pricing)
│   │   │   ├── page.tsx           # Landing page
│   │   │   ├── pricing/
│   │   │   └── legal/
│   │   ├── (auth)/                # Auth pages
│   │   │   ├── login/
│   │   │   ├── register/
│   │   │   └── verify/
│   │   ├── (dashboard)/           # Protected app pages
│   │   │   ├── layout.tsx         # Dashboard shell
│   │   │   ├── page.tsx           # Dashboard home
│   │   │   ├── cfe/
│   │   │   ├── declarations/
│   │   │   ├── calendar/
│   │   │   └── settings/
│   │   └── layout.tsx             # Root layout with providers
│   ├── api/                       # API routes (minimal, prefer backend)
│   ├── sitemap.ts
│   └── robots.ts
├── components/
│   ├── ui/                        # shadcn/ui primitives (don't modify)
│   ├── layout/                    # Header, Sidebar, Footer, Shell
│   ├── forms/                     # Form components with validation
│   ├── features/                  # Feature-specific components
│   │   ├── cfe/
│   │   ├── calendar/
│   │   └── dashboard/
│   └── shared/                    # Truly shared components
├── lib/
│   ├── api.ts                     # API client (fetch wrapper)
│   ├── utils.ts                   # Utility functions
│   └── validations/               # Zod schemas
├── hooks/
│   ├── queries/                   # TanStack Query hooks
│   └── mutations/                 # TanStack Mutation hooks
├── stores/                        # Zustand stores
├── messages/                      # i18n translations
│   ├── fr.json
│   └── en.json
├── types/                         # Shared TypeScript types
└── styles/
    └── globals.css                # Tailwind imports + custom CSS
```

### Backend (NestJS)

```
src/
├── main.ts                        # Bootstrap with Fastify
├── app.module.ts                  # Root module
├── config/
│   ├── app.config.ts
│   ├── database.config.ts
│   ├── auth.config.ts
│   └── mail.config.ts
├── common/
│   ├── decorators/                # Custom decorators
│   ├── guards/                    # Auth guards
│   ├── interceptors/              # Logging, transform
│   ├── filters/                   # Exception filters
│   ├── pipes/                     # Validation pipes
│   └── dto/                       # Shared DTOs
├── modules/
│   ├── users/
│   │   ├── users.module.ts
│   │   ├── users.controller.ts
│   │   ├── users.service.ts
│   │   ├── dto/
│   │   │   ├── create-user.dto.ts
│   │   │   └── update-user.dto.ts
│   │   └── entities/
│   │       └── user.entity.ts
│   ├── auth/
│   │   ├── auth.module.ts
│   │   ├── auth.controller.ts
│   │   ├── auth.service.ts
│   │   └── strategies/
│   │       ├── magic-link.strategy.ts
│   │       └── google.strategy.ts
│   ├── cfe/
│   ├── acre/
│   ├── tva/
│   └── calendar/
├── shared/
│   ├── mail/                      # Email service
│   ├── queue/                     # Job queue (optional)
│   └── prisma/                    # Prisma service
└── prisma/
    ├── schema.prisma
    └── migrations/
```

---

## Code Style Requirements

### TypeScript Configuration

**Frontend** (`tsconfig.json`):
```json
{
  "compilerOptions": {
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "noImplicitReturns": true,
    "noFallthroughCasesInSwitch": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true
  }
}
```

**Backend** (`tsconfig.json`):
```json
{
  "compilerOptions": {
    "strict": true,
    "strictNullChecks": true,
    "strictPropertyInitialization": false,
    "noImplicitAny": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true
  }
}
```

### ESLint Rules (Enforced)

```javascript
{
  rules: {
    // Complexity limits
    'complexity': ['error', { max: 10 }],
    'max-depth': ['error', 3],
    'max-lines-per-function': ['warn', { max: 50, skipBlankLines: true }],
    'max-params': ['error', 3],
    'max-lines': ['warn', { max: 300 }],
    
    // TypeScript
    '@typescript-eslint/no-inferrable-types': 'error',
    '@typescript-eslint/no-explicit-any': 'error',
    '@typescript-eslint/no-unused-vars': 'error',
    '@typescript-eslint/explicit-function-return-type': 'off',
    
    // Code quality
    'no-console': ['warn', { allow: ['warn', 'error'] }],
    'prefer-const': 'error',
    'no-var': 'error',
    'eqeqeq': ['error', 'always'],
  }
}
```

### Naming Conventions

| Element | Convention | Example |
|---------|------------|---------|
| Files (components) | PascalCase | `CFECalculator.tsx` |
| Files (utilities) | camelCase | `formatCurrency.ts` |
| Files (hooks) | camelCase with `use` | `useCFECalculation.ts` |
| Components | PascalCase | `DashboardHeader` |
| Functions | camelCase | `calculateCFE` |
| Variables | camelCase | `userEmail` |
| Constants | SCREAMING_SNAKE | `MAX_RETRY_COUNT` |
| Types/Interfaces | PascalCase | `CFEDeclaration` |
| Enums | PascalCase | `DeclarationStatus` |
| Database tables | snake_case | `cfe_declarations` |
| API endpoints | kebab-case | `/api/cfe-declarations` |

---

## Anti-AI Patterns (NEVER DO)

### ❌ Over-commenting

```typescript
// BAD: AI-style comments
// This function calculates the CFE amount
// It takes a commune code and revenue as parameters
// and returns the calculated CFE amount as a number
function calculateCFE(communeCode: string, revenue: number): number {
  // Get the commune rate from the database
  const rate = getCommuneRate(communeCode);
  // Multiply the revenue by the rate
  const amount = revenue * rate;
  // Return the calculated amount
  return amount;
}

// GOOD: No unnecessary comments
function calculateCFE(communeCode: string, revenue: number) {
  const rate = getCommuneRate(communeCode);
  return revenue * rate;
}
```

### ❌ Excessive Type Annotations

```typescript
// BAD: Redundant types that TypeScript infers
const userName: string = "Jean";
const userAge: number = 25;
const isActive: boolean = true;
const users: User[] = await fetchUsers();

// GOOD: Trust inference
const userName = "Jean";
const userAge = 25;
const isActive = true;
const users = await fetchUsers();
```

### ❌ Paranoid Null Checks

```typescript
// BAD: Unnecessary runtime checks when TypeScript guarantees types
function processUser(user: User) {
  if (user === null || user === undefined) {
    throw new Error('User is required');
  }
  if (typeof user.email !== 'string') {
    throw new Error('Email must be a string');
  }
  return user.email.toLowerCase();
}

// GOOD: Trust the type system
function processUser(user: User) {
  return user.email.toLowerCase();
}
```

### ❌ Over-Abstraction

```typescript
// BAD: Interface for a single implementation
interface IUserRepository {
  findById(id: string): Promise<User | null>;
}

interface IUserService {
  getUser(id: string): Promise<User | null>;
}

class UserRepository implements IUserRepository { ... }
class UserService implements IUserService { ... }

// GOOD: Direct implementation (add interface when needed)
class UserRepository {
  findById(id: string) {
    return prisma.user.findUnique({ where: { id } });
  }
}
```

### ❌ Verbose Variable Names

```typescript
// BAD: Names that read like documentation
const currentUserAccountInformation = await fetchUser();
const listOfAllAvailableCommunes = await getCommunes();
const isUserCurrentlyAuthenticatedAndActive = checkAuth();

// GOOD: Concise but clear
const user = await fetchUser();
const communes = await getCommunes();
const isAuthenticated = checkAuth();
```

### ❌ Template JSDoc

```typescript
// BAD: JSDoc that repeats type information
/**
 * Calculate CFE amount
 * @param {string} communeCode - The commune code
 * @param {number} revenue - The revenue amount
 * @returns {number} The calculated CFE amount
 */
function calculateCFE(communeCode: string, revenue: number): number

// GOOD: JSDoc only for non-obvious business logic
/** CFE = revenue × commune rate (varies €237-€7,349 by commune) */
function calculateCFE(communeCode: string, revenue: number)
```

---

## Human Patterns (ALWAYS DO)

### ✅ Early Returns

```typescript
// GOOD: Flat control flow
function validateDeclaration(data: DeclarationInput) {
  if (!data.revenue) return { error: 'Revenue required' };
  if (data.revenue < 0) return { error: 'Revenue must be positive' };
  if (!data.period) return { error: 'Period required' };
  
  return { valid: true, data };
}
```

### ✅ Trust TypeScript Inference

```typescript
// GOOD: Annotate function signatures, trust the rest
function formatCurrency(amount: number, locale = 'fr-FR'): string {
  const formatter = new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: 'EUR',
  });
  return formatter.format(amount);
}
```

### ✅ Object Parameters for Multiple Arguments

```typescript
// GOOD: Named parameters with defaults
function createNotification({
  userId,
  type,
  message,
  scheduledFor = new Date(),
}: CreateNotificationParams) {
  // implementation
}

// Usage is self-documenting
createNotification({
  userId: user.id,
  type: 'deadline',
  message: 'CFE payment due in 7 days',
});
```

### ✅ Meaningful Comments (Why, Not What)

```typescript
// GOOD: Explains business rule, not code
function calculateACREReduction(baseAmount: number, creationDate: Date) {
  // ACRE provides 50% reduction for 12 months from business creation
  // Must be explicitly requested since January 2026 reform
  const monthsSinceCreation = differenceInMonths(new Date(), creationDate);
  if (monthsSinceCreation > 12) return baseAmount;
  return baseAmount * 0.5;
}
```

### ✅ Delete Unused Code Immediately

Never leave commented-out code, unused imports, or dead code paths. If you're not using it now, delete it. Git has history.

---

## Component Patterns

### Server vs Client Components

**Default to Server Components.** Only use `'use client'` when you need:
- Event handlers (onClick, onChange)
- useState, useEffect, useRef
- Browser APIs (localStorage, window)
- Custom hooks that use client features

```typescript
// Server Component (default) - fetches data
async function CFEDashboard() {
  const deadlines = await fetchDeadlines();
  
  return (
    <div>
      <h1>Vos échéances CFE</h1>
      <DeadlineList deadlines={deadlines} />
      <CFECalculator /> {/* Client Component for interactivity */}
    </div>
  );
}

// Client Component - handles interaction
'use client';

function CFECalculator() {
  const [revenue, setRevenue] = useState('');
  const { data: result } = useCFECalculation(revenue);
  
  return (
    <form>
      <Input 
        value={revenue}
        onChange={(e) => setRevenue(e.target.value)}
      />
      {result && <p>CFE estimée : {formatCurrency(result.amount)}</p>}
    </form>
  );
}
```

### Form Handling Pattern

```typescript
'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { declarationSchema, type DeclarationInput } from '@/lib/validations';

export function DeclarationForm() {
  const form = useForm<DeclarationInput>({
    resolver: zodResolver(declarationSchema),
    defaultValues: { revenue: '', period: '' },
  });

  const mutation = useCreateDeclaration();

  function onSubmit(data: DeclarationInput) {
    mutation.mutate(data);
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)}>
        <FormField
          control={form.control}
          name="revenue"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Chiffre d'affaires</FormLabel>
              <FormControl>
                <Input {...field} type="number" />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" disabled={mutation.isPending}>
          {mutation.isPending ? 'Envoi...' : 'Déclarer'}
        </Button>
      </form>
    </Form>
  );
}
```

### Query Hook Pattern

```typescript
// hooks/queries/useCFEDeadlines.ts
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';

export function useCFEDeadlines(year: number) {
  return useQuery({
    queryKey: ['cfe-deadlines', year],
    queryFn: () => api.get<CFEDeadline[]>(`/cfe/deadlines/${year}`),
    staleTime: 1000 * 60 * 60, // 1 hour
  });
}
```

---

## API Conventions

### Endpoint Naming

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/users/me` | Get current user |
| PATCH | `/users/me` | Update current user |
| GET | `/cfe/deadlines` | List CFE deadlines |
| GET | `/cfe/deadlines/:id` | Get specific deadline |
| POST | `/cfe/calculate` | Calculate CFE amount |
| GET | `/declarations` | List declarations |
| POST | `/declarations` | Create declaration |
| PATCH | `/declarations/:id` | Update declaration |
| DELETE | `/declarations/:id` | Delete declaration |

### Request/Response Format

```typescript
// Success response
{
  "data": { ... },
  "meta": {
    "page": 1,
    "perPage": 20,
    "total": 100
  }
}

// Error response
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Le chiffre d'affaires est requis",
    "details": [
      { "field": "revenue", "message": "Ce champ est requis" }
    ]
  }
}
```

### DTO Pattern (Backend)

```typescript
// dto/create-declaration.dto.ts
import { IsNumber, IsString, IsDateString, Min } from 'class-validator';

export class CreateDeclarationDto {
  @IsNumber()
  @Min(0)
  revenue: number;

  @IsString()
  period: string;

  @IsDateString()
  declaredAt: string;
}
```

---

## Security Requirements

### Authentication Flow

1. **Magic Link**: Generate 256-bit token, hash before storage, 15-min expiry
2. **Google OAuth**: Standard OIDC flow, verify email domain
3. **Sessions**: Server-side with httpOnly cookies, 24h expiry

### CSRF Protection

All state-changing requests (POST, PUT, PATCH, DELETE) must include CSRF token:
```typescript
// Cookie: csrf-token=xxx (httpOnly: false for JS access)
// Header: X-CSRF-Token: xxx
```

### Input Validation

**Always validate on both frontend AND backend.** Use Zod schemas that are shared:
```typescript
// shared/validations/declaration.ts
export const declarationSchema = z.object({
  revenue: z.number().min(0).max(10_000_000),
  period: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/),
});
```

### Rate Limiting

| Endpoint | Limit | Window |
|----------|-------|--------|
| `/auth/*` | 5 | 15 minutes |
| `/api/*` (authenticated) | 100 | 1 minute |
| `/api/*` (anonymous) | 20 | 1 minute |

---

## French Localization

### Number Formatting

```typescript
// ALWAYS use Intl for French numbers
function formatNumber(n: number) {
  return new Intl.NumberFormat('fr-FR').format(n);
}
// 1234567 → "1 234 567"

function formatCurrency(n: number) {
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'EUR',
  }).format(n);
}
// 1234.56 → "1 234,56 €"
```

### Date Formatting

```typescript
// French date format: DD/MM/YYYY
function formatDate(date: Date) {
  return new Intl.DateTimeFormat('fr-FR').format(date);
}
// → "15/01/2026"

// Long format with day name
function formatDateLong(date: Date) {
  return new Intl.DateTimeFormat('fr-FR', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(date);
}
// → "mercredi 15 janvier 2026"
```

### Translation Keys

Keep translations flat and use the feature as namespace:
```json
{
  "dashboard.title": "Tableau de bord",
  "dashboard.welcome": "Bienvenue, {name}",
  "cfe.calculator.title": "Calculateur CFE",
  "cfe.calculator.revenue": "Chiffre d'affaires",
  "cfe.calculator.result": "CFE estimée : {amount}",
  "common.submit": "Envoyer",
  "common.cancel": "Annuler",
  "errors.required": "Ce champ est requis",
  "errors.invalidEmail": "Adresse email invalide"
}
```

---

## Testing Expectations

### Unit Tests

- Coverage target: 80% for business logic
- Test files: `*.test.ts` or `*.spec.ts` next to source
- Focus on: Calculations, validations, transformations

### Integration Tests

- Test API endpoints with real database (Neon branch)
- Test auth flows end-to-end
- Focus on: Happy paths + edge cases

### E2E Tests (Playwright)

- Critical user journeys only
- Focus on: Sign up, log in, create declaration, view dashboard

---

## Git Conventions

### Branch Naming

- `feat/cfe-calculator` - New feature
- `fix/login-redirect` - Bug fix
- `refactor/user-service` - Code refactoring
- `docs/api-endpoints` - Documentation

### Commit Messages

Follow Conventional Commits:
```
feat(cfe): add commune-based calculation
fix(auth): resolve magic link expiration
refactor(api): simplify error handling
docs: update README with setup instructions
```

### PR Requirements

1. Passes all CI checks (lint, typecheck, test)
2. No decrease in test coverage
3. Self-reviewed before requesting review
4. Clear description of changes

---

## Quick Reference

### Create a New Feature

1. Create feature branch: `git checkout -b feat/feature-name`
2. Add backend module: `nest g module modules/feature-name`
3. Add frontend route: `app/[locale]/(dashboard)/feature-name/page.tsx`
4. Add translations: `messages/fr.json` and `messages/en.json`
5. Write tests alongside code
6. Create PR with clear description

### Common Commands

```bash
# Frontend
pnpm dev          # Start dev server
pnpm build        # Production build
pnpm lint         # Run ESLint
pnpm typecheck    # Run TypeScript check

# Backend
pnpm start:dev    # Start with hot reload
pnpm build        # Production build
pnpm test         # Run unit tests
pnpm test:e2e     # Run E2E tests

# Database
pnpm prisma:generate  # Generate Prisma client
pnpm prisma:migrate   # Run migrations
pnpm prisma:studio    # Open Prisma Studio
```