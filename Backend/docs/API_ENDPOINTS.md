# API Endpoints - Backend

> Tất cả REST API endpoints với request/response format.

---

## 🌐 Base Configuration

```
Production:  https://api.dailyacc247.com/api/v1
Development: http://localhost:3001/api/v1
```

### Headers

```http
Content-Type: application/json
Accept: application/json
Accept-Language: vi | en
Authorization: Bearer <access_token>
```

---

## 📦 Response Format

### Success

```typescript
{
  "success": true,
  "data": T | T[],
  "message": "Success",
  "meta": {                    // Pagination
    "page": 1,
    "limit": 20,
    "total": 100,
    "totalPages": 5
  }
}
```

### Error

```typescript
{
  "success": false,
  "data": null,
  "message": "Error message",
  "errorCode": "ERROR_CODE",
  "errors": [                  // Validation errors
    { "field": "email", "message": "Invalid email" }
  ]
}
```

### Error Codes

| Code | HTTP | Description |
|------|------|-------------|
| `VALIDATION_ERROR` | 400 | Invalid input |
| `UNAUTHORIZED` | 401 | Not logged in |
| `TOKEN_EXPIRED` | 401 | Token expired |
| `FORBIDDEN` | 403 | No permission |
| `NOT_FOUND` | 404 | Not found |
| `OUT_OF_STOCK` | 400 | Out of stock |
| `PAYMENT_FAILED` | 400 | Payment failed |

---

## 🔐 Auth APIs

### POST /auth/register

```typescript
// Request
{
  "email": "user@example.com",
  "password": "SecurePass123!",
  "fullName": "Nguyễn Văn A",
  "phone": "0901234567"
}

// Response 201
{
  "success": true,
  "data": {
    "user": { "id", "email", "fullName", "role" },
    "accessToken": "eyJ...",
    "refreshToken": "eyJ..."
  }
}
```

### POST /auth/login

```typescript
// Request
{ "email": "...", "password": "..." }

// Response 200
{
  "data": {
    "user": { "id", "email", "fullName", "phone", "role", "walletBalance" },
    "accessToken": "...",
    "refreshToken": "..."
  }
}
```

### POST /auth/refresh

```typescript
// Request
{ "refreshToken": "..." }

// Response 200
{ "data": { "accessToken": "...", "refreshToken": "..." } }
```

### POST /auth/logout

🔒 **Protected**

### GET /auth/me

🔒 **Protected** - Lấy user hiện tại

---

## 📁 Categories

### GET /categories

```typescript
// Query: ?parentId=xxx&isActive=true

// Response 200
{
  "data": [
    {
      "id": "cat1",
      "slugVi": "lien-minh-huyen-thoai",
      "slugEn": "league-of-legends",
      "nameVi": "Liên Minh Huyền Thoại",
      "nameEn": "League of Legends",
      "image": "https://...",
      "children": [...]
    }
  ]
}
```

### GET /categories/tree

Lấy category tree structure

```typescript
// Response: Nested category tree
{
  "data": [
    {
      "id": "cat1",
      "nameVi": "Nạp tiền game",
      "parentId": null,
      "children": []
    },
    {
      "id": "cat2",
      "nameVi": "Acc game",
      "parentId": null,
      "children": [
        {
          "id": "cat2-1",
          "nameVi": "LMHT",
          "parentId": "cat2",
          "children": []
        }
      ]
    }
  ]
}
```

---

## 🎮 Products

### GET /products

```typescript
// Query Parameters
page, limit, categoryId, minPrice, maxPrice, status, sortBy, sortOrder, search

// Response 200
{
  "data": [
    {
      "id": "prod1",
      "sku": "LOL-001",
      "slugVi": "acc-lmht-kim-cuong",
      "slugEn": "lol-diamond-account",
      "nameVi": "...",
      "nameEn": "...",
      "price": 500000,
      "originalPrice": 700000,
      "thumbnail": "...",
      "stockCount": 5,
      "soldCount": 120,
      "category": { "id", "slugVi", "slugEn", "nameVi", "nameEn" },
      "gameInfo": { "server", "rank", "champions", "skins" }
    }
  ],
  "meta": { "page", "limit", "total", "totalPages" }
}
```

### GET /products/:slug

Lấy chi tiết. Chấp nhận cả `slugVi` hoặc `slugEn`.

### GET /products/:id/plans

🔒 **Protected** - Lấy danh sách plans của product

```typescript
// Response
{
  "data": [
    {
      "id": "prod1",
      "planType": "online",
      "planNameVi": "Acc Online",
      "planPrice": 500000,
      "stockCount": 3
    }
  ]
}
```

---

## 💎 CS2 Skins

### GET /skins

```typescript
// Query: page, limit, weapon, skinType, minPrice, maxPrice, statTrak

// Response
{
  "data": [
    {
      "id": "skin1",
      "name": "AK-47 | Asiimov",
      "price": 1500000,
      "weapon": "AK-47",
      "skinType": "Covert",
      "exterior": "Field-Tested",
      "statTrak": false,
      "float": 0.25,
      "image": "...",
      "isAvailable": true
    }
  ]
}
```

### POST /skins/:id/trade-request

🔒 **Protected**

```typescript
// Request
{
  "steamTradeLink": "https://steamcommunity.com/tradeoffer/new/?partner=...",
  "paymentMethod": "PAYOS"
}

// Response 201
{
  "data": {
    "requestNumber": "SK-20260122-00001",
    "status": "PENDING",
    "payment": { "checkoutUrl": "..." }
  }
}
```

---

## 💰 Game Topup

### GET /topup/services

```typescript
// Response
{
  "data": [
    {
      "id": "svc1",
      "slugVi": "nap-rp-lien-minh",
      "slugEn": "lol-rp-topup",
      "nameVi": "Nạp RP Liên Minh",
      "gameCode": "LIENMINH",
      "pricingOptions": [
        { "amount": 100, "price": 22000, "bonus": 0 },
        { "amount": 520, "price": 100000, "bonus": 50 }
      ]
    }
  ]
}
```

### POST /topup/request

🔒 **Protected**

```typescript
// Request
{
  "serviceId": "svc1",
  "gameUsername": "my_account",
  "gamePassword": "my_password",
  "gameServer": "Garena VN",
  "topupAmount": 520,
  "paymentMethod": "PAYOS"
}

// Response 201
{
  "data": {
    "requestNumber": "TP-20260122-00001",
    "status": "PENDING",
    "price": 100000,
    "payment": { "checkoutUrl": "..." }
  }
}
```

### GET /topup/requests

🔒 **Protected** - Lịch sử topup của user

---

## 🛒 Orders

### POST /orders

🔒 **Protected**

```typescript
// Request
{
  "items": [{ "productId": "prod1", "quantity": 1 }],
  "paymentMethod": "PAYOS | WALLET",
  "note": "..."
}

// Response 201
{
  "data": {
    "id": "ord1",
    "orderNumber": "DA247-20260122-00001",
    "status": "PENDING",
    "items": [...],
    "total": 500000,
    "payment": { "checkoutUrl": "..." }
  }
}
```

### GET /orders

🔒 **Protected** - Lịch sử đơn hàng

### GET /orders/:orderNumber

🔒 **Protected** - Chi tiết đơn hàng (bao gồm `deliveredData` nếu đã giao)

---

## 💳 Payments

### POST /payments/payos/create

🔒 **Protected**

```typescript
// Request
{
  "orderId": "ord1",
  "returnUrl": "https://dailyacc247.com/payment/success",
  "cancelUrl": "https://dailyacc247.com/payment/cancel"
}

// Response
{ "data": { "paymentId", "checkoutUrl", "orderCode", "qrCode" } }
```

### POST /payments/payos/webhook

🔒 **Internal** - Webhook từ PayOS

### POST /payments/paypal/create

🔒 **Protected**

### POST /payments/paypal/capture

🔒 **Protected**

---

## 💬 Chat

### GET /chat/conversations

🔒 **Protected**

### POST /chat/conversations

🔒 **Protected** - Tạo conversation mới

### GET /chat/conversations/:id/messages

🔒 **Protected**

### POST /chat/conversations/:id/messages

🔒 **Protected** - Gửi tin nhắn

---

## 📝 Blog

### GET /blog/posts

```typescript
// Query: page, limit, categoryId, status

// Response
{
  "data": [
    {
      "id": "post1",
      "slugVi": "huong-dan-mua-acc",
      "slugEn": "how-to-buy-account",
      "titleVi": "...",
      "titleEn": "...",
      "thumbnail": "...",
      "category": { ... },
      "viewCount": 1500,
      "publishedAt": "..."
    }
  ]
}
```

### GET /blog/posts/:slug

Chấp nhận cả `slugVi` hoặc `slugEn`

---

## 🔔 Notifications

### GET /notifications

🔒 **Protected**

### PUT /notifications/:id/read

🔒 **Protected**

### PUT /notifications/read-all

🔒 **Protected**

---

## 💰 Wallet

### GET /wallet

🔒 **Protected**

```typescript
// Response
{
  "data": {
    "balance": 500000,
    "withdrawableAmount": 250000,  // 50%
    "withdrawablePercent": 50
  }
}
```

### GET /wallet/transactions

🔒 **Protected** - Lịch sử giao dịch ví



### POST /wallet/deposit

🔒 **Protected**

```typescript
// Request
{
  "amount": 100000,
  "paymentMethod": "PAYOS",
  "returnUrl": "...",
  "cancelUrl": "..."
}

// Response 201
{
  "data": {
    "paymentId": "pay123",
    "checkoutUrl": "https://pay.payos.vn/web/...",
    "qrCode": "...",
    "orderCode": 123456
  }
}
```

### POST /wallet/withdraw

🔒 **Protected**

```typescript
// Request
{
  "amount": 250000,  // Max 50% balance
  "bankName": "Vietcombank",
  "bankAccount": "0123456789",
  "bankHolder": "NGUYEN VAN A"
}

// Response 201
{
  "data": {
    "requestNumber": "WD-20260122-00001",
    "status": "PENDING"
  }
}
```

### GET /wallet/withdraw-requests

🔒 **Protected**

---

## 💸 Refund Reports

### POST /refund-reports

🔒 **Protected** - Tạo yêu cầu hoàn tiền

```typescript
// Request
{
  "orderId": "clx123...",
  "paymentId": "clx456...",
  "reason": "ACCOUNT_INVALID",
  "description": "Tài khoản không login được",
  "evidenceUrls": ["https://cdn..."]
}

// Response
{
  "data": {
    "id": "clx789...",
    "reportNumber": "RR-20260123-0001",
    "status": "PENDING",
    "deadline": "2026-01-26T23:59:59Z"
  }
}
```

### GET /refund-reports

🔒 **Protected** - Xem danh sách reports của user

### GET /refund-reports/:id

🔒 **Protected** - Xem chi tiết report

---

## 🛡️ Staff APIs

🔒 **STAFF role required**

### GET /staff/refund-reports

```typescript
// Query: ?status=PENDING&page=1&limit=20
// Response: List of pending reports to review
```

### POST /staff/refund-reports/:id/approve

```typescript
// Request
{
  "refundAmount": 250000,
  "adminNote": "Đã xác nhận tài khoản không dùng được"
}
```

### POST /staff/refund-reports/:id/reject

```typescript
// Request
{
  "adminNote": "Tài khoản vẫn hoạt động bình thường"
}
```

---

## 🏆 Leaderboard

### GET /leaderboard/wallet

Top users theo số dư ví

```typescript
// Query: ?limit=10
// Response: { data: [{ rank: 1, user: {...}, walletBalance: 5000000 }] }
```

### GET /leaderboard/spending

Top users theo tổng chi tiêu

```typescript
// Query: ?limit=10
// Response: { data: [{ rank: 1, user: {...}, totalSpent: 25000000 }] }
```

### GET /leaderboard/purchase

Top users theo số đơn hàng

```typescript
// Query: ?limit=10
// Response: { data: [{ rank: 1, user: {...}, totalOrders: 67 }] }
```

### GET /leaderboard/me

🔒 **Protected** - Xếp hạng của user hiện tại

```typescript
// Response: { data: { walletRank: 15, spendingRank: 8, purchaseRank: 12 } }
```

---

## 🔧 Admin APIs

🔒 **ADMIN role required**

### 1. Topup Management
`GET /topup/admin/pending` - List pending topup requests
`GET /topup/admin/:id/credentials` - View credentials for processing
`PATCH /topup/:id/status` - Update status (Approve/Reject)

### 2. Withdrawal Management
`GET /withdraw/admin/all` - List all withdrawal requests
`POST /withdraw/admin/:id/approve` - Approve request (Move to Processing)
`POST /withdraw/admin/:id/reject` - Reject request (Refund balance)
`POST /withdraw/admin/:id/complete` - Mark as Transferred

### 3. User Management
`GET /users/admin/list` - List all users (with search & filtering)
`PATCH /users/admin/:id/status` - Ban or Unban user

### 4. Order Management
`GET /orders/admin/all` - List all orders
`PATCH /orders/admin/:id/status` - Force update order status (Refund/Complete)

### 5. Blog Management
`GET /blog/admin/posts` - List all posts (including drafts)
`POST /blog/admin/posts` - Create new post
`PUT /blog/admin/posts/:id` - Update post
`DELETE /blog/admin/posts/:id` - Delete post

---

## 🛡️ PayPal Protection Rules

### Product Naming Convention (Anti-Dispute)

**QUAN TRỌNG**: Không dùng tên liên quan đến "nạp tiền", "deposit" để tránh PayPal flag.

| ❌ KHÔNG dùng | ✅ NÊN dùng |
|--------------|------------|
| "Nạp tiền $10" | "Premium Digital Content" |
| "Deposit 100K" | "VIP Membership Access" |
| "Top-up RP" | "Gaming Support Package" |
| "Recharge UC" | "Digital Service Credit" |
| "Buy Coins" | "Virtual Content License" |

### Auto-Fulfill API (Mark as Shipped)

Ngay sau khi giao hàng, **BẮT BUỘC** gọi PayPal API để mark "Shipped":

**Endpoint:** `POST /v2/checkout/orders/{order_id}/track`

```typescript
// Backend - PayPalService.markAsShipped()
async markAsShipped(paypalOrderId: string, orderNumber: string) {
  const response = await this.paypalClient.post(
    `/v2/checkout/orders/${paypalOrderId}/track`,
    {
      tracking_number: orderNumber,
      carrier: 'OTHER',
      notify_payer: true,
      capture_id: captureId,
    }
  );

  // Log để có bằng chứng
  await this.prisma.deliveryLog.update({
    where: { paymentId },
    data: {
      paypalShipped: true,
      paypalShippedAt: new Date(),
      paypalTrackingId: orderNumber,
    }
  });
}
```

### TOS Acceptance (Required at Checkout)

Trước khi thanh toán PayPal, user **PHẢI** tick checkbox:

```
VI: "Tôi đồng ý đây là sản phẩm số và không được hoàn tiền sau khi nhận."
EN: "I agree this is a Digital Product. No refunds after delivery."
```

Lưu `tosAccepted: true` và `tosAcceptedAt` vào DeliveryLog.

---

## 🔌 WebSocket Events

```javascript
const socket = io('wss://api.dailyacc247.com', {
  auth: { token: 'Bearer ...' }
});
```

| Event | Direction | Description |
|-------|-----------|-------------|
| `chat:message` | Server→Client | Tin nhắn mới |
| `chat:typing` | Both | Đang nhập |
| `notification:new` | Server→Client | Thông báo mới |
| `order:status` | Server→Client | Order status change |

---

*Last updated: 2026-01-26*
