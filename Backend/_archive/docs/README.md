# Backend - DailyAcc247

> NestJS Backend cho nền tảng bán tài khoản game, nạp tiền game và skin CS2.

---

## 🚀 Quick Start

### Prerequisites

- Node.js 20.x LTS
- PostgreSQL 16.x
- Redis 7.x
- npm hoặc pnpm

### Installation

```bash
# Clone và cd vào Backend
cd Backend

# Install dependencies
npm install

# Setup environment
cp .env.example .env
# Chỉnh sửa .env với credentials của bạn

# Generate Prisma client
npx prisma generate

# Run migrations
npx prisma migrate dev

# Seed database (optional)
npx prisma db seed

# Start development server
npm run start:dev
```

### Available Scripts

| Script | Description |
|--------|-------------|
| `npm run start:dev` | Development với hot-reload |
| `npm run start:prod` | Production mode |
| `npm run build` | Build TypeScript |
| `npm run test` | Run unit tests |
| `npm run test:e2e` | Run e2e tests |
| `npm run lint` | ESLint check |

---

## 📁 Folder Structure

```
Backend/
├── src/
│   ├── common/                    # Shared utilities
│   │   ├── decorators/           # Custom decorators (@CurrentUser, @Roles)
│   │   ├── filters/              # Exception filters
│   │   ├── guards/               # Auth guards (JwtGuard, RolesGuard)
│   │   ├── interceptors/         # Response interceptors
│   │   ├── pipes/                # Validation pipes
│   │   ├── dto/                  # Shared DTOs (PaginationDto)
│   │   └── utils/                # Helper functions (crypto, format)
│   │
│   ├── config/                   # Configuration module
│   │   ├── env.validation.ts     # Zod env schema validation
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
│   │   ├── categories/          # Category management (with tree structure)
│   │   ├── orders/              # Order management
│   │   ├── payments/            # PayOS, PayPal integration
│   │   ├── refund-reports/      # Refund reports (Staff review)
│   │   ├── leaderboard/         # Leaderboard rankings
│   │   ├── topup/               # Game top-up service
│   │   ├── skins/               # CS2 skin trading
│   │   ├── chat/                # Support chat (Socket.io)
│   │   ├── blog/                # Blog/Articles
│   │   ├── wallet/              # User wallet + Withdraw
│   │   ├── excel-sync/          # Excel Online integration
│   │   └── notifications/       # Email, Push notifications
│   │
│   ├── database/                 # Prisma
│   │   ├── prisma.module.ts
│   │   ├── prisma.service.ts
│   │   └── migrations/
│   │
│   ├── jobs/                     # Cron Jobs (BullMQ)
│   │   ├── auto-delivery.job.ts
│   │   ├── auto-cancel.job.ts
│   │   └── excel-sync.job.ts
│   │
│   ├── app.module.ts
│   └── main.ts
│
├── prisma/
│   ├── schema.prisma
│   └── seed.ts
│
├── test/
├── docs/                         # 📍 BẠN ĐANG Ở ĐÂY
├── .env.example
├── nest-cli.json
├── tsconfig.json
└── package.json
```

---

## 📚 Documentation Files

| File | Nội dung |
|------|----------|
| [DATABASE.md](./DATABASE.md) | Prisma schema, relationships, indexes |
| [API_ENDPOINTS.md](./API_ENDPOINTS.md) | Tất cả API endpoints |
| [MODULES.md](./MODULES.md) | Chi tiết từng module |
| [BUSINESS_FLOWS.md](./BUSINESS_FLOWS.md) | Logic nghiệp vụ |
| [ENV_CONFIG.md](./ENV_CONFIG.md) | Environment variables |

---

## 🔗 Related Docs

- Master specs: `specs/` folder
- Frontend docs: `Frontend/docs/`

---

*Last updated: 2026-01-23*
