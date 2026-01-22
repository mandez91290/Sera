---
name: backend
description: Backend development with NestJS 10, Fastify, Prisma ORM, PostgreSQL/Neon, authentication (JWT + Magic Link), DTOs, validation, error handling, rate limiting, and testing
---

# Backend Development Skills

> NestJS 10 + Fastify + Prisma + PostgreSQL

## Core Principles

1. **Modules encapsulate features** - Each bounded context is a module
2. **Services contain business logic** - Controllers are thin
3. **DTOs validate input** - Never trust client data
4. **Guards protect routes** - Authentication/authorization via guards
5. **Interceptors transform output** - Logging, response formatting

---

## NestJS Architecture

### Module Structure

```typescript
// modules/cfe/cfe.module.ts
import { Module } from '@nestjs/common';
import { CFEController } from './cfe.controller';
import { CFEService } from './cfe.service';
import { CommuneService } from './commune.service';
import { PrismaModule } from '@/shared/prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [CFEController],
  providers: [CFEService, CommuneService],
  exports: [CFEService], // Only if other modules need it
})
export class CFEModule {}
```

### Controller Pattern

```typescript
// modules/cfe/cfe.controller.ts
import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';
import { CurrentUser } from '@/common/decorators/current-user.decorator';
import { CFEService } from './cfe.service';
import { CalculateCFEDto } from './dto/calculate-cfe.dto';
import type { User } from '@prisma/client';

@Controller('cfe')
@UseGuards(JwtAuthGuard)
export class CFEController {
  constructor(private readonly cfeService: CFEService) {}

  @Post('calculate')
  @HttpCode(HttpStatus.OK)
  calculate(@Body() dto: CalculateCFEDto) {
    return this.cfeService.calculate(dto);
  }

  @Get('deadlines')
  getDeadlines(@CurrentUser() user: User) {
    return this.cfeService.getDeadlinesForUser(user.id);
  }

  @Get('deadlines/:year')
  getDeadlinesByYear(
    @CurrentUser() user: User,
    @Param('year') year: string,
  ) {
    return this.cfeService.getDeadlinesByYear(user.id, parseInt(year, 10));
  }
}
```

### Service Pattern

```typescript
// modules/cfe/cfe.service.ts
import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '@/shared/prisma/prisma.service';
import { CommuneService } from './commune.service';
import type { CalculateCFEDto } from './dto/calculate-cfe.dto';

@Injectable()
export class CFEService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly communeService: CommuneService,
  ) {}

  async calculate(dto: CalculateCFEDto) {
    const commune = await this.communeService.findByCode(dto.communeCode);
    if (!commune) {
      throw new NotFoundException(`Commune ${dto.communeCode} introuvable`);
    }

    const baseAmount = this.calculateBaseAmount(dto.revenue, commune.rate);
    const fraisGestion = baseAmount * 0.01; // 1% frais de gestion
    
    return {
      commune: commune.name,
      baseAmount,
      fraisGestion,
      total: baseAmount + fraisGestion,
      year: dto.year,
    };
  }

  private calculateBaseAmount(revenue: number, rate: number) {
    // CFE = base minimum × taux communal
    // Base minimum depends on CA brackets
    const baseMinimum = this.getBaseMinimum(revenue);
    return baseMinimum * (rate / 100);
  }

  private getBaseMinimum(revenue: number) {
    // Brackets defined by each commune, using median values
    if (revenue <= 10_000) return 237;
    if (revenue <= 32_600) return 474;
    if (revenue <= 100_000) return 1000;
    if (revenue <= 250_000) return 2100;
    if (revenue <= 500_000) return 3500;
    return 6900;
  }

  async getDeadlinesForUser(userId: string) {
    return this.prisma.cFEDeadline.findMany({
      where: { userId },
      orderBy: { dueDate: 'asc' },
    });
  }

  async getDeadlinesByYear(userId: string, year: number) {
    const startDate = new Date(year, 0, 1);
    const endDate = new Date(year, 11, 31);

    return this.prisma.cFEDeadline.findMany({
      where: {
        userId,
        dueDate: { gte: startDate, lte: endDate },
      },
      orderBy: { dueDate: 'asc' },
    });
  }
}
```

---

## DTOs and Validation

### DTO Pattern

```typescript
// modules/cfe/dto/calculate-cfe.dto.ts
import {
  IsString,
  IsNumber,
  IsInt,
  Min,
  Max,
  Length,
} from 'class-validator';
import { Transform } from 'class-transformer';

export class CalculateCFEDto {
  @IsString()
  @Length(5, 5, { message: 'Le code commune doit contenir 5 caractères' })
  communeCode: string;

  @IsNumber()
  @Min(0, { message: 'Le chiffre d\'affaires doit être positif' })
  @Max(10_000_000, { message: 'Le montant semble incorrect' })
  @Transform(({ value }) => parseFloat(value))
  revenue: number;

  @IsInt()
  @Min(2020)
  @Max(2030)
  year: number;
}
```

### Global Validation Pipe

```typescript
// main.ts
import { ValidationPipe } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, new FastifyAdapter());

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,           // Strip unknown properties
      forbidNonWhitelisted: true, // Throw on unknown properties
      transform: true,           // Transform payloads to DTO instances
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );
  
  // ... rest of bootstrap
}
```

---

## Authentication

### JWT Strategy

```typescript
// modules/auth/strategies/jwt.strategy.ts
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '@/shared/prisma/prisma.service';

type JwtPayload = {
  sub: string;
  email: string;
};

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    config: ConfigService,
    private readonly prisma: PrismaService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      secretOrKey: config.getOrThrow('JWT_SECRET'),
    });
  }

  async validate(payload: JwtPayload) {
    const user = await this.prisma.user.findUnique({
      where: { id: payload.sub },
    });

    if (!user) {
      throw new UnauthorizedException();
    }

    return user;
  }
}
```

### Magic Link Service

```typescript
// modules/auth/auth.service.ts
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '@/shared/prisma/prisma.service';
import { MailService } from '@/shared/mail/mail.service';
import * as crypto from 'crypto';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
    private readonly mail: MailService,
  ) {}

  async sendMagicLink(email: string) {
    // Generate secure token
    const token = crypto.randomBytes(32).toString('hex');
    const hashedToken = crypto
      .createHash('sha256')
      .update(token)
      .digest('hex');

    // Store hashed token with 15-minute expiration
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000);

    await this.prisma.magicLink.create({
      data: {
        email,
        hashedToken,
        expiresAt,
      },
    });

    // Send email with plain token
    const magicUrl = `${process.env.FRONTEND_URL}/verify?token=${token}`;
    await this.mail.sendMagicLink(email, magicUrl);

    return { message: 'Lien de connexion envoyé' };
  }

  async verifyMagicLink(token: string) {
    const hashedToken = crypto
      .createHash('sha256')
      .update(token)
      .digest('hex');

    const magicLink = await this.prisma.magicLink.findFirst({
      where: {
        hashedToken,
        expiresAt: { gt: new Date() },
        usedAt: null,
      },
    });

    if (!magicLink) {
      throw new UnauthorizedException('Lien invalide ou expiré');
    }

    // Mark as used
    await this.prisma.magicLink.update({
      where: { id: magicLink.id },
      data: { usedAt: new Date() },
    });

    // Find or create user
    let user = await this.prisma.user.findUnique({
      where: { email: magicLink.email },
    });

    if (!user) {
      user = await this.prisma.user.create({
        data: { email: magicLink.email },
      });
    }

    // Generate JWT
    const accessToken = this.jwt.sign({
      sub: user.id,
      email: user.email,
    });

    return { accessToken, user };
  }
}
```

### Auth Guard

```typescript
// common/guards/jwt-auth.guard.ts
import { Injectable, ExecutionContext } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Reflector } from '@nestjs/core';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  constructor(private reflector: Reflector) {
    super();
  }

  canActivate(context: ExecutionContext) {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (isPublic) {
      return true;
    }

    return super.canActivate(context);
  }
}
```

### Current User Decorator

```typescript
// common/decorators/current-user.decorator.ts
import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import type { User } from '@prisma/client';

export const CurrentUser = createParamDecorator(
  (data: keyof User | undefined, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    const user = request.user as User;

    return data ? user[data] : user;
  },
);
```

---

## Error Handling

### HTTP Exception Filter

```typescript
// common/filters/http-exception.filter.ts
import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { FastifyReply } from 'fastify';

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<FastifyReply>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message = 'Une erreur inattendue est survenue';
    let code = 'INTERNAL_ERROR';
    let details: unknown = undefined;

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const exceptionResponse = exception.getResponse();

      if (typeof exceptionResponse === 'object') {
        const res = exceptionResponse as Record<string, unknown>;
        message = (res.message as string) || message;
        code = (res.error as string) || code;
        details = res.details;
      } else {
        message = exceptionResponse;
      }
    } else if (exception instanceof Error) {
      this.logger.error(exception.message, exception.stack);
    }

    response.status(status).send({
      error: {
        code,
        message,
        ...(details && { details }),
      },
    });
  }
}
```

### Business Exceptions

```typescript
// common/exceptions/business.exceptions.ts
import { HttpException, HttpStatus } from '@nestjs/common';

export class CommuneNotFoundException extends HttpException {
  constructor(communeCode: string) {
    super(
      {
        code: 'COMMUNE_NOT_FOUND',
        message: `La commune ${communeCode} n'existe pas`,
      },
      HttpStatus.NOT_FOUND,
    );
  }
}

export class DeclarationAlreadyExistsException extends HttpException {
  constructor(period: string) {
    super(
      {
        code: 'DECLARATION_EXISTS',
        message: `Une déclaration existe déjà pour la période ${period}`,
      },
      HttpStatus.CONFLICT,
    );
  }
}
```

---

## Database with Prisma

### Schema Design

```prisma
// prisma/schema.prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider  = "postgresql"
  url       = env("DATABASE_URL")
  directUrl = env("DIRECT_URL")
}

model User {
  id        String   @id @default(cuid())
  email     String   @unique
  name      String?
  createdAt DateTime @default(now()) @map("created_at")
  updatedAt DateTime @updatedAt @map("updated_at")

  declarations  Declaration[]
  deadlines     CFEDeadline[]
  notifications Notification[]

  @@map("users")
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
  @@map("declarations")
}

enum DeclarationStatus {
  DRAFT
  SUBMITTED
  VALIDATED
}

model Commune {
  id         String  @id @default(cuid())
  code       String  @unique // Code INSEE
  name       String
  department String
  region     String
  rate       Decimal @db.Decimal(5, 2) // Taux en %

  @@map("communes")
}

model CFEDeadline {
  id        String   @id @default(cuid())
  userId    String   @map("user_id")
  year      Int
  dueDate   DateTime @map("due_date")
  amount    Decimal? @db.Decimal(12, 2)
  isPaid    Boolean  @default(false) @map("is_paid")
  paidAt    DateTime? @map("paid_at")
  createdAt DateTime @default(now()) @map("created_at")

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@unique([userId, year])
  @@map("cfe_deadlines")
}

model MagicLink {
  id          String   @id @default(cuid())
  email       String
  hashedToken String   @map("hashed_token")
  expiresAt   DateTime @map("expires_at")
  usedAt      DateTime? @map("used_at")
  createdAt   DateTime @default(now()) @map("created_at")

  @@index([hashedToken])
  @@map("magic_links")
}
```

### Prisma Service

```typescript
// shared/prisma/prisma.service.ts
import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  async onModuleInit() {
    await this.$connect();
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }
}
```

---

## Rate Limiting

```typescript
// main.ts
import rateLimit from '@fastify/rate-limit';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, new FastifyAdapter());

  await app.register(rateLimit, {
    max: 100,
    timeWindow: '1 minute',
    keyGenerator: (request) => {
      // Use user ID if authenticated, IP otherwise
      return request.user?.id || request.ip;
    },
  });
  
  // ... rest of bootstrap
}
```

### Route-specific limits

```typescript
// modules/auth/auth.controller.ts
import { Throttle } from '@nestjs/throttler';

@Controller('auth')
export class AuthController {
  @Post('magic-link')
  @Throttle({ default: { limit: 5, ttl: 900000 } }) // 5 requests per 15 minutes
  sendMagicLink(@Body() dto: MagicLinkDto) {
    return this.authService.sendMagicLink(dto.email);
  }
}
```

---

## Logging

### Structured Logging

```typescript
// common/interceptors/logging.interceptor.ts
import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  Logger,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { FastifyRequest } from 'fastify';

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger('HTTP');

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest<FastifyRequest>();
    const { method, url } = request;
    const userId = (request as any).user?.id || 'anonymous';
    const startTime = Date.now();

    return next.handle().pipe(
      tap({
        next: () => {
          const duration = Date.now() - startTime;
          this.logger.log(
            `${method} ${url} - ${duration}ms - user:${userId}`,
          );
        },
        error: (error) => {
          const duration = Date.now() - startTime;
          this.logger.error(
            `${method} ${url} - ${duration}ms - user:${userId} - ${error.message}`,
          );
        },
      }),
    );
  }
}
```

---

## Testing

### Unit Test Pattern

```typescript
// modules/cfe/cfe.service.spec.ts
import { Test, TestingModule } from '@nestjs/testing';
import { CFEService } from './cfe.service';
import { CommuneService } from './commune.service';
import { PrismaService } from '@/shared/prisma/prisma.service';

describe('CFEService', () => {
  let service: CFEService;
  let communeService: jest.Mocked<CommuneService>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CFEService,
        {
          provide: CommuneService,
          useValue: {
            findByCode: jest.fn(),
          },
        },
        {
          provide: PrismaService,
          useValue: {
            cFEDeadline: {
              findMany: jest.fn(),
            },
          },
        },
      ],
    }).compile();

    service = module.get<CFEService>(CFEService);
    communeService = module.get(CommuneService);
  });

  describe('calculate', () => {
    it('should calculate CFE correctly for Paris', async () => {
      communeService.findByCode.mockResolvedValue({
        code: '75056',
        name: 'Paris',
        rate: 16.52,
      });

      const result = await service.calculate({
        communeCode: '75056',
        revenue: 50000,
        year: 2026,
      });

      expect(result.commune).toBe('Paris');
      expect(result.baseAmount).toBeCloseTo(165.2);
    });
  });
});
```

### E2E Test Pattern

```typescript
// test/cfe.e2e-spec.ts
import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';

describe('CFE (e2e)', () => {
  let app: INestApplication;
  let authToken: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();

    // Get auth token for tests
    authToken = await getTestAuthToken(app);
  });

  afterAll(async () => {
    await app.close();
  });

  describe('POST /cfe/calculate', () => {
    it('should calculate CFE for valid input', () => {
      return request(app.getHttpServer())
        .post('/cfe/calculate')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          communeCode: '75056',
          revenue: 50000,
          year: 2026,
        })
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveProperty('total');
          expect(res.body.commune).toBe('Paris');
        });
    });

    it('should return 404 for unknown commune', () => {
      return request(app.getHttpServer())
        .post('/cfe/calculate')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          communeCode: '00000',
          revenue: 50000,
          year: 2026,
        })
        .expect(404);
    });
  });
});
```