# Backend Modules - DailyAcc247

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
    ├── guards/              # (nếu cần)
    ├── feature.controller.ts
    ├── feature.service.ts
    ├── feature.module.ts
    └── feature.spec.ts      # Unit tests
```

---

## 🔐 Auth Module

### Files

```
modules/auth/
├── dto/
│   ├── register.dto.ts
│   ├── login.dto.ts
│   └── refresh-token.dto.ts
├── guards/
│   └── jwt-auth.guard.ts
├── strategies/
│   ├── jwt.strategy.ts
│   └── jwt-refresh.strategy.ts
├── auth.controller.ts
├── auth.service.ts
└── auth.module.ts
```

### Key Logic

```typescript
// auth.service.ts
@Injectable()
export class AuthService {
  async register(dto: RegisterDto) {
    // 1. Check email exists
    // 2. Hash password (bcrypt, cost 12)
    // 3. Create user
    // 4. Generate tokens
    // 5. Save refresh token
  }
  
  async login(dto: LoginDto) {
    // 1. Find user by email
    // 2. Verify password
    // 3. Generate tokens
    // 4. Update lastLoginAt
  }
  
  async refresh(dto: RefreshTokenDto) {
    // 1. Verify refresh token
    // 2. Check token in DB
    // 3. Rotate tokens (delete old, create new)
  }
}
```

### Guards

```typescript
// @UseGuards(JwtAuthGuard)
// @UseGuards(JwtAuthGuard, RolesGuard)
// @Roles('ADMIN')
```

---

## 🎮 Products Module

### Files

```
modules/products/
├── dto/
│   ├── create-product.dto.ts
│   ├── update-product.dto.ts
│   ├── import-accounts.dto.ts
│   └── product-filter.dto.ts
├── products.controller.ts
├── products.service.ts
└── products.module.ts
```

### Key Logic

```typescript
// products.service.ts
@Injectable()
export class ProductsService {
  async getProducts(filters: ProductFilterDto) {
    // 1. Build where clause
    // 2. Pagination
    // 3. Include category
    // 4. Cache with Redis (12h TTL)
  }
  
  async getBySlug(slug: string) {
    // 1. Find by slugVi OR slugEn
    // 2. Increment viewCount
    // 3. Return with category
  }
  
  async importAccounts(productId: string, dto: ImportAccountsDto) {
    // 1. Encrypt username/password (AES-256)
    // 2. Bulk create accounts
    // 3. Update stockCount
    // 4. Trigger auto-delivery
  }
}
```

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
└── orders.module.ts
```

### Key Logic

```typescript
// orders.service.ts
@Injectable()
export class OrdersService {
  async createOrder(userId: string, dto: CreateOrderDto) {
    return this.prisma.$transaction(async (tx) => {
      // 1. Validate prices from Redis cache
      // 2. Create order (status: PENDING)
      // 3. Create order items
      // 4. Create payment
      // 5. Get checkout URL
      // KHÔNG reserve accounts - cho phép order dù hết hàng
    });
  }
}

// order-delivery.service.ts
@Injectable()
export class OrderDeliveryService {
  async deliverOrder(order: Order) {
    // 1. Find available accounts (FIFO)
    // 2. Mark as SOLD
    // 3. Decrypt credentials
    // 4. Save to deliveredData
    // 5. Update order status
    // 6. Send notification
  }
  
  // Cron: Mỗi 1 giờ
  @Cron('0 * * * *')
  async autoDeliverPendingOrders() {
    // 1. Get PAID orders (FIFO by paidAt)
    // 2. Check stock availability
    // 3. Deliver if can
  }
  
  // Cron: Mỗi 1 giờ
  @Cron('0 * * * *')
  async autoCancelExpiredOrders() {
    // 1. Find PAID orders > 7 days
    // 2. Refund to wallet
    // 3. Update status to CANCELLED
    // 4. Notify user
  }
}
```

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

### PayOS Integration

```typescript
// payos.service.ts
@Injectable()
export class PayOSService {
  async createPaymentLink(dto: CreatePaymentDto) {
    // 1. Create PayOS order
    // 2. Return checkout URL + QR
  }
  
  async handleWebhook(payload: PayOSWebhook) {
    // 1. Verify signature
    // 2. Update payment status
    // 3. Trigger delivery
  }
}
```

### PayPal Integration (Anti-Dispute)

```typescript
// paypal.service.ts
@Injectable()
export class PayPalService {
  async createOrder(dto: CreatePayPalDto) {
    // ⚠️ QUAN TRỌNG: Product name phải "sạch"
    // ❌ "Nạp tiền game"
    // ✅ "Premium Digital Content"
  }
  
  async capturePayment(orderId: string) {
    // 1. Capture payment
    // 2. IMMEDIATELY mark as Shipped
    // 3. Create delivery log
  }
  
  async markAsShipped(orderId: string, trackingNumber: string) {
    // POST /v2/checkout/orders/{id}/track
    // carrier: 'OTHER'
    // notify_payer: true
  }
}
```

---

## 💰 Topup Module

### Key Logic

```typescript
// topup.service.ts
@Injectable()
export class TopupService {
  async createRequest(userId: string, dto: CreateTopupDto) {
    // 1. Encrypt game credentials (AES-256)
    // 2. Create request
    // 3. Create payment
    // 4. Return checkout URL
  }
  
  async processRequest(requestId: string, adminId: string) {
    // 1. Update status to PROCESSING
    // 2. Push to Excel Online
    // 3. Wait for manual confirmation
  }
}
```

---

## 💎 Skins Module

### Key Logic

```typescript
// skins.service.ts
@Injectable()
export class SkinsService {
  async createTradeRequest(userId: string, dto: CreateTradeDto) {
    // 1. Encrypt Steam trade link
    // 2. Create request
    // 3. Mark skin as unavailable
    // 4. Create payment
  }
  
  async processRequest(requestId: string) {
    // 1. Push to Excel Online
    // 2. Manual Steam trade
    // 3. Update status
  }
}
```

---

## 💬 Chat Module

### Files

```
modules/chat/
├── dto/
├── chat.gateway.ts        # Socket.io
├── chat.controller.ts
├── chat.service.ts
└── chat.module.ts
```

### Socket.io Gateway

```typescript
// chat.gateway.ts
@WebSocketGateway({
  cors: { origin: process.env.FRONTEND_URL },
})
export class ChatGateway {
  @SubscribeMessage('chat:message')
  async handleMessage(client: Socket, payload: MessagePayload) {
    // 1. Save message
    // 2. Check for script match
    // 3. Emit to conversation room
  }
  
  @SubscribeMessage('chat:typing')
  async handleTyping(client: Socket, payload: TypingPayload) {
    // Broadcast typing indicator
  }
}
```

### Auto-Reply Script

```typescript
// chat.service.ts
async checkScriptMatch(message: string, locale: string) {
  const scripts = await this.prisma.chatScript.findMany({
    where: { isActive: true },
    orderBy: { priority: 'desc' },
  });
  
  for (const script of scripts) {
    if (script.keywords.some(kw => message.toLowerCase().includes(kw))) {
      return locale === 'vi' ? script.responseVi : script.responseEn;
    }
  }
  
  return null; // No match, need human support
}
```

---

## 💰 Wallet Module

### Key Logic

```typescript
// wallet.service.ts
@Injectable()
export class WalletService {
  async getWallet(userId: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    return {
      balance: user.walletBalance,
      withdrawableAmount: user.walletBalance.mul(0.5), // 50%
      withdrawablePercent: 50,
    };
  }
  
  async refund(userId: string, amount: Decimal, orderId: string) {
    return this.prisma.$transaction(async (tx) => {
      const user = await tx.user.findUnique({ where: { id: userId } });
      const newBalance = user.walletBalance.add(amount);
      
      // 1. Update wallet balance
      await tx.user.update({
        where: { id: userId },
        data: { walletBalance: newBalance },
      });
      
      // 2. Create transaction log
      await tx.walletTransaction.create({
        data: {
          userId,
          type: 'REFUND',
          amount,
          balanceBefore: user.walletBalance,
          balanceAfter: newBalance,
          orderId,
        },
      });
    });
  }
  
  async createWithdrawRequest(userId: string, dto: WithdrawDto) {
    const wallet = await this.getWallet(userId);
    
    if (dto.amount > wallet.withdrawableAmount) {
      throw new BadRequestException('Chỉ được rút tối đa 50% số dư');
    }
    
    // Create request (PENDING - cần admin duyệt)
    return this.prisma.withdrawRequest.create({
      data: {
        requestNumber: this.generateRequestNumber(),
        userId,
        amount: dto.amount,
        bankName: dto.bankName,
        bankAccount: dto.bankAccount,
        bankHolder: dto.bankHolder,
        status: 'PENDING',
      },
    });
  }
  
  async approveWithdraw(requestId: string, adminId: string) {
    return this.prisma.$transaction(async (tx) => {
      const request = await tx.withdrawRequest.findUnique({
        where: { id: requestId },
        include: { user: true },
      });
      
      // 1. Deduct from wallet
      // 2. Create transaction log
      // 3. Update request status
      // 4. Notify user
    });
  }
}
```

---

## 📊 Excel Sync Module

### Files

```
modules/excel-sync/
├── excel-sync.service.ts
├── excel-sync.controller.ts
└── excel-sync.module.ts
```

### Key Logic

```typescript
// excel-sync.service.ts
@Injectable()
export class ExcelSyncService {
  constructor(private sheets: GoogleSheetsService) {}
  
  // Push topup/skin requests to Excel
  async pushToExcel(type: 'TOPUP' | 'SKIN', requests: Request[]) {
    const spreadsheetId = type === 'TOPUP'
      ? process.env.TOPUP_SPREADSHEET_ID
      : process.env.SKINS_SPREADSHEET_ID;
    
    // 1. Format data
    // 2. Append to sheet
    // 3. Log sync
  }
  
  // Pull updates from Excel (manual confirmation)
  async pullFromExcel(type: 'TOPUP' | 'SKIN') {
    // 1. Read sheet
    // 2. Find completed rows
    // 3. Update request status
    // 4. Notify user
  }
}
```

---

## 🔧 Common Module

### Decorators

```typescript
// @CurrentUser() - Lấy user từ JWT
// @Roles('ADMIN') - Role-based access
// @Public() - Skip auth
```

### Guards

```typescript
// JwtAuthGuard - Verify JWT
// RolesGuard - Check user role
// ThrottlerGuard - Rate limiting
```

### Interceptors

```typescript
// TransformInterceptor - Wrap response format
// LoggingInterceptor - Log requests
```

### Pipes

```typescript
// ValidationPipe - DTO validation
// ParseCuidPipe - Validate CUID format
```

---

*Last updated: 2026-01-23*
