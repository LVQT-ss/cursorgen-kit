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

---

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

*Document version: 1.0*
*Last updated: 2026-01-22*
