# 📋 KeyHay - Task List

> **Hướng dẫn**: Chọn 1 task, nói "làm task X", sau đó hoàn thành sẽ được đánh dấu ✅
>
> **Last Updated**: 2026-02-25

---

## 🎯 TASK SELECTION TABLE

| Task ID | Tên Task                           | Priority  | Effort   | Status  |
| ------- | ---------------------------------- | --------- | -------- | ------- |
| T1      | Product Like & Comment System      | 🔴 HIGH   | 2-3 days | ✅ DONE |
| T2      | Email Notifications                | 🔴 HIGH   | 2-3 days | ⏳ TODO |
| T3      | User Dashboard (Order History)     | 🔴 HIGH   | 2-3 days | ✅ DONE |
| T4      | Chat Widget - Hoàn thiện UI        | 🔴 HIGH   | 1-2 days | ✅ DONE |
| T5      | Admin Chat Management Page         | 🔴 HIGH   | 1-2 days | ✅ DONE |
| T6      | Real Activity Logging              | 🟡 MEDIUM | 1-2 days | ✅ DONE |
| T7      | Push Notifications (Real-time)     | 🟡 MEDIUM | 2 days   | ✅ DONE |
| T8      | 2FA Authentication                 | 🟡 MEDIUM | 1-2 days | ⏳ TODO |
| T9      | Settings Backend (Save real)       | 🟡 MEDIUM | 1 day    | ✅ DONE |
| T10     | Telegram Bot Notifications         | 🟢 LOW    | 1-2 days | ⏳ TODO |
| T11     | Home Page Category Filter          | 🟢 LOW    | 0.5 day  | ⏳ TODO |
| T12     | Chat AI Integration                | 🟡 MEDIUM | 2-3 days | ⏳ TODO |
| **T13** | **Inventory Management Flow**      | 🔴 HIGH   | 1 day    | ✅ DONE |
| **T14** | **Deposit Promotions**             | 🔴 HIGH   | 1 day    | ✅ DONE |
| **T15** | **CS2 Skins Marketplace Redesign** | 🔴 HIGH   | 2 days   | ✅ DONE |
| **T16** | **WEBAPP Service Detail Page**     | 🔴 HIGH   | 1 day    | ✅ DONE |
| **T17** | **Steam Import Data Fixes**        | 🟡 MEDIUM | 0.5 day  | ✅ DONE |
| **T18** | **Admin Product Category Filter** | 🔴 HIGH   | 0.5 day  | ✅ DONE |
| **T20** | **SEO Reroll Accounts**           | 🔴 HIGH   | 0.5 day  | ✅ DONE |
| **T21** | **PayPal Deposit + Currency**     | 🔴 HIGH   | 0.5 day  | ✅ DONE |

---

## 📝 CHI TIẾT TỪNG TASK

---

### T1: Product Like & Comment System ⏳

**Mô tả**: Cho phép user like và comment trên sản phẩm

**Backend cần làm**:

- [ ] Thêm model `ProductLike` vào Prisma schema
- [ ] Thêm model `ProductComment` vào Prisma schema
- [ ] Tạo module `reactions/` (hoặc thêm vào products module)
- [ ] API: `POST /products/:id/like` - Toggle like
- [ ] API: `GET /products/:id/likes` - Get like count
- [ ] API: `POST /products/:id/comments` - Add comment
- [ ] API: `GET /products/:id/comments` - Get comments (paginated)
- [ ] API: `DELETE /products/:id/comments/:commentId` - Delete own comment

**Frontend cần làm**:

- [ ] Component `ProductLikeButton.tsx`
- [ ] Component `ProductComments.tsx`
- [ ] Hook `useProductReactions.ts`
- [ ] Tích hợp vào Product Detail page
- [ ] Real-time update like count (optional)

**Files ảnh hưởng**:

- `backend/prisma/schema.prisma`
- `backend/src/modules/products/`
- `Frontend/src/components/features/products/`
- `Frontend/src/lib/api/products.api.ts`

---

### T2: Email Notifications ⏳

**Mô tả**: Gửi email khi có đơn hàng mới, thanh toán thành công, refund

**Backend cần làm**:

- [ ] Setup Nodemailer với Gmail SMTP
- [ ] Tạo module `mail/`
- [ ] Email templates (Handlebars hoặc React Email)
- [ ] Gửi email khi: Order created, Payment success, Refund
- [ ] Queue emails với BullMQ (tránh block request)

**Frontend cần làm**:

- [ ] Thêm email preference trong User Profile
- [ ] Toggle on/off email notifications

**Environment variables cần thêm**:

```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
```

---

### T3: User Dashboard (Order History) ⏳

**Mô tả**: Trang lịch sử đơn hàng, ví tiền cho customer

**Backend cần làm**:

- [ ] API: `GET /users/me/orders` - Order history (paginated)
- [ ] API: `GET /users/me/wallet/transactions` - Wallet history
- [ ] API: `GET /users/me/stats` - Thống kê tổng quan

**Frontend cần làm**:

- [ ] Page `/user/dashboard`
- [ ] Page `/user/orders`
- [ ] Page `/user/wallet`
- [ ] Component `OrderHistoryTable.tsx`
- [ ] Component `WalletTransactionList.tsx`
- [ ] Component `UserStatsCard.tsx`

---

### T4: Chat Widget - Hoàn thiện UI ✅

**Mô tả**: Cải thiện Chat Widget cho user

**Completed**: 2026-02-05

**Frontend đã làm**:

- [x] Typing indicator (animated dots khi đang chờ phản hồi)
- [x] Message status (sent, delivered, read icons)
- [x] Scroll to bottom button (với smart auto-scroll)
- [x] Tăng character limit lên 500
- [ ] File/Image upload support (tương lai)
- [ ] Emoji picker (tương lai)
- [ ] Sound notification cho new message (tương lai)

---

### T5: Admin Chat Management Page ✅

**Mô tả**: Trang quản lý chat cho admin/staff

**Completed**: 2026-02-05

**Frontend đã làm**:

- [x] Page `/admin/chat` - với UI hoàn chỉnh
- [x] Conversation list sidebar với avatar, badges, filter
- [x] Chat window với reply functionality
- [x] Assign conversation cho staff (dropdown menu)
- [x] Quick reply templates (với panel toggle)
- [x] Mark as resolved / Reopen button
- [x] Filter: All/Open/Resolved/Closed, Unread, Order, General

**Backend đã làm**:

- [x] API: `GET /chat/admin/conversations` - List all conversations
- [x] API: `PATCH /chat/admin/conversations/:id/assign` - Assign to staff
- [x] API: `PATCH /chat/admin/conversations/:id/resolve` - Mark as resolved
- [x] API: `PATCH /chat/admin/conversations/:id/reopen` - Reopen conversation
- [x] API: `GET /chat/admin/quick-replies` - Get quick reply templates
- [x] API: `POST /chat/admin/quick-replies` - Create template
- [x] API: `GET /chat/admin/staff` - Get staff list for assignment

---

### T6: Real Activity Logging ✅

**Mô tả**: Ghi log thực sự các action của admin vào database

**Completed**: 2026-02-05

**Backend đã làm**:

- [x] Tạo `@LogActivity` decorator - `activity-log.decorator.ts`
- [x] Tạo `ActivityLogInterceptor` - tự động log actions
- [x] Tích hợp vào ProductsController (Create, Update, Delete, Import)
- [x] Tích hợp vào OrdersController (Update status, Trigger delivery)
- [x] Log các thông tin: adminId, action, resourceType, resourceId, oldValues, newValues, IP, userAgent

**Frontend cần làm (optional)**:

- [ ] Cải thiện Admin Activity Log page UI
- [ ] Filter theo action type, date range, admin

**Usage**:

```typescript
@UseInterceptors(ActivityLogInterceptor)
@LogActivity({ action: 'UPDATE', resourceType: 'PRODUCT', description: 'Cập nhật sản phẩm' })
```

---

### T7: Push Notifications (Real-time) ✅

**Mô tả**: Real-time notifications cho admin khi có order mới

**Completed**: 2026-02-05

**Backend đã làm**:

- [x] NotificationService tích hợp vào OrdersService
- [x] Gửi notification khi: Order Created, Payment Success, Order Completed, Order Cancelled
- [x] Gửi notification cho Admin khi có đơn hàng mới
- [x] Gửi notification cho Admin khi có tin nhắn chat mới
- [x] Real-time emit qua Socket.IO

**Frontend đã làm**:

- [x] useNotifications hook - lắng nghe real-time events
- [x] NotificationDropdown component với badge count
- [x] Toast notification popup khi nhận event mới
- [x] Icons theo loại notification
- [x] Connection status indicator
- [ ] Sound alert option (tương lai)

**Notification Types**:

- `ORDER_CREATED` - Khi tạo đơn hàng
- `PAYMENT_SUCCESS` - Khi thanh toán thành công
- `ORDER_COMPLETED` - Khi đơn hàng hoàn thành
- `ORDER_CANCELLED` - Khi hủy đơn
- `ADMIN_NEW_ORDER` - Thông báo cho Admin có đơn mới
- `CHAT_NEW_MESSAGE` - Thông báo cho Admin có tin nhắn mới

---

### T8: 2FA Authentication ⏳

**Mô tả**: Xác thực 2 bước cho admin accounts

**Backend cần làm**:

- [ ] Install `speakeasy` và `qrcode`
- [ ] Thêm fields: `twoFactorSecret`, `twoFactorEnabled` vào User
- [ ] API: `POST /auth/2fa/setup` - Generate secret & QR
- [ ] API: `POST /auth/2fa/verify` - Verify code
- [ ] API: `POST /auth/2fa/disable` - Disable 2FA
- [ ] Update login flow để check 2FA

**Frontend cần làm**:

- [ ] 2FA Setup page trong Profile
- [ ] QR Code display
- [ ] 2FA verification form khi login

---

### T9: Settings Backend (Save real) ✅

**Mô tả**: API lưu settings thực sự (trước đó mock)

**Completed**: 2026-02-05

**Backend đã làm**:

- [x] Tạo `SystemSetting` model trong Prisma schema
- [x] Tạo `settings.module.ts`, `settings.service.ts`, `settings.controller.ts`
- [x] API: `GET /settings/public` - Get public settings (no auth)
- [x] API: `GET /settings` - Get all settings (admin)
- [x] API: `GET /settings/:key` - Get by key
- [x] API: `POST /settings` - Create new setting (super_admin)
- [x] API: `PATCH /settings/:key` - Update setting
- [x] API: `POST /settings/bulk` - Bulk update
- [x] API: `DELETE /settings/:key` - Delete (super_admin)
- [x] API: `POST /settings/seed` - Seed default settings
- [x] Categories: SITE, PAYMENT, EMAIL, SECURITY, CHAT

**Frontend cần làm (optional)**:

- [ ] Kết nối Admin Settings page với API thật
- [ ] Save/Load settings từ backend

**Default Settings**:

- `site.name`, `site.description`, `site.logo`
- `payment.payos.enabled`, `payment.paypal.enabled`
- `email.notifications.enabled`, `email.sender.name`
- `security.2fa.required`, `security.password.minLength`
- `chat.autoReply.enabled`, `chat.workingHours.start/end`

---

### T10: Telegram Bot Notifications ⏳

**Mô tả**: Bot Telegram thông báo đơn hàng mới cho admin

**Backend cần làm**:

- [ ] Setup Telegram Bot với `node-telegram-bot-api`
- [ ] Gửi message khi có order mới
- [ ] Gửi khi có chat message cần reply
- [ ] Command: `/orders` - Xem orders pending

**Environment variables**:

```env
TELEGRAM_BOT_TOKEN=your-bot-token
TELEGRAM_ADMIN_CHAT_ID=your-chat-id
```

---

### T11: Home Page Category Filter ⏳

**Mô tả**: Filter products theo category trên homepage

**Frontend cần làm**:

- [ ] Category tabs/buttons trên homepage
- [ ] Filter products client-side (đã cache)
- [ ] URL update với query param `?category=xxx`

---

### T12: Chat AI Integration ⏳

**Mô tả**: AI trả lời tự động khi không match script

**Backend cần làm**:

- [ ] Integrate OpenAI/Gemini API
- [ ] Fallback: Nếu không match script → gọi AI
- [ ] Prompt engineering cho context KeyHay
- [ ] Rate limiting cho AI calls

**Environment variables**:

```env
OPENAI_API_KEY=your-key
# hoặc
GEMINI_API_KEY=your-key
```

---

## ✅ COMPLETED TASKS

| Task ID | Tên Task                       | Completed Date | Notes                                         |
| ------- | ------------------------------ | -------------- | --------------------------------------------- |
| T1      | Product Like & Comment System  | 2026-02-05     | Full implementation                           |
| T3      | User Dashboard (Order History) | 2026-02-05     | Dashboard, Orders, Wallet, Liked pages        |
| T13     | Inventory Management Flow      | 2026-02-05     | Auto-delivery, notifications, admin dashboard |
| T14     | Deposit Promotions             | 2026-02-06     | Admin page, user deposit bonus display        |
| T15     | CS2 Skins Marketplace Redesign | 2026-02-13     | Full frontend + backend redesign              |
| T16     | WEBAPP Service Detail Page     | 2026-02-25     | Premium service detail page with pricing      |
| T20     | SEO Reroll Accounts            | 2026-02-25     | Sitemap, schemas, category metadata, rich descriptions |
| T21     | PayPal Deposit + Currency      | 2026-03-07     | PayPal deposit, USD/VND currency switch                |

---

## 📊 WORK LOG

### T14: Deposit Promotions

**Date: 2026-02-06**

✅ **Frontend đã làm:**

- Trang `/admin/deposit-promotions` - Quản lý promotions (SUPER_ADMIN only)
  - Tạo promotion (name, discount %, min amount, max bonus, dates)
  - Danh sách promotions với status Active/Inactive
  - Deactivate promotion
- Cập nhật `/wallet/deposit` - User deposit page
  - Hiển thị promotion banner khi có khuyến mãi
  - Tính bonus real-time trong summary
  - Vietsub/English theo locale
- API client `deposit-promotions.api.ts` với TypeScript types
- Thêm menu "Deposit Promotions" vào AdminSidebar

**Files thay đổi:**

- `app/[locale]/(admin)/admin/deposit-promotions/page.tsx` (NEW)
- `app/[locale]/wallet/deposit/page.tsx` (UPDATED)
- `lib/api/admin/deposit-promotions.api.ts` (NEW)
- `components/features/admin/AdminSidebar.tsx` (UPDATED)

---

### T1: Product Like & Comment System

**Date: 2026-02-05**

✅ **Backend đã hoàn thành:**

- Added `ProductLike` model to Prisma schema
- Added `ProductComment` model to Prisma schema
- Added `likeCount` field to Product model
- Created `reactions` module with service & controller
- APIs: toggle like, get likes, CRUD comments, admin moderation

✅ **Frontend đã hoàn thành:**

- Added types for ProductLikeInfo, ProductComment
- Created `reactions.api.ts` with all API functions
- Created `ProductLikeButton.tsx` component
- Created `ProductComments.tsx` component with star rating

✅ **Đã hoàn thành TOÀN BỘ:**

- Migration chạy thành công
- Tích hợp vào Product Detail page
- Like button + Comments section hoạt động

---

### T3: User Dashboard (Order History)

**Date: 2026-02-05**

✅ **Frontend đã hoàn thành:**

- `/dashboard` - Main dashboard page with stats cards
- `/orders` - Order history with status filter & pagination
- `/wallet` - Wallet overview with transaction history
- `/liked` - Liked products page
- Improved `UserSidebar` with all navigation links
- Improved `WalletOverview` component with icons & i18n
- Updated `OrderList` component

✅ **Backend (already existed):**

- `GET /orders` - User orders with filters
- `GET /wallet` - Wallet balance
- `GET /wallet/transactions` - Transaction history
- `GET /wallet/stats` - Wallet statistics
- `GET /users/me/likes` - Liked products

---

### T13: Inventory Management Flow

**Date: 2026-02-05**

**Mô tả**: Cải thiện flow quản lý kho tài khoản (ProductAccount), tự động giao hàng, và thông báo cho khách.

✅ **Backend đã làm:**

- Auto-trigger `deliverPendingOrders()` sau khi import accounts (trong `ProductsService.importAccounts`)
- Gửi notification cho customer khi đơn được giao (trong `OrderDeliveryService.deliverOrder`)
- 3 APIs mới cho Inventory Dashboard:
  - `GET /products/admin/inventory-stats` - Tổng quan kho
  - `GET /products/admin/low-stock?threshold=X` - Sản phẩm sắp hết
  - `GET /products/:id/accounts` - Danh sách accounts của product

**Files thay đổi:**

- `products.service.ts` - Thêm auto-delivery trigger + 3 inventory methods
- `products.controller.ts` - Thêm 3 inventory endpoints
- `order-delivery.service.ts` - Thêm notification khi deliver
- `products.module.ts` - Import OrdersModule với forwardRef

✅ **Frontend đã làm:**

- Trang `/admin/inventory` - Inventory Dashboard với:
  - Overview cards: Total, Available, Sold, Shortage
  - Low stock alert (badge đỏ cảnh báo)
  - Pending orders table (đơn đang chờ stock)
  - Products inventory table (chi tiết theo sản phẩm)
- Cập nhật `OrderList.tsx` để hiển thị `deliveredData` (accounts đã mua)
- Thêm type `deliveredData` vào `OrderItem` interface
- Thêm component `Progress` (`ui/progress.tsx`)
- Thêm link "Inventory" vào `AdminSidebar.tsx`

**Files thay đổi:**

- `app/[locale]/(admin)/admin/inventory/page.tsx` (NEW)
- `components/features/user/OrderList.tsx` - Sử dụng deliveredData
- `components/features/admin/AdminSidebar.tsx` - Thêm menu Inventory
- `components/ui/progress.tsx` (NEW)
- `types/index.ts` - Thêm deliveredData vào OrderItem

---

### T15: CS2 Skins Marketplace Redesign

**Date: 2026-02-13**

**Mô tả**: Redesign hoàn toàn hệ thống skin marketplace — chuyển từ client-side Dexie (33k items full fetch) sang server-side pagination, thêm Steam-like grouped view và admin pricing UI.

✅ **Backend đã làm:**

- Thêm `priceOverridden` Boolean field vào `Cs2Skin` model + Prisma migration
- 5 API endpoints mới: `grouped`, `variants`, `search`, `filters`, `recalculate-prices`
- `CacheInterceptor` (TTL 5min) trên tất cả read endpoints
- Skin pricing defaults: `skins.markup=15`, `skins.usdToVnd=25300`, `skins.cnyToVnd=3500`
- `scripts/auto-price-skins.ts` — Script tính giá hàng loạt

✅ **Frontend đã làm:**

- API client `skins.api.ts` — types + 5 API functions (getGrouped, getVariants, search, getFilters, createTrade)
- React Query hooks `useSkins.ts` — `useInfiniteGroupedSkins`, `useGroupedSkins`, `useSkinVariants`, `useSearchSkins`, `useSkinFilters`
- Marketplace page `SkinsPageContent.tsx` — Steam-like grouped cards với infinite scroll (IntersectionObserver + useInfiniteQuery)
- Skin detail page `skins/[weapon]/[skinType]/page.tsx` — Variants organized by exterior quality, trade dialog
- Admin pricing tab — Markup %, USD/VND rate, CNY/VND rate (Buff163), Recalculate All Prices button
- Admin skins API `admin/skins.api.ts` — `recalculatePrices`, `getSettings`, `updateSetting`

**Files thay đổi:**

- `lib/api/skins.api.ts` (NEW) — Types + API client cho marketplace
- `hooks/useSkins.ts` (NEW) — React Query hooks
- `app/[locale]/(main)/skins/SkinsPageContent.tsx` (REWRITTEN) — Infinite scroll grouped view
- `app/[locale]/(main)/skins/[weapon]/[skinType]/page.tsx` (NEW) — Skin variants detail page
- `lib/api/admin/skins.api.ts` (UPDATED) — Thêm pricing API functions
- `app/[locale]/(admin)/admin/skins/page.tsx` (UPDATED) — Thêm Pricing tab

---

### T16: WEBAPP Service Detail Page

**Date: 2026-02-25**

**Mô tả**: Thêm trang chi tiết dịch vụ premium cho WEBAPP domain type. Khi user truy cập category của web/app services, thay vì hiển thị grid sản phẩm, sẽ hiển thị landing-page style với pricing cards, features, và CTA.

✅ **Frontend đã làm:**

- Refactor `[domainSlug]/[categorySlug]/page.tsx` — thêm WEBAPP domain handling
- Hero Section với gradient background (cyan/blue/indigo) + service name + feature badges
- Instructions panel ("Quy trình đặt dịch vụ") hiển thị `instructionsVi`/`instructionsEn` từ service data
- Pricing Cards (3-column grid): Basic / Standard / Premium
  - Mỗi card: tên gói, giá VND + USD, features với checkmarks, CTA button
  - Middle tier có badge "🔥 PHỔ BIẾ̂N NHẤT" + scale highlight
- "Why Choose Us" section — 4 cards: Fast Delivery, Premium Quality, Free Warranty, 24/7 Support
- Bottom CTA — "Cần tư vấn thêm?" với Chat + Contact buttons
- Framer Motion animations cho từng section
- Full bilingual support (VI/EN) dựa vào locale
- Order button navigates to `/topup/{serviceSlug}`

**Files thay đổi:**

- `app/[locale]/(main)/[domainSlug]/[categorySlug]/page.tsx` (REWRITTEN) — Thêm WEBAPP branch

**UI Components sử dụng:**

- Icons từ `lucide-react`: `Check`, `Star`, `Zap`, `Clock`, `Shield`, `MessageCircle`, `ArrowRight`, `ChevronRight`
- `Button` từ `@/components/ui/button`
- `framer-motion` cho animations
- `@tanstack/react-query` cho data fetching

**Data Flow:**

```
CategoryPage (domainCode === 'WEBAPP')
  └── Fetch services: GET /topup/services?categoryId=...
  └── service = services[0]  (mỗi category có 1 main service)
  └── pricingOptions = service.pricingOptions  (3 tiers)
  └── features = locale === 'vi' ? pkg.features : pkg.featuresEn
  └── CTA onClick → router.push('/topup/{serviceSlug}')
```

**Routing:**

| Path | Việt | English |
|------|-------|----------|
| `/vi/lam-web/lam-website` | Làm Website | Web Development |
| `/vi/lam-web/fix-code-ai` | Fix Code / AI | AI Code Fix |
| `/vi/lam-web/lam-app-mobile` | Làm App Mobile | Mobile App Dev |

---

## 📌 HOW TO USE

1. **Chọn task**: Nói "làm task T1" hoặc "làm task Product Like"
2. **Làm từng bước**: AI sẽ hướng dẫn từng bước
3. **Test**: Verify trên browser
4. **Đánh dấu xong**: AI sẽ update status sang ✅

---

## ✅ T17: Steam Import Data Fixes (2026-02-25)

*Backend-only task.* See Backend `docs_02/TASK_LIST.md` for details.

---

## ✅ T18: Admin Product Category Filter (2026-02-25)

**Vấn đề**: Admin products page hiển thị tất cả products không phân biệt loại. Products chỉ nằm trong domain ACCOUNT, cần filter theo parent category.

**Giải pháp**: Tự động load categories thuộc ACCOUNT domain, hiển thị dạng tab buttons, filter theo `categoryId`.

**Files Changed:**
- `src/types/index.ts` — Added `domainTypeCode` to `ProductFilters` interface
- `src/app/[locale]/(admin)/admin/products/page.tsx` — Dynamic category tabs (fetch from API), filter by `categoryId`

---

## ✅ T20: SEO Reroll Accounts (2026-02-25)

**Mục tiêu**: Cải thiện SEO cho sản phẩm reroll account để cạnh tranh với wibugem.com trong kết quả tìm kiếm Google.

✅ **Frontend đã làm:**

1. **Sitemap locale fix** (`src/app/sitemap.ts`)
   - Product URLs giờ có locale prefix: `/vi/domain/category/slug` + `/en/domain/category/slug`
   - Tăng limit từ 100 → 500 products
   - Dùng `slugVi`/`slugEn`, `domainType` và `category` slugs đúng cấu trúc

2. **BreadcrumbList + Enhanced Product Schema** (`src/app/[locale]/(main)/[domainSlug]/[categorySlug]/[productSlug]/page.tsx`)
   - JSON-LD dùng `@graph` array chứa cả 2 schemas
   - **BreadcrumbList**: Trang chủ → Category → Product (locale-aware)
   - **Product schema**: Thêm `brand` (KeyHay), `category`, `seller` fields

3. **Category page SEO metadata** (`src/app/[locale]/(main)/[domainSlug]/[categorySlug]/layout.tsx`) [NEW]
   - `generateMetadata` server-side: title, description, Open Graph, Twitter cards
   - Canonical URL + hreflang alternates (vi/en)
   - ISR revalidate mỗi 10 phút

**Files thay đổi:**

- `src/app/sitemap.ts` (UPDATED) — Locale-prefixed product URLs
- `src/app/[locale]/(main)/[domainSlug]/[categorySlug]/[productSlug]/page.tsx` (UPDATED) — `@graph` schema
- `src/app/[locale]/(main)/[domainSlug]/[categorySlug]/layout.tsx` (NEW) — Category SEO metadata

**Deploy notes:**

- Sau khi deploy, submit sitemap mới qua Google Search Console
- Kiểm tra rich results: https://search.google.com/test/rich-results
- Thay ảnh placeholder của reroll accounts bằng ảnh thật cho từng game
- Nếu muốn cập nhật descriptions cho products đã tồn tại → re-import từ admin

---

## ✅ T21: PayPal Deposit + Currency Display (2026-03-07)

**Mô tả**: Tích hợp PayPal cho nạp ví. Khi chọn PayOS → hiển thị VNĐ, chọn PayPal → hiển thị USD. Quy đổi qua `currency.depositRate`.

✅ **Frontend đã làm:**

- [x] `useFormatPrice.ts` — Thêm `formatAsVnd()` (force VND) và `formatAsUsd()` (force USD, quy đổi qua depositRate)
- [x] `DepositDialog.tsx`:
  - Enable PayPal (bỏ disabled, opacity-50, "Coming Soon")
  - Currency display chuyển theo method: PayOS→VNĐ buttons (50k, 100k...), PayPal→USD buttons ($5, $10, $20...)
  - Input label: `₫` khi PayOS, `$` khi PayPal
  - Summary: hiển thị "≈ X VNĐ credited" khi PayPal
  - Button: "Pay $X.XX via PayPal" / "Xác nhận nạp X₫"
  - PayPal flow: mở PayPal checkout trong tab mới (không QR)
  - Security note thay đổi theo method

✅ **Backend đã làm:** (chi tiết trong Backend TASK_LIST T21)

- PayPal deposit logic ở `payments.service.ts`
- `createDepositOrder()` ở `paypal.service.ts`
- PayPal webhook + polling capture cho deposits

**Files thay đổi:**
- `src/hooks/useFormatPrice.ts`
- `src/components/features/wallet/DepositDialog.tsx`

---

_Created: 2026-02-05_
_Project: KeyHay_
