# 03. API Contract - KeyHay

> **Mục đích**: Định nghĩa chi tiết tất cả API endpoints, request/response format để Frontend và Backend khớp nhau.

---

## 🌐 Base Configuration

### Base URL
```
Production:  https://api.KeyHay.com/api/v1
Development: http://localhost:3001/api/v1
```

### Headers
```http
Content-Type: application/json
Accept: application/json
Accept-Language: vi | en
Authorization: Bearer <access_token>  # Required for protected routes
```

---

## 📦 Standard Response Format

### Success Response
```typescript
interface SuccessResponse<T> {
  success: true;
  data: T;
  message: string;
  meta?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// Example
{
  "success": true,
  "data": {
    "id": "clx123...",
    "email": "user@example.com"
  },
  "message": "Đăng nhập thành công"
}
```

### Error Response
```typescript
interface ErrorResponse {
  success: false;
  data: null;
  message: string;
  errorCode: string;
  errors?: Array<{
    field: string;
    message: string;
  }>;
}

// Example
{
  "success": false,
  "data": null,
  "message": "Validation failed",
  "errorCode": "VALIDATION_ERROR",
  "errors": [
    { "field": "email", "message": "Email không hợp lệ" },
    { "field": "password", "message": "Mật khẩu phải có ít nhất 8 ký tự" }
  ]
}
```

### Error Codes
| Code | HTTP Status | Description |
|------|-------------|-------------|
| `VALIDATION_ERROR` | 400 | Dữ liệu không hợp lệ |
| `UNAUTHORIZED` | 401 | Chưa đăng nhập |
| `TOKEN_EXPIRED` | 401 | Token hết hạn |
| `FORBIDDEN` | 403 | Không có quyền |
| `NOT_FOUND` | 404 | Không tìm thấy |
| `CONFLICT` | 409 | Xung đột dữ liệu |
| `OUT_OF_STOCK` | 400 | Hết hàng |
| `PAYMENT_FAILED` | 400 | Thanh toán thất bại |
| `INTERNAL_ERROR` | 500 | Lỗi server |

---

## 🔐 Authentication APIs

### POST /auth/register
Đăng ký tài khoản mới.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "SecurePass123!",
  "fullName": "Nguyễn Văn A",
  "phone": "0901234567"
}
```

**Response (201):**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "clx123...",
      "email": "user@example.com",
      "fullName": "Nguyễn Văn A",
      "role": "CUSTOMER"
    },
    "accessToken": "eyJhbGciOi...",
    "refreshToken": "eyJhbGciOi..."
  },
  "message": "Đăng ký thành công"
}
```

---

### POST /auth/login
Đăng nhập.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "SecurePass123!"
}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "clx123...",
      "email": "user@example.com",
      "fullName": "Nguyễn Văn A",
      "phone": "0901234567",
      "avatar": null,
      "role": "CUSTOMER",
      "preferredLanguage": "VI"
    },
    "accessToken": "eyJhbGciOi...",
    "refreshToken": "eyJhbGciOi..."
  },
  "message": "Đăng nhập thành công"
}
```

---

### POST /auth/refresh
Làm mới access token.

**Request Body:**
```json
{
  "refreshToken": "eyJhbGciOi..."
}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "accessToken": "eyJhbGciOi...",
    "refreshToken": "eyJhbGciOi..."
  },
  "message": "Token refreshed"
}
```

---

### POST /auth/logout
Đăng xuất (invalidate refresh token).

**Headers:** `Authorization: Bearer <access_token>`

**Response (200):**
```json
{
  "success": true,
  "data": null,
  "message": "Đăng xuất thành công"
}
```

---

### POST /auth/google
Đăng nhập bằng Google OAuth.

**Request Body:**
```json
{
  "credential": "eyJhbGciOi...(Google ID token)"
}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "clx123...",
      "email": "user@gmail.com",
      "fullName": "Nguyễn Văn A",
      "role": "CUSTOMER"
    },
    "accessToken": "eyJhbGciOi...",
    "refreshToken": "eyJhbGciOi..."
  },
  "message": "Đăng nhập Google thành công"
}
```

---

### GET /auth/me
Lấy thông tin user hiện tại.

**Headers:** `Authorization: Bearer <access_token>`

**Response (200):**
```json
{
  "success": true,
  "data": {
    "id": "clx123...",
    "email": "user@example.com",
    "fullName": "Nguyễn Văn A",
    "phone": "0901234567",
    "avatar": null,
    "role": "CUSTOMER",
    "preferredLanguage": "VI",
    "createdAt": "2026-01-15T10:30:00Z"
  },
  "message": "Success"
}
```

---

## 🏷 Domain Types APIs

### GET /domain-types
Lấy danh sách loại domain.

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "dt1",
      "code": "ACCOUNT",
      "nameVi": "Tài khoản",
      "nameEn": "Account",
      "icon": "👤",
      "sortOrder": 1,
      "isActive": true
    },
    {
      "id": "dt2",
      "code": "SERVICE",
      "nameVi": "Dịch vụ",
      "nameEn": "Service",
      "icon": "🎮",
      "sortOrder": 2,
      "isActive": true
    },
    {
      "id": "dt3",
      "code": "SKIN",
      "nameVi": "Skin CS2",
      "nameEn": "CS2 Skin",
      "icon": "🔫",
      "sortOrder": 3,
      "isActive": true
    }
  ],
  "message": "Success"
}
```

### GET /domain-types/code/:code
Lấy domain type theo code.

**Response (200):**
```json
{
  "success": true,
  "data": {
    "id": "dt2",
    "code": "SERVICE",
    "nameVi": "Dịch vụ",
    "nameEn": "Service",
    "icon": "🎮",
    "sortOrder": 2,
    "isActive": true
  }
}
```

### POST /domain-types (Admin)
Tạo loại domain mới.

**Headers:** `Authorization: Bearer <admin_token>`
**Roles:** ADMIN

**Request Body:**
```json
{
  "code": "CUSTOM",
  "nameVi": "Tùy chỉnh",
  "nameEn": "Custom",
  "icon": "⚙️",
  "sortOrder": 10
}
```

### PATCH /domain-types/:id (Admin)
Cập nhật loại domain.

### DELETE /domain-types/:id (Admin)
Xóa loại domain.

---

## 📁 Categories APIs

### GET /categories
Lấy danh sách danh mục.

**Query Parameters:**
| Param | Type | Default | Description |
|-------|------|---------|-------------|
| `parentId` | string | null | Lọc theo parent |
| `domainTypeId` | string | null | Lọc theo loại domain |
| `isActive` | boolean | true | Chỉ lấy active |

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "cat1",
      "slugVi": "lien-minh-huyen-thoai",
      "slugEn": "league-of-legends",
      "nameVi": "Liên Minh Huyền Thoại",
      "nameEn": "League of Legends",
      "image": "https://cdn.../lol.png",
      "domainTypeId": "dt1",
      "domainType": {
        "id": "dt1",
        "code": "ACCOUNT",
        "nameVi": "Tài khoản"
      },
      "children": [
        {
          "id": "cat1-1",
          "slugVi": "lmht-garena",
          "slugEn": "lol-garena",
          "nameVi": "LMHT Garena",
          "nameEn": "LOL Garena"
        }
      ]
    }
  ],
  "message": "Success"
}
```

### GET /categories/tree
Lấy cấu trúc category tree (nested) cho frontend display.

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "cat1",
      "slugVi": "nap-tien-game",
      "slugEn": "game-topup",
      "nameVi": "Nạp tiền game",
      "nameEn": "Game Topup",
      "parentId": null,
      "domainTypeId": "dt2",
      "children": []
    },
    {
      "id": "cat2",
      "slugVi": "acc-game",
      "slugEn": "game-accounts",
      "nameVi": "Acc game",
      "nameEn": "Game Accounts",
      "parentId": null,
      "domainTypeId": "dt1",
      "children": [
        {
          "id": "cat2-1",
          "slugVi": "lien-minh-huyen-thoai",
          "slugEn": "league-of-legends",
          "nameVi": "Liên Minh Huyền Thoại",
          "nameEn": "League of Legends",
          "parentId": "cat2",
          "children": []
        }
      ]
    }
  ],
  "message": "Success"
}
```

---

## 🎮 Products APIs (Game Accounts)

### GET /products
Lấy danh sách sản phẩm (tài khoản game).

**Query Parameters:**
| Param | Type | Default | Description |
|-------|------|---------|-------------|
| `page` | number | 1 | Trang |
| `limit` | number | 20 | Số item/trang |
| `categoryId` | string | - | Lọc theo danh mục |
| `minPrice` | number | - | Giá tối thiểu |
| `maxPrice` | number | - | Giá tối đa |
| `status` | string | ACTIVE | Trạng thái |
| `sortBy` | string | createdAt | Field sort |
| `sortOrder` | string | desc | asc/desc |
| `search` | string | - | Tìm theo tên |

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "prod1",
      "sku": "LOL-001",
      "slugVi": "acc-lmht-rank-kim-cuong",
      "slugEn": "lol-diamond-rank-account",
      "nameVi": "Acc LMHT Rank Kim Cương",
      "nameEn": "LOL Diamond Rank Account",
      "price": 500000,
      "originalPrice": 700000,
      "currency": "VND",
      "thumbnail": "https://cdn.../thumb.jpg",
      "stockCount": 5,
      "soldCount": 120,
      "category": {
        "id": "cat1",
        "slugVi": "lien-minh-huyen-thoai",
        "slugEn": "league-of-legends",
        "nameVi": "Liên Minh Huyền Thoại",
        "nameEn": "League of Legends"
      },
      "gameInfo": {
        "server": "Garena VN",
        "rank": "Diamond IV",
        "champions": 80,
        "skins": 25
      },
      "planType": "online",
      "planNameVi": "Acc Online",
      "planNameEn": "Online Account",
      "planPrice": 500000,
      "parentProductId": null,
      "hasVariants": true,
      "variantCount": 2
    }
  ],
  "meta": {
    "page": 1,
    "limit": 20,
    "total": 150,
    "totalPages": 8
  },
  "message": "Success"
}
```

---

### GET /products/slug/:slug
Lấy chi tiết sản phẩm. Endpoint chấp nhận cả slugVi hoặc slugEn.

**Response (200):**
```json
{
  "success": true,
  "data": {
    "id": "prod1",
    "sku": "LOL-001",
    "slugVi": "acc-lmht-rank-kim-cuong",
    "slugEn": "lol-diamond-rank-account",
    "nameVi": "Acc LMHT Rank Kim Cương",
    "nameEn": "LOL Diamond Rank Account",
    "descriptionVi": "<p>Acc LMHT rank Kim Cương...</p>",
    "descriptionEn": "<p>LOL Diamond rank account...</p>",
    "price": 500000,
    "originalPrice": 700000,
    "currency": "VND",
    "thumbnail": "https://cdn.../thumb.jpg",
    "images": [
      "https://cdn.../img1.jpg",
      "https://cdn.../img2.jpg"
    ],
    "stockCount": 5,
    "soldCount": 120,
    "viewCount": 1500,
    "category": {
      "id": "cat1",
      "slugVi": "lien-minh-huyen-thoai",
      "slugEn": "league-of-legends",
      "nameVi": "Liên Minh Huyền Thoại",
      "nameEn": "League of Legends"
    },
    "gameInfo": {
      "server": "Garena VN",
      "rank": "Diamond IV",
      "champions": 80,
      "skins": 25,
      "blueEssence": 50000
    },
    "metaTitleVi": "Mua Acc LMHT Kim Cương Giá Rẻ",
    "metaTitleEn": "Buy LOL Diamond Account Cheap",
    "metaDescVi": "Acc LMHT rank Kim Cương, full tướng...",
    "metaDescEn": "LOL Diamond rank account, full champions..."
  },
  "message": "Success"
}
```

### GET /products/:id/plans
Lấy danh sách plans/variants của một product.

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "prod1",
      "planType": "online",
      "planNameVi": "Acc Online",
      "planNameEn": "Online Account",
      "planPrice": 500000,
      "stockCount": 3,
      "soldCount": 45
    },
    {
      "id": "prod2",
      "planType": "offline",
      "planNameVi": "Acc Offline",
      "planNameEn": "Offline Account",
      "planPrice": 450000,
      "stockCount": 7,
      "soldCount": 23
    }
  ],
  "message": "Success"
}
```

---

## 💎 CS2 Skins APIs

### GET /skins
Lấy danh sách skin CS2.

**Query Parameters:**
| Param | Type | Description |
|-------|------|-------------|
| `page` | number | Trang |
| `limit` | number | Số item/trang |
| `weapon` | string | Lọc theo vũ khí (AK-47, AWP...) |
| `skinType` | string | Covert, Classified, etc. |
| `minPrice` | number | Giá tối thiểu |
| `maxPrice` | number | Giá tối đa |
| `statTrak` | boolean | Có StatTrak |

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "skin1",
      "name": "AK-47 | Asiimov",
      "marketHashName": "AK-47 | Asiimov (Field-Tested)",
      "price": 1500000,
      "currency": "VND",
      "weapon": "AK-47",
      "skinType": "Covert",
      "exterior": "Field-Tested",
      "statTrak": false,
      "float": 0.25,
      "image": "https://cdn.../ak47-asiimov.png",
      "isAvailable": true
    }
  ],
  "meta": {
    "page": 1,
    "limit": 20,
    "total": 50,
    "totalPages": 3
  },
  "message": "Success"
}
```

---

### POST /skins/:id/trade-request
Tạo yêu cầu mua skin (cần đăng nhập + thanh toán).

**Headers:** `Authorization: Bearer <access_token>`

**Request Body:**
```json
{
  "steamTradeLink": "https://steamcommunity.com/tradeoffer/new/?partner=123456789&token=abcdefgh",
  "paymentMethod": "PAYOS"
}
```

**Response (201):**
```json
{
  "success": true,
  "data": {
    "requestNumber": "SK-20260122-00001",
    "skinId": "skin1",
    "status": "PENDING",
    "price": 1500000,
    "currency": "VND",
    "payment": {
      "id": "pay1",
      "method": "PAYOS",
      "checkoutUrl": "https://pay.payos.vn/web/..."
    }
  },
  "message": "Yêu cầu đã được tạo. Vui lòng thanh toán."
}
```

---

## 💰 Game Topup APIs

### GET /topup/services
Lấy danh sách dịch vụ nạp game.

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "svc1",
      "slugVi": "nap-rp-lien-minh",
      "slugEn": "lol-rp-topup",
      "nameVi": "Nạp RP Liên Minh",
      "nameEn": "LOL RP Top-up",
      "gameCode": "LIENMINH",
      "image": "https://cdn.../lol-rp.png",
      "pricingOptions": [
        { "amount": 100, "price": 22000, "bonus": 0 },
        { "amount": 520, "price": 100000, "bonus": 50 },
        { "amount": 1380, "price": 250000, "bonus": 150 }
      ],
      "instructionsVi": "1. Cung cấp tên đăng nhập và mật khẩu...",
      "instructionsEn": "1. Provide your login username and password..."
    }
  ],
  "message": "Success"
}
```

---

### GET /topup/services/all (Admin)
Lấy tất cả dịch vụ topup (bao gồm inactive) - chỉ Admin.

**Headers:** `Authorization: Bearer <admin_token>`
**Roles:** ADMIN

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "svc1",
      "slugVi": "nap-rp-lien-minh",
      "slugEn": "lol-rp-topup",
      "nameVi": "Nạp RP Liên Minh",
      "nameEn": "LOL RP Top-up",
      "gameCode": "LIENMINH",
      "inputType": "UID_ONLY",
      "image": "https://cdn.../lol-rp.png",
      "pricingOptions": [...],
      "isActive": true,
      "sortOrder": 1,
      "createdAt": "2026-01-20T10:00:00Z"
    }
  ]
}
```

---

### POST /topup/services (Admin)
Tạo dịch vụ topup mới.

**Headers:** `Authorization: Bearer <admin_token>`
**Roles:** ADMIN

**Request Body:**
```json
{
  "nameVi": "Nạp Kim Cương Free Fire",
  "nameEn": "Free Fire Diamond Top-up",
  "slugVi": "nap-kim-cuong-free-fire",
  "slugEn": "free-fire-diamond",
  "gameCode": "FREEFIRE",
  "inputType": "UID_ONLY",
  "image": "https://cdn.../freefire.png",
  "pricingOptions": [
    { "id": "ff1", "name": "100 Kim Cương", "price": 20000 }
  ],
  "instructionsVi": "Nhập UID game",
  "instructionsEn": "Enter game UID"
}
```

---

### PATCH /topup/services/:id (Admin)
Cập nhật dịch vụ topup.

**Headers:** `Authorization: Bearer <admin_token>`
**Roles:** ADMIN

**Request Body (partial):**
```json
{
  "isActive": false,
  "pricingOptions": [...]
}
```

---

### DELETE /topup/services/:id (Admin)
Xóa dịch vụ topup.

**Headers:** `Authorization: Bearer <admin_token>`
**Roles:** ADMIN

---

### POST /topup/request
Tạo yêu cầu nạp tiền game.

**Headers:** `Authorization: Bearer <access_token>`

**Request Body:**
```json
{
  "serviceId": "svc1",
  "gameUsername": "my_game_account",
  "gamePassword": "my_password",
  "gameServer": "Garena VN",
  "topupAmount": 520,
  "paymentMethod": "PAYOS"
}
```

**Response (201):**
```json
{
  "success": true,
  "data": {
    "requestNumber": "TP-20260122-00001",
    "serviceId": "svc1",
    "topupAmount": 520,
    "price": 100000,
    "currency": "VND",
    "status": "PENDING",
    "payment": {
      "id": "pay2",
      "method": "PAYOS",
      "checkoutUrl": "https://pay.payos.vn/web/..."
    }
  },
  "message": "Yêu cầu đã được tạo. Vui lòng thanh toán."
}
```

---

### GET /topup/requests
Lấy lịch sử yêu cầu nạp game của user.

**Headers:** `Authorization: Bearer <access_token>`

**Query Parameters:**
| Param | Type | Description |
|-------|------|-------------|
| `page` | number | Trang |
| `limit` | number | Số item/trang |
| `status` | string | PENDING, PROCESSING, COMPLETED, FAILED |

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "requestNumber": "TP-20260122-00001",
      "service": {
        "nameVi": "Nạp RP Liên Minh",
        "nameEn": "LOL RP Top-up"
      },
      "topupAmount": 520,
      "price": 100000,
      "status": "COMPLETED",
      "createdAt": "2026-01-22T10:30:00Z",
      "processedAt": "2026-01-22T11:00:00Z"
    }
  ],
  "meta": {
    "page": 1,
    "limit": 10,
    "total": 5,
    "totalPages": 1
  },
  "message": "Success"
}
```

---

## 🛒 Orders APIs

### POST /orders
Tạo đơn hàng mua tài khoản game.

**Headers:** `Authorization: Bearer <access_token>`

**Request Body:**
```json
{
  "items": [
    {
      "productId": "prod1",
      "quantity": 1
    }
  ],
  "paymentMethod": "PAYOS",
  "note": "Giao hàng nhanh nhé"
}
```

**Response (201):**
```json
{
  "success": true,
  "data": {
    "id": "ord1",
    "orderNumber": "DA247-20260122-00001",
    "status": "PENDING",
    "items": [
      {
        "productId": "prod1",
        "productName": "Acc LMHT Rank Kim Cương",
        "quantity": 1,
        "unitPrice": 500000,
        "totalPrice": 500000
      }
    ],
    "subtotal": 500000,
    "discount": 0,
    "total": 500000,
    "currency": "VND",
    "payment": {
      "id": "pay3",
      "method": "PAYOS",
      "checkoutUrl": "https://pay.payos.vn/web/..."
    }
  },
  "message": "Đơn hàng đã được tạo. Vui lòng thanh toán."
}
```

---

### GET /orders
Lấy lịch sử đơn hàng của user.

**Headers:** `Authorization: Bearer <access_token>`

**Query Parameters:**
| Param | Type | Description |
|-------|------|-------------|
| `page` | number | Trang |
| `limit` | number | Số item/trang |
| `status` | string | Lọc theo trạng thái |

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "ord1",
      "orderNumber": "DA247-20260122-00001",
      "status": "COMPLETED",
      "total": 500000,
      "currency": "VND",
      "itemCount": 1,
      "createdAt": "2026-01-22T10:30:00Z",
      "completedAt": "2026-01-22T10:35:00Z"
    }
  ],
  "meta": {
    "page": 1,
    "limit": 10,
    "total": 15,
    "totalPages": 2
  },
  "message": "Success"
}
```

---

### GET /orders/:orderNumber
Lấy chi tiết đơn hàng.

**Headers:** `Authorization: Bearer <access_token>`

**Response (200):**
```json
{
  "success": true,
  "data": {
    "id": "ord1",
    "orderNumber": "DA247-20260122-00001",
    "status": "COMPLETED",
    "items": [
      {
        "productId": "prod1",
        "productName": "Acc LMHT Rank Kim Cương",
        "productSku": "LOL-001",
        "quantity": 1,
        "unitPrice": 500000,
        "totalPrice": 500000,
        "deliveredData": {
          "username": "acc_delivered_123",
          "password": "pass123!@#",
          "extraInfo": "Email recovery: xxx@gmail.com"
        }
      }
    ],
    "subtotal": 500000,
    "discount": 0,
    "total": 500000,
    "currency": "VND",
    "payments": [
      {
        "method": "PAYOS",
        "status": "SUCCESS",
        "amount": 500000,
        "paidAt": "2026-01-22T10:32:00Z"
      }
    ],
    "createdAt": "2026-01-22T10:30:00Z",
    "completedAt": "2026-01-22T10:35:00Z"
  },
  "message": "Success"
}
```

---

## 💳 Payment APIs

### POST /payments/payos
Tạo payment link PayOS.

**Headers:** `Authorization: Bearer <access_token>`

**Request Body:**
```json
{
  "orderId": "ord1",
  "returnUrl": "https://KeyHay.com/vi/payment/success",
  "cancelUrl": "https://KeyHay.com/vi/payment/cancel"
}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "paymentId": "pay1",
    "checkoutUrl": "https://pay.payos.vn/web/...",
    "orderCode": "DA24720260122001",
    "qrCode": "data:image/png;base64,..."
  },
  "message": "Payment link created"
}
```

---

### POST /payments/payos/webhook
Webhook nhận callback từ PayOS. (Internal, không expose)

**Request Body:** (From PayOS)
```json
{
  "code": "00",
  "desc": "success",
  "data": {
    "orderCode": "DA24720260122001",
    "amount": 500000,
    "description": "KeyHay Order DA247-20260122-00001",
    "transactionDateTime": "2026-01-22T10:32:00+07:00",
    "reference": "FT26022123456789"
  },
  "signature": "..."
}
```

---

### POST /payments/paypal
Tạo PayPal order.

**Headers:** `Authorization: Bearer <access_token>`

**Request Body:**
```json
{
  "orderId": "ord1",
  "returnUrl": "https://KeyHay.com/en/payment/success",
  "cancelUrl": "https://KeyHay.com/en/payment/cancel"
}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "paymentId": "pay2",
    "paypalOrderId": "5O190127TN364715T",
    "approveUrl": "https://www.paypal.com/checkoutnow?token=5O190127TN364715T"
  },
  "message": "PayPal order created"
}
```

---

### POST /payments/paypal/capture
Capture PayPal payment sau khi user approve.

**Headers:** `Authorization: Bearer <access_token>`

**Request Body:**
```json
{
  "paypalOrderId": "5O190127TN364715T"
}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "paymentId": "pay2",
    "status": "SUCCESS",
    "captureId": "3C679366HH908993F"
  },
  "message": "Payment captured successfully"
}
```

---

## 💬 Chat APIs

### GET /chat/conversations
Lấy danh sách cuộc hội thoại của user.

**Headers:** `Authorization: Bearer <access_token>`

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "conv1",
      "subject": "Hỏi về đơn hàng",
      "status": "OPEN",
      "unreadCount": 2,
      "lastMessage": {
        "content": "Chào bạn, mình có thể giúp gì?",
        "senderType": "ADMIN",
        "createdAt": "2026-01-22T10:30:00Z"
      },
      "lastMessageAt": "2026-01-22T10:30:00Z"
    }
  ],
  "message": "Success"
}
```

---

### POST /chat/conversations
Tạo cuộc hội thoại mới.

**Headers:** `Authorization: Bearer <access_token>`

**Request Body:**
```json
{
  "subject": "Hỏi về đơn hàng DA247-20260122-00001",
  "message": "Xin chào, tôi muốn hỏi về đơn hàng của mình"
}
```

**Response (201):**
```json
{
  "success": true,
  "data": {
    "id": "conv2",
    "subject": "Hỏi về đơn hàng DA247-20260122-00001",
    "status": "OPEN",
    "messages": [
      {
        "id": "msg1",
        "content": "Xin chào, tôi muốn hỏi về đơn hàng của mình",
        "senderType": "USER",
        "createdAt": "2026-01-22T11:00:00Z"
      },
      {
        "id": "msg2",
        "content": "Xin chào! Cảm ơn bạn đã liên hệ KeyHay. Chúng tôi sẽ phản hồi trong thời gian sớm nhất.",
        "senderType": "BOT",
        "createdAt": "2026-01-22T11:00:01Z"
      }
    ]
  },
  "message": "Conversation created"
}
```

---

### GET /chat/conversations/:id/messages
Lấy tin nhắn trong cuộc hội thoại.

**Headers:** `Authorization: Bearer <access_token>`

**Query Parameters:**
| Param | Type | Description |
|-------|------|-------------|
| `page` | number | Trang |
| `limit` | number | Số tin nhắn/trang |

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "msg1",
      "content": "Xin chào, tôi muốn hỏi về đơn hàng",
      "contentType": "TEXT",
      "senderType": "USER",
      "isRead": true,
      "createdAt": "2026-01-22T11:00:00Z"
    },
    {
      "id": "msg2",
      "content": "Chào bạn, mình có thể giúp gì?",
      "contentType": "TEXT",
      "senderType": "ADMIN",
      "isRead": false,
      "createdAt": "2026-01-22T11:05:00Z"
    }
  ],
  "meta": {
    "page": 1,
    "limit": 50,
    "total": 2,
    "totalPages": 1
  },
  "message": "Success"
}
```

---

### POST /chat/messages
Gửi tin nhắn mới (conversationId in body).

**Headers:** `Authorization: Bearer <access_token>`

**Request Body:**
```json
{
  "conversationId": "conv1",
  "content": "Đơn hàng của tôi sao rồi?",
  "contentType": "TEXT"
}
```

**Response (201):**
```json
{
  "success": true,
  "data": {
    "id": "msg3",
    "content": "Đơn hàng của tôi sao rồi?",
    "contentType": "TEXT",
    "senderType": "USER",
    "createdAt": "2026-01-22T11:10:00Z"
  },
  "message": "Message sent"
}
```

---

## 📝 Blog APIs

### GET /blog/posts
Lấy danh sách bài viết.

**Query Parameters:**
| Param | Type | Description |
|-------|------|-------------|
| `page` | number | Trang |
| `limit` | number | Số bài/trang |
| `categoryId` | string | Lọc theo danh mục |
| `status` | string | PUBLISHED (default) |

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "post1",
      "slugVi": "huong-dan-mua-acc-lmht",
      "slugEn": "how-to-buy-lol-account-safely",
      "titleVi": "Hướng dẫn mua acc LMHT an toàn",
      "titleEn": "How to buy LOL account safely",
      "excerptVi": "Bài viết hướng dẫn chi tiết...",
      "excerptEn": "A detailed guide on how to...",
      "thumbnail": "https://cdn.../thumb.jpg",
      "category": {
        "id": "blogcat1",
        "slugVi": "huong-dan",
        "slugEn": "guides",
        "nameVi": "Hướng dẫn",
        "nameEn": "Guides"
      },
      "viewCount": 1500,
      "publishedAt": "2026-01-20T10:00:00Z"
    }
  ],
  "meta": {
    "page": 1,
    "limit": 10,
    "total": 25,
    "totalPages": 3
  },
  "message": "Success"
}
```

---

### GET /blog/posts/:slug
Lấy chi tiết bài viết. Endpoint chấp nhận cả slugVi hoặc slugEn.

**Response (200):**
```json
{
  "success": true,
  "data": {
    "id": "post1",
    "slugVi": "huong-dan-mua-acc-lmht",
    "slugEn": "how-to-buy-lol-account-safely",
    "titleVi": "Hướng dẫn mua acc LMHT an toàn",
    "titleEn": "How to buy LOL account safely",
    "contentVi": "<p>Nội dung bài viết tiếng Việt...</p>",
    "contentEn": "<p>English content...</p>",
    "thumbnail": "https://cdn.../thumb.jpg",
    "images": ["https://cdn.../img1.jpg"],
    "category": {
      "id": "blogcat1",
      "slugVi": "huong-dan",
      "slugEn": "guides",
      "nameVi": "Hướng dẫn",
      "nameEn": "Guides"
    },
    "metaTitleVi": "Hướng dẫn mua acc LMHT an toàn 2026",
    "metaTitleEn": "How to buy LOL account safely 2026",
    "metaDescVi": "...",
    "metaDescEn": "...",
    "viewCount": 1500,
    "publishedAt": "2026-01-20T10:00:00Z"
  },
  "message": "Success"
}
```

---

## 🔔 Notifications APIs

### GET /notifications

Lấy danh sách notifications với hybrid caching strategy (WebSocket + smart polling).

**Caching Strategy:**
- Cache 24h cho non-critical notifications
- WebSocket push cho critical business events
- Smart polling fallback khi WebSocket fail

**Headers:** `Authorization: Bearer <access_token>`

**Query Parameters:**
| Param | Type | Required | Default | Description |
|-------|------|----------|---------|-------------|
| `page` | number | ❌ | 1 | Page number |
| `limit` | number | ❌ | 20 | Items per page (max 50) |
| `isRead` | boolean | ❌ | - | Filter read/unread |
| `priority` | string | ❌ | - | Filter by priority (HIGH, MEDIUM, LOW) |
| `since` | string | ❌ | - | Get notifications newer than timestamp |

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "notif1",
      "titleVi": "Đặt hàng thành công!",
      "titleEn": "Order placed successfully!",
      "messageVi": "Đơn hàng DA247-20260122-00001 đã được tạo.",
      "messageEn": "Order DA247-20260122-00001 has been created.",
      "type": "ORDER_PLACED",
      "priority": "HIGH",
      "data": {
        "orderNumber": "DA247-20260122-00001",
        "actionUrl": "/orders/DA247-20260122-00001"
      },
      "isRead": false,
      "createdAt": "2026-01-22T10:35:00Z"
    }
  ],
  "meta": {
    "page": 1,
    "limit": 20,
    "total": 45,
    "totalPages": 3,
    "unreadCount": 5,
    "highPriorityUnread": 2,
    "lastUpdated": "2026-01-22T10:35:00Z"
  },
  "message": "Success"
}
```

### GET /notifications/unread-count

Endpoint lightweight để check unread count (dùng cho badge/icon).

**Headers:** `Authorization: Bearer <access_token>`

**Response (200):**
```json
{
  "success": true,
  "data": {
    "totalUnread": 5,
    "highPriorityUnread": 2,
    "lastChecked": "2026-01-22T10:35:00Z"
  },
  "message": "Success"
}
```

---

### PATCH /notifications/:id/read
Đánh dấu đã đọc.

**Headers:** `Authorization: Bearer <access_token>`

**Response (200):**
```json
{
  "success": true,
  "data": {
    "id": "notif1",
    "isRead": true,
    "readAt": "2026-01-22T11:00:00Z"
  },
  "message": "Notification marked as read"
}
```

---

### PATCH /notifications/read-all
Đánh dấu tất cả đã đọc.

**Headers:** `Authorization: Bearer <access_token>`

**Response (200):**
```json
{
  "success": true,
  "data": {
    "updatedCount": 5
  },
  "message": "All notifications marked as read"
}
```

---

## 👤 User Profile APIs

### PATCH /users/profile
Cập nhật thông tin cá nhân.

**Headers:** `Authorization: Bearer <access_token>`

**Request Body:**
```json
{
  "fullName": "Nguyễn Văn B",
  "phone": "0907654321",
  "preferredLanguage": "EN"
}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "id": "user1",
    "email": "user@example.com",
    "fullName": "Nguyễn Văn B",
    "phone": "0907654321",
    "preferredLanguage": "EN"
  },
  "message": "Profile updated"
}
```

---

### PUT /users/password
Đổi mật khẩu.

**Headers:** `Authorization: Bearer <access_token>`

**Request Body:**
```json
{
  "currentPassword": "OldPass123!",
  "newPassword": "NewPass456!"
}
```

**Response (200):**
```json
{
  "success": true,
  "data": null,
  "message": "Password changed successfully"
}
```

---

## 💰 Wallet APIs

### GET /wallet
Lấy thông tin ví của user.

**Headers:** `Authorization: Bearer <access_token>`

**Response (200):**
```json
{
  "success": true,
  "data": {
    "balance": 500000,
    "currency": "VND",
    "withdrawableAmount": 250000,
    "withdrawablePercent": 50
  },
  "message": "Success"
}
```

---

### GET /wallet/transactions
Lấy lịch sử giao dịch ví.

**Headers:** `Authorization: Bearer <access_token>`

**Query Parameters:**
| Param | Type | Description |
|-------|------|-------------|
| `page` | number | Trang |
| `limit` | number | Số item/trang |
| `type` | string | DEPOSIT, PURCHASE, REFUND, WITHDRAW |

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "wtx1",
      "type": "REFUND",
      "amount": 500000,
      "balanceBefore": 0,
      "balanceAfter": 500000,
      "orderId": "ord1",
      "note": "Hoàn tiền đơn DA247-20260122-00001",
      "createdAt": "2026-01-22T10:00:00Z"
    },
    {
      "id": "wtx2",
      "type": "PURCHASE",
      "amount": -200000,
      "balanceBefore": 500000,
      "balanceAfter": 300000,
      "orderId": "ord2",
      "note": "Thanh toán đơn hàng",
      "createdAt": "2026-01-22T11:00:00Z"
    }
  ],
  "meta": {
    "page": 1,
    "limit": 20,
    "total": 2,
    "totalPages": 1
  },
  "message": "Success"
}
```

---

### POST /withdraw
Tạo yêu cầu rút tiền (tối đa 50% số dư, cần admin duyệt). (Separate withdraw controller)

**Headers:** `Authorization: Bearer <access_token>`

**Request Body:**
```json
{
  "amount": 250000,
  "bankName": "Vietcombank",
  "bankAccount": "0123456789",
  "bankHolder": "NGUYEN VAN A"
}
```

**Response (201):**
```json
{
  "success": true,
  "data": {
    "requestNumber": "WD-20260122-00001",
    "amount": 250000,
    "status": "PENDING",
    "bankName": "Vietcombank",
    "bankAccount": "0123456789",
    "bankHolder": "NGUYEN VAN A",
    "createdAt": "2026-01-22T12:00:00Z"
  },
  "message": "Yêu cầu rút tiền đã được tạo. Vui lòng chờ admin duyệt."
}
```

**Error Response (400):**
```json
{
  "success": false,
  "data": null,
  "message": "Chỉ được rút tối đa 50% số dư (250,000đ)",
  "errorCode": "EXCEED_LIMIT",
  "maxWithdrawable": 250000
}
```

---

### GET /withdraw
Lấy lịch sử yêu cầu rút tiền. (Separate withdraw controller)

**Headers:** `Authorization: Bearer <access_token>`

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "requestNumber": "WD-20260122-00001",
      "amount": 250000,
      "status": "PENDING",
      "bankName": "Vietcombank",
      "createdAt": "2026-01-22T12:00:00Z",
      "processedAt": null
    }
  ],
  "message": "Success"
}
```

---

## 🔧 Admin APIs (Protected - ADMIN role required)

### GET /admin/dashboard/stats
Lấy thống kê dashboard.

**Response (200):**
```json
{
  "success": true,
  "data": {
    "today": {
      "orders": 15,
      "revenue": 7500000,
      "newUsers": 8
    },
    "thisMonth": {
      "orders": 320,
      "revenue": 160000000,
      "newUsers": 150
    },
    "pendingItems": {
      "orders": 5,
      "topupRequests": 12,
      "skinTradeRequests": 3,
      "chatConversations": 8
    }
  },
  "message": "Success"
}
```

---



### GET /admin/topup-requests
Lấy danh sách yêu cầu nạp game (Pending/Processing).

**Query Parameters:**
| Param | Type | Description |
|-------|------|-------------|
| `status` | string | PAID, PROCESSING |
| `page` | number | Page number |

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "req1",
      "requestNumber": "TP-20260122-001",
      "service": { "nameVi": "Nạp RP Liên Minh" },
      "topupAmount": 520,
      "price": 100000,
      "status": "PAID",
      "createdAt": "2026-01-22T10:00:00Z"
    }
  ],
  "message": "Success"
}
```

### GET /admin/topup-requests/:id/credentials
Lấy thông tin tài khoản game (Decrypted) để xử lý.

**Response (200):**
```json
{
  "success": true,
  "data": {
    "username": "my_game_user",
    "password": "my_game_password"
  },
  "message": "Success"
}
```

### PUT /admin/topup-requests/:id
Cập nhật trạng thái yêu cầu nạp game.

**Request Body:**
```json
{
  "status": "COMPLETED",
  "adminNote": "Đã nạp xong"
}
```

### GET /admin/skin-trade-requests
Lấy danh sách yêu cầu mua skin (PAID/WAITING_TRADE).

### PUT /admin/skin-trade-requests/:id
Cập nhật trạng thái yêu cầu mua skin.

**Request Body:**
```json
{
  "status": "WAITING_TRADE", // Or COMPLETED
  "adminNote": "Đã gửi trade offer"
}
```

---

### POST /admin/products/:id/import-accounts
Import danh sách acc vào sản phẩm + Trigger giao hàng.

**Request Body:**
```json
{
  "accounts": [
    {
      "username": "acc001",
      "password": "pass001",
      "extraInfo": "email: xxx@gmail.com"
    },
    {
      "username": "acc002",
      "password": "pass002"
    }
  ]
}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "imported": 10,
    "delivered": 5,
    "stillPending": 95
  },
  "message": "Đã import 10 acc. Giao được 5 đơn, còn 95 đơn chờ."
}
```

---

### GET /admin/orders/pending-delivery
Lấy danh sách đơn đã thanh toán chờ giao.

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "orderNumber": "DA247-20260122-00001",
      "paidAt": "2026-01-20T10:00:00Z",
      "daysWaiting": 2,
      "total": 500000,
      "user": { "email": "user@example.com" },
      "items": [
        {
          "productName": "Acc LOL Kim Cương",
          "quantity": 1,
          "stockAvailable": 0,
          "canDeliver": false
        }
      ]
    }
  ],
  "meta": {
    "totalPending": 100,
    "canDeliverNow": 5,
    "awaitingStock": 95
  },
  "message": "Success"
}
```

---

### GET /withdraw/admin/all
Lấy danh sách yêu cầu rút tiền (Admin). (Separate withdraw controller)

**Query Parameters:**
| Param | Type | Description |
|-------|------|-------------|
| `status` | string | PENDING, APPROVED, COMPLETED, REJECTED |

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "wd1",
      "requestNumber": "WD-20260122-00001",
      "user": { "email": "user@example.com", "fullName": "Nguyen Van A" },
      "amount": 250000,
      "bankName": "Vietcombank",
      "bankAccount": "0123456789",
      "bankHolder": "NGUYEN VAN A",
      "status": "PENDING",
      "createdAt": "2026-01-22T12:00:00Z"
    }
  ],
  "message": "Success"
}
```

---

### POST /withdraw/admin/:id/approve
Duyệt yêu cầu rút tiền.

**Response (200):**
```json
{
  "success": true,
  "data": {
    "requestNumber": "WD-20260122-00001",
    "status": "APPROVED",
    "processedAt": "2026-01-22T14:00:00Z"
  },
  "message": "Đã duyệt. Tiền sẽ được chuyển trong 24h."
}
```

---

### POST /withdraw/admin/:id/reject
Từ chối yêu cầu rút tiền.

**Request Body:**
```json
{
  "reason": "Thông tin ngân hàng không hợp lệ"
}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "requestNumber": "WD-20260122-00001",
    "status": "REJECTED"
  },
  "message": "Đã từ chối yêu cầu rút tiền"
}
```

---

## 🛡️ Admin Audit APIs

### GET /admin/audit-logs
Lấy danh sách admin activity logs để monitoring và compliance.

**Headers:** `Authorization: Bearer <access_token>`

**Query Parameters:**
| Param | Type | Default | Description |
|-------|------|---------|-------------|
| `adminId` | string | - | Filter by admin user ID |
| `resourceType` | string | - | Filter by resource type (USER, PRODUCT, etc.) |
| `action` | string | - | Filter by action (CREATE, UPDATE, DELETE, etc.) |
| `startDate` | string | - | Filter from date (ISO format) |
| `endDate` | string | - | Filter to date (ISO format) |
| `page` | number | 1 | Page number |
| `limit` | number | 20 | Items per page |

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "audit1",
      "admin": {
        "id": "admin1",
        "email": "admin@KeyHay.com",
        "fullName": "Admin User"
      },
      "action": "UPDATE",
      "resourceType": "PRODUCT",
      "resourceId": "prod123",
      "oldValues": {
        "price": 500000
      },
      "newValues": {
        "price": 550000
      },
      "ipAddress": "192.168.1.100",
      "userAgent": "Mozilla/5.0...",
      "details": {
        "reason": "Price adjustment for market demand"
      },
      "timestamp": "2026-01-23T10:30:00Z"
    }
  ],
  "meta": {
    "page": 1,
    "limit": 20,
    "total": 150,
    "totalPages": 8
  },
  "message": "Success"
}
```

### GET /admin/audit-logs/:id
Xem chi tiết một audit log entry.

**Headers:** `Authorization: Bearer <access_token>`

**Response (200):**
```json
{
  "success": true,
  "data": {
    "id": "audit1",
    "admin": {
      "id": "admin1",
      "email": "admin@KeyHay.com",
      "fullName": "Admin User"
    },
    "action": "DELETE",
    "resourceType": "USER",
    "resourceId": "user456",
    "oldValues": {
      "email": "banned@user.com",
      "status": "BANNED"
    },
    "newValues": null,
    "ipAddress": "192.168.1.100",
    "userAgent": "Mozilla/5.0...",
    "details": {
      "reason": "Violation of terms of service"
    },
    "timestamp": "2026-01-23T10:30:00Z"
  },
  "message": "Success"
}
```

### GET /admin/audit-stats
Lấy thống kê audit logs để dashboard monitoring.

**Headers:** `Authorization: Bearer <access_token>`

**Query Parameters:**
| Param | Type | Default | Description |
|-------|------|---------|-------------|
| `period` | string | 7d | Period: 1d, 7d, 30d, 90d |

**Response (200):**
```json
{
  "success": true,
  "data": {
    "period": "7d",
    "summary": {
      "totalLogs": 1250,
      "uniqueAdmins": 3,
      "mostActiveAdmin": {
        "id": "admin1",
        "email": "admin@KeyHay.com",
        "logCount": 850
      }
    },
    "byAction": {
      "CREATE": 150,
      "UPDATE": 780,
      "DELETE": 45,
      "READ": 275
    },
    "byResourceType": {
      "USER": 320,
      "PRODUCT": 450,
      "ORDER": 280,
      "PAYMENT": 200
    },
    "recentActivity": [
      {
        "timestamp": "2026-01-23T10:30:00Z",
        "admin": "admin@KeyHay.com",
        "action": "UPDATE",
        "resourceType": "PRODUCT",
        "resourceId": "prod123"
      }
    ]
  },
  "message": "Success"
}
```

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

### Connection
```javascript
// Client connect
const socket = io('wss://api.KeyHay.com', {
  auth: {
    token: 'Bearer eyJhbGciOi...'
  }
});
```

### Events

| Event | Direction | Description | Trigger |
|-------|-----------|-------------|---------|
| `chat:message` | Server→Client | Tin nhắn mới | Staff reply |
| `chat:typing` | Both | Đang nhập | User typing |
| `notification:new` | Server→Client | Thông báo mới (critical) | Business events |
| `notification:unread-count` | Server→Client | Cập nhật unread count | Any notification |
| `order:placed` | Server→Client | Đặt hàng thành công | Order created |
| `order:payment-received` | Server→Client | Thanh toán thành công | Payment confirmed |
| `order:processing` | Server→Client | Đang xử lý đơn | Staff action |
| `order:completed` | Server→Client | Hoàn thành giao hàng | Account delivered |
| `order:cancelled` | Server→Client | Hủy đơn hàng | Cancellation |
| `payment:failed` | Server→Client | Thanh toán thất bại | Payment error |
| `wallet:credited` | Server→Client | Ví được cộng tiền | Refund/credit |
| `wallet:debited` | Server→Client | Ví bị trừ tiền | Purchase/withdrawal |
| `topup:completed` | Server→Client | Nạp game thành công | Topup delivered |
| `skin-trade:accepted` | Server→Client | Chấp nhận trade skin | Staff approval |
| `support:replied` | Server→Client | Staff trả lời support | Support response |

```typescript
// Critical business events - immediate notifications
socket.on('order:placed', (data: {
  orderId: string;
  orderNumber: string;
  total: number;
}) => {
  showToast('Đặt hàng thành công!', 'success');
  invalidateNotificationCache();
  updateOrderStatus(data.orderId, 'PLACED');
});

socket.on('order:completed', (data: {
  orderId: string;
  orderNumber: string;
  deliveredData: any;
}) => {
  showToast('Nhận hàng thành công!', 'success');
  invalidateNotificationCache();
  updateOrderStatus(data.orderId, 'COMPLETED');
  // Show account credentials
  showDeliveredCredentials(data.deliveredData);
});

socket.on('payment:failed', (data: {
  orderId: string;
  reason: string;
}) => {
  showToast('Thanh toán thất bại: ' + data.reason, 'error');
  invalidateNotificationCache();
  redirectToPayment(data.orderId);
});

// Chat events
socket.on('chat:message', (data: {
  conversationId: string;
  message: ChatMessage;
}) => {
  addMessageToChat(data.message);
  playNotificationSound();
  updateUnreadCount();
});

socket.on('notification:new', (data: {
  notification: Notification;
  unreadCount: number;
}) => {
  addNotification(data.notification);
  updateBadge(data.unreadCount);
  showBrowserNotification(data.notification);
});

// Send typing indicator
socket.emit('chat:typing', {
  conversationId: 'conv1',
  isTyping: true
});
```

---

## 💸 Refund Reports

### POST /refund-reports
Tạo yêu cầu hoàn tiền cho đơn hàng đã giao.

**Headers:** `Authorization: Bearer <access_token>`

**Request Body:**
```typescript
{
  "orderId": "clx123abc...",
  "paymentId": "clx456def...",
  "reason": "ACCOUNT_INVALID", // ACCOUNT_INVALID | ACCOUNT_BANNED | WRONG_PRODUCT | DUPLICATE_DELIVERY | OTHER
  "description": "Tài khoản không thể đăng nhập được",
  "evidenceUrls": [
    "https://cdn.KeyHay.com/evidence/1.jpg",
    "https://cdn.KeyHay.com/evidence/2.jpg"
  ]
}
```

**Response (201):**
```typescript
{
  "success": true,
  "data": {
    "id": "clx789ghi...",
    "reportNumber": "RR-20260123-0001",
    "status": "PENDING",
    "deadline": "2026-01-26T23:59:59Z", // 3 ngày từ khi tạo
    "createdAt": "2026-01-23T10:30:00Z"
  },
  "message": "Đã tạo yêu cầu hoàn tiền thành công"
}
```

### GET /refund-reports
Lấy danh sách refund reports của user hiện tại.

**Headers:** `Authorization: Bearer <access_token>`

**Query Parameters:**
- `status` (optional): `PENDING | APPROVED | REJECTED | COMPLETED`
- `page` (optional): số trang, mặc định 1
- `limit` (optional): số item/trang, mặc định 20

**Response (200):**
```typescript
{
  "success": true,
  "data": [
    {
      "id": "clx789ghi...",
      "reportNumber": "RR-20260123-0001",
      "orderNumber": "DA247-20260122-0123",
      "reason": "ACCOUNT_INVALID",
      "description": "Tài khoản không thể đăng nhập được",
      "evidenceUrls": ["https://cdn..."],
      "status": "PENDING",
      "refundAmount": 250000,
      "createdAt": "2026-01-23T10:30:00Z",
      "reviewedAt": null,
      "adminNote": null
    }
  ],
  "meta": {
    "page": 1,
    "limit": 20,
    "total": 1,
    "totalPages": 1
  }
}
```

### GET /refund-reports/:id
Xem chi tiết một refund report.

**Headers:** `Authorization: Bearer <access_token>`

**Response (200):** Tương tự như trên nhưng là object thay vì array.

---

## 🛡️ Staff APIs (STAFF role required)

### GET /staff/refund-reports
Lấy danh sách refund reports để duyệt (STAFF only).

**Headers:** `Authorization: Bearer <access_token>`

**Query Parameters:**
- `status`: `PENDING` (bắt buộc)
- `page` (optional): số trang, mặc định 1
- `limit` (optional): số item/trang, mặc định 20

**Response (200):**
```typescript
{
  "success": true,
  "data": [
    {
      "id": "clx789ghi...",
      "reportNumber": "RR-20260123-0001",
      "orderNumber": "DA247-20260122-0123",
      "customerEmail": "user@example.com",
      "reason": "ACCOUNT_INVALID",
      "description": "Tài khoản không thể đăng nhập được",
      "evidenceUrls": ["https://cdn..."],
      "status": "PENDING",
      "refundAmount": 250000,
      "createdAt": "2026-01-23T10:30:00Z",
      "deadline": "2026-01-26T23:59:59Z",
      "order": {
        "id": "clx123abc...",
        "status": "COMPLETED",
        "total": 250000
      }
    }
  ],
  "meta": {
    "page": 1,
    "limit": 20,
    "total": 5,
    "totalPages": 1
  }
}
```

### POST /staff/refund-reports/:id/approve
Duyệt yêu cầu hoàn tiền (STAFF only).

**Headers:** `Authorization: Bearer <access_token>`

**Request Body:**
```typescript
{
  "refundAmount": 250000, // Có thể partial
  "adminNote": "Đã xác nhận tài khoản không dùng được"
}
```

**Response (200):**
```typescript
{
  "success": true,
  "data": {
    "id": "clx789ghi...",
    "status": "APPROVED",
    "refundAmount": 250000,
    "reviewedBy": "staff_user_id",
    "reviewedAt": "2026-01-24T09:15:00Z",
    "adminNote": "Đã xác nhận tài khoản không dùng được"
  },
  "message": "Đã duyệt yêu cầu hoàn tiền"
}
```

### POST /staff/refund-reports/:id/reject
Từ chối yêu cầu hoàn tiền (STAFF only).

**Headers:** `Authorization: Bearer <access_token>`

**Request Body:**
```typescript
{
  "adminNote": "Tài khoản vẫn hoạt động bình thường"
}
```

**Response (200):**
```typescript
{
  "success": true,
  "data": {
    "id": "clx789ghi...",
    "status": "REJECTED",
    "reviewedBy": "staff_user_id",
    "reviewedAt": "2026-01-24T09:15:00Z",
    "adminNote": "Tài khoản vẫn hoạt động bình thường"
  },
  "message": "Đã từ chối yêu cầu hoàn tiền"
}
```

---

## 🏆 Leaderboard

### GET /leaderboard/wallet
Top users theo số dư ví. (Only endpoint currently implemented)

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "rank": 1,
      "user": {
        "id": "user1",
        "fullName": "Nguyễn Văn A"
      },
      "walletBalance": 5000000,
      "totalSpent": 12000000
    }
  ],
  "message": "Success"
}
```

> **Note:** Endpoints `/leaderboard/spending`, `/leaderboard/purchase`, and `/leaderboard/me` are planned but not yet implemented.

---

## 🔄 Version-based Cache APIs

### Purpose
Version APIs cho phép frontend check version trước khi quyết định có fetch data mới không, minimal backend load.

### GET /products/version

Lấy version hash của products table để check xem có thay đổi không.

**Headers:** `Authorization: Bearer <access_token>` (optional)

**Response (200):**
```json
{
  "success": true,
  "data": {
    "version": "1.2.3",
    "lastUpdated": "2026-01-23T10:30:00Z",
    "totalRecords": 1250
  },
  "message": "Success"
}
```

### GET /categories/version

Tương tự products version nhưng cho categories.

**Headers & Response:** Same as products version

### GET /skins/version

Tương tự products version nhưng cho CS2 skins.

**Headers & Response:** Same as products version

### GET /topup-services/version

Tương tự products version nhưng cho game topup services.

**Headers & Response:** Same as products version

### GET /blog-posts/version

Tương tự products version nhưng cho blog posts.

**Headers & Response:** Same as products version

### Implementation Strategy

#### Backend Logic
```typescript
// controllers/products.controller.ts
@Get('/version')
async getVersion() {
  // Very lightweight query
  const result = await this.prisma.product.findFirst({
    orderBy: { updatedAt: 'desc' },
    select: {
      updatedAt: true,
      _count: { select: { id: true } }
    }
  });

  // Generate version hash from timestamp
  const version = result?.updatedAt?.getTime().toString() || '1.0.0';

  return {
    success: true,
    data: {
      version,
      lastUpdated: result?.updatedAt?.toISOString(),
      totalRecords: result?._count?.id || 0
    }
  };
}

// Similar for other controllers
```

#### Database Optimization
```sql
-- Add index for version queries (if not exists)
CREATE INDEX IF NOT EXISTS idx_products_updated_at ON products(updated_at DESC);

-- For other tables
CREATE INDEX IF NOT EXISTS idx_categories_updated_at ON categories(updated_at DESC);
CREATE INDEX IF NOT EXISTS idx_skins_updated_at ON skins(updated_at DESC);
-- etc
```

### Performance Benefits

| **Aspect** | **Full Fetch** | **Version Check** | **Improvement** |
|------------|----------------|-------------------|----------------|
| **Query Type** | SELECT * FROM table | SELECT MAX(updated_at) | **99% faster** |
| **Data Transfer** | 500KB | 200 bytes | **99.96% reduction** |
| **Server Load** | Process 1.000 records | Process 1 record | **99.9% reduction** |
| **User Experience** | Wait 3-5 seconds | Instant (from cache) | **Zero latency** |

### Error Responses

**500 Internal Server Error:**
```json
{
  "success": false,
  "message": "Database connection failed",
  "errorCode": "INTERNAL_ERROR"
}
```

**429 Too Many Requests:**
```json
{
  "success": false,
  "message": "Too many version requests",
  "errorCode": "RATE_LIMIT_EXCEEDED"
}
```

---

## 📊 Analytics APIs (Admin)

### GET /stats/analytics/revenue
Lấy dữ liệu doanh thu cho biểu đồ và tổng quan.

**Authentication:** Bearer Token (Admin/Super Admin)

**Query Parameters:**
| Param | Type | Default | Description |
|-------|------|---------|-------------|
| period | string | 30d | 7d, 30d, 90d, year |

**Response:**
```json
{
  "success": true,
  "data": {
    "chartData": [
      { "date": "2026-01-01", "revenue": 1500000 },
      { "date": "2026-01-02", "revenue": 2300000 }
    ],
    "total": 45000000,
    "previousTotal": 42000000,
    "growthPercent": 7.14
  }
}
```

### GET /stats/analytics/products
Phân tích sản phẩm.

**Authentication:** Bearer Token (Admin/Super Admin)

**Response:**
```json
{
  "success": true,
  "data": {
    "topSellers": [
      { "id": "...", "nameVi": "Liên Quân VIP", "soldCount": 150, "revenue": 15000000 }
    ],
    "topRevenue": [...],
    "lowStock": [...],
    "categoryStats": [
      { "name": "Valorant", "count": 50, "revenue": 25000000 }
    ]
  }
}
```

### GET /stats/analytics/customers
Phân tích khách hàng.

**Authentication:** Bearer Token (Admin/Super Admin)

**Response:**
```json
{
  "success": true,
  "data": {
    "topSpenders": [
      { "id": "...", "fullName": "Nguyen Van A", "email": "a@example.com", "totalSpent": 5000000, "orderCount": 12 }
    ],
    "newCustomers": { "count": 45, "trend": 12.5 },
    "returningRate": 68.5,
    "registrationTrend": [...]
  }
}
```

---

## 📝 Activity Logging APIs (Admin)

### GET /admin/activity-logs
Lấy danh sách nhật ký hoạt động admin.

**Authentication:** Bearer Token (Admin/Super Admin)

**Query Parameters:**
| Param | Type | Description |
|-------|------|-------------|
| page | number | Trang hiện tại |
| limit | number | Số bản ghi/trang |
| adminId | string | Lọc theo admin |
| action | string | CREATE, UPDATE, DELETE, READ, EXPORT |
| resourceType | string | USER, PRODUCT, ORDER, PAYMENT, etc. |
| startDate | string | ISO date |
| endDate | string | ISO date |

**Response:**
```json
{
  "success": true,
  "data": {
    "data": [
      {
        "id": "clx...",
        "adminId": "clx...",
        "admin": { "id": "...", "fullName": "Admin", "email": "admin@KeyHay.com" },
        "action": "UPDATE",
        "resourceType": "PRODUCT",
        "resourceId": "clx...",
        "oldValues": { "price": 100000 },
        "newValues": { "price": 120000 },
        "ipAddress": "192.168.1.1",
        "userAgent": "Mozilla/5.0...",
        "timestamp": "2026-02-02T06:00:00Z"
      }
    ],
    "meta": { "page": 1, "limit": 20, "total": 150, "totalPages": 8 }
  }
}
```

### GET /admin/activity-logs/:id
Lấy chi tiết một bản ghi log.

**Authentication:** Bearer Token (Admin/Super Admin)

**Response:** Single log object as above.

---

## 🔄 Sync APIs

### GET /sync/versions
Lấy version hash của tất cả các bảng để frontend check xem có cần fetch data mới không.

**Response (200):**
```json
{
  "success": true,
  "data": {
    "products": { "version": "1706012345678", "lastUpdated": "2026-01-23T10:30:00Z" },
    "categories": { "version": "1706012345678", "lastUpdated": "2026-01-22T08:00:00Z" },
    "skins": { "version": "1706012345678", "lastUpdated": "2026-01-21T12:00:00Z" },
    "topupServices": { "version": "1706012345678", "lastUpdated": "2026-01-20T10:00:00Z" }
  },
  "message": "Success"
}
```

### GET /sync/full-dump
Lấy toàn bộ data cần thiết cho frontend cache (products, categories, skins, topup services).

**Response (200):**
```json
{
  "success": true,
  "data": {
    "products": [...],
    "categories": [...],
    "skins": [...],
    "topupServices": [...]
  },
  "message": "Success"
}
```

---

## 🎁 Deposit Promotions APIs

### GET /deposit-promotions/active
Lấy danh sách deposit promotions đang active.

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "promo1",
      "title": "Nạp 500k tặng 50k",
      "bonusPercent": 10,
      "minDeposit": 500000,
      "isActive": true
    }
  ],
  "message": "Success"
}
```

### GET /deposit-promotions (Admin)
Lấy tất cả deposit promotions.

### GET /deposit-promotions/:id (Admin)
Lấy chi tiết promotion.

### POST /deposit-promotions (Admin)
Tạo deposit promotion mới.

### PATCH /deposit-promotions/:id (Admin)
Cập nhật deposit promotion.

### DELETE /deposit-promotions/:id (Admin)
Xóa deposit promotion.

---

## 🛠 Service Projects APIs

### POST /service-projects
Tạo service project request mới (user).

### GET /service-projects
Lấy danh sách service projects của user.

### GET /service-projects/:id
Lấy chi tiết service project.

### POST /service-projects/:id/messages
Gửi tin nhắn trong service project.

### PATCH /service-projects/:id/approve
Approve quote (user).

### PATCH /service-projects/:id/revision
Request revision (user).

### POST /service-projects/:id/pay-deposit
Thanh toán deposit.

### POST /service-projects/:id/pay-final
Thanh toán final.

### PATCH /service-projects/:id/rate
Đánh giá service project.

### Admin endpoints:
- `GET /service-projects/admin/all` - Lấy tất cả projects
- `GET /service-projects/admin/stats` - Thống kê
- `GET /service-projects/admin/:id` - Chi tiết
- `PATCH /service-projects/admin/:id/quote` - Gửi báo giá
- `PATCH /service-projects/admin/:id/status` - Cập nhật trạng thái
- `PATCH /service-projects/admin/:id/progress` - Cập nhật tiến độ
- `PATCH /service-projects/admin/:id/delivery` - Giao hàng
- `POST /service-projects/admin/:id/messages` - Gửi tin nhắn
- `PATCH /service-projects/admin/:id/cancel` - Hủy project

---

## 📊 Stats APIs (Admin)

### GET /stats/dashboard
Lấy thống kê tổng quan dashboard.

**Authentication:** Bearer Token (Admin/Super Admin)

### GET /stats/analytics/revenue
Lấy dữ liệu doanh thu cho biểu đồ.

### GET /stats/analytics/products
Phân tích sản phẩm.

### GET /stats/analytics/customers
Phân tích khách hàng.

---

## 📝 Activity Log APIs (Admin)

### GET /admin/activity-logs
Lấy danh sách nhật ký hoạt động admin.

**Authentication:** Bearer Token (Admin/Super Admin)

**Query Parameters:**
| Param | Type | Description |
|-------|------|-------------|
| page | number | Trang hiện tại |
| limit | number | Số bản ghi/trang |
| adminId | string | Lọc theo admin |
| action | string | CREATE, UPDATE, DELETE, READ, EXPORT |
| resourceType | string | USER, PRODUCT, ORDER, PAYMENT, etc. |
| startDate | string | ISO date |
| endDate | string | ISO date |

### GET /admin/activity-logs/:id
Lấy chi tiết một bản ghi log.

---

## 📁 Storage APIs (Admin)

### POST /storage/upload
Upload single file.

**Authentication:** Bearer Token (Admin/Super Admin)

### POST /storage/upload/multiple
Upload multiple files.

### DELETE /storage/:key
Xóa file.

### GET /storage/list
Lấy danh sách files.

### GET /storage/status
Lấy thông tin storage status.

---

## 🌐 Translation APIs (Admin)

### POST /translate/text
Dịch text.

**Authentication:** Bearer Token (Admin/Super Admin)

### POST /translate/products
Dịch thông tin sản phẩm.

### POST /translate/blog-posts
Dịch bài viết blog.

---

## 📥 Import APIs (Admin)

### POST /import/steam-games
Import games từ Steam.

### POST /import/steam-games/popular
Import popular Steam games.

### POST /import/gacha-games
Import gacha games.

### POST /import/all
Import tất cả sources.

### POST /import/sync-steam-prices
Sync giá từ Steam.

### POST /import/refresh-game-info
Refresh thông tin game.

### GET /import/stats
Lấy thống kê import.

### POST /import/generate-default-plans
Tạo default plans cho products.

### POST /import/reroll-accounts
Reroll accounts cho products.

---

## ⚙️ Settings APIs

### GET /settings/public
Lấy settings công khai (không cần auth).

### GET /settings (Admin)
Lấy tất cả settings.

### GET /settings/:key (Admin)
Lấy setting theo key.

### POST /settings (Admin)
Tạo setting mới.

### PATCH /settings/:key (Admin)
Cập nhật setting.

### POST /settings/bulk (Admin)
Cập nhật nhiều settings.

### DELETE /settings/:key (Admin)
Xóa setting.

### POST /settings/seed (Admin)
Seed default settings.

---

## 👍 Reactions APIs (Products)

### POST /products/:productId/like
Like/unlike sản phẩm.

### GET /products/:productId/likes
Lấy danh sách likes.

### POST /products/:productId/comments
Tạo comment.

### GET /products/:productId/comments
Lấy danh sách comments.

### PATCH /products/:productId/comments/:commentId
Cập nhật comment.

### DELETE /products/:productId/comments/:commentId
Xóa comment.

### Admin endpoints:
- `GET /admin/comments` - Lấy tất cả comments
- `PATCH /admin/comments/:id` - Cập nhật comment
- `DELETE /admin/comments/:id` - Xóa comment

### User endpoints:
- `GET /users/me/likes` - Lấy danh sách sản phẩm đã like

---

## 🏥 Health API

### GET /health
Health check endpoint.

**Response (200):**
```json
{
  "status": "ok",
  "info": {
    "database": { "status": "up" },
    "redis": { "status": "up" }
  }
}
```

---

*Document version: 1.2*
*Last updated: 2026-03-15*
