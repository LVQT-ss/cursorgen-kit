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
// 1. User checkout
async createOrder(userId: string, dto: CreateOrderDto) {
  return this.prisma.$transaction(async (tx) => {
    // ⚠️ KHÔNG check stock - cho phép order dù hết hàng
    
    // Validate prices từ Redis
    for (const item of dto.items) {
      const cachedPrice = await this.redis.get(`product:${item.productId}:price`);
      if (cachedPrice && Number(cachedPrice) !== item.unitPrice) {
        throw new BadRequestException('Price has changed');
      }
    }
    
    // Create order (PENDING)
    const order = await tx.order.create({...});
    
    // Create payment
    const payment = await tx.payment.create({...});
    
    // Get checkout URL
    const checkoutUrl = await this.paymentService.createPaymentLink(...);
    
    return { order, checkoutUrl };
  });
}

// 2. Payment webhook
async handlePaymentSuccess(payment: Payment) {
  await this.prisma.$transaction(async (tx) => {
    // Update payment status
    await tx.payment.update({
      where: { id: payment.id },
      data: { status: 'SUCCESS', paidAt: new Date() },
    });
    
    // Update order status to PAID
    await tx.order.update({
      where: { id: payment.orderId },
      data: { status: 'PAID', paidAt: new Date() },
    });
    
    // Try auto-delivery immediately
    await this.orderDeliveryService.tryDeliver(payment.orderId);
    
    // For PayPal: Mark as Shipped IMMEDIATELY
    if (payment.method === 'PAYPAL') {
      await this.paypalService.markAsShipped(payment.paypalOrderId, order.orderNumber);
      await this.createDeliveryLog(payment);
    }
  });
}

// 3. Auto-delivery (Cron: mỗi 1 giờ)
@Cron('0 * * * *')
async autoDeliverPendingOrders() {
  const pendingOrders = await this.prisma.order.findMany({
    where: { status: 'PAID', completedAt: null },
    orderBy: { paidAt: 'asc' }, // FIFO
    include: {
      items: {
        include: {
          product: {
            include: { accounts: { where: { status: 'AVAILABLE' } } },
          },
        },
      },
    },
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

// 4. Deliver order
async deliverOrder(order: Order) {
  await this.prisma.$transaction(async (tx) => {
    for (const item of order.items) {
      // Get accounts (FIFO by createdAt)
      const accounts = await tx.productAccount.findMany({
        where: { productId: item.productId, status: 'AVAILABLE' },
        take: item.quantity,
        orderBy: { createdAt: 'asc' },
      });
      
      // Decrypt credentials
      const deliveredData = accounts.map(acc => ({
        username: this.crypto.decrypt(acc.username),
        password: this.crypto.decrypt(acc.password),
        extraInfo: acc.extraInfo ? this.crypto.decrypt(acc.extraInfo) : null,
      }));
      
      // Update accounts status
      await tx.productAccount.updateMany({
        where: { id: { in: accounts.map(a => a.id) } },
        data: { status: 'SOLD', soldAt: new Date(), orderId: order.id },
      });
      
      // Update order item
      await tx.orderItem.update({
        where: { id: item.id },
        data: { deliveredData },
      });
    }
    
    // Complete order
    await tx.order.update({
      where: { id: order.id },
      data: { status: 'COMPLETED', completedAt: new Date() },
    });
  });
  
  // Notify user
  await this.notificationService.send({
    userId: order.userId,
    type: 'ORDER',
    titleVi: 'Đơn hàng hoàn thành',
    titleEn: 'Order completed',
    messageVi: `Đơn hàng ${order.orderNumber} đã được giao.`,
    messageEn: `Order ${order.orderNumber} has been delivered.`,
  });
}

// 5. Auto-cancel expired orders (Cron: mỗi 1 giờ)
@Cron('0 * * * *')
async autoCancelExpiredOrders() {
  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  
  const expiredOrders = await this.prisma.order.findMany({
    where: {
      status: 'PAID',
      completedAt: null,
      paidAt: { lt: sevenDaysAgo },
    },
  });
  
  for (const order of expiredOrders) {
    await this.prisma.$transaction(async (tx) => {
      // Cancel order
      await tx.order.update({
        where: { id: order.id },
        data: {
          status: 'CANCELLED',
          cancelledAt: new Date(),
          adminNote: 'Auto-cancelled: Quá 7 ngày không có hàng',
        },
      });
      
      // Refund to wallet
      await this.walletService.refund(order.userId, order.total, order.id);
    });
    
    // Notify user
    await this.notificationService.send({
      userId: order.userId,
      type: 'ORDER',
      titleVi: 'Đơn hàng đã hủy',
      titleEn: 'Order cancelled',
      messageVi: `Đơn ${order.orderNumber} đã hủy. Tiền đã hoàn vào ví.`,
      messageEn: `Order ${order.orderNumber} cancelled. Refunded to wallet.`,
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

### Sequence

```
User → Fill Form → Payment → Admin Portal → Staff Process → Mark Complete
```

### Code Flow

```typescript
// 1. Create request
async createTopupRequest(userId: string, dto: CreateTopupDto) {
  // Encrypt game credentials
  const request = await this.prisma.topupRequest.create({
    data: {
      requestNumber: this.generateNumber('TP'),
      userId,
      serviceId: dto.serviceId,
      gameUsername: this.crypto.encrypt(dto.gameUsername),
      gamePassword: this.crypto.encrypt(dto.gamePassword),
      gameServer: dto.gameServer,
      topupAmount: dto.topupAmount,
      price: dto.price,
      status: 'PENDING',
    },
  });
  
  // Create payment
  const payment = await this.paymentService.create({...});
  
  return { request, checkoutUrl: payment.checkoutUrl };
}

// 2. After payment success
async handleTopupPaymentSuccess(payment: Payment) {
  await this.prisma.topupRequest.update({
    where: { id: payment.topupRequestId },
    data: { status: 'PAID' }, // Ready for staff
  });
  
  // Notify staff (Socket/Email)
  this.notifications.notifyStaff('New Topup Request');
}

// 3. Staff View & Process (Admin Portal)
async getPendingRequests() {
  return this.prisma.topupRequest.findMany({
    where: { status: 'PAID' },
    orderBy: { createdAt: 'asc' }
  });
}

// 4. Staff View Credentials
async getCredentials(id: string, staffId: string) {
  const req = await this.prisma.topupRequest.findUnique({ where: { id } });
  
  // Decrypt for staff
  return {
    username: this.crypto.decrypt(req.gameUsername),
    password: this.crypto.decrypt(req.gamePassword)
  };
}

// 5. Staff Complete
async completeRequest(id: string, staffId: string) {
  await this.prisma.topupRequest.update({
    where: { id },
    data: { 
      status: 'COMPLETED',
      processedBy: staffId,
      processedAt: new Date()
    }
  });
  
  // Notify user
  await this.notificationService.send({...});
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

## ⏰ Cron Jobs Summary

| Job | Schedule | Description |
|-----|----------|-------------|
| `autoDeliverPendingOrders` | `0 * * * *` (hourly) | Giao hàng cho PAID orders |
| `autoCancelExpiredOrders` | `0 * * * *` (hourly) | Hủy orders > 7 ngày |
| `pullExcelUpdates` | `REMOVED` | (Deprecated) |
| `cleanExpiredRefreshTokens` | `0 0 * * *` (daily) | Xóa tokens hết hạn |

---

## 🔐 Redis Cache Keys

| Key | TTL | Description |
|-----|-----|-------------|
| `product:{id}:price` | 12h | Price verification |
| `category:all` | 12h | Categories list |
| `user:{id}:session` | 15m | Active session |
| `rate_limit:{ip}` | 60s | Rate limiting |

---

*Last updated: 2026-01-23*
