# API Endpoints - Backend

> Full REST API reference — auto-documented from all controller source files.

---

## Base Configuration

```
Production:  https://api.KeyHay.com/api/v1
Development: http://localhost:3001/api/v1
Global Prefix: api/v1   (set in main.ts)
```

### Headers

```http
Content-Type: application/json
Accept: application/json
Accept-Language: vi | en
Authorization: Bearer <access_token>
```

### Auth Legend

| Symbol | Meaning |
|--------|---------|
| 🔓 Public | No authentication required |
| 🔒 Protected | Requires valid JWT (`JwtAuthGuard`) |
| 👔 STAFF | Requires STAFF, ADMIN, or SUPER_ADMIN role |
| 🛡️ ADMIN | Requires ADMIN or SUPER_ADMIN role |
| 👑 SUPER_ADMIN | Requires SUPER_ADMIN role only |

---

## Auth Module

Controller: `auth.controller.ts` — Prefix: `/auth`

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/auth/register` | 🔓 Public | Register new user |
| POST | `/auth/login` | 🔓 Public | Login user |
| POST | `/auth/google` | 🔓 Public | Login with Google |
| POST | `/auth/refresh` | 🔓 Public | Refresh access token |
| POST | `/auth/logout` | 🔒 Protected | Logout user (invalidate token) |
| GET | `/auth/me` | 🔒 Protected | Get current user profile |

---

## Categories Module

Controller: `categories.controller.ts` — Prefix: `/categories`

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/categories` | 🔓 Public | Get all categories (query: `domainTypeId`, `domainTypeCode`) |
| GET | `/categories/tree` | 🔓 Public | Get category tree structure (query: `domainTypeId`, `includeInactive`) |
| GET | `/categories/:id` | 🔓 Public | Get category by ID |
| GET | `/categories/slug/:slug` | 🔓 Public | Get category by slug |
| POST | `/categories` | 🛡️ ADMIN / SUPER_ADMIN | Create new category |
| PATCH | `/categories/reorder` | 🛡️ ADMIN / SUPER_ADMIN | Reorder categories |
| PATCH | `/categories/:id` | 🛡️ ADMIN / SUPER_ADMIN | Update category |
| DELETE | `/categories/:id` | 🛡️ ADMIN / SUPER_ADMIN | Delete category |

---

## Products Module

Controller: `products.controller.ts` — Prefix: `/products`

### Public Endpoints

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/products` | 🔓 Public | Get products with filters (query: `page`, `limit`, `categoryId`, `minPrice`, `maxPrice`, `status`, `sortBy`, `sortOrder`, `search`) |
| GET | `/products/:id` | 🔓 Public | Get product by ID |
| GET | `/products/slug/:slug` | 🔓 Public | Get product by slug |
| GET | `/products/:id/plans` | 🔓 Public | Get product plans |

### Admin Endpoints

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/products` | 🛡️ ADMIN / SUPER_ADMIN | Create new product |
| POST | `/products/with-plans` | 🛡️ ADMIN / SUPER_ADMIN | Create product with plans |
| PATCH | `/products/:id` | 🛡️ ADMIN / SUPER_ADMIN | Update product |
| POST | `/products/:id/import-accounts` | 🛡️ ADMIN / SUPER_ADMIN | Import accounts to product |
| DELETE | `/products/:id` | 🛡️ ADMIN / SUPER_ADMIN | Delete product |
| GET | `/products/admin/all` | 🛡️ ADMIN / SUPER_ADMIN | Get all products (including inactive) |
| GET | `/products/admin/inventory-stats` | 👔 ADMIN / SUPER_ADMIN / STAFF | Get inventory statistics |
| GET | `/products/admin/low-stock` | 👔 ADMIN / SUPER_ADMIN / STAFF | Get low stock products (query: `threshold`) |
| GET | `/products/:id/accounts` | 👔 ADMIN / SUPER_ADMIN / STAFF | Get product accounts with decrypted credentials (query: `status`, `page`, `limit`, `search`) |

---

## Reactions Module

Controllers: `reactions.controller.ts` — Prefixes: `/products/:productId`, `/admin/comments`, `/users/me/likes`

### Product Likes & Comments (`/products/:productId`)

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/products/:productId/like` | 🔒 Protected | Toggle like on product |
| GET | `/products/:productId/likes` | 🔓 Public | Get like info (count + user status) |
| POST | `/products/:productId/comments` | 🔒 Protected | Create comment on product |
| GET | `/products/:productId/comments` | 🔓 Public | Get product comments (query: `page`, `limit`, `includeReplies`) |
| PATCH | `/products/:productId/comments/:commentId` | 🔒 Protected | Update own comment |
| DELETE | `/products/:productId/comments/:commentId` | 🔒 Protected | Delete own comment |

### Admin Comments (`/admin/comments`)

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/admin/comments` | 🛡️ ADMIN / SUPER_ADMIN | Get all comments (query: `page`, `limit`, `isApproved`) |
| PATCH | `/admin/comments/:id` | 🛡️ ADMIN / SUPER_ADMIN | Approve/unapprove comment |
| DELETE | `/admin/comments/:id` | 🛡️ ADMIN / SUPER_ADMIN | Delete any comment |

### User Likes (`/users/me/likes`)

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/users/me/likes` | 🔒 Protected | Get current user's liked products (query: `page`, `limit`) |

---

## Skins Module

Controller: `skins.controller.ts` — Prefix: `/skins`

### Public Endpoints

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/skins/version` | 🔓 Public | Data version for client-side cache validation |
| GET | `/skins/grouped/all` | 🔓 Public | All grouped skins for client-side cache preload (cached 10 min) |
| GET | `/skins/grouped` | 🔓 Public | Grouped skins by weapon + skinType (query: `weapon`, `rarity`, `search`, `page`, `limit`; cached 5 min) |
| GET | `/skins/variants` | 🔓 Public | All variants of a specific skin pattern (query: `weapon`, `skinType`, `exterior`, `statTrak`, `page`, `limit`; cached 10 min) |
| GET | `/skins/search` | 🔓 Public | Search skins with pagination (query: `q`, `weapon`, `rarity`, `exterior`, `statTrak`, `minPrice`, `maxPrice`, `page`, `limit`; cached 2 min) |
| GET | `/skins/filters` | 🔓 Public | Public filter options — weapons, rarities, exteriors (cached 30 min) |
| GET | `/skins/order-pricing` | 🔓 Public | Order pricing for all exterior + StatTrak combos (query: `weapon`, `skinType`; cached 1 min) |
| GET | `/skins/order-available` | 🔓 Public | Available skins for a specific combo (query: `weapon`, `skinType`, `exterior`, `statTrak`, `page`, `limit`; cached 1 min) |
| GET | `/skins/all` | 🔓 Public | Legacy: get all available skins (query: `categoryId`) |

### User Endpoints

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/skins/order` | 🔒 Protected | Create a skin order (deducts wallet) |
| POST | `/skins` | 🔒 Protected | Create trade request (legacy) |
| GET | `/skins/requests` | 🔒 Protected | Get user's trade requests |

### Admin Endpoints

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/skins/inventory` | 🛡️ ADMIN | Create new skin in inventory |
| PATCH | `/skins/inventory/:id/availability` | 🛡️ ADMIN | Update skin availability |
| PATCH | `/skins/inventory/:id` | 🛡️ ADMIN | Update skin details |
| DELETE | `/skins/inventory/:id` | 🛡️ ADMIN | Delete skin from inventory |
| GET | `/skins/admin/requests` | 👔 ADMIN / STAFF | Get all trade requests |
| PATCH | `/skins/admin/requests/:id` | 👔 ADMIN / STAFF | Update trade request status |
| GET | `/skins/admin/catalog` | 👔 ADMIN / STAFF | Search skin catalog (query: `search`, `weapon`, `rarity`, `exterior`, `isAvailable`, `page`, `limit`) |
| GET | `/skins/admin/filters` | 👔 ADMIN / STAFF | Get admin filter options |
| POST | `/skins/admin/sync-prices` | 🛡️ ADMIN | Trigger price sync from external source |
| POST | `/skins/admin/recalculate-prices` | 🛡️ ADMIN | Recalculate all skin prices using markup |
| POST | `/skins/admin/assign-estimated-prices` | 🛡️ ADMIN | Assign estimated market prices to skins missing one |

---

## Topup Module

Controller: `topup.controller.ts` — Prefix: `/topup`

Controller-level guards: `JwtAuthGuard`, `RolesGuard`

### Public Endpoints

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/topup/services` | 🔓 Public (`@Public()`) | Get all active topup services (query: `categoryId`) |
| GET | `/topup/services/slug/:slug` | 🔓 Public (`@Public()`) | Get topup service by slug |

### User Endpoints

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/topup` | 🔒 Protected | Create topup request |
| GET | `/topup` | 🔒 Protected | Get user's topup requests (admin sees all) |
| GET | `/topup/:id` | 🔒 Protected | Get topup request by ID |

### Admin Endpoints

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/topup/services/all` | 🛡️ ADMIN | Get all services including inactive (query: `categoryId`) |
| POST | `/topup/services` | 🛡️ ADMIN | Create new topup service |
| PATCH | `/topup/services/:id` | 🛡️ ADMIN | Update topup service |
| DELETE | `/topup/services/:id` | 🛡️ ADMIN | Delete topup service |
| GET | `/topup/admin/pending` | 👔 ADMIN / STAFF | List pending topup requests |
| GET | `/topup/admin/:id/credentials` | 👔 ADMIN / STAFF | View credentials for processing |
| PATCH | `/topup/:id/status` | 👔 ADMIN / STAFF | Update topup request status |

---

## Orders Module

Controller: `orders.controller.ts` — Prefix: `/orders`

Controller-level guard: `JwtAuthGuard`

### User Endpoints

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/orders` | 🔒 Protected | Create new order |
| GET | `/orders` | 🔒 Protected | Get user's orders |
| GET | `/orders/:orderNumber` | 🔒 Protected | Get order by order number |

### Admin Endpoints

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/orders/admin/all` | 🛡️ ADMIN / SUPER_ADMIN | Get all orders |
| GET | `/orders/admin/delivery/pending` | 🛡️ ADMIN / SUPER_ADMIN | Get pending delivery orders |
| POST | `/orders/admin/delivery/trigger` | 🛡️ ADMIN / SUPER_ADMIN | Trigger manual delivery for pending orders |
| PATCH | `/orders/admin/:id/status` | 🛡️ ADMIN / SUPER_ADMIN | Manually update order status |
| POST | `/orders/admin/:id/deliver` | 🛡️ ADMIN / SUPER_ADMIN | Manually deliver single order |

---

## Payments Module

Controller: `payments.controller.ts` — Prefix: `/payments`

Controller-level guard: `JwtAuthGuard`

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/payments/payos` | 🔒 Protected | Create PayOS payment |
| POST | `/payments/paypal` | 🔒 Protected | Create PayPal payment |
| POST | `/payments/paypal/capture/:paypalOrderId` | 🔒 Protected | Capture PayPal payment |
| GET | `/payments/status/:orderId` | 🔒 Protected | Get payment status |
| POST | `/payments/payos/webhook` | 🔓 Public (`@Public()`) | PayOS webhook handler |
| POST | `/payments/paypal/webhook` | 🔓 Public (`@Public()`) | PayPal webhook handler |

---

## Wallet Module

Controller: `wallet.controller.ts` — Prefix: `/wallet`

Controller-level guard: `JwtAuthGuard`

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/wallet` | 🔒 Protected | Get wallet balance |
| GET | `/wallet/transactions` | 🔒 Protected | Get wallet transaction history |
| GET | `/wallet/stats` | 🔒 Protected | Get wallet statistics |
| GET | `/wallet/pending-deposits` | 🔒 Protected | Get pending deposits |
| POST | `/wallet/deposit` | 🔒 Protected | Create deposit |
| POST | `/wallet/deposit/confirm-all` | 🔒 Protected | Confirm all pending deposits (rate-limited: 6/min) |
| POST | `/wallet/deposit/:id/cancel` | 🔒 Protected | Cancel deposit (rate-limited: 10/min) |

---

## Withdraw Module

Controller: `withdraw.controller.ts` — Prefix: `/withdraw`

Controller-level guard: `JwtAuthGuard`

### User Endpoints

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/withdraw` | 🔒 Protected | Create withdrawal request |
| GET | `/withdraw` | 🔒 Protected | Get user's withdrawal requests |

### Admin Endpoints

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/withdraw/admin/all` | 🛡️ ADMIN / SUPER_ADMIN | List all withdrawal requests |
| POST | `/withdraw/admin/:id/approve` | 🛡️ ADMIN / SUPER_ADMIN | Approve withdrawal request |
| POST | `/withdraw/admin/:id/reject` | 🛡️ ADMIN / SUPER_ADMIN | Reject withdrawal request (refund balance) |
| POST | `/withdraw/admin/:id/complete` | 🛡️ ADMIN / SUPER_ADMIN | Mark withdrawal as transferred |
| GET | `/withdraw/admin/stats` | 🛡️ ADMIN / SUPER_ADMIN | Get withdrawal statistics |

---

## Users Module

Controller: `users.controller.ts` — Prefix: `/users`

Controller-level guard: `JwtAuthGuard`

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| PATCH | `/users/profile` | 🔒 Protected | Update user profile |
| GET | `/users/admin/list` | 🛡️ ADMIN / SUPER_ADMIN | List all users (with search & filtering) |
| PATCH | `/users/admin/:id/status` | 🛡️ ADMIN / SUPER_ADMIN | Update user status (Ban/Unban) |
| PATCH | `/users/admin/:id/permissions` | 👑 SUPER_ADMIN | Update user permissions |

---

## Blog Module

Controller: `blog.controller.ts` — Prefix: `/blog`

### Public Endpoints

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/blog/posts` | 🔓 Public (`@Public()`) | Get all published blog posts (query: `page`, `limit`, `categoryId`, `status`) |
| GET | `/blog/posts/:slug` | 🔓 Public (`@Public()`) | Get blog post by slug |
| GET | `/blog/categories` | 🔓 Public (`@Public()`) | Get all blog categories |

### Admin Endpoints

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/blog/admin/posts` | 👔 ADMIN / STAFF | List all posts including drafts (query: `page`, `limit`) |
| GET | `/blog/admin/posts/:id` | 👔 ADMIN / STAFF | Get admin post by ID |
| POST | `/blog/admin/posts` | 👔 ADMIN / STAFF | Create new blog post |
| PUT | `/blog/admin/posts/:id` | 👔 ADMIN / STAFF | Update blog post |
| DELETE | `/blog/admin/posts/:id` | 👔 ADMIN / STAFF | Delete blog post |

---

## Chat Module

Controller: `chat.controller.ts` — Prefix: `/chat`

Controller-level guard: `JwtAuthGuard`

### User Endpoints

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/chat/my-conversation` | 🔒 Protected | Get or create user's single conversation |
| POST | `/chat/conversations` | 🔒 Protected | Create conversation (legacy — delegates to getOrCreate) |
| GET | `/chat/conversations` | 🔒 Protected | Get user's conversations |
| GET | `/chat/conversations/:id/messages` | 🔒 Protected | Get conversation messages (query: `cursor`, `take`) |
| POST | `/chat/messages` | 🔒 Protected | Send message |
| POST | `/chat/action` | 🔒 Protected | Handle action button click from chat |
| PATCH | `/chat/conversations/:id/read` | 🔒 Protected | Mark conversation as read |

### Admin Endpoints

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/chat/admin/conversations` | 👔 ADMIN / STAFF / SUPER_ADMIN | Get all conversations |
| POST | `/chat/admin/reply` | 👔 ADMIN / STAFF / SUPER_ADMIN | Admin reply to customer |
| PATCH | `/chat/conversations/:id/close` | 👔 ADMIN / STAFF / SUPER_ADMIN | Close conversation |
| PATCH | `/chat/admin/conversations/:id/assign` | 🛡️ ADMIN / SUPER_ADMIN | Assign conversation to staff |
| PATCH | `/chat/admin/conversations/:id/resolve` | 👔 ADMIN / STAFF / SUPER_ADMIN | Resolve conversation |
| PATCH | `/chat/admin/conversations/:id/reopen` | 👔 ADMIN / STAFF / SUPER_ADMIN | Reopen conversation |
| PATCH | `/chat/admin/conversations/:id/unassign` | 👔 ADMIN / STAFF / SUPER_ADMIN | Unassign conversation (hand back to AI) |
| GET | `/chat/admin/quick-replies` | 👔 ADMIN / STAFF / SUPER_ADMIN | Get quick reply templates |
| POST | `/chat/admin/quick-replies` | 🛡️ ADMIN / SUPER_ADMIN | Create quick reply template |
| GET | `/chat/admin/staff` | 🛡️ ADMIN / SUPER_ADMIN | Get staff list |

---

## Notifications Module

Controller: `notification.controller.ts` — Prefix: `/notifications`

Controller-level guard: `JwtAuthGuard`

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/notifications` | 🔒 Protected | Get notifications (query: `page`) |
| GET | `/notifications/unread-count` | 🔒 Protected | Get unread notification count |
| PATCH | `/notifications/read-all` | 🔒 Protected | Mark all notifications as read |
| PATCH | `/notifications/:id/read` | 🔒 Protected | Mark single notification as read |

---

## Leaderboard Module

Controller: `leaderboard.controller.ts` — Prefix: `/leaderboard`

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/leaderboard/wallet` | 🔓 Public (`@Public()`) | Top users by wallet balance (returns top 100) |

---

## Refund Reports Module

### User Controller

Controller: `refund-reports.controller.ts` — Prefix: `/refund-reports`

Controller-level guard: `JwtAuthGuard`

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/refund-reports` | 🔒 Protected | Create refund report |
| GET | `/refund-reports` | 🔒 Protected | Get user's refund reports |
| GET | `/refund-reports/:id` | 🔒 Protected | Get refund report by ID |

### Staff Controller

Controller: `refund-reports-staff.controller.ts` — Prefix: `/staff/refund-reports`

Controller-level guards: `JwtAuthGuard`, `RolesGuard` — Roles: STAFF, ADMIN, SUPER_ADMIN

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/staff/refund-reports` | 👔 STAFF / ADMIN / SUPER_ADMIN | Get all refund reports for review |
| POST | `/staff/refund-reports/:id/approve` | 👔 STAFF / ADMIN / SUPER_ADMIN | Approve refund report |
| POST | `/staff/refund-reports/:id/reject` | 👔 STAFF / ADMIN / SUPER_ADMIN | Reject refund report |

---

## Service Projects Module

Controller: `service-projects.controller.ts` — Prefix: `/service-projects`

Controller-level guards: `JwtAuthGuard`, `RolesGuard`

### Customer Endpoints

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/service-projects` | 🔒 Protected | Create new service project |
| GET | `/service-projects` | 🔒 Protected | Get user's projects |
| GET | `/service-projects/:id` | 🔒 Protected | Get project details |
| POST | `/service-projects/:id/messages` | 🔒 Protected | Send message in project |
| PATCH | `/service-projects/:id/approve` | 🔒 Protected | Approve delivered project |
| PATCH | `/service-projects/:id/revision` | 🔒 Protected | Request revision |
| POST | `/service-projects/:id/pay-deposit` | 🔒 Protected | Pay project deposit |
| POST | `/service-projects/:id/pay-final` | 🔒 Protected | Pay final payment |
| PATCH | `/service-projects/:id/rate` | 🔒 Protected | Rate completed project |

### Admin Endpoints

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/service-projects/admin/all` | 🛡️ ADMIN / SUPER_ADMIN | Get all projects (with filters) |
| GET | `/service-projects/admin/stats` | 🛡️ ADMIN / SUPER_ADMIN | Get project statistics |
| GET | `/service-projects/admin/:id` | 🛡️ ADMIN / SUPER_ADMIN | Get project details (admin view) |
| PATCH | `/service-projects/admin/:id/quote` | 🛡️ ADMIN / SUPER_ADMIN | Send quote to customer |
| PATCH | `/service-projects/admin/:id/status` | 🛡️ ADMIN / SUPER_ADMIN | Update project status |
| PATCH | `/service-projects/admin/:id/progress` | 🛡️ ADMIN / SUPER_ADMIN | Update project progress |
| PATCH | `/service-projects/admin/:id/delivery` | 🛡️ ADMIN / SUPER_ADMIN | Update delivery info |
| POST | `/service-projects/admin/:id/messages` | 🛡️ ADMIN / SUPER_ADMIN | Send admin message in project |
| PATCH | `/service-projects/admin/:id/cancel` | 🛡️ ADMIN / SUPER_ADMIN | Cancel project |

---

## Domain Types Module

Controller: `domain-types.controller.ts` — Prefix: `/domain-types`

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/domain-types` | 🔓 Public (`@Public()`) | Get all active domain types (query: `includeInactive`) |
| GET | `/domain-types/code/:code` | 🔓 Public (`@Public()`) | Get domain type by code (e.g., ACCOUNT, SERVICE, SKIN) |
| GET | `/domain-types/slug/:slug` | 🔓 Public (`@Public()`) | Get domain type by slug |
| GET | `/domain-types/:id` | 🔓 Public (`@Public()`) | Get domain type by ID |
| POST | `/domain-types` | 🛡️ ADMIN / SUPER_ADMIN | Create new domain type |
| PATCH | `/domain-types/:id` | 🛡️ ADMIN / SUPER_ADMIN | Update domain type |
| DELETE | `/domain-types/:id` | 🛡️ ADMIN / SUPER_ADMIN | Delete domain type |

---

## Sync Module

Controller: `sync.controller.ts` — Prefix: `/sync`

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/sync/versions` | 🔓 Public (`@Public()`) | Get latest data versions for client-side sync |
| GET | `/sync/full-dump` | 🔓 Public (`@Public()`) | Get full database sync dump |

---

## Deposit Promotions Module

Controller: `deposit-promotions.controller.ts` — Prefix: `/deposit-promotions`

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/deposit-promotions/active` | 🔓 Public (`@Public()`) | Get currently active promotion |
| GET | `/deposit-promotions` | 🛡️ ADMIN / SUPER_ADMIN | Get all promotions |
| GET | `/deposit-promotions/:id` | 🛡️ ADMIN / SUPER_ADMIN | Get promotion by ID |
| POST | `/deposit-promotions` | 👑 SUPER_ADMIN | Create deposit promotion |
| PATCH | `/deposit-promotions/:id` | 👑 SUPER_ADMIN | Update promotion |
| DELETE | `/deposit-promotions/:id` | 👑 SUPER_ADMIN | Deactivate promotion |

---

## Settings Module

Controller: `settings.controller.ts` — Prefix: `/settings`

Controller-level guards: `JwtAuthGuard`, `RolesGuard`

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/settings/public` | 🔓 Public (`@Public()`) | Get public settings |
| GET | `/settings` | 🛡️ ADMIN / SUPER_ADMIN | Get all settings (query: `category`) |
| GET | `/settings/:key` | 🛡️ ADMIN / SUPER_ADMIN | Get setting by key |
| POST | `/settings` | 👑 SUPER_ADMIN | Create new setting |
| PATCH | `/settings/:key` | 🛡️ ADMIN / SUPER_ADMIN | Update setting |
| POST | `/settings/bulk` | 🛡️ ADMIN / SUPER_ADMIN | Bulk update settings |
| DELETE | `/settings/:key` | 👑 SUPER_ADMIN | Delete setting |
| POST | `/settings/seed` | 👑 SUPER_ADMIN | Seed default settings |

---

## Stats Module

Controller: `stats.controller.ts` — Prefix: `/stats`

Controller-level guards: `JwtAuthGuard`, `RolesGuard` — Roles: ADMIN, SUPER_ADMIN

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/stats/dashboard` | 🛡️ ADMIN / SUPER_ADMIN | Get dashboard statistics |
| GET | `/stats/analytics/revenue` | 🛡️ ADMIN / SUPER_ADMIN | Get revenue analytics with chart data (query: `period` — day/week/month/year) |
| GET | `/stats/analytics/products` | 🛡️ ADMIN / SUPER_ADMIN | Get products analytics — top selling, top revenue (query: `limit`) |
| GET | `/stats/analytics/customers` | 🛡️ ADMIN / SUPER_ADMIN | Get customers analytics — top spenders, trends (query: `limit`) |

---

## Activity Log Module

Controller: `activity-log.controller.ts` — Prefix: `/admin/activity-logs`

Controller-level guards: `JwtAuthGuard`, `RolesGuard` — Roles: ADMIN, SUPER_ADMIN

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/admin/activity-logs` | 🛡️ ADMIN / SUPER_ADMIN | Get admin activity logs (query: `page`, `limit`, `adminId`, `action`, `resourceType`, `startDate`, `endDate`) |
| GET | `/admin/activity-logs/:id` | 🛡️ ADMIN / SUPER_ADMIN | Get activity log by ID |

---

## Storage Module

Controller: `storage.controller.ts` — Prefix: `/storage`

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/storage/status` | 🔓 Public | Check storage service status |
| GET | `/storage/list` | 🛡️ ADMIN / SUPER_ADMIN | List files in folder (query: `folder`) |
| POST | `/storage/upload` | 🛡️ ADMIN / SUPER_ADMIN | Upload single file to R2 (multipart/form-data, query: `folder`) |
| POST | `/storage/upload/multiple` | 🛡️ ADMIN / SUPER_ADMIN | Upload multiple files to R2 (multipart/form-data, max 10 files, query: `folder`) |
| DELETE | `/storage/:key` | 🛡️ ADMIN / SUPER_ADMIN | Delete file from R2 |

---

## Translation Module

Controller: `translation.controller.ts` — Prefix: `/translate`

Controller-level guards: `JwtAuthGuard`, `RolesGuard` — Roles: ADMIN

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/translate/text` | 🛡️ ADMIN | Translate a single text string |
| POST | `/translate/products` | 🛡️ ADMIN | Bulk translate all product descriptions |
| POST | `/translate/blog-posts` | 🛡️ ADMIN | Bulk translate all blog posts |

---

## Import Module

Controller: `import.controller.ts` — Prefix: `/import`

Controller-level guards: `JwtAuthGuard`, `RolesGuard` — Roles: ADMIN

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/import/steam-games` | 🛡️ ADMIN | Import all AAA Steam games into Products |
| POST | `/import/steam-games/popular` | 🛡️ ADMIN | Import popular Steam games only (curated list) |
| POST | `/import/gacha-games` | 🛡️ ADMIN | Import gacha games + pricing options |
| POST | `/import/all` | 🛡️ ADMIN | Import everything: popular Steam + gacha games |
| POST | `/import/sync-steam-prices` | 🛡️ ADMIN | Sync latest prices/images/descriptions from Steam API |
| POST | `/import/refresh-game-info` | 🛡️ ADMIN | Refresh all game info including SEO fields from Steam API |
| GET | `/import/stats` | 🛡️ ADMIN | Get import status / stats |
| POST | `/import/generate-default-plans` | 🛡️ ADMIN | Generate default plans for Steam games without plans |
| POST | `/import/reroll-accounts` | 🛡️ ADMIN | Import game reroll accounts (parent products only) |

---

## Health Module

Controller: `health.controller.ts` — Prefix: `/health`

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/health` | 🔓 Public (`@Public()`) | Health check (database, memory, external connectivity) |

---

## Endpoint Count Summary

| Module | Public | Protected | Staff+ | Admin+ | Super Admin | Total |
|--------|--------|-----------|--------|--------|-------------|-------|
| Auth | 4 | 2 | — | — | — | 6 |
| Categories | 4 | — | — | 4 | — | 8 |
| Products | 4 | — | 3 | 6 | — | 13 |
| Reactions | 2 | 4 | — | 3 | — | 9 |
| Skins | 9 | 3 | 2 | 9 | — | 23 |
| Topup | 2 | 3 | 3 | 4 | — | 12 |
| Orders | — | 3 | — | 5 | — | 8 |
| Payments | 2 | 4 | — | — | — | 6 |
| Wallet | — | 7 | — | — | — | 7 |
| Withdraw | — | 2 | — | 5 | — | 7 |
| Users | — | 1 | — | 2 | 1 | 4 |
| Blog | 3 | — | 5 | — | — | 8 |
| Chat | — | 7 | 7 | 3 | — | 17 |
| Notifications | — | 4 | — | — | — | 4 |
| Leaderboard | 1 | — | — | — | — | 1 |
| Refund Reports | — | 3 | 3 | — | — | 6 |
| Service Projects | — | 9 | — | 9 | — | 18 |
| Domain Types | 4 | — | — | 3 | — | 7 |
| Sync | 2 | — | — | — | — | 2 |
| Deposit Promotions | 1 | — | — | 2 | 3 | 6 |
| Settings | 1 | — | — | 4 | 3 | 8 |
| Stats | — | — | — | 4 | — | 4 |
| Activity Log | — | — | — | 2 | — | 2 |
| Storage | 1 | — | — | 4 | — | 5 |
| Translation | — | — | — | 3 | — | 3 |
| Import | — | — | — | 9 | — | 9 |
| Health | 1 | — | — | — | — | 1 |
| **Total** | **41** | **52** | **23** | **81** | **7** | **204** |

---

*Generated from source controllers on 2026-03-15*
