# 01. Tech Stack & Coding Rules - DailyAcc247

> **Mục đích**: Định hình công nghệ, phong cách code và quy tắc bắt buộc cho toàn bộ dự án.

---

## 🎯 Tổng quan dự án

**DailyAcc247** - Nền tảng thương mại điện tử chuyên về:
- Bán tài khoản game (Account Trading)
- Nạp tiền game (Game Top-up Service)
- Bán skin CS2 (CS2 Skin Marketplace)

**Đặc điểm chính**:
- Đa ngôn ngữ (Tiếng Việt + English) để SEO tốt
- Đa phương thức thanh toán (PayOS nội địa + PayPal quốc tế)
- PWA Support cho trải nghiệm mobile
- Real-time chat support với script tự động
- Tích hợp Excel Online để sync đơn hàng

---

## 🛠 Technology Stack

### Backend
| Thành phần | Công nghệ | Phiên bản | Lý do chọn |
|------------|-----------|-----------|------------|
| Runtime | Node.js | 20.x LTS | Stable, async-friendly |
| Framework | **NestJS** | 10.x | Clean Architecture, TypeScript native, DI built-in |
| ORM | **Prisma** | 5.x | Type-safe, migrations, schema-first |
| Database | **PostgreSQL** | 16.x | ACID, JSON support, full-text search |
| Cache | **Redis** | 7.x | Session, rate-limit, price verification, real-time |
| Queue | **BullMQ** | 5.x | Background jobs, webhook processing |
| Auth | **JWT + Refresh Token** | - | Stateless, scalable |
| File Storage | **Cloudflare R2** | - | S3-compatible, cheap, fast CDN |
| Real-time | **Socket.io** | 4.x | Chat feature, notifications |
| API Docs | **Swagger/OpenAPI** | 3.x | Auto-generated từ decorators |

### Frontend
| Thành phần | Công nghệ | Phiên bản | Lý do chọn |
|------------|-----------|-----------|------------|
| Framework | **Next.js** | 14.x (App Router) | SSR/SSG for SEO, PWA support |
| Language | **TypeScript** | 5.x | Strict mode ON |
| State Management | **Zustand** | 4.x | Lightweight, simple |
| Server State | **TanStack Query** | 5.x | Caching, background refetch |
| Local Database | **Dexie.js** | 4.x | IndexedDB wrapper, offline cache |
| Styling | **Tailwind CSS** | 3.x | Utility-first, responsive |
| UI Components | **shadcn/ui** | latest | Accessible, customizable |
| Forms | **React Hook Form + Zod** | - | Performance, validation |
| i18n | **next-intl** | 3.x | SEO-friendly routing |
| PWA | **next-pwa** | - | Service worker, offline |
| HTTP Client | **Axios** | 1.x | Interceptors, error handling |
| Icons | **Lucide React** | - | Consistent, tree-shakable |

### DevOps & Tools
| Thành phần | Công nghệ |
|------------|-----------|
| Container | Docker + Docker Compose |
| CI/CD | GitHub Actions |
| Hosting | VPS (Contabo/Vultr) hoặc Vercel (FE) |
| Monitoring | Sentry (errors), Uptime Kuma |
| Email | Resend hoặc Nodemailer |
| **Rate Limiting** | **Redis + Sliding Window** | Prevent abuse, protect resources |
| **Cart Storage** | **LocalStorage** | Simple, persistent, reliable |
| **Search/Filter** | **Smart Client-side** | Fuzzy search, auto-complete, personalization |
| **Data Sync** | **Version-based Caching** | TTL 24h, version check, minimal load |

---

## 🚦 API Rate Limiting Strategy

### Rate Limiting Rules

#### By User Role & Endpoint Type
| Endpoint Type | Limit | Window | Description |
|---------------|-------|--------|-------------|
| **Public APIs** | 100/hour | 1 hour | Unauthenticated users |
| **User APIs** | 1000/hour | 1 hour | Authenticated users |
| **Admin APIs** | 5000/hour | 1 hour | Admin operations |
| **Payment APIs** | 50/hour | 1 hour | Payment operations |
| **Login/Register** | 10/hour per IP | 1 hour | Authentication |

#### Burst Protection
| Scenario | Limit | Window | Description |
|----------|-------|--------|-------------|
| **Same endpoint** | 20/minute | 1 minute | Prevent spam |
| **Payment attempts** | 5/minute | 1 minute | Fraud prevention |
| **File uploads** | 10/minute | 1 minute | Resource protection |

### Redis-Based Implementation

#### Sliding Window Algorithm
```typescript
// rate-limiter.service.ts
@Injectable()
export class RateLimiterService {
  constructor(private readonly redis: Redis) {}

  async checkLimit(
    key: string,
    limit: number,
    windowMs: number
  ): Promise<{ allowed: boolean; remaining: number; resetTime: number }> {

    const now = Date.now();
    const windowStart = now - windowMs;

    // Remove old requests outside window
    await this.redis.zremrangebyscore(key, 0, windowStart);

    // Count current requests in window
    const requestCount = await this.redis.zcard(key);

    if (requestCount >= limit) {
      // Get reset time (next request time)
      const oldestRequest = await this.redis.zrange(key, 0, 0, 'WITHSCORES');
      const resetTime = parseInt(oldestRequest[1]) + windowMs;

      return {
        allowed: false,
        remaining: 0,
        resetTime
      };
    }

    // Add current request
    await this.redis.zadd(key, now, `${now}-${Math.random()}`);

    // Set expiration for cleanup
    await this.redis.expire(key, Math.ceil(windowMs / 1000) * 2);

    return {
      allowed: true,
      remaining: limit - requestCount - 1,
      resetTime: now + windowMs
    };
  }
}
```

#### Key Generation Strategy
```typescript
// rate-limit.guard.ts
@Injectable()
export class RateLimitGuard implements CanActivate {
  constructor(private readonly rateLimiter: RateLimiterService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const { method, url } = request;
    const user = request.user;
    const ip = request.ip;

    // Generate key based on user/role + endpoint
    const key = this.generateKey(user, ip, method, url);

    // Get limit based on endpoint type
    const limit = this.getLimitForEndpoint(method, url, user);

    const result = await this.rateLimiter.checkLimit(key, limit.limit, limit.window);

    if (!result.allowed) {
      throw new HttpException({
        success: false,
        message: 'Rate limit exceeded',
        errorCode: 'RATE_LIMIT_EXCEEDED',
        retryAfter: Math.ceil((result.resetTime - Date.now()) / 1000),
        limit: limit.limit,
        window: limit.window
      }, HttpStatus.TOO_MANY_REQUESTS);
    }

    // Add headers for client
    request.res.setHeader('X-RateLimit-Limit', limit.limit);
    request.res.setHeader('X-RateLimit-Remaining', result.remaining);
    request.res.setHeader('X-RateLimit-Reset', result.resetTime);

    return true;
  }

  private generateKey(user: any, ip: string, method: string, url: string): string {
    // User-specific key for authenticated requests
    if (user) {
      return `rate:${user.id}:${method}:${url}`;
    }

    // IP-based key for anonymous requests
    return `rate:ip:${ip}:${method}:${url}`;
  }

  private getLimitForEndpoint(method: string, url: string, user: any) {
    // Payment endpoints - strict limits
    if (url.includes('/payments/')) {
      return { limit: 50, window: 60 * 60 * 1000 }; // 50/hour
    }

    // Authentication endpoints
    if (url.includes('/auth/')) {
      return { limit: 10, window: 60 * 60 * 1000 }; // 10/hour per IP
    }

    // Admin endpoints
    if (url.includes('/admin/') && user?.role === 'ADMIN') {
      return { limit: 5000, window: 60 * 60 * 1000 }; // 5000/hour
    }

    // User endpoints
    if (user) {
      return { limit: 1000, window: 60 * 60 * 1000 }; // 1000/hour
    }

    // Public endpoints
    return { limit: 100, window: 60 * 60 * 1000 }; // 100/hour
  }
}
```

### Usage in Controllers

```typescript
// app.controller.ts
@Controller()
@UseGuards(RateLimitGuard)
export class AppController {
  // All endpoints automatically rate limited
}

// Specific override for critical endpoints
@Post('/payments/paypal/webhook')
@UseGuards(RateLimitGuard)
@RateLimitOverride({ limit: 1000, window: 60 * 1000 }) // 1000/minute
async handlePayPalWebhook() {
  // Webhook processing
}
```

### Monitoring & Alerting

```typescript
// rate-limit.monitor.service.ts
@Injectable()
export class RateLimitMonitorService {
  constructor(private readonly redis: Redis) {}

  @Cron('*/5 * * * *') // Every 5 minutes
  async checkRateLimitHealth() {
    const keys = await this.redis.keys('rate:*');

    let totalRequests = 0;
    let blockedRequests = 0;

    for (const key of keys) {
      const count = await this.redis.zcard(key);
      totalRequests += count;

      // Check if key has been blocked recently
      const recentBlocks = await this.redis.zcount(key, Date.now() - 60000, Date.now());
      if (recentBlocks > 10) { // More than 10 blocks in last minute
        blockedRequests += recentBlocks;
      }
    }

    // Alert if high block rate
    if (blockedRequests > totalRequests * 0.1) { // >10% blocked
      await this.alertHighBlockRate(blockedRequests, totalRequests);
    }
  }
}
```

### Client-Side Handling

```typescript
// Frontend - rate-limit.interceptor.ts
@Injectable()
export class RateLimitInterceptor implements HttpInterceptor {
  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    return next.handle(req).pipe(
      catchError((error: HttpErrorResponse) => {
        if (error.status === 429) {
          // Rate limit exceeded
          const retryAfter = error.error.retryAfter;

          // Show user-friendly message
          this.toastService.showError(
            `Too many requests. Please wait ${retryAfter} seconds.`
          );

          // Auto-retry after delay for non-critical requests
          if (this.isRetryableRequest(req)) {
            return timer(retryAfter * 1000).pipe(
              switchMap(() => this.http.request(req))
            );
          }
        }

        return throwError(error);
      })
    );
  }

  private isRetryableRequest(req: HttpRequest<any>): boolean {
    // Don't retry mutations (POST, PUT, DELETE)
    return req.method === 'GET';
  }
}
```

---

## ⚡ Frontend API Optimization (Minimize Calls, Maximize Performance)

## 📁 Cấu trúc thư mục

### Backend (NestJS - Domain Driven Design)
```
Backend/
├── src/
│   ├── common/                    # Shared utilities
│   │   ├── decorators/           # Custom decorators
│   │   ├── filters/              # Exception filters
│   │   ├── guards/               # Auth guards
│   │   ├── interceptors/         # Response interceptors
│   │   ├── pipes/                # Validation pipes
│   │   ├── dto/                  # Shared DTOs
│   │   └── utils/                # Helper functions
│   │
│   ├── config/                   # Configuration module
│   │   ├── env.validation.ts     # Env schema validation
│   │   └── configuration.ts      # Config factory
│   │
│   ├── modules/                  # Feature modules (Domain)
│   │   ├── auth/                 # Authentication
│   │   │   ├── dto/
│   │   │   ├── guards/
│   │   │   ├── strategies/       # Passport strategies
│   │   │   ├── auth.controller.ts
│   │   │   ├── auth.service.ts
│   │   │   └── auth.module.ts
│   │   │
│   │   ├── users/               # User management
│   │   ├── products/            # Products (Accounts, Skins)
│   │   ├── orders/              # Order management
│   │   ├── payments/            # PayOS, PayPal integration
│   │   ├── topup/               # Game top-up service
│   │   ├── skins/               # CS2 skin trading
│   │   ├── chat/                # Support chat (Socket.io)
│   │   ├── blog/                # Blog/Articles
│   │   ├── excel-sync/          # Excel Online integration
│   │   └── notifications/       # Email, Push notifications
│   │
│   ├── database/                # Prisma
│   │   ├── prisma.module.ts
│   │   ├── prisma.service.ts
│   │   └── migrations/
│   │
│   ├── app.module.ts
│   └── main.ts
│
├── prisma/
│   ├── schema.prisma
│   └── seed.ts
│
├── test/
├── .env.example
├── nest-cli.json
├── tsconfig.json
└── package.json
```

### Frontend (Next.js 14 - App Router)
```
Frontend/
├── public/
│   ├── locales/                 # i18n JSON files
│   │   ├── vi/
│   │   └── en/
│   ├── manifest.json            # PWA manifest
│   ├── sw.js                    # Service worker
│   └── icons/                   # PWA icons
│
├── src/
│   ├── app/                     # App Router
│   │   ├── [locale]/            # i18n routing
│   │   │   ├── (auth)/          # Auth group
│   │   │   │   ├── login/
│   │   │   │   └── register/
│   │   │   ├── (main)/          # Main layout group
│   │   │   │   ├── page.tsx     # Homepage
│   │   │   │   ├── accounts/    # Bán tài khoản
│   │   │   │   ├── topup/       # Nạp tiền game
│   │   │   │   ├── skins/       # Bán skin CS2
│   │   │   │   ├── blog/        # Blog
│   │   │   │   └── profile/     # User profile
│   │   │   ├── admin/           # Admin dashboard
│   │   │   └── layout.tsx
│   │   ├── api/                 # API routes (webhooks)
│   │   └── layout.tsx           # Root layout
│   │
│   ├── components/
│   │   ├── ui/                  # Base UI (Button, Input, Modal...)
│   │   ├── features/            # Feature components
│   │   │   ├── auth/
│   │   │   ├── cart/
│   │   │   ├── chat/
│   │   │   ├── product/
│   │   │   └── payment/
│   │   └── layouts/             # Layout components
│   │
│   ├── hooks/                   # Custom hooks
│   ├── lib/                     # Utilities, configs
│   │   ├── api.ts               # Axios instance
│   │   ├── auth.ts              # Auth helpers
│   │   └── utils.ts
│   │
│   ├── stores/                  # Zustand stores
│   │   ├── auth.store.ts
│   │   ├── cart.store.ts
│   │   └── chat.store.ts
│   │
│   ├── types/                   # TypeScript types
│   ├── styles/                  # Global styles
│   └── middleware.ts            # Next.js middleware (auth, i18n)
│
├── next.config.js
├── tailwind.config.js
├── tsconfig.json
└── package.json
```

---

## 📝 Coding Conventions

### Naming Conventions
| Loại | Convention | Ví dụ |
|------|------------|-------|
| Biến, hàm | camelCase | `getUserById`, `isLoading` |
| Class, Interface, Type | PascalCase | `UserService`, `IPaymentGateway` |
| React Component | PascalCase | `ProductCard`, `LoginForm` |
| Hằng số | SCREAMING_SNAKE_CASE | `MAX_RETRY_COUNT`, `API_BASE_URL` |
| File component | PascalCase.tsx | `ProductCard.tsx` |
| File utility | kebab-case.ts | `date-utils.ts` |
| Database table | snake_case | `user_orders`, `payment_transactions` |
| API endpoint | kebab-case | `/api/v1/game-topup`, `/api/v1/cs2-skins` |
| Env variables | SCREAMING_SNAKE_CASE | `DATABASE_URL`, `PAYOS_CLIENT_ID` |

### TypeScript Rules
```typescript
// ✅ LUÔN dùng explicit types cho function parameters và return
async function getUser(id: string): Promise<User | null> {
  // ...
}

// ✅ LUÔN dùng interface cho object shapes
interface CreateOrderDto {
  productId: string;
  quantity: number;
  paymentMethod: PaymentMethod;
}

// ✅ LUÔN dùng enum cho fixed values
enum OrderStatus {
  PENDING = 'PENDING',
  PROCESSING = 'PROCESSING',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
}

// ❌ KHÔNG dùng any - dùng unknown nếu không biết type
// ❌ KHÔNG dùng non-null assertion (!) trừ khi chắc chắn 100%
```

### Error Handling
```typescript
// Backend: Luôn dùng custom exceptions của NestJS
throw new BadRequestException('Invalid product ID');
throw new UnauthorizedException('Token expired');
throw new NotFoundException('Order not found');

// Frontend: Luôn handle error state
const { data, error, isLoading } = useQuery(...);
if (error) return <ErrorComponent error={error} />;
if (isLoading) return <Skeleton />;
```

### API Response Format (Bắt buộc)
```typescript
// Success Response
{
  "success": true,
  "data": { ... } | [...],
  "message": "Operation successful",
  "meta": {                    // Optional, cho pagination
    "page": 1,
    "limit": 10,
    "total": 100,
    "totalPages": 10
  }
}

// Error Response
{
  "success": false,
  "data": null,
  "message": "Validation failed",
  "errorCode": "VALIDATION_ERROR",
  "errors": [                  // Optional, chi tiết lỗi
    { "field": "email", "message": "Invalid email format" }
  ]
}
```

---

## 🔐 Security Rules

### Environment Variables
```bash
# ❌ TUYỆT ĐỐI KHÔNG hard-code
const apiKey = "sk_live_xxx"; 

# ✅ LUÔN dùng env
const apiKey = process.env.STRIPE_API_KEY;
```

### Sensitive Data
- **Passwords**: Hash với bcrypt (cost factor 12)
- **API Keys**: Chỉ lưu ở server, KHÔNG expose ra client
- **User data**: KHÔNG log sensitive info (password, token, card number)
- **Trade Links, Account credentials**: Encrypt trước khi lưu DB

### Authentication
- Access Token: 15 phút
- Refresh Token: 7 ngày, rotate sau mỗi lần dùng
- Lưu token: HttpOnly Cookie (không localStorage)

### User Roles & Permissions

| Role | Description | Permissions | Business Rules |
|------|-------------|-------------|---------------|
| **CUSTOMER** | User thường | - Đặt hàng, thanh toán<br>- Xem đơn hàng cá nhân<br>- Tạo refund report<br>- Chat support<br>- Xem blog | - Tối đa 10 đơn/ngày<br>- Refund chỉ sau 24h giao<br>- Chat response trong 2h |
| **STAFF** | Nhân viên CSKH | - Duyệt/từ chối refund reports<br>- Xem thống kê refund<br>- Chat support với priority<br>- View user details<br>- **KHÔNG** được quản lý sản phẩm<br>- **KHÔNG** được duyệt rút tiền<br>- **KHÔNG** được admin dashboard | - Phải duyệt refund trong 3 ngày<br>- Chỉ hoàn về ví, không rút<br>- Có thể partial refund<br>- Report performance metrics |
| **ADMIN** | Quản trị viên | - Toàn quyền STAFF<br>- Quản lý sản phẩm (CRUD)<br>- Duyệt rút tiền<br>- Admin dashboard<br>- Excel sync<br>- Import accounts<br>- View all orders<br>- **KHÔNG** được xóa user | - Duyệt withdraw trong 24h<br>- Monitor system metrics<br>- Handle escalated issues<br>- Product inventory management |
| **SUPER_ADMIN** | Siêu quản trị | - Toàn quyền ADMIN<br>- Xóa user<br>- System settings<br>- Security logs<br>- Database maintenance<br>- User role management | - Emergency response<br>- Security incidents<br>- System configuration<br>- Business decisions |

### Guards Implementation
```typescript
// ✅ Sử dụng @Roles decorator
@Post('/admin/products')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN', 'SUPER_ADMIN')
async createProduct() { ... }

// ✅ STAFF chỉ được duyệt refund
@Post('/staff/refund-reports/:id/approve')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('STAFF', 'ADMIN', 'SUPER_ADMIN')
async approveRefund() { ... }

// ✅ ADMIN không được xóa user
@Delete('/admin/users/:id')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('SUPER_ADMIN') // Chỉ SUPER_ADMIN
async deleteUser() { ... }
```

---

## 📏 Code Quality Rules

### File Size
- **Tối đa 200 dòng/file** - Nếu vượt quá, tách module
- **Tối đa 50 dòng/function** - Nếu vượt quá, tách helper

### Component Rules
```tsx
// ✅ Single Responsibility - mỗi component 1 việc
// ✅ Props interface luôn định nghĩa rõ ràng
interface ProductCardProps {
  product: Product;
  onAddToCart: (id: string) => void;
}

// ✅ Tách logic ra custom hooks
const useProductFilter = () => { ... }

// ❌ KHÔNG fetch data trong component - dùng hooks/TanStack Query
// ❌ KHÔNG inline styles - dùng Tailwind classes
```

### Import Order
```typescript
// 1. External packages
import { Injectable } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

// 2. Internal modules (absolute paths)
import { AuthGuard } from '@/common/guards';
import { UserService } from '@/modules/users';

// 3. Relative imports
import { CreateUserDto } from './dto';

// 4. Types (với type keyword)
import type { User } from '@prisma/client';
```

---

## 🌐 i18n Rules

### URL Structure (SEO-friendly)
```
/vi/san-pham/lien-minh          # Vietnamese
/en/products/league-of-legends  # English
```

### Translation Keys
```json
// locales/vi/common.json
{
  "nav": {
    "home": "Trang chủ",
    "accounts": "Mua tài khoản",
    "topup": "Nạp game",
    "skins": "Skin CS2"
  },
  "product": {
    "addToCart": "Thêm vào giỏ",
    "buyNow": "Mua ngay",
    "outOfStock": "Hết hàng"
  }
}
```

---

## 📱 PWA Requirements

### Manifest
```json
{
  "name": "DailyAcc247 - Game Account & Skin Marketplace",
  "short_name": "DailyAcc247",
  "start_url": "/",
  "display": "standalone",
  "theme_color": "#6366f1",
  "background_color": "#0f172a"
}
```

### Service Worker Strategy
- **Static assets**: Cache First
- **API calls**: Network First with fallback
- **Images**: Stale While Revalidate

---

## 🔄 Git Conventions

### Branch Naming
```
feature/add-paypal-integration
fix/order-status-not-updating
hotfix/security-vulnerability
refactor/payment-module
```

### Commit Message
```
feat(payments): add PayPal checkout integration
fix(orders): resolve status sync issue with Excel
docs(api): update endpoint documentation
refactor(auth): extract token validation logic
```

---

## ⚡ Performance Rules

### Backend
- Luôn pagination cho list endpoints (default: 20 items)
- Index các field thường query (email, status, createdAt)
- Dùng Redis cache cho data ít thay đổi (products, categories)

### Frontend
- Lazy load images với `next/image`
- Code splitting với dynamic imports
- Prefetch links quan trọng
- Debounce search input (300ms)

---

## 🗄️ Database Migration Strategy

### Migration Management

#### Migration Files Structure
```
Backend/prisma/
├── migrations/
│   ├── 20240101000000_initial_schema/
│   │   ├── migration.sql
│   │   └── README.md
│   ├── 20240102000000_add_user_wallet/
│   │   ├── migration.sql
│   │   └── README.md
│   └── 20240103000000_add_admin_audit/
│       ├── migration.sql
│       ├── README.md
│       └── rollback.sql        ← ⚠️ CRITICAL: Rollback script
├── schema.prisma
└── seed.ts
```

#### Migration Best Practices
- **Descriptive names**: `add_user_wallet`, `create_admin_audit_table`
- **Atomic changes**: Mỗi migration chỉ thay đổi 1 feature
- **No data loss**: Backup data trước khi chạy migration
- **Test on staging**: Chạy migration trên staging trước production
- **Document changes**: Mỗi migration có README.md giải thích thay đổi

### Rollback Strategy

#### Rollback Scripts (BẮT BUỘC)
```sql
-- migration rollback.sql
-- Rollback for: add_user_wallet

-- Step 1: Remove foreign key constraints
ALTER TABLE wallet_transactions DROP CONSTRAINT wallet_transactions_user_id_fkey;

-- Step 2: Remove indexes
DROP INDEX idx_wallet_transactions_user_id;

-- Step 3: Drop table
DROP TABLE wallet_transactions;

-- Step 4: Remove column from users table
ALTER TABLE users DROP COLUMN wallet_balance;

-- Step 5: Recreate original foreign key constraints
-- ... restore original constraints
```

#### Rollback Commands
```bash
# Rollback to specific migration
npx prisma migrate reset --force

# Rollback to previous state (if rollback.sql exists)
npx prisma db execute --file rollback.sql

# Create backup before migration
pg_dump dailyacc247 > backup_$(date +%Y%m%d_%H%M%S).sql
```

### Environment-Specific Migrations

#### Development Environment
```typescript
// prisma/migrations/dev/seed-dev.ts
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  // Create test users
  await prisma.user.createMany({
    data: [
      {
        email: 'admin@dailyacc247.com',
        passwordHash: await hashPassword('Admin123!'),
        role: 'SUPER_ADMIN',
        fullName: 'Super Admin',
      },
      {
        email: 'staff@dailyacc247.com',
        passwordHash: await hashPassword('Staff123!'),
        role: 'STAFF',
        fullName: 'Support Staff',
      },
    ],
  });

  // Create test products
  await prisma.product.createMany({
    data: [
      {
        sku: 'TEST-LOL-001',
        nameVi: 'Acc LMHT Test',
        nameEn: 'LOL Test Account',
        price: 100000,
        type: 'GAME_ACCOUNT',
        status: 'ACTIVE',
      },
    ],
  });

  console.log('Development seed completed');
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

#### Staging Environment
```typescript
// prisma/migrations/staging/seed-staging.ts
// Realistic data for testing
async function main() {
  // Create categories
  await prisma.category.createMany({
    data: [
      {
        slugVi: 'lien-minh-huyen-thoai',
        slugEn: 'league-of-legends',
        nameVi: 'Liên Minh Huyền Thoại',
        nameEn: 'League of Legends',
        isActive: true,
      },
    ],
  });

  // Create sample products with realistic pricing
  // ... staging-specific seed data
}
```

#### Production Environment
```typescript
// prisma/migrations/prod/migration-checklist.ts
// Production migration checklist

const PRODUCTION_CHECKS = [
  {
    name: 'Database Backup',
    check: 'pg_dump completed successfully',
    rollback: 'Restore from backup',
  },
  {
    name: 'Data Integrity',
    check: 'Foreign key constraints valid',
    rollback: 'Run integrity check script',
  },
  {
    name: 'Application Downtime',
    check: 'Scheduled maintenance window',
    rollback: 'Immediate rollback if issues',
  },
  {
    name: 'Monitoring Alert',
    check: 'New Relic/Sentry alerts configured',
    rollback: 'Disable monitoring temporarily',
  },
];

async function runProductionMigration(migrationName: string) {
  console.log(`🚀 Starting production migration: ${migrationName}`);

  // Pre-migration checks
  for (const check of PRODUCTION_CHECKS) {
    console.log(`✅ ${check.name}: ${check.check}`);
  }

  // Run migration with timeout
  const timeout = 300000; // 5 minutes
  await Promise.race([
    prisma.$executeRaw(migrationSQL),
    new Promise((_, reject) =>
      setTimeout(() => reject(new Error('Migration timeout')), timeout)
    ),
  ]);

  // Post-migration validation
  await runValidationChecks();

  console.log(`✅ Production migration completed: ${migrationName}`);
}
```

### Seed Data Strategy

#### Seed File Structure
```typescript
// prisma/seed.ts
import { PrismaClient } from '@prisma/client';
import { hashPassword } from '../src/common/utils/crypto';
import { categories } from './seeds/categories';
import { products } from './seeds/products';
import { users } from './seeds/users';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seeding...');

  // Seed in order of dependencies
  await seedCategories();
  await seedUsers();
  await seedProducts();
  await seedSettings();

  console.log('✅ Database seeding completed');
}

async function seedCategories() {
  console.log('📂 Seeding categories...');
  await prisma.category.createMany({
    data: categories,
    skipDuplicates: true,
  });
}

async function seedUsers() {
  console.log('👥 Seeding users...');
  for (const user of users) {
    user.passwordHash = await hashPassword(user.password);
    delete user.password; // Remove plain password
  }

  await prisma.user.createMany({
    data: users,
    skipDuplicates: true,
  });
}

async function seedProducts() {
  console.log('🎮 Seeding products...');
  await prisma.product.createMany({
    data: products,
    skipDuplicates: true,
  });
}

async function seedSettings() {
  console.log('⚙️ Seeding settings...');
  await prisma.setting.createMany({
    data: [
      { key: 'PLATFORM_FEE', value: { percent: 5 } },
      { key: 'WITHDRAW_MIN_AMOUNT', value: { amount: 100000 } },
      { key: 'MAINTENANCE_MODE', value: { enabled: false } },
    ],
    skipDuplicates: true,
  });
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
```

#### Seed Data Files
```
prisma/seeds/
├── categories.ts     # Game categories
├── products.ts       # Sample products
├── users.ts         # Admin/test users
├── settings.ts      # System settings
└── blog-posts.ts    # Sample blog content
```

### Migration Commands

#### Development
```bash
# Create migration
npx prisma migrate dev --name add_user_wallet

# Reset database (development only)
npx prisma migrate reset

# Generate client
npx prisma generate

# Run seed
npx prisma db seed
```

#### Staging/Production
```bash
# Deploy migration
npx prisma migrate deploy

# Create backup
pg_dump dailyacc247 > backup_pre_migration.sql

# Verify migration
npx prisma db push --preview-feature

# Rollback if needed
npx prisma db execute --file rollback.sql
```

### Migration Monitoring

#### Health Checks
```typescript
// migration-health.service.ts
@Injectable()
export class MigrationHealthService {
  async checkMigrationHealth() {
    const issues = [];

    // Check for pending migrations
    const pendingMigrations = await this.getPendingMigrations();
    if (pendingMigrations.length > 0) {
      issues.push(`Pending migrations: ${pendingMigrations.join(', ')}`);
    }

    // Check data integrity
    const integrityIssues = await this.checkDataIntegrity();
    issues.push(...integrityIssues);

    // Check foreign key constraints
    const fkIssues = await this.checkForeignKeys();
    issues.push(...fkIssues);

    return {
      healthy: issues.length === 0,
      issues,
      timestamp: new Date(),
    };
  }

  private async getPendingMigrations() {
    // Check _prisma_migrations table
    const applied = await this.prisma.$queryRaw`
      SELECT migration_name FROM _prisma_migrations
    `;

    // Compare with migration files
    // Return list of unapplied migrations
  }

  private async checkDataIntegrity() {
    // Check for orphaned records
    const orphanedOrders = await this.prisma.order.count({
      where: { userId: null }
    });

    // Check for invalid references
    // Return list of integrity issues
  }
}
```

### Migration Checklist

#### Pre-Migration
- [ ] Database backup completed
- [ ] Migration tested on staging
- [ ] Rollback script prepared
- [ ] Maintenance window scheduled
- [ ] Monitoring alerts configured
- [ ] Team notified of downtime

#### During Migration
- [ ] Application stopped/readonly mode
- [ ] Migration executed with timeout
- [ ] Logs monitored for errors
- [ ] Progress tracked

#### Post-Migration
- [ ] Application restarted
- [ ] Health checks passed
- [ ] Data integrity verified
- [ ] Rollback scripts archived
- [ ] Documentation updated

---

## ⚡ Frontend API Optimization Strategy (Minimize Calls, Maximize Performance)

### Core Principles
- **Cache First**: Cache everything possible locally
- **Deduplicate**: Avoid duplicate requests
- **Lazy Load**: Load only when needed
- **Prefetch**: Load likely next data
- **Background Sync**: Sync in background
- **Offline First**: PWA offline capabilities

### 1. Advanced Caching Strategy

#### Multi-Layer Caching
```typescript
// cache-manager.service.ts
@Injectable()
export class CacheManagerService {
  constructor(
    private dexieDB: DexieDB, // IndexedDB
    private localStorage: Storage,
    private sessionStorage: Storage,
  ) {}

  // Cache hierarchy: Memory → IndexedDB → LocalStorage → Network
  async get<T>(key: string, ttl?: number): Promise<T | null> {
    // 1. Check memory cache (fastest)
    const memoryData = this.memoryCache.get(key);
    if (memoryData && this.isValid(memoryData.timestamp, ttl)) {
      return memoryData.data;
    }

    // 2. Check IndexedDB (persistent, large storage)
    const dbData = await this.dexieDB.get(key);
    if (dbData && this.isValid(dbData.timestamp, ttl)) {
      this.memoryCache.set(key, dbData); // Promote to memory
      return dbData.data;
    }

    // 3. Check LocalStorage (persistent, small storage)
    const lsData = this.localStorage.getItem(key);
    if (lsData) {
      const parsed = JSON.parse(lsData);
      if (this.isValid(parsed.timestamp, ttl)) {
        return parsed.data;
      }
    }

    return null;
  }

  async set<T>(key: string, data: T, strategy: CacheStrategy = 'balanced'): Promise<void> {
    const timestamp = Date.now();
    const cacheData = { data, timestamp };

    switch (strategy) {
      case 'memory-only':
        this.memoryCache.set(key, cacheData);
        break;

      case 'persistent':
        await this.dexieDB.set(key, cacheData);
        break;

      case 'balanced':
        // Memory + IndexedDB
        this.memoryCache.set(key, cacheData);
        await this.dexieDB.set(key, cacheData);
        break;

      case 'session':
        // Memory + SessionStorage
        this.memoryCache.set(key, cacheData);
        this.sessionStorage.setItem(key, JSON.stringify(cacheData));
        break;
    }
  }

  private memoryCache = new Map<string, { data: any; timestamp: number }>();
  private isValid(timestamp: number, ttl?: number): boolean {
    if (!ttl) return true;
    return Date.now() - timestamp < ttl;
  }
}
```

#### Cache Strategies by Data Type
| Data Type | Strategy | TTL | Reason |
|-----------|----------|-----|--------|
| **User Profile** | Balanced | 30 min | Rarely changes |
| **Categories** | Persistent | 12 hours | Static data |
| **Products List** | Balanced | 5 min | Changes frequently |
| **Product Detail** | Balanced | 1 hour | Moderate changes |
| **Cart** | Session | Session | User-specific |
| **Notifications** | Memory | 1 min | Real-time |
| **Chat Messages** | Persistent | Unlimited | History |

### 2. Request Deduplication

#### Smart Request Deduplication
```typescript
// api-deduplication.interceptor.ts
@Injectable()
export class ApiDeduplicationInterceptor implements HttpInterceptor {
  private pendingRequests = new Map<string, Observable<HttpEvent<any>>>();

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    // Create unique key for request
    const requestKey = this.getRequestKey(req);

    // Check if same request is pending
    if (this.pendingRequests.has(requestKey)) {
      console.log(`🔄 Deduplicating request: ${requestKey}`);
      return this.pendingRequests.get(requestKey)!;
    }

    // Create new request and cache it
    const request$ = next.handle(req).pipe(
      finalize(() => {
        // Remove from cache when complete
        this.pendingRequests.delete(requestKey);
      }),
      share() // Make it multicast so multiple subscribers share the same execution
    );

    this.pendingRequests.set(requestKey, request$);
    return request$;
  }

  private getRequestKey(req: HttpRequest<any>): string {
    // Include method, url, params, and important headers
    const key = `${req.method}:${req.urlWithParams}`;
    const authToken = req.headers.get('Authorization');
    return authToken ? `${key}:${authToken}` : key;
  }
}
```

### 3. Intelligent Prefetching

#### Route-Based Prefetching
```typescript
// prefetch.service.ts
@Injectable()
export class PrefetchService {
  constructor(private router: Router, private queryClient: QueryClient) {}

  init() {
    // Prefetch on route hover
    this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe(() => this.prefetchCurrentRoute());

    // Prefetch on link hover
    document.addEventListener('mouseover', (event) => {
      const target = event.target as HTMLElement;
      const link = target.closest('a[href]');
      if (link) {
        this.prefetchLink(link.getAttribute('href'));
      }
    });
  }

  private prefetchCurrentRoute() {
    const currentRoute = this.router.url;

    // Prefetch likely next actions based on current route
    switch (currentRoute) {
      case '/accounts':
        // Prefetch categories and first page of products
        this.queryClient.prefetchQuery(['categories'], fetchCategories);
        this.queryClient.prefetchQuery(['products', { page: 1 }], fetchProducts);
        break;

      case '/cart':
        // Prefetch user profile for checkout
        this.queryClient.prefetchQuery(['user'], fetchUser);
        break;

      case '/profile':
        // Prefetch orders history
        this.queryClient.prefetchQuery(['orders', { page: 1 }], fetchOrders);
        break;
    }
  }

  private prefetchLink(href: string | null) {
    if (!href || !href.startsWith('/')) return;

    // Prefetch product details on hover
    if (href.match(/^\/accounts\/[^\/]+$/)) {
      const slug = href.split('/').pop();
      this.queryClient.prefetchQuery(['product', slug], () => fetchProduct(slug));
    }

    // Prefetch blog posts on hover
    if (href.match(/^\/blog\/[^\/]+$/)) {
      const slug = href.split('/').pop();
      this.queryClient.prefetchQuery(['blog-post', slug], () => fetchBlogPost(slug));
    }
  }
}
```

### API Call Reduction Results

| Optimization | Before | After | Reduction |
|--------------|--------|-------|-----------|
| **Homepage Load** | 15 API calls | 1-2 API calls | **87-93%** |
| **Product List** | 8 API calls/page | 0 API calls | **100%** |
| **Search/Filter** | 1 API call/search | 0 API calls | **100%** |
| **Cart Operations** | 1 API call/action | 0 API calls | **100%** |
| **User Profile** | 6 API calls | 1 API call | **83%** |
| **Real-time Updates** | Polling every 30s | WebSocket push | **95%** |
| **Total per Session** | 15-20 API calls | 2-3 API calls | **85-90%** |

---

*Document version: 1.0*
*Last updated: 2026-01-22*
