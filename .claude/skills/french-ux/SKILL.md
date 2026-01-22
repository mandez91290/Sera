---
name: french-ux
description: French user experience including number/currency/date formatting (fr-FR), typography rules, form design conventions, error messages in French, accessibility (WCAG 2.1 AA), and mobile-first responsive design
---

# French UX & Localization Skills

> French formatting, UI conventions, and accessibility

## Core Principle

**French users expect French conventions.** Dates, numbers, currency, and text must follow French standards. When in doubt, check how French government websites (service-public.fr) handle it.

---

## Number Formatting

### French Number Conventions

| Type | French Format | Example |
|------|---------------|---------|
| Thousands | Space separator | 1 234 567 |
| Decimals | Comma | 1 234,56 |
| Percentage | Space before % | 25 % |
| Phone | Groups of 2 | 01 23 45 67 89 |
| SIRET | Groups of 3/3/3/5 | 123 456 789 12345 |

### Implementation

```typescript
// lib/formatters/number.ts

export function formatNumber(n: number, options?: Intl.NumberFormatOptions) {
  return new Intl.NumberFormat('fr-FR', options).format(n);
}

export function formatCurrency(n: number) {
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'EUR',
  }).format(n);
}

export function formatPercent(n: number) {
  return new Intl.NumberFormat('fr-FR', {
    style: 'percent',
    maximumFractionDigits: 2,
  }).format(n / 100);
}

export function formatPhone(phone: string) {
  // Remove all non-digits
  const digits = phone.replace(/\D/g, '');
  
  // Format as 06 12 34 56 78
  if (digits.length === 10) {
    return digits.match(/.{2}/g)?.join(' ') || phone;
  }
  
  // International format: +33 6 12 34 56 78
  if (digits.length === 11 && digits.startsWith('33')) {
    const national = digits.slice(2);
    const formatted = national.match(/.{2}/g)?.join(' ');
    return `+33 ${formatted}`;
  }
  
  return phone;
}

export function formatSIRET(siret: string) {
  const digits = siret.replace(/\D/g, '');
  if (digits.length !== 14) return siret;
  
  // Format: 123 456 789 12345
  return `${digits.slice(0, 3)} ${digits.slice(3, 6)} ${digits.slice(6, 9)} ${digits.slice(9)}`;
}
```

### Input Masks

For numeric inputs, allow French conventions:

```typescript
// components/forms/CurrencyInput.tsx
'use client';

import { useState } from 'react';
import { Input } from '@/components/ui/input';

interface CurrencyInputProps {
  value: number | undefined;
  onChange: (value: number | undefined) => void;
  placeholder?: string;
}

export function CurrencyInput({ value, onChange, placeholder }: CurrencyInputProps) {
  const [displayValue, setDisplayValue] = useState(
    value !== undefined ? formatForDisplay(value) : ''
  );

  function formatForDisplay(n: number) {
    return new Intl.NumberFormat('fr-FR', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }).format(n);
  }

  function parseFromDisplay(str: string): number | undefined {
    // Replace French conventions with standard format
    const normalized = str
      .replace(/\s/g, '')      // Remove spaces (thousand separators)
      .replace(',', '.');      // Replace comma with dot
    
    const parsed = parseFloat(normalized);
    return isNaN(parsed) ? undefined : parsed;
  }

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const raw = e.target.value;
    setDisplayValue(raw);
    onChange(parseFromDisplay(raw));
  }

  function handleBlur() {
    if (value !== undefined) {
      setDisplayValue(formatForDisplay(value));
    }
  }

  return (
    <div className="relative">
      <Input
        type="text"
        inputMode="decimal"
        value={displayValue}
        onChange={handleChange}
        onBlur={handleBlur}
        placeholder={placeholder}
        className="pr-8"
      />
      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
        €
      </span>
    </div>
  );
}
```

---

## Date Formatting

### French Date Conventions

| Type | Format | Example |
|------|--------|---------|
| Numeric | DD/MM/YYYY | 15/01/2026 |
| Short | D MMM YYYY | 15 janv. 2026 |
| Long | D MMMM YYYY | 15 janvier 2026 |
| Full | EEEE D MMMM YYYY | mercredi 15 janvier 2026 |
| Time | HH:mm | 14:30 |
| DateTime | D MMM à HH:mm | 15 janv. à 14:30 |

Note: Days and months are **lowercase** in French.

### Implementation

```typescript
// lib/formatters/date.ts

export function formatDate(
  date: Date | string,
  style: 'numeric' | 'short' | 'long' | 'full' = 'short'
) {
  const d = typeof date === 'string' ? new Date(date) : date;
  
  const options: Intl.DateTimeFormatOptions = {
    numeric: { day: '2-digit', month: '2-digit', year: 'numeric' },
    short: { day: 'numeric', month: 'short', year: 'numeric' },
    long: { day: 'numeric', month: 'long', year: 'numeric' },
    full: { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' },
  }[style];
  
  return new Intl.DateTimeFormat('fr-FR', options).format(d);
}

export function formatTime(date: Date | string) {
  const d = typeof date === 'string' ? new Date(date) : date;
  return new Intl.DateTimeFormat('fr-FR', {
    hour: '2-digit',
    minute: '2-digit',
  }).format(d);
}

export function formatDateTime(date: Date | string) {
  const d = typeof date === 'string' ? new Date(date) : date;
  const dateStr = formatDate(d, 'short');
  const timeStr = formatTime(d);
  return `${dateStr} à ${timeStr}`;
}

export function formatRelative(date: Date | string) {
  const d = typeof date === 'string' ? new Date(date) : date;
  const now = new Date();
  const diff = now.getTime() - d.getTime();
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  
  if (days === 0) return "Aujourd'hui";
  if (days === 1) return 'Hier';
  if (days < 7) return `Il y a ${days} jours`;
  if (days < 30) return `Il y a ${Math.floor(days / 7)} semaines`;
  
  return formatDate(d, 'short');
}
```

### Date Picker Localization

Use date-fns locales with React Day Picker:

```typescript
// components/forms/DatePicker.tsx
'use client';

import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';

export function DatePicker({ value, onChange }: DatePickerProps) {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline">
          {value ? format(value, 'PPP', { locale: fr }) : 'Sélectionner une date'}
        </Button>
      </PopoverTrigger>
      <PopoverContent>
        <Calendar
          mode="single"
          selected={value}
          onSelect={onChange}
          locale={fr}
          weekStartsOn={1} // Monday
        />
      </PopoverContent>
    </Popover>
  );
}
```

---

## Text and Typography

### French Typography Rules

1. **Non-breaking spaces before punctuation**: `?`, `!`, `:`, `;`, `»`, `%`
2. **Non-breaking spaces after**: `«`
3. **Guillemets** for quotes: « texte » (not "texte")
4. **Lowercase** for days, months: lundi, janvier
5. **Title case** for proper nouns only

### Implementation

```typescript
// lib/formatters/text.ts

export function formatFrenchText(text: string) {
  return text
    // Add non-breaking space before double punctuation
    .replace(/\s([?!:;»%])/g, '\u00A0$1')
    // Add non-breaking space after «
    .replace(/«\s/g, '«\u00A0')
    // Convert straight quotes to guillemets
    .replace(/"([^"]+)"/g, '« $1 »');
}
```

### Translation Keys Style

```json
{
  "common.save": "Enregistrer",
  "common.cancel": "Annuler",
  "common.delete": "Supprimer",
  "common.edit": "Modifier",
  "common.loading": "Chargement...",
  "common.error": "Une erreur est survenue",
  
  "auth.login": "Connexion",
  "auth.logout": "Déconnexion",
  "auth.email": "Adresse email",
  "auth.magicLink.sent": "Un lien de connexion vous a été envoyé par email",
  
  "dashboard.title": "Tableau de bord",
  "dashboard.welcome": "Bienvenue, {name}",
  
  "cfe.title": "Ma CFE",
  "cfe.calculator.title": "Calculer ma CFE",
  "cfe.calculator.commune": "Commune",
  "cfe.calculator.revenue": "Chiffre d'affaires annuel",
  "cfe.calculator.result": "CFE estimée : {amount}",
  
  "errors.required": "Ce champ est requis",
  "errors.email": "Adresse email invalide",
  "errors.min": "La valeur minimum est {min}",
  "errors.max": "La valeur maximum est {max}"
}
```

---

## Form Design

### French Form Conventions

1. **Labels above inputs** (not inline)
2. **Required fields marked** with asterisk or "(obligatoire)"
3. **Optional fields marked** with "(facultatif)"
4. **Error messages below field** in red
5. **Help text below label** in muted color
6. **Submit button** on the right or full-width on mobile

### Form Field Pattern

```tsx
// components/forms/FormField.tsx
<FormField
  control={form.control}
  name="email"
  render={({ field }) => (
    <FormItem>
      <FormLabel>
        Adresse email <span className="text-destructive">*</span>
      </FormLabel>
      <FormDescription>
        Nous vous enverrons un lien de connexion
      </FormDescription>
      <FormControl>
        <Input
          type="email"
          placeholder="jean.dupont@exemple.fr"
          {...field}
        />
      </FormControl>
      <FormMessage />
    </FormItem>
  )}
/>
```

### Button Labels

Use action verbs in infinitive form:

| Action | French Label |
|--------|-------------|
| Submit | Envoyer / Enregistrer |
| Save | Enregistrer |
| Delete | Supprimer |
| Cancel | Annuler |
| Next | Suivant |
| Previous | Précédent |
| Confirm | Confirmer |
| Create | Créer |
| Update | Mettre à jour |
| Search | Rechercher |

---

## Error Messages

### Error Message Style

- **Be specific**: Not "Erreur" but "Le chiffre d'affaires est requis"
- **Be helpful**: Suggest how to fix
- **Be polite**: No blame, no technical jargon
- **Be consistent**: Same tone throughout

### Common Error Messages

```json
{
  "errors.required": "Ce champ est requis",
  "errors.email.invalid": "Veuillez entrer une adresse email valide",
  "errors.email.taken": "Cette adresse email est déjà utilisée",
  "errors.password.tooShort": "Le mot de passe doit contenir au moins {min} caractères",
  "errors.number.positive": "Ce nombre doit être positif",
  "errors.number.max": "La valeur ne peut pas dépasser {max}",
  "errors.date.past": "La date ne peut pas être dans le passé",
  "errors.date.future": "La date ne peut pas être dans le futur",
  "errors.file.tooLarge": "Le fichier ne doit pas dépasser {max}",
  "errors.file.wrongType": "Seuls les fichiers {types} sont acceptés",
  "errors.network": "Problème de connexion. Veuillez réessayer.",
  "errors.server": "Une erreur est survenue. Nos équipes ont été prévenues.",
  "errors.notFound": "Cette page n'existe pas",
  "errors.unauthorized": "Veuillez vous connecter pour accéder à cette page"
}
```

---

## Accessibility (A11y)

### WCAG 2.1 AA Requirements

| Requirement | Implementation |
|-------------|----------------|
| Color contrast | 4.5:1 for text, 3:1 for large text |
| Focus indicators | Visible focus ring (Tailwind: `focus-visible:ring-2`) |
| Keyboard navigation | All interactive elements reachable |
| Screen reader | Proper ARIA labels, semantic HTML |
| Text resize | Layout works at 200% zoom |
| Motion | Respect `prefers-reduced-motion` |

### French-Specific A11y

```tsx
// Skip link in French
<a href="#main-content" className="sr-only focus:not-sr-only">
  Aller au contenu principal
</a>

// ARIA labels in French
<button aria-label="Fermer la fenêtre">
  <X className="h-4 w-4" />
</button>

// Form error announcement
<div role="alert" aria-live="polite">
  {error && <p className="text-destructive">{error}</p>}
</div>

// Loading state announcement
<div aria-live="polite" aria-busy={isLoading}>
  {isLoading ? 'Chargement en cours...' : content}
</div>
```

### Screen Reader Text

```typescript
// Provide context for screen readers
<span className="sr-only">
  Chiffre d'affaires pour la période janvier 2026 :
</span>
<span>15 234,56 €</span>
```

---

## Responsive Design

### Breakpoints

| Breakpoint | Width | Typical Device |
|------------|-------|----------------|
| Default | < 640px | Mobile phones |
| `sm` | ≥ 640px | Large phones |
| `md` | ≥ 768px | Tablets |
| `lg` | ≥ 1024px | Laptops |
| `xl` | ≥ 1280px | Desktops |
| `2xl` | ≥ 1536px | Large desktops |

### Mobile-First Approach

```tsx
// Start with mobile, add larger breakpoints
<div className="
  px-4          // Mobile: 16px padding
  sm:px-6       // ≥640px: 24px padding
  lg:px-8       // ≥1024px: 32px padding
">
  <div className="
    grid
    grid-cols-1     // Mobile: single column
    md:grid-cols-2  // Tablet: two columns
    lg:grid-cols-3  // Desktop: three columns
    gap-4
  ">
    {/* cards */}
  </div>
</div>
```

### Touch Targets

Minimum touch target size: **44×44 pixels** (WCAG 2.5.5)

```tsx
// Good: Large enough touch target
<Button className="min-h-11 min-w-11 p-3">
  <Plus className="h-5 w-5" />
</Button>

// Bad: Too small
<button className="p-1">
  <Plus className="h-4 w-4" />
</button>
```

---

## Dark Mode

### Implementation

```tsx
// app/[locale]/layout.tsx
import { ThemeProvider } from '@/components/theme-provider';

export default function RootLayout({ children }) {
  return (
    <html suppressHydrationWarning>
      <body>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
```

### Theme Toggle

```tsx
// components/ThemeToggle.tsx
'use client';

import { useTheme } from 'next-themes';
import { Moon, Sun } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
      aria-label={theme === 'dark' ? 'Activer le mode clair' : 'Activer le mode sombre'}
    >
      <Sun className="h-5 w-5 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
      <Moon className="absolute h-5 w-5 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
    </Button>
  );
}
```