# 📋 DailyAcc247 Backend - Task List

> **Sync with**: `Frontend/docs_02/active-missions/TASK_LIST.md`
> 
> **Last Updated**: 2026-02-05

---

## 🎯 TASK SELECTION TABLE

| Task ID | Tên Task | Priority | Effort | Status |
|---------|----------|----------|--------|--------|
| T1 | Product Like & Comment System | 🔴 HIGH | 2-3 days | ✅ DONE |
| T2 | Email Notifications | 🔴 HIGH | 2-3 days | ⏳ TODO |
| T3 | User Dashboard APIs | 🔴 HIGH | 1-2 days | ✅ DONE |
| T4 | Chat Widget UI (Frontend) | 🔴 HIGH | 1-2 days | ✅ DONE |
| T5 | Admin Chat APIs | 🔴 HIGH | 1 day | ✅ DONE |
| T6 | Real Activity Logging | 🟡 MEDIUM | 1-2 days | ✅ DONE |
| T7 | Push Notifications (Socket) | 🟡 MEDIUM | 1 day | ✅ DONE |
| T8 | 2FA Authentication | 🟡 MEDIUM | 1-2 days | ⏳ TODO |
| T9 | Settings API | 🟡 MEDIUM | 1 day | ✅ DONE |
| T10 | Telegram Bot | 🟢 LOW | 1-2 days | ⏳ TODO |
| T11 | Home Category Filter | 🟢 LOW | 0.5 day | ⏳ TODO |
| T12 | Chat AI Integration | 🟡 MEDIUM | 2 days | ⏳ TODO |
| **T13** | **Inventory Management Flow** | 🔴 HIGH | 1 day | ✅ DONE |
| **T14** | **Deposit Promotions** | 🔴 HIGH | 1 day | ✅ DONE |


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

*Created: 2026-02-05*
*Project: DailyAcc247 Backend*

