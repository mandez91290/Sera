---
name: clean-code
description: Clean code principles including Domain-Driven Design (DDD), SOLID principles, YAGNI, KISS, DRY, avoiding AI patterns, simplicity over cleverness, and writing maintainable TypeScript
---

# Clean Code Principles

> DDD, SOLID, YAGNI, KISS, DRY applied to TypeScript

## Philosophy

Good code is not clever code. Good code is code that:
- Can be understood by a junior developer in 5 minutes
- Can be modified safely without breaking unrelated features
- Reveals intent through structure and naming, not comments
- Handles errors gracefully without hiding failures

---

## Domain-Driven Design (DDD)

### Bounded Contexts

Each major feature area is a bounded context with its own:
- Domain language (terminology)
- Data model (entities, value objects)
- Business rules (invariants, validations)

For Séra:

| Context | Language | Core Concepts |
|---------|----------|---------------|
| **User** | Account, Profile, Subscription | User, Session, Plan |
| **CFE** | Déclaration, Acompte, Commune | CFEDeclaration, CFERate |
| **ACRE** | Exonération, Éligibilité | ACREPeriod, Eligibility |
| **TVA** | Seuil, Franchise, Réel | TVAThreshold, Regime |
| **Calendar** | Échéance, Rappel | Deadline, Reminder |

### Entity vs Value Object

**Entity**: Has identity, persists over time, mutable state
```typescript
// Entity: User has a unique ID
class User {
  readonly id: string;
  email: string;
  name: string | null;
  
  updateEmail(newEmail: string) {
    // Validation + update
    this.email = newEmail;
  }
}
```

**Value Object**: Defined by attributes, immutable, no identity
```typescript
// Value Object: Money is defined by amount + currency
class Money {
  constructor(
    readonly amount: number,
    readonly currency: string = 'EUR',
  ) {
    Object.freeze(this);
  }
  
  add(other: Money) {
    if (other.currency !== this.currency) {
      throw new Error('Currency mismatch');
    }
    return new Money(this.amount + other.amount, this.currency);
  }
}
```

### Repository Pattern

Repositories abstract data access. The domain doesn't know about Prisma, SQL, or APIs.

```typescript
// Domain interface
interface UserRepository {
  findById(id: string): Promise<User | null>;
  findByEmail(email: string): Promise<User | null>;
  save(user: User): Promise<User>;
}

// Infrastructure implementation
class PrismaUserRepository implements UserRepository {
  constructor(private prisma: PrismaService) {}
  
  async findById(id: string) {
    const data = await this.prisma.user.findUnique({ where: { id } });
    return data ? this.toDomain(data) : null;
  }
  
  private toDomain(data: PrismaUser): User {
    return new User(data.id, data.email, data.name);
  }
}
```

### Domain Events

When something important happens, emit an event. Other parts of the system can react.

```typescript
// Event
class DeclarationSubmitted {
  constructor(
    readonly declarationId: string,
    readonly userId: string,
    readonly period: string,
    readonly amount: number,
  ) {}
}

// Handler
class SendConfirmationEmail {
  handle(event: DeclarationSubmitted) {
    // Send email
  }
}
```

---

## SOLID Principles

### Single Responsibility Principle (SRP)

**One reason to change.** If you can describe a class with "and", split it.

```typescript
// BAD: Does too many things
class UserService {
  createUser() { ... }
  sendWelcomeEmail() { ... }
  generateInvoice() { ... }
  updateSubscription() { ... }
}

// GOOD: Each service has one responsibility
class UserService {
  createUser() { ... }
  updateUser() { ... }
}

class EmailService {
  sendWelcomeEmail() { ... }
}

class BillingService {
  generateInvoice() { ... }
  updateSubscription() { ... }
}
```

**Metrics to watch:**
- File size > 300 lines → probably violates SRP
- Function size > 30 lines → probably does too much
- Class has > 7 public methods → might need splitting

### Open/Closed Principle (OCP)

**Open for extension, closed for modification.** Add new behavior without changing existing code.

```typescript
// BAD: Must modify when adding new calculation type
function calculateTax(type: string, amount: number) {
  switch (type) {
    case 'cfe': return amount * 0.15;
    case 'tva': return amount * 0.20;
    case 'urssaf': return amount * 0.22;
    // Must add cases here for new types
  }
}

// GOOD: Add new calculators without modifying existing code
interface TaxCalculator {
  calculate(amount: number): number;
}

class CFECalculator implements TaxCalculator {
  calculate(amount: number) { return amount * 0.15; }
}

class TVACalculator implements TaxCalculator {
  calculate(amount: number) { return amount * 0.20; }
}

// Usage: just add new class, no modification needed
```

### Liskov Substitution Principle (LSP)

**Subtypes must be substitutable for their base types.** If a function works with a base class, it should work with any derived class.

```typescript
// BAD: Square breaks Rectangle's behavior
class Rectangle {
  constructor(public width: number, public height: number) {}
  setWidth(w: number) { this.width = w; }
  setHeight(h: number) { this.height = h; }
  area() { return this.width * this.height; }
}

class Square extends Rectangle {
  setWidth(w: number) { 
    this.width = w; 
    this.height = w; // Unexpected side effect!
  }
}

// GOOD: Don't use inheritance for this relationship
interface Shape {
  area(): number;
}

class Rectangle implements Shape {
  constructor(public width: number, public height: number) {}
  area() { return this.width * this.height; }
}

class Square implements Shape {
  constructor(public side: number) {}
  area() { return this.side * this.side; }
}
```

### Interface Segregation Principle (ISP)

**Clients shouldn't depend on interfaces they don't use.** Keep interfaces small and focused.

```typescript
// BAD: Fat interface forces implementations to include unused methods
interface UserService {
  findById(id: string): User;
  findByEmail(email: string): User;
  create(data: CreateUserDto): User;
  update(id: string, data: UpdateUserDto): User;
  delete(id: string): void;
  sendEmail(id: string, subject: string): void;
  generateReport(id: string): Report;
}

// GOOD: Split into focused interfaces
interface UserReader {
  findById(id: string): User;
  findByEmail(email: string): User;
}

interface UserWriter {
  create(data: CreateUserDto): User;
  update(id: string, data: UpdateUserDto): User;
  delete(id: string): void;
}
```

### Dependency Inversion Principle (DIP)

**Depend on abstractions, not concretions.** High-level modules shouldn't depend on low-level modules.

```typescript
// BAD: Service depends on concrete implementation
class CFEService {
  private prisma = new PrismaClient(); // Direct dependency
  
  async calculate(communeCode: string) {
    const commune = await this.prisma.commune.findUnique({
      where: { code: communeCode },
    });
    // ...
  }
}

// GOOD: Service depends on abstraction
class CFEService {
  constructor(private communeRepository: CommuneRepository) {}
  
  async calculate(communeCode: string) {
    const commune = await this.communeRepository.findByCode(communeCode);
    // ...
  }
}
```

---

## YAGNI (You Aren't Gonna Need It)

**Don't build features until you need them.** Predictions about future requirements are usually wrong.

### Signs of YAGNI Violation

1. **Premature abstraction**: Creating interfaces for single implementations
2. **Feature flags for nonexistent features**: Building toggle systems for features you might add
3. **Over-generalized functions**: Parameters that are always passed the same value
4. **Unused parameters**: Function accepts options that are never used
5. **Dead code paths**: Branches that can never execute

### What to Do Instead

```typescript
// BAD: Premature abstraction
interface ILogger {
  log(message: string): void;
  warn(message: string): void;
  error(message: string): void;
}

class ConsoleLogger implements ILogger { ... }
class FileLogger implements ILogger { ... }
class CloudLogger implements ILogger { ... }

// GOOD: Start simple, add abstraction when needed
function log(message: string) {
  console.log(`[${new Date().toISOString()}] ${message}`);
}

// When you actually need multiple loggers, THEN add the interface
```

### Rule of Three

Before extracting an abstraction:
1. First time: Just write the code
2. Second time: Note the duplication, but still write it
3. Third time: Now extract the abstraction

---

## KISS (Keep It Simple, Stupid)

**Simple solutions are easier to understand, test, and maintain.** Complexity is the enemy.

### Complexity Indicators

| Indicator | Threshold | Action |
|-----------|-----------|--------|
| Cyclomatic complexity | > 10 | Split function |
| Function parameters | > 3 | Use object parameter |
| Nesting depth | > 3 | Use early returns |
| File length | > 300 lines | Split into modules |
| Function length | > 30 lines | Extract helper |

### Simplification Techniques

**Early returns flatten logic:**
```typescript
// BAD: Deep nesting
function processOrder(order: Order) {
  if (order) {
    if (order.items.length > 0) {
      if (order.customer) {
        if (order.customer.isActive) {
          // Finally do something
        }
      }
    }
  }
}

// GOOD: Early returns
function processOrder(order: Order) {
  if (!order) return;
  if (order.items.length === 0) return;
  if (!order.customer) return;
  if (!order.customer.isActive) return;
  
  // Do something - flat and clear
}
```

**Descriptive names over comments:**
```typescript
// BAD: Comment explains unclear code
// Check if user can access premium features
if (user.plan !== 'free' && user.status === 'active' && !user.suspended) {
  // ...
}

// GOOD: Extract to named function
function canAccessPremiumFeatures(user: User) {
  return user.plan !== 'free' && user.status === 'active' && !user.suspended;
}

if (canAccessPremiumFeatures(user)) {
  // ...
}
```

**Object parameters for multiple arguments:**
```typescript
// BAD: Many positional arguments
function createUser(
  email: string,
  name: string,
  role: string,
  isActive: boolean,
  sendWelcome: boolean,
) { ... }

createUser('a@b.com', 'Alice', 'admin', true, false); // What's false?

// GOOD: Object parameter
function createUser(params: {
  email: string;
  name: string;
  role?: string;
  isActive?: boolean;
  sendWelcome?: boolean;
}) { ... }

createUser({ email: 'a@b.com', name: 'Alice', sendWelcome: false });
```

---

## DRY (Don't Repeat Yourself)

**Every piece of knowledge should have a single, authoritative representation.**

### Good DRY

```typescript
// BAD: Repeated validation logic
function validateEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// In another file...
function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// GOOD: Single source of truth
// lib/validations/email.ts
export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export function validateEmail(email: string) {
  return EMAIL_REGEX.test(email);
}
```

### Bad DRY (Wrong Abstraction)

Sometimes code looks similar but represents different concepts. Forcing DRY creates coupling.

```typescript
// BAD: Forced DRY creates wrong abstraction
function formatEntity(entity: User | Product | Order, type: string) {
  if (type === 'user') {
    return `${entity.name} <${entity.email}>`;
  } else if (type === 'product') {
    return `${entity.name} - ${entity.price}€`;
  } else if (type === 'order') {
    return `Order #${entity.id}`;
  }
}

// GOOD: Keep them separate - they're different concepts
function formatUser(user: User) {
  return `${user.name} <${user.email}>`;
}

function formatProduct(product: Product) {
  return `${product.name} - ${product.price}€`;
}

function formatOrder(order: Order) {
  return `Order #${order.id}`;
}
```

### The Rule

> Duplication is far cheaper than the wrong abstraction.
> — Sandi Metz

If you're not sure whether two pieces of code represent the same concept, leave them duplicated. It's easier to merge duplicates later than to untangle a bad abstraction.

---

## Practical Checklist

Before committing code, ask:

### Readability
- [ ] Can I understand this function in 30 seconds?
- [ ] Are variable names clear without comments?
- [ ] Is nesting depth ≤ 3?

### Simplicity
- [ ] Is this the simplest solution that works?
- [ ] Did I resist adding "nice to have" features?
- [ ] Are there any unused parameters or dead code paths?

### Responsibility
- [ ] Does each function do exactly one thing?
- [ ] Does each file have a single, clear purpose?
- [ ] Can I describe what this module does in one sentence?

### Dependencies
- [ ] Do high-level modules depend on abstractions?
- [ ] Can I test this in isolation?
- [ ] Are dependencies injected, not instantiated?

### Duplication
- [ ] Is any logic duplicated more than twice?
- [ ] Are duplicates actual duplicates or coincidentally similar?
- [ ] Is shared code in a sensible location?