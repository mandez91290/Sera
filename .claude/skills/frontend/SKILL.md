---
name: frontend
description: Frontend development for Next.js 15 App Router, React Server Components, shadcn/ui, TanStack Query, Zustand, forms with React Hook Form + Zod, and French-first responsive design
---

# Frontend Development Skills

> Next.js 15 + App Router + shadcn/ui + TanStack Query + Zustand

## Core Principles

1. **Server Components by default** - Only use `'use client'` when necessary
2. **Composition over inheritance** - Build UIs from small, composable pieces
3. **Mobile-first responsive** - Start with mobile styles, add breakpoints up
4. **Progressive enhancement** - Core functionality works without JS

---

## Next.js 15 App Router

### Route Structure

```
app/
├── [locale]/
│   ├── layout.tsx          # Root layout (providers, fonts)
│   ├── page.tsx            # Landing page
│   ├── (public)/           # Route group for public pages
│   │   ├── pricing/
│   │   └── about/
│   ├── (auth)/             # Route group for auth pages
│   │   ├── login/
│   │   └── register/
│   └── (dashboard)/        # Route group for protected pages
│       ├── layout.tsx      # Dashboard shell
│       └── page.tsx        # Dashboard home
```

### Page Component Pattern

```typescript
// Server Component page (default)
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Tableau de bord',
  description: 'Gérez vos déclarations CFE',
};

export default async function DashboardPage() {
  const data = await fetchData(); // Server-side data fetching
  
  return (
    <main>
      <h1>Tableau de bord</h1>
      <DashboardContent data={data} />
    </main>
  );
}
```

### Dynamic Metadata

```typescript
type Props = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const declaration = await fetchDeclaration(id);
  
  return {
    title: `Déclaration ${declaration.period}`,
    description: `Détails de votre déclaration pour ${declaration.period}`,
  };
}
```

### Loading States

```typescript
// app/[locale]/(dashboard)/declarations/loading.tsx
import { Skeleton } from '@/components/ui/skeleton';

export default function Loading() {
  return (
    <div className="space-y-4">
      <Skeleton className="h-8 w-48" />
      <Skeleton className="h-64 w-full" />
    </div>
  );
}
```

### Error Boundaries

```typescript
// app/[locale]/(dashboard)/declarations/error.tsx
'use client';

import { Button } from '@/components/ui/button';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex flex-col items-center gap-4 py-12">
      <h2 className="text-lg font-semibold">Une erreur est survenue</h2>
      <p className="text-muted-foreground">
        Impossible de charger vos déclarations.
      </p>
      <Button onClick={reset}>Réessayer</Button>
    </div>
  );
}
```

---

## Component Architecture

### File Organization

```
components/
├── ui/                     # shadcn/ui primitives (DO NOT MODIFY)
│   ├── button.tsx
│   ├── input.tsx
│   └── ...
├── layout/                 # Layout components
│   ├── Header.tsx
│   ├── Sidebar.tsx
│   ├── Footer.tsx
│   └── Shell.tsx
├── forms/                  # Form components
│   ├── CFECalculatorForm.tsx
│   ├── DeclarationForm.tsx
│   └── SettingsForm.tsx
├── features/               # Feature-specific components
│   ├── cfe/
│   │   ├── CFECalculator.tsx
│   │   ├── CFEResult.tsx
│   │   └── CommuneSelector.tsx
│   ├── calendar/
│   │   ├── DeadlineList.tsx
│   │   └── DeadlineCard.tsx
│   └── dashboard/
│       ├── MetricsGrid.tsx
│       └── RecentActivity.tsx
└── shared/                 # Truly shared components
    ├── LoadingSpinner.tsx
    ├── EmptyState.tsx
    └── ErrorMessage.tsx
```

### Component Template

```typescript
// components/features/cfe/CFECalculator.tsx
'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cfeCalculationSchema } from '@/lib/validations';
import { useCFECalculation } from '@/hooks/mutations/useCFECalculation';
import { CommuneSelector } from './CommuneSelector';
import { CFEResult } from './CFEResult';

type FormValues = {
  communeCode: string;
  revenue: number;
};

export function CFECalculator() {
  const form = useForm<FormValues>({
    resolver: zodResolver(cfeCalculationSchema),
  });

  const mutation = useCFECalculation();

  function onSubmit(data: FormValues) {
    mutation.mutate(data);
  }

  return (
    <div className="space-y-6">
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <CommuneSelector
          value={form.watch('communeCode')}
          onChange={(code) => form.setValue('communeCode', code)}
        />
        
        <Input
          type="number"
          placeholder="Chiffre d'affaires annuel"
          {...form.register('revenue', { valueAsNumber: true })}
        />
        
        <Button type="submit" disabled={mutation.isPending}>
          {mutation.isPending ? 'Calcul...' : 'Calculer ma CFE'}
        </Button>
      </form>

      {mutation.data && <CFEResult result={mutation.data} />}
    </div>
  );
}
```

---

## State Management

### TanStack Query for Server State

```typescript
// hooks/queries/useDeclarations.ts
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import type { Declaration, CreateDeclarationInput } from '@/types';

export function useDeclarations() {
  return useQuery({
    queryKey: ['declarations'],
    queryFn: () => api.get<Declaration[]>('/declarations'),
  });
}

export function useDeclaration(id: string) {
  return useQuery({
    queryKey: ['declarations', id],
    queryFn: () => api.get<Declaration>(`/declarations/${id}`),
    enabled: Boolean(id),
  });
}

export function useCreateDeclaration() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateDeclarationInput) =>
      api.post<Declaration>('/declarations', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['declarations'] });
    },
  });
}
```

### Zustand for Client State

```typescript
// stores/ui.ts
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

type UIState = {
  sidebarOpen: boolean;
  toggleSidebar: () => void;
  theme: 'light' | 'dark' | 'system';
  setTheme: (theme: 'light' | 'dark' | 'system') => void;
};

export const useUIStore = create<UIState>()(
  persist(
    (set) => ({
      sidebarOpen: true,
      toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
      theme: 'system',
      setTheme: (theme) => set({ theme }),
    }),
    { name: 'sera-ui' }
  )
);
```

---

## Form Handling

### Zod Schema

```typescript
// lib/validations/declaration.ts
import { z } from 'zod';

export const declarationSchema = z.object({
  revenue: z
    .number({ required_error: 'Le chiffre d\'affaires est requis' })
    .min(0, 'Le montant doit être positif')
    .max(10_000_000, 'Le montant semble incorrect'),
  period: z
    .string()
    .regex(/^\d{4}-(0[1-9]|1[0-2])$/, 'Format attendu : AAAA-MM'),
  notes: z.string().max(500).optional(),
});

export type DeclarationInput = z.infer<typeof declarationSchema>;
```

### Form Component with shadcn/ui

```typescript
'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { declarationSchema, type DeclarationInput } from '@/lib/validations';
import { useCreateDeclaration } from '@/hooks/mutations/useCreateDeclaration';

export function DeclarationForm() {
  const form = useForm<DeclarationInput>({
    resolver: zodResolver(declarationSchema),
    defaultValues: {
      revenue: undefined,
      period: '',
      notes: '',
    },
  });

  const mutation = useCreateDeclaration();

  function onSubmit(data: DeclarationInput) {
    mutation.mutate(data, {
      onSuccess: () => {
        form.reset();
      },
    });
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="revenue"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Chiffre d'affaires</FormLabel>
              <FormControl>
                <Input
                  type="number"
                  placeholder="0"
                  {...field}
                  onChange={(e) => field.onChange(e.target.valueAsNumber)}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="period"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Période</FormLabel>
              <FormControl>
                <Input placeholder="2026-01" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <Button type="submit" disabled={mutation.isPending}>
          {mutation.isPending ? 'Envoi en cours...' : 'Enregistrer'}
        </Button>
      </form>
    </Form>
  );
}
```

---

## Styling with Tailwind

### Design Tokens

```css
/* styles/globals.css */
@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  :root {
    --background: 0 0% 100%;
    --foreground: 222.2 84% 4.9%;
    --primary: 221.2 83.2% 53.3%;
    --primary-foreground: 210 40% 98%;
    --secondary: 210 40% 96.1%;
    --secondary-foreground: 222.2 47.4% 11.2%;
    --muted: 210 40% 96.1%;
    --muted-foreground: 215.4 16.3% 46.9%;
    --accent: 210 40% 96.1%;
    --accent-foreground: 222.2 47.4% 11.2%;
    --destructive: 0 84.2% 60.2%;
    --destructive-foreground: 210 40% 98%;
    --border: 214.3 31.8% 91.4%;
    --input: 214.3 31.8% 91.4%;
    --ring: 221.2 83.2% 53.3%;
    --radius: 0.5rem;
  }

  .dark {
    --background: 222.2 84% 4.9%;
    --foreground: 210 40% 98%;
    /* ... dark mode values */
  }
}
```

### Responsive Patterns

```typescript
// Mobile-first: start small, add larger breakpoints
<div className="
  px-4                    // Mobile: 16px padding
  sm:px-6                 // ≥640px: 24px padding
  lg:px-8                 // ≥1024px: 32px padding
">
  <div className="
    grid
    grid-cols-1           // Mobile: single column
    md:grid-cols-2        // ≥768px: two columns
    lg:grid-cols-3        // ≥1024px: three columns
    gap-4
    md:gap-6
  ">
    {items.map((item) => (
      <Card key={item.id} />
    ))}
  </div>
</div>
```

### Common Patterns

```typescript
// Card with hover effect
<div className="rounded-lg border bg-card p-6 shadow-sm transition-shadow hover:shadow-md">

// Flexbox centering
<div className="flex min-h-screen items-center justify-center">

// Text truncation
<p className="truncate">

// Hide on mobile, show on desktop
<div className="hidden md:block">

// Show on mobile, hide on desktop
<div className="block md:hidden">
```

---

## Accessibility Requirements

### Minimum Standards

- All interactive elements must be keyboard accessible
- Color contrast ratio: 4.5:1 for normal text, 3:1 for large text
- Focus indicators must be visible
- Form errors must be announced to screen readers
- Images must have alt text (empty for decorative)

### ARIA Patterns

```typescript
// Loading state announcement
<div aria-live="polite" aria-busy={isLoading}>
  {isLoading ? 'Chargement...' : content}
</div>

// Error message association
<Input
  id="email"
  aria-describedby="email-error"
  aria-invalid={!!errors.email}
/>
{errors.email && (
  <p id="email-error" role="alert">
    {errors.email.message}
  </p>
)}

// Skip link
<a href="#main-content" className="sr-only focus:not-sr-only">
  Aller au contenu principal
</a>
```

---

## Performance Guidelines

### Image Optimization

```typescript
import Image from 'next/image';

// Hero image (LCP candidate)
<Image
  src="/hero.webp"
  alt="Simplifiez votre gestion fiscale"
  width={1200}
  height={600}
  priority // Load immediately for above-fold images
  className="rounded-lg"
/>

// Below-fold images
<Image
  src={`/avatars/${user.id}.jpg`}
  alt={user.name}
  width={48}
  height={48}
  loading="lazy" // Default, explicit for clarity
/>
```

### Bundle Size

- Use dynamic imports for heavy components:
```typescript
const Chart = dynamic(() => import('@/components/Chart'), {
  loading: () => <Skeleton className="h-64" />,
  ssr: false,
});
```

- Avoid importing entire libraries:
```typescript
// BAD
import { format, parse, differenceInDays } from 'date-fns';

// GOOD
import format from 'date-fns/format';
import parse from 'date-fns/parse';
```

### Core Web Vitals Targets

| Metric | Target | What it measures |
|--------|--------|------------------|
| LCP | < 2.5s | Largest Contentful Paint |
| FID | < 100ms | First Input Delay |
| CLS | < 0.1 | Cumulative Layout Shift |