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
  "paymentMethod": "PAYOS",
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

## 🔧 Admin APIs

🔒 **ADMIN role required**

### GET /admin/dashboard/stats

### GET /admin/topup-requests

### PUT /admin/topup-requests/:id

### GET /admin/skin-trade-requests

### PUT /admin/skin-trade-requests/:id

### POST /admin/products/:id/import-accounts

```typescript
// Request
{
  "accounts": [
    { "username": "acc001", "password": "pass001", "extraInfo": "..." }
  ]
}

// Response
{
  "data": {
    "imported": 10,
    "delivered": 5,      // Trigger auto-delivery
    "stillPending": 95
  }
}
```

### GET /admin/orders/pending-delivery

### GET /admin/withdraw-requests

### PUT /admin/withdraw-requests/:id/approve

### PUT /admin/withdraw-requests/:id/reject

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

*Last updated: 2026-01-23*
