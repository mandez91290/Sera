---
name: database
description: Database design and development with Prisma ORM, Neon serverless PostgreSQL, schema modeling, migrations, relations, transactions, query optimization, indexing, seeding, and testing patterns
---

# Database Skills

> Prisma ORM + Neon Serverless PostgreSQL

## Core Principles

1. **Type safety first** - Prisma generates types from schema
2. **Migrations are code** - Version control your database changes
3. **Connection pooling** - Use Neon's built-in pooler for serverless
4. **Soft delete by default** - Prefer `deletedAt` over hard deletes for important data

---

## Prisma Setup

### Configuration

```prisma
// prisma/schema.prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider  = "postgresql"
  url       = env("DATABASE_URL")      // Pooled connection (for queries)
  directUrl = env("DIRECT_URL")        // Direct connection (for migrations)
}
```

### Environment Variables

```bash
# .env
# Neon pooled connection (use for runtime queries)
DATABASE_URL="postgresql://user:pass@ep-xxx.eu-central-1.aws.neon.tech/neondb?sslmode=require&pgbouncer=true"

# Neon direct connection (use for migrations)
DIRECT_URL="postgresql://user:pass@ep-xxx.eu-central-1.aws.neon.tech/neondb?sslmode=require"
```

---

## Schema Design

### Naming Conventions

| Element | Convention | Example |
|---------|------------|---------|
| Models | PascalCase singular | `User`, `CFEDeclaration` |
| Fields | camelCase | `createdAt`, `userId` |
| Tables (mapped) | snake_case plural | `users`, `cfe_declarations` |
| Foreign keys | `{relation}Id` | `userId`, `communeId` |
| Timestamps | `createdAt`, `updatedAt`, `deletedAt` | Standard names |

### Base Model Pattern

Every model should have:
- Unique identifier (cuid or uuid)
- Created timestamp
- Updated timestamp

```prisma
model User {
  id        String   @id @default(cuid())
  email     String   @unique
  name      String?
  createdAt DateTime @default(now()) @map("created_at")
  updatedAt DateTime @updatedAt @map("updated_at")

  // Relations
  declarations Declaration[]
  
  @@map("users")
}
```

### Complete Schema Example

```prisma
// prisma/schema.prisma

model User {
  id            String    @id @default(cuid())
  email         String    @unique
  name          String?
  emailVerified DateTime? @map("email_verified")
  image         String?
  plan          Plan      @default(FREE)
  createdAt     DateTime  @default(now()) @map("created_at")
  updatedAt     DateTime  @updatedAt @map("updated_at")

  // Relations
  declarations  Declaration[]
  deadlines     CFEDeadline[]
  notifications Notification[]
  sessions      Session[]

  @@map("users")
}

enum Plan {
  FREE
  PRO
}

model Session {
  id           String   @id @default(cuid())
  userId       String   @map("user_id")
  expiresAt    DateTime @map("expires_at")
  createdAt    DateTime @default(now()) @map("created_at")

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([userId])
  @@map("sessions")
}

model MagicLink {
  id          String    @id @default(cuid())
  email       String
  hashedToken String    @map("hashed_token")
  expiresAt   DateTime  @map("expires_at")
  usedAt      DateTime? @map("used_at")
  createdAt   DateTime  @default(now()) @map("created_at")

  @@index([hashedToken])
  @@index([email])
  @@map("magic_links")
}

model Declaration {
  id        String            @id @default(cuid())
  userId    String            @map("user_id")
  period    String            // Format: YYYY-MM
  revenue   Decimal           @db.Decimal(12, 2)
  status    DeclarationStatus @default(DRAFT)
  notes     String?
  createdAt DateTime          @default(now()) @map("created_at")
  updatedAt DateTime          @updatedAt @map("updated_at")

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@unique([userId, period])
  @@index([userId, status])
  @@map("declarations")
}

enum DeclarationStatus {
  DRAFT
  SUBMITTED
  VALIDATED
}

model Commune {
  id         String  @id @default(cuid())
  code       String  @unique // Code INSEE (5 digits)
  name       String
  department String  // Code département
  region     String
  rate       Decimal @db.Decimal(5, 2) // CFE rate percentage

  @@index([department])
  @@map("communes")
}

model CFEDeadline {
  id          String    @id @default(cuid())
  userId      String    @map("user_id")
  year        Int
  dueDate     DateTime  @map("due_date")
  amount      Decimal?  @db.Decimal(12, 2)
  isPaid      Boolean   @default(false) @map("is_paid")
  paidAt      DateTime? @map("paid_at")
  communeCode String?   @map("commune_code")
  createdAt   DateTime  @default(now()) @map("created_at")
  updatedAt   DateTime  @updatedAt @map("updated_at")

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@unique([userId, year])
  @@index([dueDate])
  @@map("cfe_deadlines")
}

model Notification {
  id        String           @id @default(cuid())
  userId    String           @map("user_id")
  type      NotificationType
  title     String
  message   String
  readAt    DateTime?        @map("read_at")
  createdAt DateTime         @default(now()) @map("created_at")

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([userId, readAt])
  @@map("notifications")
}

enum NotificationType {
  DEADLINE_REMINDER
  DECLARATION_SUBMITTED
  PAYMENT_DUE
  SYSTEM
}
```

---

## Prisma Service

```typescript
// shared/prisma/prisma.service.ts
import { Injectable, OnModuleInit, OnModuleDestroy, Logger } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(PrismaService.name);

  constructor() {
    super({
      log: [
        { emit: 'event', level: 'query' },
        { emit: 'stdout', level: 'info' },
        { emit: 'stdout', level: 'warn' },
        { emit: 'stdout', level: 'error' },
      ],
    });
  }

  async onModuleInit() {
    await this.$connect();
    this.logger.log('Database connected');

    // Log slow queries in development
    if (process.env.NODE_ENV === 'development') {
      this.$on('query' as never, (e: any) => {
        if (e.duration > 100) {
          this.logger.warn(`Slow query (${e.duration}ms): ${e.query}`);
        }
      });
    }
  }

  async onModuleDestroy() {
    await this.$disconnect();
    this.logger.log('Database disconnected');
  }
}
```

```typescript
// shared/prisma/prisma.module.ts
import { Global, Module } from '@nestjs/common';
import { PrismaService } from './prisma.service';

@Global()
@Module({
  providers: [PrismaService],
  exports: [PrismaService],
})
export class PrismaModule {}
```

---

## Query Patterns

### Basic CRUD

```typescript
// Find one by ID
const user = await prisma.user.findUnique({
  where: { id },
});

// Find one by unique field
const user = await prisma.user.findUnique({
  where: { email },
});

// Find first matching
const declaration = await prisma.declaration.findFirst({
  where: { userId, status: 'DRAFT' },
  orderBy: { createdAt: 'desc' },
});

// Find many with filtering
const declarations = await prisma.declaration.findMany({
  where: {
    userId,
    status: { in: ['DRAFT', 'SUBMITTED'] },
    createdAt: { gte: startDate },
  },
  orderBy: { createdAt: 'desc' },
  take: 10,
  skip: 0,
});

// Create
const user = await prisma.user.create({
  data: { email, name },
});

// Update
const user = await prisma.user.update({
  where: { id },
  data: { name },
});

// Upsert
const user = await prisma.user.upsert({
  where: { email },
  create: { email, name },
  update: { name },
});

// Delete
await prisma.user.delete({
  where: { id },
});
```

### Relations

```typescript
// Include relations
const user = await prisma.user.findUnique({
  where: { id },
  include: {
    declarations: true,
    deadlines: {
      where: { year: 2026 },
    },
  },
});

// Select specific fields
const user = await prisma.user.findUnique({
  where: { id },
  select: {
    id: true,
    email: true,
    declarations: {
      select: {
        id: true,
        period: true,
        revenue: true,
      },
    },
  },
});

// Create with relation
const declaration = await prisma.declaration.create({
  data: {
    period: '2026-01',
    revenue: 5000,
    user: {
      connect: { id: userId },
    },
  },
});
```

### Aggregations

```typescript
// Count
const count = await prisma.declaration.count({
  where: { userId },
});

// Sum
const total = await prisma.declaration.aggregate({
  where: { userId, status: 'VALIDATED' },
  _sum: { revenue: true },
});

// Group by
const byStatus = await prisma.declaration.groupBy({
  by: ['status'],
  where: { userId },
  _count: { id: true },
});
```

### Transactions

```typescript
// Sequential operations
const [user, declaration] = await prisma.$transaction([
  prisma.user.create({ data: { email } }),
  prisma.declaration.create({ data: { ... } }),
]);

// Interactive transaction
const result = await prisma.$transaction(async (tx) => {
  const user = await tx.user.findUnique({ where: { id } });
  if (!user) throw new Error('User not found');
  
  const declaration = await tx.declaration.create({
    data: { userId: user.id, ... },
  });
  
  await tx.notification.create({
    data: { userId: user.id, type: 'DECLARATION_SUBMITTED', ... },
  });
  
  return declaration;
});
```

---

## Migrations

### Commands

```bash
# Create migration from schema changes
npx prisma migrate dev --name add_commune_table

# Apply migrations in production
npx prisma migrate deploy

# Reset database (dev only)
npx prisma migrate reset

# Generate Prisma Client
npx prisma generate
```

### Migration Best Practices

1. **One change per migration** - Don't mix unrelated changes
2. **Descriptive names** - `add_commune_rate_column` not `update1`
3. **Backward compatible** - Add nullable columns, make required later
4. **Data migrations** - Use separate scripts, not schema migrations

### Safe Column Addition

```prisma
// Step 1: Add nullable column
model User {
  siret String? // New column, nullable
}

// Step 2: After data population, make required
model User {
  siret String // Now required
}
```

---

## Seeding

```typescript
// prisma/seed.ts
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  // Seed communes
  const communes = [
    { code: '75056', name: 'Paris', department: '75', region: 'Île-de-France', rate: 16.52 },
    { code: '69123', name: 'Lyon', department: '69', region: 'Auvergne-Rhône-Alpes', rate: 26.23 },
    { code: '13055', name: 'Marseille', department: '13', region: 'Provence-Alpes-Côte d\'Azur', rate: 31.45 },
    // ... more communes
  ];

  for (const commune of communes) {
    await prisma.commune.upsert({
      where: { code: commune.code },
      create: commune,
      update: commune,
    });
  }

  console.log(`Seeded ${communes.length} communes`);

  // Seed test user (dev only)
  if (process.env.NODE_ENV === 'development') {
    await prisma.user.upsert({
      where: { email: 'test@example.com' },
      create: {
        email: 'test@example.com',
        name: 'Test User',
        plan: 'PRO',
      },
      update: {},
    });
    console.log('Seeded test user');
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
```

```json
// package.json
{
  "prisma": {
    "seed": "ts-node --compiler-options {\"module\":\"CommonJS\"} prisma/seed.ts"
  }
}
```

---

## Performance

### Indexes

```prisma
model Declaration {
  // ... fields
  
  // Composite index for common query
  @@index([userId, status])
  
  // Index for date range queries
  @@index([createdAt])
}
```

### Query Optimization

```typescript
// BAD: N+1 query
const users = await prisma.user.findMany();
for (const user of users) {
  const declarations = await prisma.declaration.findMany({
    where: { userId: user.id },
  });
}

// GOOD: Single query with include
const users = await prisma.user.findMany({
  include: { declarations: true },
});

// GOOD: Select only needed fields
const users = await prisma.user.findMany({
  select: {
    id: true,
    email: true,
    _count: { select: { declarations: true } },
  },
});
```

### Pagination

```typescript
// Offset pagination (simple, less efficient for large datasets)
const declarations = await prisma.declaration.findMany({
  where: { userId },
  skip: (page - 1) * pageSize,
  take: pageSize,
  orderBy: { createdAt: 'desc' },
});

// Cursor pagination (efficient for large datasets)
const declarations = await prisma.declaration.findMany({
  where: { userId },
  take: pageSize,
  cursor: cursor ? { id: cursor } : undefined,
  skip: cursor ? 1 : 0,
  orderBy: { id: 'asc' },
});
```

---

## Testing

### Test Database

```bash
# .env.test
DATABASE_URL="postgresql://test:test@localhost:5432/sera_test"
```

### Setup/Teardown

```typescript
// test/setup.ts
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function resetDatabase() {
  await prisma.$executeRaw`TRUNCATE TABLE users, declarations, notifications RESTART IDENTITY CASCADE`;
}

export async function seedTestData() {
  const user = await prisma.user.create({
    data: {
      email: 'test@test.com',
      name: 'Test User',
    },
  });
  return { user };
}
```

### Factory Pattern

```typescript
// test/factories/user.factory.ts
import { faker } from '@faker-js/faker/locale/fr';
import { PrismaClient, User } from '@prisma/client';

const prisma = new PrismaClient();

export async function createUser(overrides: Partial<User> = {}): Promise<User> {
  return prisma.user.create({
    data: {
      email: faker.internet.email(),
      name: faker.person.fullName(),
      ...overrides,
    },
  });
}

export async function createDeclaration(userId: string, overrides = {}) {
  return prisma.declaration.create({
    data: {
      userId,
      period: '2026-01',
      revenue: faker.number.float({ min: 1000, max: 50000, fractionDigits: 2 }),
      status: 'DRAFT',
      ...overrides,
    },
  });
}
```