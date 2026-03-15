# Backend Modules - KeyHay

> Chi tiết từng module trong NestJS backend.

---

## 📦 Module Structure

Mỗi module tuân theo cấu trúc:

```
modules/
└── feature-name/
    ├── dto/
    │   ├── create-feature.dto.ts
    │   └── update-feature.dto.ts
    ├── feature.controller.ts
    ├── feature.service.ts
    └── feature.module.ts
```

---

## 🔐 Auth Module

### Files

```
modules/auth/
├── dto/
│   ├── register.dto.ts
│   ├── login.dto.ts
│   ├── refresh-token.dto.ts
│   └── google-login.dto.ts
├── strategies/
│   ├── jwt.strategy.ts
│   └── jwt-refresh.strategy.ts
├── auth.controller.ts
├── auth.service.ts
└── auth.module.ts
```

### Dependencies

- `PassportModule`, `JwtModule` (async config from `ConfigService`)

### Exports

- `AuthService`, `JwtModule`

### Key Logic

- **Register**: Check email uniqueness → hash password (bcrypt) → create user → generate JWT tokens → save refresh token
- **Login**: Find user by email → verify password → generate tokens → update `lastLoginAt`
- **Google Login**: Verify Google `id_token` via `google-auth-library` → find or create user → link Google account → generate JWT tokens
- **Refresh**: Verify refresh token in DB → delete old token (rotation) → issue new token pair
- **Logout**: Delete specific or all refresh tokens for user

### Controller Endpoints

| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| POST | `/auth/register` | Public | Register new user |
| POST | `/auth/login` | Public | Login with email/password |
| POST | `/auth/google` | Public | Login with Google |
| POST | `/auth/refresh` | Public | Refresh access token |
| POST | `/auth/logout` | JWT | Logout (delete tokens) |
| GET | `/auth/me` | JWT | Get current user profile |

---

## 🎮 Products Module

### Files

```
modules/products/
├── dto/
│   ├── create-product.dto.ts
│   ├── create-product-with-plans.dto.ts
│   ├── update-product.dto.ts
│   ├── import-accounts.dto.ts
│   └── product-filter.dto.ts
├── products.controller.ts
├── products.service.ts
└── products.module.ts
```

### Dependencies

- `AuthModule`

### Exports

- `ProductsService`

### Key Logic

- **CRUD** with slug generation (Vietnamese diacritics removal), category validation, parent/child product relationships
- **Plans/Variants**: Parent product with child variants (e.g. 1-month, 3-month plans)
- **Account Import**: Encrypt credentials with AES-256 → bulk create → update stock → emit `ACCOUNTS_IMPORTED` event (triggers auto-delivery)
- **Inventory Management**: Stats, low-stock alerts, account listing with decrypted credentials (admin)
- **Caching**: Product lists cached 1 min, individual products 5 min via `cache-manager`
- **View Count**: Redis-based counter, syncs to DB every 10 views
- **Sibling Variants**: Finds related products sharing the same base name (e.g. "CapCut Pro 7 ngày" ↔ "CapCut Pro 28 ngày")

### Controller Endpoints

| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| POST | `/products` | Admin | Create product |
| POST | `/products/with-plans` | Admin | Create product with plan variants |
| GET | `/products` | Public | List products (filtered, paginated) |
| GET | `/products/admin/all` | Admin | List all products (including inactive) |
| GET | `/products/:id` | Public | Get product by ID |
| GET | `/products/slug/:slug` | Public | Get product by slug (with related, siblings) |
| GET | `/products/:id/plans` | Public | Get product plan variants |
| PATCH | `/products/:id` | Admin | Update product |
| POST | `/products/:id/import-accounts` | Admin | Import accounts to product |
| DELETE | `/products/:id` | Admin | Delete product |
| GET | `/products/admin/inventory-stats` | Staff+ | Inventory statistics |
| GET | `/products/admin/low-stock` | Staff+ | Low stock products |
| GET | `/products/:id/accounts` | Staff+ | Product accounts (decrypted) |

---

## 🛒 Orders Module

### Files

```
modules/orders/
├── dto/
│   ├── create-order.dto.ts
│   └── order-filter.dto.ts
├── orders.controller.ts
├── orders.service.ts
├── order-delivery.service.ts
├── order-delivery.listener.ts
└── orders.module.ts
```

### Dependencies

- `CommonModule`, `MailModule`, `WalletModule` (forwardRef), `PaymentsModule` (forwardRef)

### Exports

- `OrdersService`, `OrderDeliveryService`

### Key Logic

- **Create Order**: Server-side price calculation (ignores client prices) → validate products → create order + items → handle payment (Wallet: instant deduct + trigger delivery; PayOS/PayPal: create payment link)
- **Order Delivery** (`OrderDeliveryService`): Find available accounts (FIFO) → decrypt credentials → save to `deliveredData` → mark accounts as SOLD → update stock → set order COMPLETED → send email with credentials
- **Auto-delivery**: Triggered by event listener on `ACCOUNTS_IMPORTED` → delivers all pending PAID orders
- **Expired Orders**: Cron cancels PAID orders after 7 days → refund to wallet

### Controller Endpoints

| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| POST | `/orders` | JWT | Create new order |
| GET | `/orders` | JWT | Get user's orders |
| GET | `/orders/:orderNumber` | JWT | Get order by number |
| GET | `/orders/admin/all` | Admin | List all orders |
| GET | `/orders/admin/delivery/pending` | Admin | Deliver pending orders |
| POST | `/orders/admin/delivery/trigger` | Admin | Manual delivery trigger |
| PATCH | `/orders/admin/:id/status` | Admin | Update order status |
| POST | `/orders/admin/:id/deliver` | Admin | Manual deliver single order |

---

## 💳 Payments Module

### Files

```
modules/payments/
├── dto/
│   ├── create-payos-payment.dto.ts
│   └── create-paypal-payment.dto.ts
├── services/
│   ├── payos.service.ts
│   └── paypal.service.ts
├── payments.controller.ts
├── payments.service.ts
└── payments.module.ts
```

### Dependencies

- `HttpModule`, `WalletModule` (forwardRef), `DepositPromotionsModule`, `SettingsModule`

### Exports

- `PaymentsService`, `PayOSService`

### Key Logic

- **PayOS Integration** (`PayOSService`): Create payment links, verify webhook signatures, get payment info, cancel links
- **PayPal Integration** (`PayPalService`): Create orders, capture payments, create deposit orders
- **Webhook Handling**: Optimistic locking (`UPDATE WHERE status = 'PENDING'`) to prevent double-credit race conditions
- **Deposit Payments**: Anti-spam (max 5 per 30 min, max 50M VND), reuse existing pending deposit, unique orderCode via `crypto.randomInt`
- **Pending Deposit Confirmation**: Batch-confirm pending deposits by querying gateway API (fallback when webhook doesn't arrive)
- **PayPal Deposits**: Convert VND → USD using configurable deposit rate from settings

### Controller Endpoints

| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| POST | `/payments/payos` | JWT | Create PayOS payment |
| POST | `/payments/paypal` | JWT | Create PayPal payment |
| POST | `/payments/paypal/capture/:paypalOrderId` | JWT | Capture PayPal payment |
| GET | `/payments/status/:orderId` | JWT | Get payment status |
| POST | `/payments/payos/webhook` | Public | PayOS webhook |
| POST | `/payments/paypal/webhook` | Public | PayPal webhook |

---

## 💰 Wallet Module

### Files

```
modules/wallet/
├── dto/
│   ├── create-deposit.dto.ts
│   ├── create-transaction.dto.ts
│   └── wallet-filter.dto.ts
├── wallet.controller.ts
├── wallet.service.ts
└── wallet.module.ts
```

### Dependencies

- `PaymentsModule` (forwardRef)

### Exports

- `WalletService`

### Key Logic

- **Wallet Balance**: Get balance + withdrawable amount (50% of balance)
- **Atomic Transactions**: Uses `updateMany` with `WHERE walletBalance >= amount` for deductions (prevents race condition/double-spend)
- **Transaction Types**: DEPOSIT, PURCHASE, REFUND, WITHDRAW — all recorded with `balanceBefore`/`balanceAfter`
- **Deposit**: Creates payment via `PaymentsService` (PayOS or PayPal)
- **Pending Deposits**: List/cancel pending deposit payments within 30-min window
- **Wallet Stats**: Aggregated stats by transaction type (optimized with `groupBy`)

### Controller Endpoints

| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| GET | `/wallet/balance` | JWT | Get wallet balance |
| GET | `/wallet/transactions` | JWT | Get transaction history |
| GET | `/wallet/stats` | JWT | Get wallet statistics |
| POST | `/wallet/deposit` | JWT | Create deposit |
| GET | `/wallet/deposits/pending` | JWT | List pending deposits |
| POST | `/wallet/deposits/:id/cancel` | JWT | Cancel pending deposit |
| POST | `/wallet/deposits/confirm-all` | JWT | Batch-confirm pending deposits |

---

## 💸 Withdraw Module

### Files

```
modules/withdraw/
├── dto/
│   ├── create-withdraw.dto.ts
│   └── withdraw-filter.dto.ts
├── withdraw.controller.ts
├── withdraw.service.ts
└── withdraw.module.ts
```

### Dependencies

- `WalletModule`

### Exports

- `WithdrawService`

### Key Logic

- **Create Withdrawal**: Check no pending withdrawal → verify withdrawable amount (50% of balance) → atomic wallet deduction → create request (PENDING)
- **Admin Approval**: Update status to APPROVED/COMPLETED
- **Admin Rejection**: Refund wallet atomically → update status to REJECTED

---

## 💸 Refund Reports Module

### Files

```
modules/refund-reports/
├── dto/
│   ├── create-refund-report.dto.ts
│   ├── approve-refund.dto.ts
│   └── refund-filter.dto.ts
├── refund-reports.controller.ts
├── refund-reports-staff.controller.ts
├── refund-reports.service.ts
└── refund-reports.module.ts
```

### Dependencies

- `WalletModule`, `NotificationModule`

### Exports

- `RefundReportsService`

### Key Logic

- **Create Report**: Validate order is COMPLETED with no existing report → generate `RR-YYYYMMDD-XXXX` number → create report (PENDING) → notify staff
- **Staff Approve**: Update report → refund to wallet via `WalletService` → mark COMPLETED → notify user
- **Staff Reject**: Update report → notify user

### Controller Endpoints

**User** (`/refund-reports`):
| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| POST | `/refund-reports` | JWT | Create refund report |
| GET | `/refund-reports` | JWT | List user's reports |
| GET | `/refund-reports/:id` | JWT | Get report detail |

**Staff** (`/staff/refund-reports`):
| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| GET | `/staff/refund-reports` | Staff+ | List pending reports |
| POST | `/staff/refund-reports/:id/approve` | Staff+ | Approve refund |
| POST | `/staff/refund-reports/:id/reject` | Staff+ | Reject refund |

---

## 💬 Chat Module

### Files

```
modules/chat/
├── dto/
│   └── create-message.dto.ts
├── chat.gateway.ts        # Socket.io WebSocket gateway
├── chat.controller.ts
├── chat.service.ts
└── chat.module.ts
```

### Dependencies

- `AIModule`, `AuthModule`

### Exports

- `ChatService`, `ChatGateway`

### Key Logic

- **Single-Thread Model**: 1 user = 1 conversation. Auto-reopens closed/resolved conversations.
- **Socket.io Gateway** (`ChatGateway`): JWT auth on connection → join user rooms → real-time message broadcast → admin room notifications
- **AI Auto-Reply**: Language picker on first message → AI (Gemini) processes messages → can suggest products, create orders, escalate to staff
- **Chat-to-Order Flow**: AI suggests product → user confirms → wallet deduction + order creation → delivery triggered
- **Keyword Fallback**: If AI unavailable, matches against `ChatScript` keyword database
- **Rate Limiting**: 10 messages/min per user (in-memory)
- **Admin Features**: Assign conversation to staff, unassign (hand back to AI), resolve, quick reply templates
- **Auto-Close**: Cron (hourly) closes idle conversations after 24 hours

### WebSocket Events

| Event | Direction | Description |
|-------|-----------|-------------|
| `joinRoom` | Client → Server | Join conversation room |
| `leaveRoom` | Client → Server | Leave room |
| `chat:message` | Server → Client | New message in room |
| `chat:conversationUpdate` | Server → Admin | Conversation update notification |
| `chat:escalation` | Server → Admin | Escalation alert |
| `notification:new` | Server → Client | Real-time notification |

---

## 🎮 Topup Module

### Files

```
modules/topup/
├── dto/
│   ├── create-topup.dto.ts
│   ├── create-service.dto.ts
│   ├── update-service.dto.ts
│   └── update-topup-status.dto.ts
├── topup.controller.ts
├── topup.service.ts
└── topup.module.ts
```

### Dependencies

- `PrismaModule`, `CommonModule`

### Exports

- `TopupService`

### Key Logic

- **Create Topup Request**: Validate service → check wallet balance → atomic wallet deduction → encrypt game credentials (AES-256) → create request (PENDING)
- **Service Management** (Admin): CRUD for `GameTopupService` with pricing options, input types, categories
- **Request Processing** (Admin): Update status (PENDING → PROCESSING → COMPLETED/FAILED) → auto-refund on FAILED
- **Service Discovery**: By category ID (includes child categories), by slug

---

## 💎 Skins Module

### Files

```
modules/skins/
├── dto/
│   ├── create-trade.dto.ts
│   ├── create-skin.dto.ts
│   └── create-skin-order.dto.ts
├── skins.controller.ts
├── skins.service.ts
├── skin-price-sync.service.ts
└── skins.module.ts
```

### Dependencies

- `PrismaModule`, `CommonModule`, `WalletModule` (forwardRef), `SettingsModule`

### Exports

- `SkinsService`

### Key Logic

- **CS2 Skin Marketplace**: Browse 33k+ skins grouped by weapon + skinType with price ranges
- **Grouped View** (`findGrouped`): Raw SQL aggregation → one card per skin pattern with min/max price, variant count, available count
- **Variant View** (`findVariants`): All exteriors (FN/MW/FT/WW/BS) + StatTrak combos for a pattern
- **Order-Based Purchase** (`createSkinOrder`): Specify weapon + skinType + exterior + statTrak → calculate selling price (market price × markup%) → atomic wallet deduction → if in stock: mark skin unavailable; if not: create placeholder + PENDING request for admin
- **Trade Request** (legacy): Direct skin purchase by ID → encrypt Steam trade link → wallet deduction
- **Price Sync** (`SkinPriceSyncService`): Cron every 4 hours → fetch from Skinport API → batch update market prices → recalculate selling prices with configurable markup
- **Estimated Prices**: Fallback when Skinport API is geo-blocked — assigns prices based on rarity + exterior + StatTrak multipliers
- **Version-Based Cache**: `skins.dataVersion` in SystemSetting → client-side Dexie cache invalidation

---

## 🤖 AI Module

### Files

```
modules/ai/
├── providers/
│   └── gemini.provider.ts
├── prompts/
│   └── system-prompt.ts
├── ai.service.ts
└── ai.module.ts
```

### Dependencies

- `ConfigModule`

### Exports

- `AIService`

### Key Logic

- **Gemini Integration**: Uses Google Gemini API for intelligent chat replies
- **Product Catalog Context**: Fetches active products → builds catalog string → includes in system prompt (cached 5 min)
- **Action Types**: `NONE`, `SUGGEST_PRODUCT`, `CREATE_ORDER`, `ESCALATE`
- **Rate Limiting**: 5 AI calls/min per user (in-memory)
- **Availability Check**: `isAvailable` property checks if API key is configured

---

## 📝 Blog Module

### Files

```
modules/blog/
├── dto/
│   ├── create-blog-post.dto.ts
│   └── update-blog-post.dto.ts
├── blog.controller.ts
├── blog.service.ts
└── blog.module.ts
```

### Dependencies

- `CommonModule`

### Exports

- `BlogService`

### Key Logic

- **Public**: List published posts (paginated, by category slug), get post by slug
- **Admin**: Full CRUD with publish/unpublish, category assignment, author tracking

---

## 📁 Categories Module

### Files

```
modules/categories/
├── categories.controller.ts
├── categories.service.ts
└── categories.module.ts
```

### Dependencies

- None (standalone)

### Exports

- `CategoriesService`

### Key Logic

- CRUD for categories with parent/child tree structure
- Associated with `DomainType` for domain-level grouping

---

## 🌐 Domain Types Module

### Files

```
modules/domain-types/
├── dto/
├── domain-types.controller.ts
├── domain-types.service.ts
└── domain-types.module.ts
```

### Dependencies

- `PrismaModule`

### Exports

- `DomainTypesService`

### Key Logic

- CRUD for `DomainType` entities (e.g., GAME, WEBAPP, SKINS)
- Each domain type has slugs, names, descriptions, icon (bilingual Vi/En)
- Categories are associated with domain types
- Public endpoint returns domain types with nested categories

---

## 👥 Users Module

### Files

```
modules/users/
├── users.controller.ts
├── users.service.ts
└── users.module.ts
```

### Dependencies

- None (standalone)

### Exports

- `UsersService`

### Key Logic

- Admin CRUD for users (list, get, update, delete)
- User profile management (role, status, permissions)

---

## 🔔 Notification Module

### Files

```
modules/notification/
├── dto/
│   └── create-notification.dto.ts
├── notification.controller.ts
├── notification.service.ts
├── notification.listener.ts
└── notification.module.ts
```

### Dependencies

- None (uses `ModuleRef` to lazily resolve `ChatGateway`)

### Exports

- `NotificationService`

### Key Logic

- **Create Notification**: Save to DB (bilingual Vi/En) → get unread count → emit real-time via `ChatGateway.sendNotificationToUser()`
- **Event Listener** (`NotificationListener`): Listens for app events (`ORDER_CREATED`, `ORDER_COMPLETED`, `ORDER_CANCELLED`, `CHAT_NEW_MESSAGE`) → creates appropriate notifications
- **User Endpoints**: List notifications, mark as read, count unread

---

## 📊 Stats Module

### Files

```
modules/stats/
├── stats.controller.ts
├── stats.service.ts
└── stats.module.ts
```

### Dependencies

- `PrismaModule`

### Key Logic

- **Dashboard Stats**: Total users, revenue, orders, products (in-memory cache, 5-min TTL)
- **Revenue Charts**: Daily/monthly/yearly aggregation with date range filtering
- **Product Stats**: Top selling products, category distribution
- **Customer Stats**: New registrations, active users, top spenders
- Admin-only endpoints

---

## 🏆 Leaderboard Module

### Files

```
modules/leaderboard/
├── leaderboard.controller.ts
├── leaderboard.service.ts
└── leaderboard.module.ts
```

### Dependencies

- `PrismaModule`

### Exports

- `LeaderboardService`

### Key Logic

- **Three Leaderboards**: Top wallet balance, top spending, top purchase count
- **In-Memory Cache**: 15-minute TTL, auto-refreshed on request
- **Ranking Calculation**: Aggregates from orders, topup requests, skin trades (excludes ADMIN/STAFF/SUPER_ADMIN)
- Used by `SyncModule` for frontend data sync

---

## ⭐ Reactions Module

### Files

```
modules/reactions/
├── dto/
│   ├── create-comment.dto.ts
│   ├── update-comment.dto.ts
│   └── admin-update-comment.dto.ts
├── reactions.controller.ts   # ReactionsController, AdminCommentsController, UserLikesController
├── reactions.service.ts
└── reactions.module.ts
```

### Dependencies

- `PrismaModule`

### Exports

- `ReactionsService`

### Key Logic

- **Likes**: Toggle like on products → checks purchase across product family (parent + children + siblings)
- **Comments**: Create (with optional rating), edit own, delete own → admin approval required
- **Admin Comments**: Approve/reject, bulk approve, feature/unfeature, edit
- **Product Family**: `getProductFamilyIds()` resolves parent/child/sibling relationships for purchase verification

### Controllers

- `ReactionsController` (`/reactions`) — Like/comment endpoints
- `AdminCommentsController` (`/admin/comments`) — Admin moderation
- `UserLikesController` (`/user/likes`) — User's liked products

---

## 💎 Deposit Promotions Module

### Files

```
modules/deposit-promotions/
├── dto/
│   ├── create-deposit-promotion.dto.ts
│   └── update-deposit-promotion.dto.ts
├── deposit-promotions.controller.ts
├── deposit-promotions.service.ts
└── deposit-promotions.module.ts
```

### Dependencies

- `PrismaModule`

### Exports

- `DepositPromotionsService`

### Key Logic

- CRUD for deposit bonus promotions (discount percent, min amount, max bonus, date range)
- Active promotion lookup with caching (5-min TTL via `cache-manager`)
- Used by `PaymentsModule` to apply deposit bonuses

---

## 🔧 Settings Module

### Files

```
modules/settings/
├── dto/
│   └── settings.dto.ts
├── settings.controller.ts
├── settings.service.ts
└── settings.module.ts
```

### Dependencies

- None (uses `PrismaService` directly)

### Exports

- `SettingsService`

### Key Logic

- CRUD for `SystemSetting` (key-value config store with categories)
- **Public Settings**: Exposed without auth for frontend configuration
- **Type-Safe Getter**: `getValue<T>(key, defaultValue)` with JSON parsing support
- Used by: `PaymentsModule` (deposit rate), `SkinsModule` (markup percentage), `SkinPriceSyncService`

---

## 🔄 Sync Module

### Files

```
modules/sync/
├── sync.controller.ts
├── sync.service.ts
└── sync.module.ts
```

### Dependencies

- `PrismaModule`, `LeaderboardModule`

### Key Logic

- **Version Check**: Returns `updatedAt` timestamps for products, categories, blog posts, skins, topup services
- **Full Data Sync**: Endpoints to fetch full datasets for client-side IndexedDB caching (products, categories, blog posts, skins, topup services)
- **Leaderboard Sync**: Includes leaderboard data in sync response
- Frontend compares versions → only re-fetches stale data

---

## 📦 Import Module

### Files

```
modules/import/
├── import.data.ts        # Static data: Steam games, gacha games, plans, reroll accounts
├── import.controller.ts
├── import.service.ts
└── import.module.ts
```

### Dependencies

- `PrismaModule`, `ConfigModule`

### Exports

- `ImportService`

### Key Logic

- **Seed Data Import**: Creates DomainTypes, Categories, Products, TopupServices from predefined data
- **Steam Full Scan**: Fetches game list from Steam API → creates categories + products
- **Gacha Games**: Imports predefined gacha game topup services with pricing options
- **Reroll Accounts**: Imports gaming reroll account products
- Admin-only import trigger endpoints

---

## 🗂️ Storage Module

### Files

```
modules/storage/
├── storage.controller.ts
├── storage.service.ts
└── storage.module.ts
```

### Dependencies

- `ConfigModule`

### Exports (Global)

- `StorageService`

### Key Logic

- **Cloudflare R2** integration via AWS S3 SDK
- Upload files with folder organization, UUID-based filenames
- Generate pre-signed URLs for private files
- Delete files, list files in folder
- Used across the application for image/file uploads

---

## 🌍 Translation Module

### Files

```
modules/translation/
├── translation.controller.ts
├── translation.service.ts
└── translation.module.ts
```

### Dependencies

- `PrismaModule`

### Exports

- `TranslationService`

### Key Logic

- **Google Translate API** integration via `google-translate-api-x` (ESM lazy-loaded)
- Single text translation and batch translation
- Translate entire product/category/blog records (Vi ↔ En)
- Admin endpoints for translating content on demand

---

## 📧 Mail Module

### Files

```
modules/mail/
├── mail.service.ts
└── mail.module.ts
```

### Dependencies

- `ConfigModule`

### Exports (Global)

- `MailService`

### Key Logic

- **Nodemailer/SMTP** transport (configurable host, port, user, pass)
- Graceful degradation: logs warning if SMTP not configured, doesn't fail
- Email templates: Order completed (with account credentials), payment success, refund notifications
- Used by `OrderDeliveryService` for delivery emails

---

## 🏥 Health Module

### Files

```
modules/health/
├── health.controller.ts
└── health.module.ts
```

### Dependencies

- `TerminusModule`, `HttpModule`, `PrismaModule`

### Key Logic

- **Health Check Endpoint** (`GET /health`): Public, no auth required
- Checks: HTTP ping (NestJS docs), memory heap (< 150 MB), database connection (Prisma ping)
- Uses `@nestjs/terminus` for standardized health check responses

---

## 🛡️ Activity Log Module

### Files

```
modules/activity-log/
├── activity-log.controller.ts
├── activity-log.service.ts
└── activity-log.module.ts
```

### Dependencies

- None (standalone)

### Exports (Global)

- `ActivityLogService`

### Key Logic

- **Admin Activity Logging**: Records admin actions (CREATE, UPDATE, DELETE, READ) with resource type, old/new values, IP address, user agent
- **Query Logs**: Filter by admin, resource type, action, date range (paginated)
- Used via `@LogActivity()` decorator + `ActivityLogInterceptor` on admin endpoints

---

## 📂 Service Projects Module

### Files

```
modules/service-projects/
├── dto/
│   ├── create-project.dto.ts
│   ├── update-project.dto.ts
│   ├── project-filter.dto.ts
│   └── create-message.dto.ts
├── service-projects.controller.ts
├── service-projects.service.ts
└── service-projects.module.ts
```

### Dependencies

- `PrismaModule`

### Exports

- `ServiceProjectsService`

### Key Logic

- **WEBAPP Project Management**: Full lifecycle for CODE_FIX, WEB_DEV, MOBILE_APP services
- **Status Flow**: `PENDING → QUOTED → DEPOSIT_PAID → IN_PROGRESS → REVIEW → FINAL_PAYMENT → COMPLETED` (with MILESTONE_REVIEW and REVISION branches, CANCELLED from most states)
- **Tier-Based Payments**: Basic (100% upfront), Standard (30% deposit + 70% final), Premium (20% deposit + 40% milestone + 40% final)
- **Submission Fee**: Deducted from wallet on project creation (Basic: 50K, Standard: 100K, Premium: 200K VND)
- **Project Messaging**: Customer/admin/system messages with content types (TEXT, FILE, IMAGE, STATUS_UPDATE)

### Controller Endpoints

**Customer:**
| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| POST | `/service-projects` | JWT | Submit new project |
| GET | `/service-projects` | JWT | List my projects |
| GET | `/service-projects/:id` | JWT | Project detail + messages |
| POST | `/service-projects/:id/messages` | JWT | Send message |

**Admin:**
| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| GET | `/service-projects/admin/all` | Admin | List all with filters |
| GET | `/service-projects/admin/stats` | Admin | Dashboard stats |
| PATCH | `/service-projects/admin/:id/quote` | Admin | Send quotation |
| PATCH | `/service-projects/admin/:id/status` | Admin | Update status |
| PATCH | `/service-projects/admin/:id/progress` | Admin | Update progress |
| PATCH | `/service-projects/admin/:id/cancel` | Admin | Cancel with refund |

---

## 🔧 Common Module

### Files

```
common/
├── common.module.ts          # @Global — exports CryptoService
├── crypto/
│   └── crypto.service.ts     # AES-256 encryption/decryption
├── decorators/
│   ├── current-user.decorator.ts   # @CurrentUser() — extract user from JWT
│   ├── roles.decorator.ts          # @Roles('ADMIN') — role-based access
│   ├── public.decorator.ts         # @Public() — skip auth
│   └── activity-log.decorator.ts   # @LogActivity() — audit logging metadata
├── guards/
│   ├── jwt-auth.guard.ts           # JWT verification (skips @Public routes)
│   ├── roles.guard.ts              # Role-based access control
│   └── permissions.guard.ts        # Granular view/edit permission check
├── filters/
│   └── all-exceptions.filter.ts    # Global exception handler
├── interceptors/
│   ├── response.interceptor.ts     # Wraps responses in standard format
│   └── activity-log.interceptor.ts # Auto-logs admin actions
├── throttler/
│   └── redis-throttler.storage.ts  # Redis-backed rate limiting storage
├── dto/
│   └── pagination.dto.ts           # Base pagination DTO (page, limit, sortBy, sortOrder)
└── adapters/
```

### PermissionsGuard

Supports 3 permission formats:

| Decorator | Required | Allows if user has |
|-----------|----------|-------------------|
| `@SetMetadata('permission', 'blog')` | Any blog permission | `blog`, `blog:view`, or `blog:edit` |
| `@SetMetadata('permission', 'blog:edit')` | Edit permission | `blog:edit` or `blog` (legacy) |
| `@SetMetadata('permission', 'blog:view')` | View permission | `blog:view`, `blog:edit`, or `blog` |

- SUPER_ADMIN bypasses all permission checks
- Permissions stored in `User.permissions` (String array)

---

## ⏰ Jobs Module

### Files

```
jobs/
├── jobs.module.ts
├── order-delivery.job.ts      # Cron jobs for order delivery
├── processors/
│   └── order.processor.ts     # (DISABLED) BullMQ queue processor
└── queues/
    └── order.queue.ts         # (DISABLED) BullMQ queue service
```

### Dependencies

- `OrdersModule`, `PrismaModule`

### Key Logic

- **Cancel Expired Orders**: Cron (hourly) → find PAID orders > 7 days → refund to wallet → cancel
- **Manual Delivery Trigger**: Callable from admin panel
- Queue-based processing (BullMQ) is disabled — direct delivery is used instead

---

## ⚙️ Config Module

### Files

```
config/
├── config.module.ts
├── config.provider.ts
├── configuration.ts       # Main config factory
└── env.validation.ts      # Zod schema for env validation
```

### Configuration Keys

| Category | Keys |
|----------|------|
| Application | `PORT`, `API_PREFIX`, `NODE_ENV` |
| Database | `DATABASE_URL` |
| Redis | `REDIS_HOST`, `REDIS_PORT`, `REDIS_PASSWORD`, `REDIS_DB` |
| JWT | `JWT_SECRET`, `JWT_ACCESS_EXPIRY`, `JWT_REFRESH_SECRET`, `JWT_REFRESH_EXPIRY` |
| Encryption | `ENCRYPTION_KEY` |
| PayOS | `PAYOS_CLIENT_ID`, `PAYOS_API_KEY`, `PAYOS_CHECKSUM_KEY`, `PAYOS_WEBHOOK_URL` |
| PayPal | `PAYPAL_CLIENT_ID`, `PAYPAL_CLIENT_SECRET`, `PAYPAL_MODE`, `PAYPAL_WEBHOOK_ID` |
| Cloudflare R2 | `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET_NAME`, `R2_PUBLIC_URL` |
| Email | `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM` |
| Google | `GOOGLE_CLIENT_ID`, `GOOGLE_SERVICE_ACCOUNT_EMAIL`, Google service account private key |
| Frontend | `FRONTEND_URL`, `ALLOWED_ORIGINS` |
| AI | `GEMINI_API_KEY` |
| Rate Limiting | `RATE_LIMIT_TTL`, `RATE_LIMIT_MAX` |

---

*Last updated: 2026-03-15*
