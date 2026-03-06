# 📋 DailyAcc247 Backend - Task List

> **Sync with**: `Frontend/docs_02/active-missions/TASK_LIST.md`
>
> **Last Updated**: 2026-02-25

---

## 🎯 TASK SELECTION TABLE

| Task ID | Tên Task                           | Priority  | Effort   | Status  |
| ------- | ---------------------------------- | --------- | -------- | ------- |
| T1      | Product Like & Comment System      | 🔴 HIGH   | 2-3 days | ✅ DONE |
| T2      | Email Notifications                | 🔴 HIGH   | 2-3 days | ⏳ TODO |
| T3      | User Dashboard APIs                | 🔴 HIGH   | 1-2 days | ✅ DONE |
| T4      | Chat Widget UI (Frontend)          | 🔴 HIGH   | 1-2 days | ✅ DONE |
| T5      | Admin Chat APIs                    | 🔴 HIGH   | 1 day    | ✅ DONE |
| T6      | Real Activity Logging              | 🟡 MEDIUM | 1-2 days | ✅ DONE |
| T7      | Push Notifications (Socket)        | 🟡 MEDIUM | 1 day    | ✅ DONE |
| T8      | 2FA Authentication                 | 🟡 MEDIUM | 1-2 days | ⏳ TODO |
| T9      | Settings API                       | 🟡 MEDIUM | 1 day    | ✅ DONE |
| T10     | Telegram Bot                       | 🟢 LOW    | 1-2 days | ⏳ TODO |
| T11     | Home Category Filter               | 🟢 LOW    | 0.5 day  | ⏳ TODO |
| T12     | Chat AI Integration                | 🟡 MEDIUM | 2 days   | ⏳ TODO |
| **T13** | **Inventory Management Flow**      | 🔴 HIGH   | 1 day    | ✅ DONE |
| **T14** | **Deposit Promotions**             | 🔴 HIGH   | 1 day    | ✅ DONE |
| **T15** | **CS2 Skins Marketplace Redesign** | 🔴 HIGH   | 2 days   | ✅ DONE |
| **T16** | **WEBAPP Service Detail Page**     | 🔴 HIGH   | 1 day    | ✅ DONE |
| **T17** | **Steam Import Data Fixes**        | 🟡 MEDIUM | 0.5 day  | ✅ DONE |
| **T18** | **Admin Product Category Filter** | 🔴 HIGH   | 0.5 day  | ✅ DONE |
| **T20** | **SEO Reroll Accounts**           | 🔴 HIGH   | 0.5 day  | ✅ DONE |
| **T21** | **PayPal Deposit Integration**    | 🔴 HIGH   | 0.5 day  | ✅ DONE |

---

## ✅ COMPLETED TASKS

### T1: Product Like & Comment System ✅

**Completed**: 2026-02-03

- [x] Added `ProductLike` and `ProductComment` models to Prisma schema
- [x] Created `reactions.module.ts`, `reactions.controller.ts`, `reactions.service.ts`
- [x] APIs: Like/unlike, Get likes, Add comment, Get comments, Delete comment

### T3: User Dashboard APIs ✅

**Completed**: 2026-02-04

- [x] Order history API with filters and pagination
- [x] Wallet transaction history API
- [x] User profile update API

### T5: Admin Chat APIs ✅

**Completed**: 2026-02-05

- [x] `GET /chat/admin/conversations` - List all conversations
- [x] `PATCH /chat/admin/conversations/:id/assign` - Assign to staff
- [x] `PATCH /chat/admin/conversations/:id/resolve` - Mark as resolved
- [x] `PATCH /chat/admin/conversations/:id/reopen` - Reopen conversation
- [x] `GET /chat/admin/quick-replies` - Get quick reply templates
- [x] `POST /chat/admin/quick-replies` - Create template
- [x] `GET /chat/admin/staff` - Get staff list for assignment

### T7: Push Notifications ✅

**Completed**: 2026-02-05

- [x] NotificationService integrated into OrdersService
- [x] Notifications on: Order Created, Payment Success, Order Completed, Order Cancelled
- [x] Admin notifications for new orders
- [x] Admin notifications for new chat messages
- [x] Real-time emit via Socket.IO (ChatGateway)

**Notification Types**:

- `ORDER_CREATED` - Customer: đơn hàng mới
- `PAYMENT_SUCCESS` - Customer: thanh toán thành công
- `ORDER_COMPLETED` - Customer: đơn hoàn thành
- `ORDER_CANCELLED` - Customer: đơn bị hủy
- `ADMIN_NEW_ORDER` - Admin: có đơn mới
- `CHAT_NEW_MESSAGE` - Admin: có tin nhắn mới

---

## 📝 BACKEND-SPECIFIC DETAILS

### T2: Email - Module Structure (TODO)

```
backend/src/modules/mail/
├── mail.module.ts
├── mail.service.ts
├── mail.processor.ts      # BullMQ processor
├── templates/
│   ├── order-created.hbs
│   ├── payment-success.hbs
│   └── refund-processed.hbs
└── dto/
    └── send-mail.dto.ts
```

---

### T9: Settings API - Endpoints (TODO)

```typescript
// GET /api/v1/settings - Get all (admin only)
// GET /api/v1/settings/:key - Get by key
// PATCH /api/v1/settings/:key - Update (admin only)
// POST /api/v1/settings/bulk - Bulk update (admin only)

// Settings keys:
// - site.name
// - site.logo
// - payment.payos.enabled
// - payment.paypal.enabled
// - email.notifications.enabled
// - security.2fa.required
```

---

## 📊 WORK LOG

```
[2026-02-06] T14 Deposit Promotions - DONE
- Added DepositPromotion model to Prisma schema
- Created deposit-promotions module (service, controller, DTOs)
- APIs: CRUD promotions (SUPER_ADMIN), get active (public)
- Redis caching for active promotion (5 min TTL)
- Bonus calculation logic with min/max caps
- Files: deposit-promotions.module.ts, .service.ts, .controller.ts

[2026-02-05] T13 Inventory Management Flow - DONE
- Auto-trigger deliverPendingOrders() after importAccounts
- Send notification to customer when order delivered
- 3 new APIs: inventory-stats, low-stock, product-accounts
- Files: products.service.ts, products.controller.ts, order-delivery.service.ts

[2026-02-05] T7 Push Notifications - DONE
- Integrated NotificationService into OrdersService and ChatService
- Added real-time notification triggers
- Frontend: useNotifications hook + NotificationDropdown

[2026-02-05] T5 Admin Chat APIs - DONE
- Added assign, resolve, reopen, quick-replies, staff-list APIs
- Updated ChatConversation schema with assignedToId, resolvedAt, resolvedById

[2026-02-05] T4 Chat Widget UI - DONE (Frontend)
- Typing indicator, message status, scroll-to-bottom button

[2026-02-04] T3 User Dashboard - DONE
- Order history, wallet transactions, profile APIs

[2026-02-03] T1 Like & Comment - DONE
- Reactions module with like/comment functionality

[2026-02-13] T15 CS2 Skins Marketplace Redesign - DONE
- Added priceOverridden field to Cs2Skin model + Prisma migration
- 5 new API endpoints: grouped, variants, search, filters, recalculate-prices
- CacheInterceptor (TTL 5min) on all read endpoints
- Skin pricing defaults in SettingsService (skins.markup, skins.usdToVnd, skins.cnyToVnd, skins.autoPrice)
- scripts/auto-price-skins.ts for bulk pricing
- Admin recalculate-prices endpoint

[2026-02-25] T16 WEBAPP Service Detail Page - DONE
- Updated prisma/seed.ts with WEBAPP domain type and 3 web service categories
- Added 3 services with 3-tier pricing (Basic/Standard/Premium) in VND + USD
- Services: Website Development, AI Code Fix, Mobile App Development
- Each service has bilingual instructions (VI/EN) and feature lists per tier
- Frontend CategoryPage updated with WEBAPP-specific premium detail view

[2026-02-25] T20 SEO Reroll Accounts - DONE
- Added descriptionEn/Vi (150+ chars) for all 20 reroll accounts in import.data.ts
- Import service now populates metaTitleVi, metaTitleEn, metaDescVi, metaDescEn
- Rich descriptions used for product SEO metadata
```

---

### T13: Inventory Management Flow ✅

**Completed**: 2026-02-05

**Mô tả**: Cải thiện flow quản lý kho tài khoản (ProductAccount), tự động giao hàng, và thông báo cho khách.

**Backend đã làm:**

- [x] Auto-trigger `deliverPendingOrders()` sau khi import accounts (trong `ProductsService.importAccounts`)
- [x] Gửi notification cho customer khi đơn được giao (trong `OrderDeliveryService.deliverOrder`)
- [x] `GET /products/admin/inventory-stats` - Tổng quan kho (total, available, sold, reserved, by-product)
- [x] `GET /products/admin/low-stock?threshold=X` - Sản phẩm có stock thấp
- [x] `GET /products/:id/accounts` - Danh sách accounts của product (admin)

**Files được sửa:**

- `src/modules/products/products.service.ts` - Thêm auto-delivery trigger + 3 inventory methods
- `src/modules/products/products.controller.ts` - Thêm 3 inventory endpoints
- `src/modules/orders/order-delivery.service.ts` - Thêm notification khi deliver
- `src/modules/products/products.module.ts` - Import OrdersModule với forwardRef
- `src/modules/products/dto/inventory-stats.dto.ts` - DTO cho inventory stats (NEW)

**Frontend liên quan:**

- Trang `/admin/inventory` - Admin Inventory Dashboard
- `OrderList.tsx` - Hiển thị accounts trong order detail

---

### T15: CS2 Skins Marketplace Redesign ✅

**Completed**: 2026-02-13

**Mô tả**: Redesign hệ thống skin marketplace — chuyển từ client-side Dexie sang server-side pagination, thêm grouped view và admin pricing UI.

**Backend đã làm:**

- [x] Thêm `priceOverridden` Boolean field vào `Cs2Skin` model + Prisma migration
- [x] `GET /skins/grouped` — Nhóm skin theo weapon+skinType (cached 5 min)
- [x] `GET /skins/variants` — Tất cả variants của 1 skin pattern
- [x] `GET /skins/search` — Full-text search với server-side pagination
- [x] `GET /skins/filters` — Lấy danh sách weapons, rarities, exteriors
- [x] `POST /skins/admin/recalculate-prices` — Tính lại giá toàn bộ theo markup %
- [x] `CacheInterceptor` (TTL 5min) trên tất cả read endpoints
- [x] Skin pricing defaults trong `SettingsService`: `skins.markup=15`, `skins.usdToVnd=25300`, `skins.cnyToVnd=3500`, `skins.autoPrice=true`
- [x] `scripts/auto-price-skins.ts` — Script tính giá hàng loạt theo markup %

**Files được tạo/sửa:**

- `prisma/schema.prisma` - Thêm `priceOverridden` field
- `src/modules/skins/skins.service.ts` - 5 service methods mới (getGrouped, getVariants, searchSkins, getFilters, recalculatePrices)
- `src/modules/skins/skins.controller.ts` - 5 endpoints mới + CacheInterceptor
- `src/modules/settings/settings.service.ts` - Thêm SKINS category defaults
- `scripts/auto-price-skins.ts` (NEW) - Bulk pricing script

---

### T16: WEBAPP Service Detail Page ✅

**Completed**: 2026-02-25

**Mô tả**: Thêm WEBAPP domain type với seed data cho dịch vụ làm website, fix code AI, và phát triển mobile app. Frontend hiển thị trang chi tiết dịch vụ premium với pricing cards.

**Backend đã làm:**

- [x] Cập nhật `prisma/seed.ts` — thêm `WEBAPP` domain type ("Web & App Development")
- [x] Thêm 3 categories: `web-dev-service`, `ai-code-fix`, `mobile-app-dev`
- [x] Thêm 3 services với tier pricing:
  - **Website Development**: Basic (3M VND/$99), Standard (10M/$349), Premium (30M/$999)
  - **AI Code Fix**: Basic (500K/$19), Standard (2M/$79), Premium (5M/$199)
  - **Mobile App Development**: Basic (10M/$349), Standard (30M/$999), Premium (80M/$2999)
- [x] Mỗi tier có features riêng (VI + EN), hướng dẫn đặt dịch vụ bilingual
- [x] Service data dùng `pricingOptions` object array với `features`, `featuresEn`, `priceUsd`

**Files được sửa:**

- `prisma/seed.ts` — Thêm `webCategoryDefs`, `webDevServices` arrays, `WEBAPP` domain type

**Seed Data Structure:**

```typescript
// Category -> Service -> PricingOptions (3 tiers)
webCategoryDefs = [
  { slugVi: 'lam-website', slugEn: 'web-dev-service', ... },
  { slugVi: 'fix-code-ai', slugEn: 'ai-code-fix', ... },
  { slugVi: 'lam-app-mobile', slugEn: 'mobile-app-dev', ... },
];

// Each service has pricingOptions:
pricingOptions: [
  { id: 'web-basic', name: '⭐ Basic', price: 3000000, priceUsd: 99, features: [...], featuresEn: [...] },
  { id: 'web-standard', name: '🚀 Standard', price: 10000000, priceUsd: 349, ... },
  { id: 'web-premium', name: '👑 Premium', price: 30000000, priceUsd: 999, ... },
];
```

---

## ✅ T17: Steam Import Data Fixes (2026-02-25)

**Vấn đề**: `import.data.ts` có 218 entries nhưng chứa duplicates và sai appId:
- `Dynasty Warriors Origins` (appId 2663010) duplicated ở line 35 và 329
- `Octopath Traveler 2` có 2 entry: appId 2679460 (trùng Metaphor: ReFantazio) và appId 1971650
- `Days Gone` dùng appId 1259420 (thực ra là Age of Empires IV)

**Files Changed:**
- `src/modules/import/import.data.ts` — Removed duplicates, fixed Days Gone appId → 1506850

---

## ✅ T18: Admin Product Category Filter (2026-02-25)

**Vấn đề**: Admin products page hiển thị tất cả products không phân biệt loại (Steam Games / Tài khoản Game / Tài khoản AI). Products chỉ nằm trong domain ACCOUNT, cần filter theo **parent category**.

**Giải pháp**: 
- Thêm `domainTypeCode` query param vào `GET /categories` → cho phép frontend lấy categories theo domain code
- Frontend admin products page tự động load categories thuộc ACCOUNT, hiển thị dạng tab buttons
- Click tab → filter products theo `categoryId` (bao gồm child categories)
- Scalable: thêm category mới trong ACCOUNT domain → tab tự xuất hiện

**Files Changed:**
- `src/modules/categories/categories.controller.ts` — Added `domainTypeCode` query param to `GET /categories`
- `src/modules/categories/categories.service.ts` — `findAll` accepts `domainTypeCode`, filter via nested `domainType.code`
- `src/modules/products/dto/product-filter.dto.ts` — Added `domainTypeCode` field (future use)
- `src/modules/products/products.service.ts` — Added `domainTypeCode` relation filter in `findAll` (future use)

---

## ✅ T19: Product Plans — Standard/Deluxe Editions (2026-02-25)

**Vấn đề**: Steam games chỉ có 1 sản phẩm, cần nhiều phiên bản (Standard, Deluxe) với giá khác nhau.

**Giải pháp**: Standard = giá hiện tại, Deluxe = giá + 20,000đ. Parent product price=0, giá nằm trên plans.

**Files Changed:**
- `src/modules/import/import.data.ts` — Added `DEFAULT_GAME_PLANS` template (Standard + Deluxe)
- `src/modules/import/import.service.ts` — Added `generateDefaultPlans()` for existing 204 games; modified `importPopularSteamGames()` to auto-create plans
- `src/modules/import/import.controller.ts` — Added `POST /import/generate-default-plans` endpoint

**API Usage:**
```bash
# Generate plans for all existing games
POST /import/generate-default-plans
```

---

## ✅ T20: SEO Reroll Accounts (2026-02-25)

**Mục tiêu**: Cải thiện SEO cho sản phẩm reroll account để cạnh tranh với wibugem.com. Backend phần: mô tả dầy hơn + meta SEO fields.

✅ **Backend đã làm:**

- [x] Thêm `descriptionEn`, `descriptionVi` (150+ chars, unique) cho 20 reroll accounts trong `import.data.ts`
- [x] Cập nhật `importTaobaoRerollAccounts()` để dùng descriptions từ data thay vì auto-generate
- [x] Tự động populate `metaTitleVi`, `metaTitleEn`, `metaDescVi`, `metaDescEn` khi import

**Files được sửa:**

- `src/modules/import/import.data.ts` — Thêm `descriptionEn`/`descriptionVi` cho mỗi reroll account
- `src/modules/import/import.service.ts` — Dùng rich descriptions + generate meta title/desc

**Deploy notes:**

- Nếu products đã tồn tại, cần re-import để cập nhật descriptions (xóa products cũ hoặc tạo endpoint update)
- Thay ảnh placeholder bằng ảnh thật cho từng game trước khi deploy production
- Các meta fields sẽ được Frontend dùng cho `<meta>` tags và JSON-LD schema

---

## ✅ T21: PayPal Deposit Integration (2026-03-07)

**Mô tả**: Tích hợp PayPal cho nạp ví (deposit). Trước đó PayPal chỉ hỗ trợ Order, deposit chỉ qua PayOS.

✅ **Backend đã làm:**

- [x] `payments.module.ts` — Import `SettingsModule` để đọc `currency.depositRate`
- [x] `payments.service.ts`:
  - Inject `SettingsService`, xóa placeholder `'PayPal not implemented for deposit yet'`
  - Thêm PayPal deposit logic: đọc depositRate → quy đổi VND→USD → gọi `createDepositOrder()` → lưu Payment (method=PAYPAL, amount=VND)
  - Rewrite `handlePayPalWebhook()` → hỗ trợ cả Order (có orderId) và Deposit (không có orderId → credit wallet)
  - Thêm `confirmPayPalDeposit()` — capture PayPal order qua polling (backup cho webhook)
- [x] `paypal.service.ts` — Thêm `createDepositOrder()` method (tạo PayPal order không cần orderId)

**Env variables cần:**
```env
PAYPAL_CLIENT_ID=xxx
PAYPAL_CLIENT_SECRET=xxx
PAYPAL_MODE=sandbox|live
PAYPAL_WEBHOOK_ID=WH-xxx (optional, có polling backup)
```

**Files thay đổi:**
- `src/modules/payments/payments.module.ts`
- `src/modules/payments/payments.service.ts`
- `src/modules/payments/services/paypal.service.ts`

---

_Created: 2026-02-05_
_Project: DailyAcc247 Backend_
