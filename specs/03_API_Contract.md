# 03. API Contract - DailyAcc247

> **Mục đích**: Định nghĩa chi tiết tất cả API endpoints, request/response format để Frontend và Backend khớp nhau.

---

## 🌐 Base Configuration

### Base URL
```
Production:  https://api.dailyacc247.com/api/v1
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

## 📁 Categories APIs

### GET /categories
Lấy danh sách danh mục.

**Query Parameters:**
| Param | Type | Default | Description |
|-------|------|---------|-------------|
| `parentId` | string | null | Lọc theo parent |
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
      }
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

### GET /products/:slug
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

### POST /payments/payos/create
Tạo payment link PayOS.

**Headers:** `Authorization: Bearer <access_token>`

**Request Body:**
```json
{
  "orderId": "ord1",
  "returnUrl": "https://dailyacc247.com/vi/payment/success",
  "cancelUrl": "https://dailyacc247.com/vi/payment/cancel"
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
    "description": "DailyAcc247 Order DA247-20260122-00001",
    "transactionDateTime": "2026-01-22T10:32:00+07:00",
    "reference": "FT26022123456789"
  },
  "signature": "..."
}
```

---

### POST /payments/paypal/create
Tạo PayPal order.

**Headers:** `Authorization: Bearer <access_token>`

**Request Body:**
```json
{
  "orderId": "ord1",
  "returnUrl": "https://dailyacc247.com/en/payment/success",
  "cancelUrl": "https://dailyacc247.com/en/payment/cancel"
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
        "content": "Xin chào! Cảm ơn bạn đã liên hệ DailyAcc247. Chúng tôi sẽ phản hồi trong thời gian sớm nhất.",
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

### POST /chat/conversations/:id/messages
Gửi tin nhắn mới.

**Headers:** `Authorization: Bearer <access_token>`

**Request Body:**
```json
{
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
Lấy danh sách thông báo của user.

**Headers:** `Authorization: Bearer <access_token>`

**Query Parameters:**
| Param | Type | Description |
|-------|------|-------------|
| `page` | number | Trang |
| `limit` | number | Số item/trang |
| `isRead` | boolean | Lọc đã đọc/chưa đọc |

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "notif1",
      "titleVi": "Đơn hàng hoàn thành",
      "titleEn": "Order completed",
      "messageVi": "Đơn hàng DA247-20260122-00001 đã hoàn thành.",
      "messageEn": "Order DA247-20260122-00001 has been completed.",
      "type": "ORDER",
      "data": {
        "orderNumber": "DA247-20260122-00001"
      },
      "isRead": false,
      "createdAt": "2026-01-22T10:35:00Z"
    }
  ],
  "meta": {
    "page": 1,
    "limit": 20,
    "total": 10,
    "totalPages": 1
  },
  "message": "Success"
}
```

---

### PUT /notifications/:id/read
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

### PUT /notifications/read-all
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

### PUT /users/profile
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

### POST /wallet/withdraw
Tạo yêu cầu rút tiền (tối đa 50% số dư, cần admin duyệt).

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

### GET /wallet/withdraw-requests
Lấy lịch sử yêu cầu rút tiền.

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
Lấy danh sách yêu cầu nạp game (để sync Excel).

### PUT /admin/topup-requests/:id
Cập nhật trạng thái yêu cầu nạp game.

### GET /admin/skin-trade-requests
Lấy danh sách yêu cầu mua skin (để sync Excel).

### PUT /admin/skin-trade-requests/:id
Cập nhật trạng thái yêu cầu mua skin.

### POST /admin/excel-sync/push
Push data lên Excel Online.

### POST /admin/excel-sync/pull
Pull data từ Excel Online.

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

### GET /admin/withdraw-requests
Lấy danh sách yêu cầu rút tiền.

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

### PUT /admin/withdraw-requests/:id/approve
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

### PUT /admin/withdraw-requests/:id/reject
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
const socket = io('wss://api.dailyacc247.com', {
  auth: {
    token: 'Bearer eyJhbGciOi...'
  }
});
```

### Events

| Event | Direction | Description |
|-------|-----------|-------------|
| `chat:message` | Server→Client | Tin nhắn mới |
| `chat:typing` | Both | Đang nhập |
| `notification:new` | Server→Client | Thông báo mới |
| `order:status` | Server→Client | Cập nhật trạng thái đơn hàng |

```typescript
// Receive new chat message
socket.on('chat:message', (data: {
  conversationId: string;
  message: ChatMessage;
}) => {
  // Handle new message
});

// Send typing indicator
socket.emit('chat:typing', {
  conversationId: 'conv1',
  isTyping: true
});
```

---

*Document version: 1.0*
*Last updated: 2026-01-22*
