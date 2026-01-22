# Code Quality Standards - Séra

This document outlines the code quality standards enforced in the Séra project.

## Automated Quality Checks

### Run All Checks
```bash
pnpm quality
```

This runs:
- ✅ TypeScript type checking
- ✅ ESLint linting
- ✅ Prettier formatting check

### Fix Issues Automatically
```bash
pnpm quality:fix
```

This runs:
- ✅ ESLint auto-fix
- ✅ Prettier auto-format

---

## TypeScript Configuration

### Strict Mode Rules (Enforced)

| Rule | Purpose |
|------|---------|
| `strict: true` | Enables all strict type-checking options |
| `noUncheckedIndexedAccess` | Prevents accessing array/object properties without checking |
| `noImplicitReturns` | Ensures all code paths return a value |
| `noFallthroughCasesInSwitch` | Prevents fallthrough in switch statements |
| `noUnusedLocals` | Flags unused local variables |
| `noUnusedParameters` | Flags unused function parameters |
| `exactOptionalPropertyTypes` | Enforces exact optional property types |
| `noImplicitOverride` | Requires explicit override keyword |
| `noPropertyAccessFromIndexSignature` | Requires bracket notation for index signature access |

### Good vs Bad Examples

#### ❌ Bad (Won't Compile)
```typescript
// Missing null check
const arr = [1, 2, 3];
const first = arr[10]; // Could be undefined!
console.log(first.toString()); // Runtime error!

// Unused variable
function calculateTax(amount: number, rate: number) {
  const unused = 10; // Error: unused variable
  return amount * rate;
}

// Implicit any
function process(data) { // Error: implicit any
  return data.value;
}
```

#### ✅ Good (Compiles)
```typescript
// Proper null check
const arr = [1, 2, 3];
const first = arr[10];
if (first !== undefined) {
  console.log(first.toString());
}

// All variables used
function calculateTax(amount: number, rate: number) {
  return amount * rate;
}

// Explicit types
function process(data: { value: number }) {
  return data.value;
}
```

---

## ESLint Rules

### Complexity Limits

| Metric | Limit | Level |
|--------|-------|-------|
| Cyclomatic complexity | 10 | Error |
| Max nesting depth | 3 | Error |
| Max function lines | 50 | Warning |
| Max function parameters | 3 | Error |
| Max file lines | 300 | Warning |

### Why These Limits?

**Cyclomatic Complexity ≤ 10**: Functions with complexity > 10 are hard to test and maintain.

**Nesting Depth ≤ 3**: Deep nesting makes code hard to read. Use early returns instead.

**Function Lines ≤ 50**: Long functions do too much. Break them into smaller pieces.

**Function Parameters ≤ 3**: Too many parameters indicate poor design. Use object parameters.

**File Lines ≤ 300**: Large files violate Single Responsibility Principle.

### Good vs Bad Examples

#### ❌ Bad: Deep Nesting
```typescript
function processOrder(order: Order) {
  if (order) {
    if (order.items.length > 0) {
      if (order.customer) {
        if (order.customer.isActive) {
          // Do something (depth 4!)
        }
      }
    }
  }
}
```

#### ✅ Good: Early Returns
```typescript
function processOrder(order: Order) {
  if (!order) return;
  if (order.items.length === 0) return;
  if (!order.customer) return;
  if (!order.customer.isActive) return;

  // Do something (depth 1)
}
```

#### ❌ Bad: Too Many Parameters
```typescript
function createUser(
  email: string,
  name: string,
  role: string,
  isActive: boolean,
  sendWelcome: boolean
) {
  // ...
}
```

#### ✅ Good: Object Parameter
```typescript
function createUser(params: {
  email: string;
  name: string;
  role?: string;
  isActive?: boolean;
  sendWelcome?: boolean;
}) {
  // ...
}
```

---

## Code Quality Rules

### Enforced Rules

| Rule | Description | Fix |
|------|-------------|-----|
| `no-console` | No console.log (use console.warn/error) | Remove or use logger |
| `prefer-const` | Use const for variables that don't change | Change let to const |
| `no-var` | Never use var | Use const or let |
| `eqeqeq` | Always use === instead of == | Replace == with === |
| `@typescript-eslint/no-explicit-any` | No any type | Use proper types |
| `@typescript-eslint/no-unused-vars` | No unused variables | Remove or use them |

---

## Prettier Configuration

### Settings
- **Single quotes**: `true`
- **Semicolons**: `true`
- **Trailing commas**: ES5 compatible
- **Print width**: 80 characters
- **Tab width**: 2 spaces

### Auto-format on Save

VSCode will automatically format your code when you save if you have the recommended extensions installed.

---

## Pre-commit Checklist

Before committing code, ensure:

1. ✅ `pnpm quality` passes with no errors
2. ✅ All new functions have clear names (no need for comments)
3. ✅ No commented-out code
4. ✅ No unused imports or variables
5. ✅ Functions are under 50 lines
6. ✅ Files are under 300 lines
7. ✅ All text uses i18n (no hardcoded French/English)
8. ✅ All currency/numbers use formatters

---

## Common Anti-Patterns to Avoid

### 1. Mounted State Anti-Pattern ❌
```typescript
// DON'T DO THIS
const [mounted, setMounted] = useState(false);
useEffect(() => setMounted(true), []);
if (!mounted) return null;
```

**Fix**: Make it a Server Component or use `suppressHydrationWarning`

### 2. Hardcoded Text ❌
```typescript
// DON'T DO THIS
<h1>Gérez votre fiscalité en toute sérénité</h1>
```

**Fix**: Use i18n
```typescript
const t = useTranslations('Landing.hero');
<h1>{t('title')}</h1>
```

### 3. Hardcoded Numbers ❌
```typescript
// DON'T DO THIS
<p>18 450,00 €</p>
```

**Fix**: Use formatters
```typescript
import { formatCurrency } from '@/lib/formatters';
<p>{formatCurrency(18450)}</p>
```

### 4. Over-commenting ❌
```typescript
// DON'T DO THIS
// This function calculates the CFE amount
// It takes a commune code and revenue
function calculateCFE(communeCode: string, revenue: number) {
  // Get the rate
  const rate = getRate(communeCode);
  // Return the calculation
  return revenue * rate;
}
```

**Fix**: Let the code speak
```typescript
function calculateCFE(communeCode: string, revenue: number) {
  const rate = getRate(communeCode);
  return revenue * rate;
}
```

### 5. Client Component Overuse ❌
```typescript
// DON'T DO THIS
'use client';

export default function Page() {
  return <div>Static content</div>;
}
```

**Fix**: Default to Server Components
```typescript
// Server Component (no 'use client')
export default function Page() {
  return <div>Static content</div>;
}
```

---

## VSCode Setup

### Required Extensions
1. ESLint (`dbaeumer.vscode-eslint`)
2. Prettier (`esbenp.prettier-vscode`)
3. Tailwind CSS IntelliSense (`bradlc.vscode-tailwindcss`)
4. i18n Ally (`lokalise.i18n-ally`)
5. Prisma (`Prisma.prisma`)

### Settings Applied

- ✅ Format on save
- ✅ Auto-fix ESLint on save
- ✅ Organize imports disabled (preserving manual order)
- ✅ Tailwind CSS autocomplete
- ✅ i18n translation preview

---

## Metrics and Goals

### Current Standards

| Metric | Target | Status |
|--------|--------|--------|
| TypeScript Strict Mode | ✅ Enabled | ✅ |
| ESLint Complexity Limit | ≤ 10 | ✅ |
| Max Function Lines | ≤ 50 | ✅ |
| Max Nesting Depth | ≤ 3 | ✅ |
| Max Parameters | ≤ 3 | ✅ |
| Test Coverage | 80% | 🚧 |

---

## Resources

- [CLAUDE.md](./CLAUDE.md) - Full development guidelines
- [Implementation.md](./Implementation.md) - Stack documentation
- [TypeScript Handbook](https://www.typescriptlang.org/docs/handbook/intro.html)
- [ESLint Rules](https://eslint.org/docs/latest/rules/)
- [Prettier Options](https://prettier.io/docs/en/options.html)
