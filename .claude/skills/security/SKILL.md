---
name: security
description: Security best practices including OWASP Top 10 mitigations, RGPD/GDPR compliance, authentication security, input validation, encryption, rate limiting, and secure coding for sensitive fiscal data
---

# Security Skills

> OWASP Top 10 + RGPD Compliance + Authentication Best Practices

## Core Security Principles

1. **Defense in depth** - Multiple layers of security
2. **Least privilege** - Minimum access required
3. **Fail securely** - Errors shouldn't expose vulnerabilities
4. **Don't trust input** - Validate everything from clients
5. **Secure by default** - Safe configuration out of the box

---

## OWASP Top 10 Mitigations

### 1. Injection Prevention

**SQL Injection**: Always use parameterized queries (Prisma does this automatically).

```typescript
// NEVER: String concatenation
const query = `SELECT * FROM users WHERE email = '${email}'`; // VULNERABLE

// ALWAYS: Prisma parameterized queries
const user = await prisma.user.findUnique({ 
  where: { email } // Safe
});
```

**NoSQL Injection**: Validate types before database operations.

```typescript
// BAD: Accepts any object
app.post('/search', (req, res) => {
  db.find(req.body.query); // Can inject { $gt: '' }
});

// GOOD: Validate expected types with DTO
class SearchDto {
  @IsString()
  term: string;
}
```

**Command Injection**: Never pass user input to shell commands.

```typescript
// NEVER
exec(`ls ${userInput}`); // VULNERABLE

// If absolutely necessary, use allowlist
const ALLOWED_DIRS = ['uploads', 'temp'];
if (!ALLOWED_DIRS.includes(userInput)) {
  throw new BadRequestException('Invalid directory');
}
```

### 2. Broken Authentication

**Password Storage**: Never store passwords in plain text. Use bcrypt or Argon2.

```typescript
import * as bcrypt from 'bcrypt';

const SALT_ROUNDS = 12;

async function hashPassword(password: string) {
  return bcrypt.hash(password, SALT_ROUNDS);
}

async function verifyPassword(password: string, hash: string) {
  return bcrypt.compare(password, hash);
}
```

**Magic Link Tokens**: Use cryptographically secure tokens, hash before storage.

```typescript
import * as crypto from 'crypto';

function generateMagicLink() {
  // Generate secure token
  const token = crypto.randomBytes(32).toString('hex');
  
  // Hash for storage (attacker with DB access can't use it)
  const hashedToken = crypto
    .createHash('sha256')
    .update(token)
    .digest('hex');
  
  return { token, hashedToken };
}
```

**Session Management**:
- Use httpOnly cookies (JavaScript can't access)
- Set secure flag (HTTPS only)
- Use sameSite strict (CSRF protection)
- Rotate session ID after authentication

```typescript
// Cookie configuration
const sessionCookie = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'strict' as const,
  maxAge: 24 * 60 * 60 * 1000, // 24 hours
  path: '/',
};
```

### 3. Sensitive Data Exposure

**Data Classification**:
| Category | Examples | Protection |
|----------|----------|------------|
| Public | Marketing content | None needed |
| Internal | User preferences | Authentication |
| Confidential | Email, revenue data | Encryption at rest |
| Restricted | Financial data | Encryption + audit log |

**Encryption in Transit**: Always use HTTPS. Configure HSTS.

```typescript
// Security headers
{
  'Strict-Transport-Security': 'max-age=63072000; includeSubDomains; preload',
}
```

**Encryption at Rest**: Use Neon's built-in encryption. For extra-sensitive fields, use application-level encryption.

```typescript
import { createCipheriv, createDecipheriv, randomBytes } from 'crypto';

const ALGORITHM = 'aes-256-gcm';
const KEY = Buffer.from(process.env.ENCRYPTION_KEY!, 'hex');

function encrypt(text: string): string {
  const iv = randomBytes(16);
  const cipher = createCipheriv(ALGORITHM, KEY, iv);
  let encrypted = cipher.update(text, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  const authTag = cipher.getAuthTag();
  return `${iv.toString('hex')}:${authTag.toString('hex')}:${encrypted}`;
}

function decrypt(encryptedData: string): string {
  const [ivHex, authTagHex, encrypted] = encryptedData.split(':');
  const iv = Buffer.from(ivHex, 'hex');
  const authTag = Buffer.from(authTagHex, 'hex');
  const decipher = createDecipheriv(ALGORITHM, KEY, iv);
  decipher.setAuthTag(authTag);
  let decrypted = decipher.update(encrypted, 'hex', 'utf8');
  decrypted += decipher.final('utf8');
  return decrypted;
}
```

### 4. XML External Entities (XXE)

Not typically a concern with JSON APIs. If processing XML:
- Disable external entity processing
- Use safe XML parsers

### 5. Broken Access Control

**Ownership Checks**: Always verify user owns the resource.

```typescript
// BAD: No ownership check
async getDeclaration(id: string) {
  return this.prisma.declaration.findUnique({ where: { id } });
}

// GOOD: Verify ownership
async getDeclaration(id: string, userId: string) {
  const declaration = await this.prisma.declaration.findUnique({
    where: { id },
  });
  
  if (!declaration) {
    throw new NotFoundException();
  }
  
  if (declaration.userId !== userId) {
    throw new ForbiddenException(); // Don't reveal existence
  }
  
  return declaration;
}
```

**Role-Based Access Control (RBAC)**:

```typescript
// Guard for role-based access
@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<Role[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    
    if (!requiredRoles) return true;
    
    const { user } = context.switchToHttp().getRequest();
    return requiredRoles.some((role) => user.roles?.includes(role));
  }
}

// Usage
@Roles(Role.Admin)
@UseGuards(JwtAuthGuard, RolesGuard)
@Delete(':id')
deleteUser(@Param('id') id: string) { ... }
```

### 6. Security Misconfiguration

**Environment Variables**: Never commit secrets.

```bash
# .env (gitignored)
DATABASE_URL=postgresql://...
JWT_SECRET=your-256-bit-secret
ENCRYPTION_KEY=your-32-byte-hex-key

# .env.example (committed)
DATABASE_URL=postgresql://user:pass@host:5432/db
JWT_SECRET=generate-a-secure-secret
ENCRYPTION_KEY=generate-32-bytes-hex
```

**Security Headers**: Apply to all responses.

```typescript
// NestJS with Fastify
import helmet from '@fastify/helmet';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, new FastifyAdapter());
  
  await app.register(helmet, {
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        scriptSrc: ["'self'"],
        imgSrc: ["'self'", 'data:', 'https:'],
      },
    },
  });
}
```

### 7. Cross-Site Scripting (XSS)

**React/Next.js Protection**: JSX auto-escapes by default.

```tsx
// Safe: Auto-escaped
<p>{userInput}</p>

// DANGEROUS: Explicitly bypassing protection
<div dangerouslySetInnerHTML={{ __html: userInput }} /> // NEVER with user input
```

**Content Security Policy**: Restrict script sources.

```typescript
// Next.js headers
const securityHeaders = [
  {
    key: 'Content-Security-Policy',
    value: "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline';",
  },
];
```

### 8. Insecure Deserialization

**Input Validation**: Always validate incoming data structure.

```typescript
// Use class-validator with whitelist
app.useGlobalPipes(
  new ValidationPipe({
    whitelist: true,          // Strip unknown properties
    forbidNonWhitelisted: true, // Throw on unknown properties
    transform: true,
  }),
);
```

### 9. Using Components with Known Vulnerabilities

**Dependency Auditing**:

```bash
# Run regularly
npm audit
pnpm audit

# Auto-fix where possible
npm audit fix

# Check for outdated packages
npm outdated
```

**Dependabot**: Enable in GitHub for automatic security updates.

### 10. Insufficient Logging & Monitoring

**What to Log**:
- Authentication attempts (success and failure)
- Authorization failures
- Input validation failures
- Security configuration changes
- Sensitive data access

**What NOT to Log**:
- Passwords (even hashed)
- Session tokens
- Full credit card numbers
- Personal data beyond necessary identifiers

```typescript
// Logging interceptor
@Injectable()
export class SecurityLoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger('Security');

  intercept(context: ExecutionContext, next: CallHandler) {
    const request = context.switchToHttp().getRequest();
    const { method, url, ip, user } = request;
    
    return next.handle().pipe(
      tap({
        error: (error) => {
          if (error instanceof UnauthorizedException) {
            this.logger.warn(
              `Auth failure: ${method} ${url} - IP: ${ip} - User: ${user?.id || 'anonymous'}`,
            );
          }
          if (error instanceof ForbiddenException) {
            this.logger.warn(
              `Access denied: ${method} ${url} - User: ${user?.id}`,
            );
          }
        },
      }),
    );
  }
}
```

---

## RGPD Compliance

### Data Minimization

Only collect data that is necessary:

```typescript
// User model - minimal personal data
model User {
  id        String   @id
  email     String   @unique  // Necessary for authentication
  name      String?           // Optional, for personalization
  createdAt DateTime
  
  // NOT collected:
  // - Phone number (not needed)
  // - Address (not needed)
  // - Birth date (not needed)
}
```

### Lawful Basis

| Data | Lawful Basis | Documentation |
|------|--------------|---------------|
| Email | Contract | Required for service delivery |
| Revenue declarations | Contract | Core service functionality |
| Analytics (anonymized) | Legitimate interest | Service improvement |
| Marketing emails | Consent | Explicit opt-in required |

### Data Subject Rights

**Right to Access**: Export all user data.

```typescript
@Get('me/export')
async exportMyData(@CurrentUser() user: User) {
  const userData = await this.usersService.findById(user.id);
  const declarations = await this.declarationsService.findByUser(user.id);
  const notifications = await this.notificationsService.findByUser(user.id);
  
  return {
    user: {
      email: userData.email,
      name: userData.name,
      createdAt: userData.createdAt,
    },
    declarations,
    notifications,
    exportedAt: new Date().toISOString(),
  };
}
```

**Right to Erasure**: Delete all user data.

```typescript
@Delete('me')
async deleteMyAccount(@CurrentUser() user: User) {
  // Cascade delete in schema, or explicit deletion
  await this.prisma.$transaction([
    this.prisma.notification.deleteMany({ where: { userId: user.id } }),
    this.prisma.declaration.deleteMany({ where: { userId: user.id } }),
    this.prisma.user.delete({ where: { id: user.id } }),
  ]);
  
  // Log for audit trail (without PII)
  this.logger.log(`Account deleted: ${user.id}`);
  
  return { message: 'Compte supprimé' };
}
```

**Right to Rectification**: Update personal data.

```typescript
@Patch('me')
async updateMyData(
  @CurrentUser() user: User,
  @Body() dto: UpdateUserDto,
) {
  return this.usersService.update(user.id, dto);
}
```

### Cookie Consent

CNIL requirements for France:
- "Accept All" and "Reject All" buttons must be **equal prominence**
- Pre-checked boxes are **not valid consent**
- Users must be able to **change their choice** at any time
- Consent must be stored and demonstrable

```typescript
// Cookie consent implementation
interface CookieConsent {
  necessary: true; // Always true, required
  analytics: boolean;
  marketing: boolean;
  consentedAt: string;
  version: string;
}

// Store consent
function saveConsent(consent: CookieConsent) {
  localStorage.setItem('cookie-consent', JSON.stringify(consent));
  
  // Send to server for audit trail
  fetch('/api/consent', {
    method: 'POST',
    body: JSON.stringify(consent),
  });
}
```

### Privacy Policy Requirements

Must include:
1. Identity of data controller (your company)
2. Contact details (DPO if applicable)
3. Purposes of processing
4. Legal basis for each purpose
5. Recipients of data
6. Retention periods
7. Data subject rights
8. Right to lodge complaint with CNIL
9. Whether data is transferred outside EU

---

## Rate Limiting

```typescript
// Global rate limiting
await app.register(rateLimit, {
  max: 100,
  timeWindow: '1 minute',
});

// Endpoint-specific limits
const AUTH_LIMIT = {
  max: 5,
  timeWindow: '15 minutes',
};

@Controller('auth')
export class AuthController {
  @Post('magic-link')
  @UseGuards(ThrottlerGuard)
  @Throttle(AUTH_LIMIT.max, AUTH_LIMIT.timeWindow)
  sendMagicLink() { ... }
  
  @Post('verify')
  @UseGuards(ThrottlerGuard)
  @Throttle(AUTH_LIMIT.max, AUTH_LIMIT.timeWindow)
  verify() { ... }
}
```

---

## Input Validation Checklist

### String Inputs
- [ ] Maximum length enforced
- [ ] Trim whitespace
- [ ] Validate format (email, URL, etc.)
- [ ] Escape or sanitize for output context

### Numeric Inputs
- [ ] Type coercion handled
- [ ] Min/max bounds checked
- [ ] NaN/Infinity rejected
- [ ] Precision appropriate for use case

### File Uploads
- [ ] File type validated (magic bytes, not just extension)
- [ ] File size limited
- [ ] Filename sanitized
- [ ] Stored outside web root
- [ ] Scanned for malware (if applicable)

### Arrays/Objects
- [ ] Maximum items limited
- [ ] Each item validated
- [ ] Nested depth limited
- [ ] No prototype pollution

---

## Security Testing

### Automated Checks

```bash
# Dependency vulnerabilities
npm audit

# Secret scanning
git secrets --scan

# SAST (Static Analysis)
npx eslint --ext .ts,.tsx src/
```

### Manual Testing Checklist

- [ ] Authentication bypass attempts
- [ ] Authorization bypass (access other users' data)
- [ ] SQL/NoSQL injection in all inputs
- [ ] XSS in all reflected inputs
- [ ] CSRF on state-changing endpoints
- [ ] Rate limiting effectiveness
- [ ] Error message information leakage
- [ ] Directory traversal in file operations
- [ ] Session fixation
- [ ] JWT manipulation (algorithm confusion, signature stripping)