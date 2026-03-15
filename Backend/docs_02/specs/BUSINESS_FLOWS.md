# Business Logic Flows - Backend

> Chi tiết các luồng nghiệp vụ chính.

---

## 📋 Overview

| Flow | Giao hàng | Đặc điểm |
|------|-----------|----------|
| Mua tài khoản | Auto (nếu có stock) | Chờ tối đa 7 ngày |
| Nạp tiền game | Admin Portal | Cần thông tin acc game |
| Mua skin CS2 | Admin Portal | Cần trade link |

---

## 🎮 FLOW 1: Mua Tài Khoản Game

### Sequence

```
User → Add to Cart → Checkout → Payment → [Wait for stock] → Auto Delivery
                                              ↓
                                    7 days timeout → Cancel + Refund to Wallet
```

### Code Flow

```typescript
// 1. User checkout — Server validates prices from DB (not client)
async createOrder(userId: string, dto: CreateOrderDto) {
  // Validate products & collect REAL prices from DB
  const productPrices = new Map();
  for (const item of dto.items) {
    const product = await this.prisma.product.findUnique({
      where: { id: item.productId },
    });
    if (!product) throw new NotFoundException('Product not found');
    if (product.status !== 'ACTIVE')
      throw new BadRequestException('Product not available');
    productPrices.set(product.id, { price: Number(product.price) });
  }

  // SERVER-SIDE PRICE CALCULATION — ignore client prices
  const verifiedItems = dto.items.map(item => {
    const dbProduct = productPrices.get(item.productId)!;
    const unitPrice = dbProduct.price;
    const totalPrice = unitPrice * item.quantity;
    return { ...item, unitPrice, totalPrice };
  });
  const total = verifiedItems.reduce((sum, i) => sum + i.totalPrice, 0);

  // Log price mismatch for monitoring (detect attack attempts)
  if (Number(dto.total) !== total) {
    console.warn(`[PRICE MISMATCH] clientTotal=${dto.total} serverTotal=${total}`);
  }

  return this.prisma.$transaction(async (tx) => {
    // Create order (PENDING)
    const order = await tx.order.create({...});

    // Handle Wallet Payment immediately (deduct + set PAID)
    if (dto.paymentMethod === 'WALLET') {
      await tx.user.updateMany({
        where: { id: userId, walletBalance: { gte: total } },
        data: { walletBalance: { decrement: total } },
      });
      await tx.order.update({ where: { id: order.id }, data: { status: 'PAID', paidAt: new Date() } });
      return { order, payment: { checkoutUrl: null } };
    }

    // For PayOS/PayPal: create payment link, order stays PENDING
    return { order, checkoutUrl };
  });
}

// 2. Payment webhook (PayOS/PayPal)
async handlePaymentSuccess(payment: Payment) {
  await this.prisma.$transaction(async (tx) => {
    await tx.payment.update({
      where: { id: payment.id },
      data: { status: 'SUCCESS', paidAt: new Date() },
    });
    await tx.order.update({
      where: { id: payment.orderId },
      data: { status: 'PAID', paidAt: new Date() },
    });
  });
}

// 3. Delivery — picks AVAILABLE accounts directly (no RESERVED step)
async deliverOrder(order: Order) {
  await this.prisma.$transaction(async (tx) => {
    for (const item of order.items) {
      // Get available accounts (FIFO by createdAt)
      const accounts = await tx.productAccount.findMany({
        where: { productId: item.productId, status: 'AVAILABLE' },
        take: item.quantity,
        orderBy: { createdAt: 'asc' },
      });

      if (accounts.length < item.quantity) {
        throw new Error('Insufficient accounts');
      }

      // Decrypt credentials
      const deliveredData = accounts.map(acc => ({
        username: this.crypto.decrypt(acc.username),
        password: this.crypto.decrypt(acc.password),
        extraInfo: acc.extraInfo ? this.crypto.decrypt(acc.extraInfo) : null,
      }));

      // Update accounts → SOLD
      await tx.productAccount.updateMany({
        where: { id: { in: accounts.map(a => a.id) } },
        data: { status: 'SOLD', soldAt: new Date(), orderId: order.id },
      });

      // Update order item with delivered data
      await tx.orderItem.update({
        where: { id: item.id },
        data: { deliveredData },
      });

      // Update product stock count
      await tx.product.update({
        where: { id: item.productId },
        data: { stockCount: { decrement: item.quantity }, soldCount: { increment: item.quantity } },
      });
    }

    // Complete order
    await tx.order.update({
      where: { id: order.id },
      data: { status: 'COMPLETED', completedAt: new Date() },
    });
  });

  // Emit order.completed event → notification + email with account details
  this.eventEmitter.emit(AppEvents.ORDER_COMPLETED, { ... });
  await this.mailService.sendOrderCompletedEmail(user.email, { orderNumber, items });
}

// 4. Auto-delivery (Cron: mỗi 1 giờ)
@Cron('0 * * * *')
async autoDeliverPendingOrders() {
  const pendingOrders = await this.prisma.order.findMany({
    where: { status: 'PAID', completedAt: null },
    orderBy: { paidAt: 'asc' }, // FIFO
    include: { items: { include: { product: { include: { accounts: { where: { status: 'AVAILABLE' } } } } } } },
    take: 100,
  });

  for (const order of pendingOrders) {
    const canDeliver = order.items.every(
      item => item.product.accounts.length >= item.quantity
    );
    if (canDeliver) {
      await this.deliverOrder(order);
    }
  }
}

// 5. Auto-cancel expired orders (Cron: mỗi 1 giờ)
@Cron('0 * * * *')
async autoCancelExpiredOrders() {
  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

  const expiredOrders = await this.prisma.order.findMany({
    where: { status: 'PAID', completedAt: null, paidAt: { lt: sevenDaysAgo } },
  });

  for (const order of expiredOrders) {
    await this.prisma.$transaction(async (tx) => {
      await tx.order.update({
        where: { id: order.id },
        data: { status: 'CANCELLED', cancelledAt: new Date(), adminNote: 'Auto-cancelled: Exceeded 7-day delivery timeout' },
      });
      // Refund to wallet
      await tx.user.update({
        where: { id: order.userId },
        data: { walletBalance: { increment: order.total } },
      });
      await tx.walletTransaction.create({
        data: { userId: order.userId, type: 'REFUND', amount: order.total, note: `Auto-refund for expired order ${order.orderNumber}` },
      });
    });
  }
}

// 6. Admin import accounts → Trigger delivery
async importAccounts(productId: string, accounts: AccountDto[]) {
  // Encrypt and save accounts
  await this.prisma.productAccount.createMany({
    data: accounts.map(acc => ({
      productId,
      username: this.crypto.encrypt(acc.username),
      password: this.crypto.encrypt(acc.password),
      extraInfo: acc.extraInfo ? this.crypto.encrypt(acc.extraInfo) : null,
      status: 'AVAILABLE',
    })),
  });

  // Update stock count
  await this.prisma.product.update({
    where: { id: productId },
    data: { stockCount: { increment: accounts.length } },
  });

  // Trigger auto-delivery immediately
  await this.autoDeliverPendingOrders();
}
```

---

## 💰 FLOW 2: Nạp Tiền Game (Admin Portal)

### TopupStatus Enum

```
PENDING → PROCESSING → COMPLETED
                     → FAILED (→ auto refund to wallet)
```

> **Lưu ý:** TopupStatus chỉ có 4 giá trị: `PENDING`, `PROCESSING`, `COMPLETED`, `FAILED`. Không có trạng thái `PAID`. Thanh toán bằng ví diễn ra ngay khi tạo request (wallet deducted atomically).

### Sequence

```
User → Fill Form → Wallet Deducted (PENDING) → Admin Portal → Staff Process (PROCESSING) → Mark Complete (COMPLETED)
                                                                                          → Mark Failed (FAILED → Refund)
```

### Code Flow

```typescript
// 1. Create request — wallet deducted immediately
async createTopupRequest(userId: string, dto: CreateTopupDto) {
  const service = await this.prisma.gameTopupService.findUnique({
    where: { id: dto.serviceId },
  });
  if (!service || !service.isActive) throw new NotFoundException('Service not found');

  const price = Number(dto.price);

  // Pre-check wallet balance
  const user = await this.prisma.user.findUnique({ where: { id: userId } });
  if (!user || Number(user.walletBalance) < price) {
    throw new BadRequestException('Insufficient wallet balance');
  }

  return this.prisma.$transaction(async (tx) => {
    // Create Topup Request (PENDING)
    const request = await tx.topupRequest.create({
      data: {
        requestNumber: this.generateNumber('TP'),
        userId,
        serviceId: dto.serviceId,
        gameUsername: dto.gameUsername ? this.crypto.encrypt(dto.gameUsername) : null,
        gamePassword: dto.gamePassword ? this.crypto.encrypt(dto.gamePassword) : null,
        gameServer: dto.gameServer,
        topupAmount: dto.topupAmount,
        price: dto.price,
        status: 'PENDING',  // No external payment — wallet deducted now
      },
    });

    // Deduct wallet balance ATOMICALLY
    const deductResult = await tx.user.updateMany({
      where: { id: userId, walletBalance: { gte: price } },
      data: { walletBalance: { decrement: price } },
    });
    if (deductResult.count === 0) {
      throw new BadRequestException('Insufficient wallet balance (Transaction failed)');
    }

    // Record wallet transaction
    await tx.walletTransaction.create({
      data: { userId, type: 'PURCHASE', amount: price * -1, note: `Topup: ${service.nameVi} (${request.requestNumber})` },
    });

    return request;
  });
}

// 2. Staff View & Process (Admin Portal)
async getPendingRequests() {
  return this.prisma.topupRequest.findMany({
    where: { status: { in: ['PENDING', 'PROCESSING'] } },
    orderBy: { createdAt: 'asc' },
    include: { service: true, user: true },
  });
}

// 3. Staff View Credentials
async getCredentials(id: string) {
  const req = await this.prisma.topupRequest.findUnique({ where: { id } });

  return {
    username: this.crypto.decrypt(req.gameUsername),
    password: this.crypto.decrypt(req.gamePassword),
  };
}

// 4. Staff Update Status
async updateStatus(id: string, dto: UpdateTopupStatusDto, adminId: string) {
  const request = await this.prisma.topupRequest.findUnique({
    where: { id },
    include: { service: true },
  });

  const updated = await this.prisma.topupRequest.update({
    where: { id },
    data: { status: dto.status, processedBy: adminId, processedAt: new Date(), adminNote: dto.adminNote },
  });

  // Refund wallet when FAILED
  if (dto.status === 'FAILED') {
    const refundAmount = Number(request.price);
    await this.prisma.user.update({
      where: { id: request.userId },
      data: { walletBalance: { increment: refundAmount } },
    });
    await this.prisma.walletTransaction.create({
      data: { userId: request.userId, type: 'REFUND', amount: refundAmount, note: `Refund for failed topup: ${request.requestNumber}` },
    });
  }

  return updated;
}
```

---

## 💎 FLOW 3: Mua Skin CS2 (Admin Portal)

### Sequence

```
User → Provide Trade Link → Payment → Admin Portal → Staff Sends Trade → Mark Complete
```

### Code Flow

```typescript
// 1. Create trade request
async createSkinTradeRequest(userId: string, dto: CreateTradeDto) {
  // Mark skin as unavailable
  await this.prisma.cs2Skin.update({
    where: { id: dto.skinId },
    data: { isAvailable: false },
  });
  
  // Create request
  const request = await this.prisma.skinTradeRequest.create({
    data: {
      requestNumber: this.generateNumber('SK'),
      userId,
      skinId: dto.skinId,
      steamTradeLink: this.crypto.encrypt(dto.steamTradeLink),
      price: dto.price,
      status: 'PENDING',
    },
  });
  
  return { request, checkoutUrl };
}

// 2. After payment
async handleSkinPaymentSuccess(payment: Payment) {
  await this.prisma.skinTradeRequest.update({
    where: { id: payment.skinRequestId },
    data: { status: 'PAID' }, // Ready for trade
  });
  
  // Notify staff
}

// 3. Staff Process
async getTradeRequests() {
  return this.prisma.skinTradeRequest.findMany({
    where: { status: 'PAID' },
    include: { skin: true }
  });
}

// 4. Staff Complete (After sending trade offer)
async completeTrade(id: string) {
  await this.prisma.skinTradeRequest.update({
    where: { id },
    data: { status: 'WAITING_TRADE' } // Or COMPLETED if instant
  });
  
  // If confirmed done:
  await this.prisma.skinTradeRequest.update({
    where: { id },
    data: { status: 'COMPLETED' }
  });
}
```

---

## 🛡️ FLOW 4: PayPal Anti-Dispute

### Checklist

1. ✅ Product name "sạch" (không có từ "nạp tiền", "deposit")
2. ✅ TOS checkbox bắt buộc trước thanh toán
3. ✅ Mark as "Shipped" NGAY SAU khi payment success
4. ✅ Lưu delivery log với IP, User-Agent, timestamp

### Code

```typescript
// Checkout: Require TOS acceptance
async createPayPalOrder(dto: CreatePayPalOrderDto) {
  if (!dto.tosAccepted) {
    throw new BadRequestException('TOS acceptance required');
  }
  
  // Save TOS acceptance timestamp
  await this.prisma.deliveryLog.create({
    data: {
      paymentId: dto.paymentId,
      tosAccepted: true,
      tosAcceptedAt: new Date(),
      userIp: dto.userIp,
      userAgent: dto.userAgent,
    },
  });
  
  // Create PayPal order with "clean" name
  return this.paypalClient.createOrder({
    intent: 'CAPTURE',
    purchase_units: [{
      description: 'Premium Digital Gaming Content', // ✅ Clean name
      amount: { currency_code: 'USD', value: dto.amount },
    }],
  });
}

// After capture: Mark as Shipped
async captureAndFulfill(paypalOrderId: string) {
  const capture = await this.paypalClient.captureOrder(paypalOrderId);
  
  // IMMEDIATELY mark as shipped
  await this.paypalClient.addTracking({
    capture_id: capture.id,
    tracking_number: order.orderNumber,
    carrier: 'OTHER',
    notify_payer: true,
  });
  
  // Update delivery log
  await this.prisma.deliveryLog.update({
    where: { paymentId },
    data: {
      paypalShipped: true,
      paypalShippedAt: new Date(),
      paypalTrackingId: order.orderNumber,
    },
  });
}
```

---

## 💰 FLOW 5: Wallet & Withdraw

### Withdraw Rules

- Chỉ được rút **50%** số dư ví
- Cần **Admin duyệt** mới được chuyển tiền

### Code

```typescript
// Create withdraw request
async createWithdrawRequest(userId: string, dto: WithdrawDto) {
  const user = await this.prisma.user.findUnique({ where: { id: userId } });
  const maxWithdrawable = user.walletBalance.mul(0.5);
  
  if (dto.amount > maxWithdrawable) {
    throw new BadRequestException(`Chỉ được rút tối đa ${maxWithdrawable}`);
  }
  
  return this.prisma.withdrawRequest.create({
    data: {
      requestNumber: this.generateNumber('WD'),
      userId,
      amount: dto.amount,
      bankName: dto.bankName,
      bankAccount: dto.bankAccount,
      bankHolder: dto.bankHolder,
      status: 'PENDING',
    },
  });
}

// Admin approve
async approveWithdraw(requestId: string, adminId: string) {
  return this.prisma.$transaction(async (tx) => {
    const request = await tx.withdrawRequest.findUnique({
      where: { id: requestId },
      include: { user: true },
    });
    
    // Deduct from wallet
    const newBalance = request.user.walletBalance.minus(request.amount);
    await tx.user.update({
      where: { id: request.userId },
      data: { walletBalance: newBalance },
    });
    
    // Create transaction log
    await tx.walletTransaction.create({
      data: {
        userId: request.userId,
        type: 'WITHDRAW',
        amount: request.amount.negated(),
        balanceBefore: request.user.walletBalance,
        balanceAfter: newBalance,
        withdrawId: requestId,
      },
    });
    
    // Update request
    await tx.withdrawRequest.update({
      where: { id: requestId },
      data: {
        status: 'APPROVED',
        processedBy: adminId,
        processedAt: new Date(),
      },
    });
  });
  
  // Notify user
  await this.notificationService.send({...});
}
```

---

## 💳 FLOW 6: Nạp Ví & Mua bằng Ví

### 1. Nạp Tiền (Deposit)

**Hỗ trợ 2 phương thức: PayOS (VND) + PayPal (USD)**

```
PayOS:  User → Nạp 100k VND → PayOS Gateway → Webhook/Polling → Credit Wallet (+100k)
PayPal: User → Nạp $10 USD → PayPal Checkout → Capture/Webhook → Credit Wallet (+100k VND)
```

**PayPal Deposit Flow:**
1. User chọn PayPal → Frontend hiển thị USD amounts ($5, $10, $20...)
2. Backend đọc `currency.depositRate` từ Settings (default: 10,000 VND/USD)
3. Quy đổi: `usdAmount = amountVnd / depositRate`
4. Gọi `PayPalService.createDepositOrder()` → trả về `checkoutUrl`
5. User thanh toán trên PayPal sandbox/live
6. Xác nhận qua 2 kênh (giống PayOS):
   - **Webhook**: PayPal gọi `/api/v1/payments/paypal/webhook` → `handlePayPalWebhook()` → credit wallet
   - **Polling**: Frontend gọi `confirm-all` → `confirmPayPalDeposit()` → `captureOrder()` → credit wallet

**Payment record lưu amount gốc bằng VND**, method = `PAYPAL`, `paypalOrderId` thay vì `payosOrderCode`.

**Webhook Logic:**
- Nếu `payment.orderId` is NULL → Đây là Deposit.
- PayOS: `WalletService.addToWallet(userId, amount)`.
- PayPal: `captureOrder()` → `WalletService.addToWallet(userId, amount)`.

### 2. Mua bằng Ví (Wallet Payment)

```
User → Checkout (Method: WALLET) → Server check Balance ≥ Total
      ↓
   Đủ tiền?
      ↓ Yes
- Deduct Balance (-Total)
- Order Status = PAID (Ngay lập tức)
- Auto Delivery (Ngay lập tức)
      ↓ No
- Error "Không đủ số dư"
```

---

## 🔐 FLOW 7: Google OAuth Login

### Sequence

```
User → Click "Sign in with Google" → Frontend gets id_token → POST /auth/google → Backend verifies → JWT issued
```

### Code Flow

```typescript
// Google Login — Verify id_token from client-side Google Sign-In
async googleLogin(dto: GoogleLoginDto) {
  // 1. Verify Google id_token
  const ticket = await this.googleClient.verifyIdToken({
    idToken: dto.credential,
    audience: this.configService.get('GOOGLE_CLIENT_ID'),
  });
  const payload = ticket.getPayload();
  const { email, sub: googleId, name, picture } = payload;

  // 2. Find existing user by googleId OR email
  let user = await this.prisma.user.findFirst({
    where: { OR: [{ googleId }, { email }] },
  });

  if (user) {
    // 3a. Existing user — link Google if not linked yet
    if (!user.googleId) {
      user = await this.prisma.user.update({
        where: { id: user.id },
        data: { googleId, avatar: user.avatar || picture },
      });
    }
    if (user.status !== 'ACTIVE') throw new UnauthorizedException('Account disabled');
  } else {
    // 3b. New user — create without password
    user = await this.prisma.user.create({
      data: {
        email,
        googleId,
        fullName: name || email.split('@')[0],
        avatar: picture,
        provider: 'GOOGLE',
        role: 'CUSTOMER',
        status: 'ACTIVE',
      },
    });
  }

  // 4. Generate JWT tokens + save refresh token
  const tokens = await this.generateTokens(user);
  await this.saveRefreshToken(user.id, tokens.refreshToken);

  return { user: sanitize(user), ...tokens };
}
```

> **Env required:** `GOOGLE_CLIENT_ID` (validated in `env.validation.ts`, used by `AuthService` via `google-auth-library`).

---

## 🛠️ FLOW 8: Service Projects Lifecycle

Custom development service (code fix, web dev, mobile app) with multi-phase payment.

### Status Machine

```
PENDING → QUOTED → DEPOSIT_PAID → IN_PROGRESS → MILESTONE_REVIEW → IN_PROGRESS (loop)
                                               → REVIEW → REVISION → REVIEW (loop)
                                                        → FINAL_PAYMENT → COMPLETED
Any active status → CANCELLED (with optional refund)
```

### Allowed Transitions

| From | To |
|------|----|
| PENDING | QUOTED, CANCELLED |
| QUOTED | DEPOSIT_PAID, CANCELLED |
| DEPOSIT_PAID | IN_PROGRESS |
| IN_PROGRESS | MILESTONE_REVIEW, REVIEW, CANCELLED |
| MILESTONE_REVIEW | IN_PROGRESS |
| REVIEW | REVISION, FINAL_PAYMENT |
| REVISION | REVIEW |
| FINAL_PAYMENT | COMPLETED |

### Payment Tiers

| Tier | Quoted Price | Deposit | Milestone | Final |
|------|-------------|---------|-----------|-------|
| Basic | < 5M VND | 100% upfront | — | 0 |
| Standard | 5M–30M VND | 30% | — | 70% |
| Premium | > 30M VND | 20% | 40% | 40% |

### Sequence

```
Customer → Submit (wallet fee deducted) → Admin sends Quote →
Customer pays Deposit → Admin works (IN_PROGRESS) →
Admin submits for Review → Customer approves/requests revision →
Customer pays Final → COMPLETED
```

### Key Code

```typescript
// Submission — deducts tier-based fee from wallet
async create(userId: string, dto: CreateProjectDto) {
  const tierLabel = dto.tierLabel || 'Basic';
  const fee = SUBMISSION_FEE[tierLabel]; // Basic: 50k, Standard: 100k, Premium: 200k

  return this.prisma.$transaction(async (tx) => {
    // Check & deduct wallet
    const deductResult = await tx.user.updateMany({
      where: { id: userId, walletBalance: { gte: fee } },
      data: { walletBalance: { decrement: fee } },
    });
    if (deductResult.count === 0) throw new BadRequestException('Insufficient balance');

    const project = await tx.serviceProject.create({
      data: { projectNumber: 'WP-...', userId, serviceType: dto.serviceType, status: 'PENDING', ... },
    });
    return project;
  });
}

// Deposit payment from wallet
async payDeposit(id: string, userId: string) {
  // Validate status === QUOTED, deduct depositAmount from wallet, set DEPOSIT_PAID
}

// Customer approve → moves to FINAL_PAYMENT (from REVIEW) or IN_PROGRESS (from MILESTONE_REVIEW)
async customerApprove(id: string, userId: string) { ... }

// Customer request revision (from REVIEW → REVISION, increments revisionCount)
async customerRequestRevision(id: string, userId: string, dto: CustomerRevisionDto) { ... }

// Final payment → COMPLETED
async customerPayFinal(id: string, userId: string) {
  // Deduct finalAmount from wallet, set COMPLETED + progressPercent: 100
}
```

---

## 🎁 FLOW 9: Deposit Promotions

Bonus percentage applied to wallet deposits when an active promotion exists.

### Sequence

```
Admin creates promotion → User deposits → System checks active promotion →
Calculate bonus (with min/max constraints) → Credit wallet with bonus
```

### Code Flow

```typescript
// Uses NestJS CacheModule (CACHE_MANAGER) — NOT Redis key-value directly
@Injectable()
export class DepositPromotionsService {
  private readonly CACHE_KEY = 'deposit_promotion:active';
  private readonly CACHE_TTL = 300; // 5 minutes

  constructor(
    private prisma: PrismaService,
    @Inject(CACHE_MANAGER) private cacheManager: Cache,
  ) {}

  // Find active promotion (cached 5 min)
  async findActive(): Promise<DepositPromotion | null> {
    const cached = await this.cacheManager.get(this.CACHE_KEY);
    if (cached) return cached;

    const promotion = await this.prisma.depositPromotion.findFirst({
      where: {
        isActive: true,
        startDate: { lte: now },
        OR: [{ endDate: null }, { endDate: { gte: now } }],
      },
    });

    if (promotion) await this.cacheManager.set(this.CACHE_KEY, promotion, this.CACHE_TTL * 1000);
    return promotion;
  }

  // Calculate bonus for a deposit amount
  async calculateBonus(depositAmount: number): Promise<{ bonus: number; promotion: any }> {
    const promotion = await this.findActive();
    if (!promotion) return { bonus: 0, promotion: null };
    if (promotion.minAmount && depositAmount < promotion.minAmount) return { bonus: 0, promotion: null };

    let bonus = (depositAmount * promotion.discountPercent) / 100;
    if (promotion.maxBonus && bonus > promotion.maxBonus) bonus = promotion.maxBonus;

    return { bonus: Math.floor(bonus), promotion: { id, nameVi, discountPercent } };
  }
}
```

---

## 🔄 FLOW 10: Sync (Frontend Data Refresh)

Endpoints used by frontend to efficiently sync local data.

### Endpoints

| Endpoint | Auth | Description |
|----------|------|-------------|
| `GET /sync/versions` | Public | Returns `updatedAt` timestamps per entity type |
| `GET /sync/full-dump` | Public | Returns full dataset of all public entities |

### getVersions

Returns timestamps for: `products`, `categories`, `blog`, `skins`, `topupServices`, `leaderboard`. Frontend compares timestamps to decide if it needs a fresh `full-dump`.

### getFullDump

Returns all active data in one response:
- **categories** (with domainType)
- **products** (active parents with children/plans, stock count, average rating)
- **skins** (available CS2 skins)
- **topupServices** (all game topup services)
- **blogPosts** (published posts with category)
- **leaderboard** (top spenders)

```typescript
async getFullDump() {
  const [categories, products, skins, topupServices, blogPosts] = await Promise.all([
    this.prisma.category.findMany({ include: { domainType: true } }),
    this.prisma.product.findMany({
      where: { status: 'ACTIVE', parentProductId: null },
      include: { category: true, children: { where: { status: 'ACTIVE' } }, _count: { select: { accounts: true } } },
    }),
    this.prisma.cs2Skin.findMany({ where: { isAvailable: true } }),
    this.prisma.gameTopupService.findMany(),
    this.prisma.blogPost.findMany({ where: { status: 'PUBLISHED' }, include: { category: true } }),
  ]);

  return { version: Date.now(), categories, products, skins, topupServices, blogPosts, leaderboard };
}
```

---

## ⏰ Cron Jobs Summary

| Job | Schedule | Description |
|-----|----------|-------------|
| `autoDeliverPendingOrders` | `0 * * * *` (hourly) | Giao hàng cho PAID orders |
| `autoCancelExpiredOrders` | `0 * * * *` (hourly) | Hủy orders > 7 ngày |
| `pullExcelUpdates` | `REMOVED` | (Deprecated) |
| `cleanExpiredRefreshTokens` | `0 0 * * *` (daily) | Xóa tokens hết hạn |

---

## 🗄️ Caching Strategy

The backend uses **NestJS CacheModule** (`@nestjs/cache-manager` with `CACHE_MANAGER`) for in-memory caching — **not** direct Redis key-value operations for business data.

| Cache Key Pattern | TTL | Used By |
|-------------------|-----|---------|
| `deposit_promotion:active` | 5 min | DepositPromotionsService |
| Product/category cache | via CacheInterceptor | ProductsService, CategoriesService |

> **Note:** There is no `PriceCacheService` or `product:{id}:price` Redis keys in the codebase. Price verification is done server-side by querying the DB directly (`prisma.product.findUnique`). Redis is used for: rate limiting (via ThrottlerModule), BullMQ job queues, and Socket.IO adapter.

---

*Last updated: 2026-03-15*
