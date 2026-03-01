# 05. Business Logic Flows - DailyAcc247

> **Mục đích**: Mô tả chi tiết từng bước xử lý logic nghiệp vụ cho các tính năng phức tạp của hệ thống.

---

## 📋 Tổng quan nghiệp vụ

DailyAcc247 có 3 loại dịch vụ chính với luồng xử lý khác nhau:

| Dịch vụ | Đặc điểm | Giao hàng |
|---------|----------|-----------|
| **Bán tài khoản game** | Có sẵn trong kho | Tự động giao sau thanh toán |
| **Nạp tiền game** | Cần nhập acc game của user | Admin Portal xử lý thủ công |
| **Bán skin CS2** | Cần trade link Steam | Admin Portal xử lý thủ công |

---

## 🎮 FLOW 1: Mua Tài Khoản Game (Auto Delivery)

### Mô tả
User mua tài khoản game có sẵn trong kho → Thanh toán → Hệ thống tự động giao tài khoản.

### Sequence Diagram
```
┌──────┐          ┌──────────┐          ┌──────────┐          ┌─────────┐
│ User │          │ Frontend │          │ Backend  │          │ Payment │
└──┬───┘          └────┬─────┘          └────┬─────┘          └────┬────┘
   │                   │                     │                     │
   │  Xem sản phẩm     │                     │                     │
   │──────────────────>│                     │                     │
   │                   │  GET /products      │                     │
   │                   │────────────────────>│                     │
   │                   │    Product list     │                     │
   │                   │<────────────────────│                     │
   │   Danh sách SP    │                     │                     │
   │<──────────────────│                     │                     │
   │                   │                     │                     │
   │  Thêm vào giỏ     │                     │                     │
   │──────────────────>│ (Local storage)     │                     │
   │                   │                     │                     │
   │  Checkout         │                     │                     │
   │──────────────────>│                     │                     │
   │                   │  POST /orders       │                     │
   │                   │────────────────────>│                     │
   │                   │                     │  Reserve accounts   │
   │                   │                     │  (status=RESERVED)  │
   │                   │                     │                     │
   │                   │                     │  Create PayOS link  │
   │                   │                     │────────────────────>│
   │                   │                     │    Checkout URL     │
   │                   │<────────────────────│<────────────────────│
   │   Redirect to     │                     │                     │
   │   payment page    │                     │                     │
   │<──────────────────│                     │                     │
   │                   │                     │                     │
   │  User pays        │                     │                     │
   │─────────────────────────────────────────────────────────────>│
   │                   │                     │                     │
   │                   │                     │  Webhook callback   │
   │                   │                     │<────────────────────│
   │                   │                     │                     │
   │                   │                     │  ✓ Verify signature │
   │                   │                     │  ✓ Update payment   │
   │                   │                     │  ✓ Deliver accounts │
   │                   │                     │  ✓ Update order     │
   │                   │                     │  ✓ Send notification│
   │                   │                     │                     │
   │  Redirect back    │                     │                     │
   │<─────────────────────────────────────────────────────────────│
   │                   │                     │                     │
   │  View order       │                     │                     │
   │──────────────────>│                     │                     │
   │                   │ GET /orders/:number │                     │
   │                   │────────────────────>│                     │
   │                   │  Order with account │                     │
   │   Thông tin acc   │<────────────────────│                     │
   │<──────────────────│                     │                     │
```

### Chi tiết từng bước

#### Bước 1: User thêm sản phẩm vào giỏ hàng
```typescript
// Frontend - CartStore
addItem(product: Product) {
  // 1. Kiểm tra còn hàng
  if (product.stockCount === 0) {
    throw new Error('OUT_OF_STOCK');
  }
  
  // 2. Kiểm tra đã có trong giỏ chưa
  const existingItem = this.items.find(i => i.product.id === product.id);
  
  // 3. Thêm/cập nhật giỏ hàng (lưu localStorage)
  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    this.items.push({ product, quantity: 1 });
  }
}
```

#### Bước 2: User tiến hành checkout
```typescript
// Backend - OrdersService.createOrder()
async createOrder(userId: string, dto: CreateOrderDto) {
  return this.prisma.$transaction(async (tx) => {
    // ⚠️ KHÔNG check stock - cho phép tạo order dù hết hàng
    // (Auto-delivery sẽ xử lý sau khi thanh toán thành công)

    // 1. Validate prices từ Redis/DB
    for (const item of dto.items) {
      const cachedPrice = await this.redis.get(`product:${item.productId}:price`);
      if (cachedPrice && Number(cachedPrice) !== item.unitPrice) {
        throw new BadRequestException('Giá sản phẩm đã thay đổi. Vui lòng refresh trang.');
      }
    }

    // 2. Tạo Order (PENDING)
    const orderNumber = this.generateOrderNumber();
    const order = await tx.order.create({
      data: {
        orderNumber,
        userId,
        status: 'PENDING',
        subtotal: dto.subtotal,
        total: dto.total,
        customerEmail: dto.email,
        items: {
          create: dto.items.map(item => ({
            productId: item.productId,
            productName: item.productName,
            productSku: item.productSku,
            quantity: item.quantity,
            unitPrice: item.unitPrice,
            totalPrice: item.totalPrice,
          }))
        }
      }
    });

    // 3. Tạo Payment record
    const payment = await tx.payment.create({
      data: {
        orderId: order.id,
        userId,
        method: dto.paymentMethod,
        status: 'PENDING',
        amount: order.total,
      }
    });

    // 4. Gọi Payment Gateway
    let checkoutUrl: string;
    if (dto.paymentMethod === 'PAYOS') {
      checkoutUrl = await this.payosService.createPaymentLink({
        orderCode: order.orderNumber,
        amount: Number(order.total),
        description: `DailyAcc247 - ${order.orderNumber}`,
        returnUrl: dto.returnUrl,
        cancelUrl: dto.cancelUrl,
      });
    } else if (dto.paymentMethod === 'PAYPAL') {
      checkoutUrl = await this.paypalService.createOrder({
        orderId: order.id,
        amount: Number(order.total),
        currency: 'USD',
      });
    }

    return { order, payment, checkoutUrl };
  });
}
```

#### Bước 3: Xử lý Webhook sau thanh toán thành công
```typescript
// Backend - PaymentsService.handlePayOSWebhook()
async handlePayOSWebhook(payload: PayOSWebhookPayload) {
  // 1. Verify webhook signature
  const isValid = this.payosService.verifySignature(payload);
  if (!isValid) {
    throw new UnauthorizedException('Invalid signature');
  }
  
  // 2. Tìm payment record
  const payment = await this.prisma.payment.findFirst({
    where: { payosOrderCode: payload.orderCode },
    include: { order: { include: { items: true } } }
  });
  
  if (!payment || payment.status !== 'PENDING') {
    return; // Already processed or not found
  }
  
  // 3. Cập nhật payment status
  await this.prisma.payment.update({
    where: { id: payment.id },
    data: {
      status: 'SUCCESS',
      gatewayTransId: payload.transactionId,
      gatewayResponse: payload,
      paidAt: new Date(),
    }
  });
  
  // 4. Deliver accounts
  await this.deliverAccounts(payment.order);
  
  // 5. Update order status
  await this.prisma.order.update({
    where: { id: payment.orderId },
    data: {
      status: 'COMPLETED',
      paidAt: new Date(),
      completedAt: new Date(),
    }
  });
  
  // 6. Send notification
  await this.notificationService.send({
    userId: payment.userId,
    type: 'ORDER',
    titleVi: 'Đơn hàng hoàn thành',
    titleEn: 'Order completed',
    messageVi: `Đơn hàng ${payment.order.orderNumber} đã hoàn thành.`,
    messageEn: `Order ${payment.order.orderNumber} has been completed.`,
    data: { orderNumber: payment.order.orderNumber }
  });
}

// Backend - PaymentsService.handlePayPalWebhook() 
// ⚠️ QUAN TRỌNG: Thêm bước mark "Shipped" để chống dispute
async handlePayPalWebhook(payload: PayPalWebhookPayload) {
  // 1-6: Tương tự PayOS...
  
  // 7. ⚠️ QUAN TRỌNG: Mark as "Shipped" NGAY LẬP TỨC
  await this.markPayPalAsShipped(payment);
  
  // 8. Lưu delivery log (bằng chứng chống dispute)
  await this.createDeliveryLog(payment);
}

// Mark PayPal order as Shipped (Anti-Dispute)
private async markPayPalAsShipped(payment: Payment) {
  try {
    await this.paypalService.addTracking({
      orderId: payment.paypalOrderId,
      captureId: payment.paypalCaptureId,
      trackingNumber: payment.order.orderNumber,
      carrier: 'OTHER',
      notifyPayer: true,
    });
    
    this.logger.log(`PayPal order ${payment.paypalOrderId} marked as Shipped`);
  } catch (error) {
    // Log nhưng không throw - vẫn hoàn thành order
    this.logger.error(`Failed to mark PayPal as shipped: ${error.message}`);
  }
}

// Lưu bằng chứng giao hàng
private async createDeliveryLog(payment: Payment, request: Request) {
  await this.prisma.deliveryLog.create({
    data: {
      paymentId: payment.id,
      orderId: payment.orderId,
      deliveredAt: new Date(),
      deliveryType: 'INSTANT',
      userIp: request.ip,
      userAgent: request.headers['user-agent'],
      paypalShipped: true,
      paypalShippedAt: new Date(),
      paypalTrackingId: payment.order.orderNumber,
      tosAccepted: payment.tosAccepted,
      tosAcceptedAt: payment.tosAcceptedAt,
    }
  });
}

// Deliver accounts to order
private async deliverAccounts(order: Order) {
  for (const item of order.items) {
    // 1. Lấy accounts đã reserve
    const accounts = await this.prisma.productAccount.findMany({
      where: {
        productId: item.productId,
        status: 'RESERVED',
      },
      take: item.quantity,
    });
    
    // 2. Decrypt và lưu vào deliveredData
    const deliveredData = accounts.map(acc => ({
      username: this.cryptoService.decrypt(acc.username),
      password: this.cryptoService.decrypt(acc.password),
      extraInfo: acc.extraInfo ? this.cryptoService.decrypt(acc.extraInfo) : null,
    }));
    
    // 3. Update order item
    await this.prisma.orderItem.update({
      where: { id: item.id },
      data: { deliveredData }
    });
    
    // 4. Mark accounts as SOLD
    await this.prisma.productAccount.updateMany({
      where: { id: { in: accounts.map(a => a.id) } },
      data: { 
        status: 'SOLD', 
        soldAt: new Date(),
        orderId: order.id,
      }
    });
    
    // 5. Update product stock
    await this.prisma.product.update({
      where: { id: item.productId },
      data: {
        stockCount: { decrement: item.quantity },
        soldCount: { increment: item.quantity },
      }
    });
  }
}
```

#### Bước 4: Xử lý khi thanh toán thất bại hoặc hủy
```typescript
// Scheduled job - Release reserved accounts after 30 minutes
@Cron('*/5 * * * *') // Every 5 minutes
async releaseExpiredReservations() {
  const thirtyMinutesAgo = new Date(Date.now() - 30 * 60 * 1000);
  
  // Find pending orders older than 30 minutes
  const expiredOrders = await this.prisma.order.findMany({
    where: {
      status: 'PENDING',
      createdAt: { lt: thirtyMinutesAgo }
    }
  });
  
  for (const order of expiredOrders) {
    // Release reserved accounts
    await this.prisma.productAccount.updateMany({
      where: { 
        orderId: order.id,
        status: 'RESERVED'
      },
      data: { 
        status: 'AVAILABLE',
        orderId: null
      }
    });
    
    // Cancel order
    await this.prisma.order.update({
      where: { id: order.id },
      data: { 
        status: 'CANCELLED',
        cancelledAt: new Date()
      }
    });
  }
}
```

---

## 💰 FLOW 2: Nạp Tiền Game (Admin Portal Processing)

### Mô tả
User cung cấp tài khoản game → Thanh toán → Staff xử lý trên Admin Portal → Cập nhật trạng thái trực tiếp.

### Sequence Diagram
```
┌──────┐      ┌──────────┐      ┌──────────┐      ┌─────────┐      ┌──────────────┐
│ User │      │ Frontend │      │ Backend  │      │ Payment │      │ Admin/Staff  │
└──┬───┘      └────┬─────┘      └────┬─────┘      └────┬────┘      └──────┬───────┘
   │               │                 │                 │                  │
   │ Chọn game &   │                 │                 │                  │
   │ mệnh giá      │                 │                 │                  │
   │──────────────>│                 │                 │                  │
   │               │                 │                 │                  │
   │ Nhập acc game │                 │                 │                  │
   │──────────────>│                 │                 │                  │
   │               │ POST /topup/    │                 │                  │
   │               │ request         │                 │                  │
   │               │────────────────>│                 │                  │
   │               │                 │                 │                  │
   │               │                 │ Encrypt acc     │                  │
   │               │                 │ credentials     │                  │
   │               │                 │                 │                  │
   │               │                 │ Create request  │                  │
   │               │                 │ (PENDING)       │                  │
   │               │                 │                 │                  │
   │               │                 │ Create payment  │                  │
   │               │                 │────────────────>│                  │
   │               │                 │  Checkout URL   │                  │
   │               │<────────────────│<────────────────│                  │
   │               │                 │                 │                  │
   │ Redirect pay  │                 │                 │                  │
   │<──────────────│                 │                 │                  │
   │               │                 │                 │                  │
   │ User pays     │                 │                 │                  │
   │───────────────────────────────────────────────────>                  │
   │               │                 │                 │                  │
   │               │                 │ Webhook success │                  │
   │               │                 │<────────────────│                  │
   │               │                 │                 │                  │
   │               │                 │ Update status   │                  │
   │               │                 │ to PAID         │                  │
   │               │                 │ (Pool Pending)  │                  │
   │               │                 │                 │                  │
   │ Push notif    │<────────────────│                 │                  │
   │<──────────────│                 │                 │                  │
   │               │                 │                 │                  │
   │               │                 │                 │   View Pending   │
   │               │                 │                 │   Requests       │
   │               │                 │<────────────────│<─────────────────│
   │               │                 │                 │                  │
   │               │                 │                 │   Process Order  │
   │               │                 │                 │   (View Credentials)│
   │               │                 │<────────────────│<─────────────────│
   │               │                 │                 │                  │
   │               │                 │                 │   Staff performs │
   │               │                 │                 │   Topup in-game  │
   │               │                 │                 │                  │
   │               │                 │                 │   Mark Complete  │
   │               │                 │<────────────────│<─────────────────│
   │               │                 │                 │                  │
   │               │                 │ Update status   │                  │
   │               │                 │ to COMPLETED    │                  │
   │               │                 │                 │                  │
   │ Notification  │<────────────────│                 │                  │
   │<──────────────│                 │                 │                  │
```

### Chi tiết từng bước

#### Bước 1: User tạo yêu cầu nạp tiền
*(Giữ nguyên như cũ)*

#### Bước 2: Xử lý webhook sau thanh toán
```typescript
// Backend - PaymentsService.handleTopupPaymentSuccess()
async handleTopupPaymentSuccess(payment: Payment) {
  // 1. Update request status to PAID (Ready for processing)
  await this.prisma.topupRequest.update({
    where: { id: payment.topupRequestId },
    data: { status: 'PAID' } // Or keep PENDING if PAID is not separate
  });
  
  // 2. Notify staff/admin via Socket (Real-time update on Portal)
  this.socketGateway.server.to('staff-room').emit('new_topup_request', {
    requestId: payment.topupRequestId,
    message: 'New topup request received'
  });
  
  // 3. Notify user
  await this.notificationService.send({
    userId: payment.userId,
    type: 'TOPUP',
    titleVi: 'Thanh toán thành công',
    titleEn: 'Payment successful',
    messageVi: `Yêu cầu đang chờ nhân viên xử lý.`,
    messageEn: `Request is waiting for processing.`,
  });
}
```

#### Bước 3: Staff xử lý trên Admin Portal
```typescript
// Backend - TopupController (Staff/Admin)

// GET /api/v1/topup/admin/pending
async getPendingRequests() {
  return this.prisma.topupRequest.findMany({
    where: { status: 'PAID' }, // Get orders that are paid but not done
    orderBy: { createdAt: 'asc' }, // FIFO
    include: { service: true, user: true }
  });
}

// GET /api/v1/topup/admin/:id/credentials
async getRequestCredentials(id: string, staffId: string) {
  // Log access for security
  await this.auditLogService.log({
    action: 'VIEW_CREDENTIALS',
    adminId: staffId,
    targetId: id,
  });

  const request = await this.prisma.topupRequest.findUnique({ where: { id } });
  
  return {
    username: this.cryptoService.decrypt(request.gameUsername),
    password: this.cryptoService.decrypt(request.gamePassword),
  };
}

// PATCH /api/v1/topup/admin/:id/complete
async completeRequest(id: string, staffId: string) {
  await this.prisma.topupRequest.update({
    where: { id },
    data: { 
      status: 'COMPLETED',
      processedBy: staffId,
      processedAt: new Date()
    }
  });
  
  // Notify user immediately
  await this.notificationService.sendUserComplete(id);
}
```

---

## 💎 FLOW 3: Mua Skin CS2 (Admin Portal Processing)

### Mô tả
User cung cấp Steam Trade Link → Thanh toán → Staff gửi trade offer & confirm trên Admin Portal.

### Sequence Diagram
```
┌──────┐      ┌──────────┐      ┌──────────┐      ┌─────────┐      ┌──────────────┐
│ User │      │ Frontend │      │ Backend  │      │ Payment │      │ Admin/Staff  │
└──┬───┘      └────┬─────┘      └────┬─────┘      └────┬────┘      └──────┬───────┘
   │               │                 │                 │                  │
   │ Chọn skin     │                 │                 │                  │
   │──────────────>│                 │                 │                  │
   │               │                 │                 │                  │
   │ Nhập Trade    │                 │                 │                  │
   │ Link Steam    │                 │                 │                  │
   │──────────────>│                 │                 │                  │
   │               │ POST /skins/:id │                 │                  │
   │               │ /trade-request  │                 │                  │
   │               │────────────────>│                 │                  │
   │               │                 │                 │                  │
   │               │                 │ Validate trade  │                  │
   │               │                 │ link format     │                  │
   │               │                 │                 │                  │
   │               │                 │ Check skin      │                  │
   │               │                 │ availability    │                  │
   │               │                 │                 │                  │
   │               │                 │ Create request  │                  │
   │               │                 │ Mark skin       │                  │
   │               │                 │ unavailable     │                  │
   │               │                 │                 │                  │
   │               │                 │ Create payment  │                  │
   │               │                 │────────────────>│                  │
   │               │<────────────────│<────────────────│                  │
   │<──────────────│                 │                 │                  │
   │               │                 │                 │                  │
   │ Pay           │                 │                 │                  │
   │───────────────────────────────────────────────────>                  │
   │               │                 │                 │                  │
   │               │                 │ Webhook         │                  │
   │               │                 │<────────────────│                  │
   │               │                 │                 │                  │
   │               │                 │ Update to       │                  │
   │               │                 │ WAITING_TRADE   │                  │
   │               │                 │                 │                  │
   │ Push notif    │<────────────────│                 │                  │
   │<──────────────│                 │                 │                  │
   │               │                 │                 │   View Trade     │
   │               │                 │                 │   Requests       │
   │               │                 │<────────────────│<─────────────────│
   │               │                 │                 │                  │
   │               │                 │                 │   Send Steam     │
   │               │                 │                 │   Trade Offer    │
   │               │                 │                 │                  │
   │ User accepts trade offer on Steam                 │                  │
   │               │                 │                 │                  │
   │               │                 │                 │   Confirm Done   │
   │               │                 │<────────────────│<─────────────────│
   │               │                 │                 │                  │
   │               │                 │ Update to       │                  │
   │               │                 │ COMPLETED       │                  │
   │               │                 │                 │                  │
   │ Notification  │<────────────────│                 │                  │
   │<──────────────│                 │                 │                  │
```

### Chi tiết từng bước

#### Bước 1: User tạo yêu cầu mua skin
*(Giữ nguyên như cũ)*

#### Bước 2: Staff xử lý trên Admin Portal
```typescript
// Backend - SkinsController (Staff/Admin)

// GET /api/v1/skins/admin/requests
async getTradeRequests() {
  return this.prisma.skinTradeRequest.findMany({
    where: { status: { in: ['PAID', 'WAITING_TRADE'] } },
    include: { skin: true, user: true }
  });
}

// PATCH /api/v1/skins/admin/requests/:id/complete
async completeTradeRequest(id: string, staffId: string) {
  // 1. Verify request valid
  const request = await this.findOne(id);
  
  // 2. Mark complete
  await this.prisma.skinTradeRequest.update({
    where: { id },
    data: { 
      status: 'COMPLETED',
      processedBy: staffId,
      processedAt: new Date()
    }
  });
  
  // 3. Mark skin as SOLD permanently
  await this.prisma.cs2Skin.update({
    where: { id: request.skinId },
    data: { isAvailable: false } // Actually sold now
  });
}
```  
  // Decrypt trade link for admin
  const decryptedTradeLink = this.cryptoService.decrypt(request.steamTradeLink);
  
  const rowData = [
    request.requestNumber,                    // A: Request Number
    format(request.createdAt, 'dd/MM/yyyy HH:mm'), // B: Created At
    request.user.email,                       // C: User Email
    request.skin.name,                        // D: Skin Name
    request.skin.marketHashName,              // E: Market Hash Name
    Number(request.price),                    // F: Price (VND)
    decryptedTradeLink,                       // G: Trade Link
    'WAITING_TRADE',                          // H: Status
    '',                                       // I: Admin Note
    '',                                       // J: Completed At
  ];
  
  await this.sheetsApi.appendRow(
    this.SKIN_SHEET_ID,
    this.SKIN_SHEET_NAME,
    rowData
  );
}
```

---

## 💬 FLOW 4: Chat Support với Script Tự động

### Mô tả
User gửi tin nhắn → Bot check keywords → Trả lời script tự động → Admin có thể xen vào.

### Chi tiết Logic

```typescript
// Backend - ChatService
class ChatService {
  // User gửi tin nhắn
  async sendMessage(userId: string, conversationId: string, content: string) {
    // 1. Save user message
    const userMessage = await this.prisma.chatMessage.create({
      data: {
        conversationId,
        senderId: userId,
        senderType: 'USER',
        content,
        contentType: 'TEXT',
      }
    });
    
    // 2. Emit to socket (real-time)
    this.socketGateway.emitToConversation(conversationId, 'chat:message', {
      message: userMessage
    });
    
    // 3. Check for auto-reply script
    const autoReply = await this.findMatchingScript(content);
    
    if (autoReply) {
      // Delay 1-2 giây cho tự nhiên
      await this.delay(randomInt(1000, 2000));
      
      const locale = await this.getUserLocale(userId);
      const botMessage = await this.prisma.chatMessage.create({
        data: {
          conversationId,
          senderId: 'SYSTEM',
          senderType: 'BOT',
          content: locale === 'vi' ? autoReply.responseVi : autoReply.responseEn,
          contentType: 'TEXT',
          scriptId: autoReply.id,
        }
      });
      
      this.socketGateway.emitToConversation(conversationId, 'chat:message', {
        message: botMessage
      });
    }
    
    // 4. Update conversation
    await this.prisma.chatConversation.update({
      where: { id: conversationId },
      data: {
        lastMessageAt: new Date(),
        unreadCount: { increment: 1 },
      }
    });
    
    // 5. Notify admins if no auto-reply
    if (!autoReply) {
      this.notifyAdminsNewMessage(conversationId);
    }
    
    return userMessage;
  }
  
  // Find matching script by keywords
  private async findMatchingScript(content: string): Promise<ChatScript | null> {
    const normalizedContent = content.toLowerCase().trim();
    
    const scripts = await this.prisma.chatScript.findMany({
      where: { isActive: true },
      orderBy: { priority: 'desc' }
    });
    
    for (const script of scripts) {
      for (const keyword of script.keywords) {
        if (normalizedContent.includes(keyword.toLowerCase())) {
          return script;
        }
      }
    }
    
    return null;
  }
}
```

### Cấu hình Script mẫu
```typescript
// Seed data cho chat scripts
const chatScripts = [
  {
    keywords: ['xin chào', 'hello', 'hi', 'chào'],
    responseVi: 'Xin chào! Cảm ơn bạn đã liên hệ DailyAcc247. Mình có thể giúp gì cho bạn?',
    responseEn: 'Hello! Thank you for contacting DailyAcc247. How can I help you?',
    priority: 100,
  },
  {
    keywords: ['thanh toán', 'payment', 'pay', 'trả tiền'],
    responseVi: 'Về thanh toán, chúng tôi hỗ trợ:\n- PayOS (Banking, MoMo, ZaloPay)\n- PayPal (Quốc tế)\n\nBạn có câu hỏi cụ thể nào không?',
    responseEn: 'For payment, we support:\n- PayOS (Vietnamese banks, MoMo, ZaloPay)\n- PayPal (International)\n\nDo you have any specific questions?',
    priority: 90,
  },
  {
    keywords: ['nạp game', 'nạp tiền', 'topup', 'top up', 'nap'],
    responseVi: 'Để nạp tiền game, bạn cần:\n1. Chọn game cần nạp\n2. Chọn mệnh giá\n3. Nhập thông tin tài khoản game\n4. Thanh toán\n\nThời gian xử lý: 5-30 phút trong giờ hành chính.',
    responseEn: 'To top up your game:\n1. Select the game\n2. Choose the amount\n3. Enter your game account info\n4. Complete payment\n\nProcessing time: 5-30 minutes during business hours.',
    priority: 85,
  },
  {
    keywords: ['skin', 'cs2', 'trade', 'trade link'],
    responseVi: 'Để mua skin CS2:\n1. Chọn skin bạn muốn\n2. Nhập Steam Trade Link\n3. Thanh toán\n4. Chờ admin gửi trade offer\n\nHướng dẫn lấy Trade Link: Steam > Inventory > Trade Offers > Who can send me offers?',
    responseEn: 'To buy CS2 skins:\n1. Select your skin\n2. Enter Steam Trade Link\n3. Complete payment\n4. Wait for trade offer\n\nHow to get Trade Link: Steam > Inventory > Trade Offers > Who can send me offers?',
    priority: 85,
  },
  {
    keywords: ['đơn hàng', 'order', 'tình trạng', 'status'],
    responseVi: 'Để kiểm tra đơn hàng, vui lòng vào: Menu > Đơn hàng của tôi.\n\nNếu cần hỗ trợ thêm, vui lòng cung cấp mã đơn hàng (VD: DA247-xxx).',
    responseEn: 'To check your order, please go to: Menu > My Orders.\n\nIf you need further assistance, please provide your order number (e.g., DA247-xxx).',
    priority: 80,
  },
  {
    keywords: ['hoàn tiền', 'refund', 'hủy', 'cancel'],
    responseVi: 'Về chính sách hoàn tiền:\n- Tài khoản game: Không hoàn tiền sau khi giao\n- Nạp game: Hoàn tiền nếu không nạp được\n- Skin CS2: Hoàn tiền nếu trade thất bại\n\nVui lòng liên hệ admin để được hỗ trợ.',
    responseEn: 'Refund policy:\n- Game accounts: No refund after delivery\n- Game top-up: Refund if top-up fails\n- CS2 skins: Refund if trade fails\n\nPlease contact admin for assistance.',
    priority: 75,
  },
];
```

---

## 🔐 FLOW 5: Authentication & Token Refresh

### Chi tiết Logic

```typescript
// Backend - AuthService
class AuthService {
  private readonly ACCESS_TOKEN_EXPIRY = '15m';
  private readonly REFRESH_TOKEN_EXPIRY = '7d';
  
  async login(dto: LoginDto) {
    // 1. Find user
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email }
    });
    
    if (!user || user.status !== 'ACTIVE') {
      throw new UnauthorizedException('Invalid credentials');
    }
    
    // 2. Verify password
    const isValidPassword = await bcrypt.compare(dto.password, user.passwordHash);
    if (!isValidPassword) {
      throw new UnauthorizedException('Invalid credentials');
    }
    
    // 3. Generate tokens
    const { accessToken, refreshToken } = await this.generateTokens(user);
    
    // 4. Save refresh token
    await this.prisma.refreshToken.create({
      data: {
        token: refreshToken,
        userId: user.id,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
      }
    });
    
    // 5. Update last login
    await this.prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() }
    });
    
    return {
      user: this.sanitizeUser(user),
      accessToken,
      refreshToken,
    };
  }
  
  async refreshTokens(refreshToken: string) {
    // 1. Find and validate refresh token
    const storedToken = await this.prisma.refreshToken.findUnique({
      where: { token: refreshToken },
      include: { user: true }
    });
    
    if (!storedToken || storedToken.expiresAt < new Date()) {
      throw new UnauthorizedException('Invalid refresh token');
    }
    
    // 2. Delete old refresh token (rotate)
    await this.prisma.refreshToken.delete({
      where: { id: storedToken.id }
    });
    
    // 3. Generate new tokens
    const tokens = await this.generateTokens(storedToken.user);
    
    // 4. Save new refresh token
    await this.prisma.refreshToken.create({
      data: {
        token: tokens.refreshToken,
        userId: storedToken.userId,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      }
    });
    
    return tokens;
  }
  
  async logout(userId: string, refreshToken?: string) {
    if (refreshToken) {
      // Delete specific token
      await this.prisma.refreshToken.deleteMany({
        where: { userId, token: refreshToken }
      });
    } else {
      // Delete all tokens (logout everywhere)
      await this.prisma.refreshToken.deleteMany({
        where: { userId }
      });
    }
  }
  
  private async generateTokens(user: User) {
    const payload = { sub: user.id, email: user.email, role: user.role };
    
    const accessToken = this.jwtService.sign(payload, {
      expiresIn: this.ACCESS_TOKEN_EXPIRY,
    });
    
    const refreshToken = this.jwtService.sign(
      { sub: user.id, type: 'refresh' },
      { expiresIn: this.REFRESH_TOKEN_EXPIRY }
    );
    
    return { accessToken, refreshToken };
  }
}
```

### Frontend Auto-Refresh Logic

```typescript
// lib/api/client.ts
const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
});

// Request interceptor - add token
api.interceptors.request.use((config) => {
  const { accessToken } = useAuthStore.getState();
  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }
  return config;
});

// Response interceptor - handle token refresh
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      
      try {
        const { refreshToken } = useAuthStore.getState();
        const response = await axios.post('/api/v1/auth/refresh', {
          refreshToken,
        });
        
        const { accessToken, refreshToken: newRefreshToken } = response.data.data;
        
        // Update store
        useAuthStore.getState().setTokens(accessToken, newRefreshToken);
        
        // Retry original request
        originalRequest.headers.Authorization = `Bearer ${accessToken}`;
        return api(originalRequest);
      } catch (refreshError) {
        // Refresh failed - logout
        useAuthStore.getState().logout();
        window.location.href = '/login';
        return Promise.reject(refreshError);
      }
    }
    
    return Promise.reject(error);
  }
);
```

---

## 📊 FLOW 6: Admin Dashboard Stats

```typescript
// Backend - AdminService.getDashboardStats()
async getDashboardStats() {
  const today = startOfDay(new Date());
  const thisMonth = startOfMonth(new Date());
  
  const [
    todayOrders,
    todayRevenue,
    todayNewUsers,
    monthOrders,
    monthRevenue,
    monthNewUsers,
    pendingOrders,
    pendingTopup,
    pendingSkin,
    openChats,
  ] = await Promise.all([
    // Today stats
    this.prisma.order.count({
      where: { status: 'COMPLETED', completedAt: { gte: today } }
    }),
    this.prisma.order.aggregate({
      where: { status: 'COMPLETED', completedAt: { gte: today } },
      _sum: { total: true }
    }),
    this.prisma.user.count({
      where: { createdAt: { gte: today } }
    }),
    
    // Month stats
    this.prisma.order.count({
      where: { status: 'COMPLETED', completedAt: { gte: thisMonth } }
    }),
    this.prisma.order.aggregate({
      where: { status: 'COMPLETED', completedAt: { gte: thisMonth } },
      _sum: { total: true }
    }),
    this.prisma.user.count({
      where: { createdAt: { gte: thisMonth } }
    }),
    
    // Pending items
    this.prisma.order.count({ where: { status: 'PENDING' } }),
    this.prisma.topupRequest.count({ where: { status: 'PROCESSING' } }),
    this.prisma.skinTradeRequest.count({ where: { status: 'WAITING_TRADE' } }),
    this.prisma.chatConversation.count({ where: { status: 'OPEN' } }),
  ]);
  
  return {
    today: {
      orders: todayOrders,
      revenue: Number(todayRevenue._sum.total) || 0,
      newUsers: todayNewUsers,
    },
    thisMonth: {
      orders: monthOrders,
      revenue: Number(monthRevenue._sum.total) || 0,
      newUsers: monthNewUsers,
    },
    pendingItems: {
      orders: pendingOrders,
      topupRequests: pendingTopup,
      skinTradeRequests: pendingSkin,
      chatConversations: openChats,
    },
  };
}
```

---

## 💰 FLOW 7: Redis Price Verification (Chống gian lận giá)

### Mục đích
- Frontend cache giá (Dexie) có thể bị stale
- User có thể manipulate request
- **BẮT BUỘC** verify giá từ Redis/DB trước khi tạo order

### Redis Key Structure

```typescript
// Key patterns
product:{id}:price     → "500000"        // VND
product:{id}:currency  → "VND"
skin:{id}:price        → "1500000"
skin:{id}:available    → "1"             // boolean as string
topup:{serviceId}:options → JSON string  // pricing options array
```

### Price Sync Flow (Admin Update → Redis)

```typescript
// services/price-cache.service.ts
@Injectable()
export class PriceCacheService {
  private readonly CACHE_TTL = 24 * 60 * 60; // 24 hours (optimal balance)
  
  constructor(
    private readonly redis: Redis,
    private readonly prisma: PrismaService,
  ) {}
  
  // Sync khi admin update product
  async syncProductPrice(productId: string): Promise<void> {
    const product = await this.prisma.product.findUnique({
      where: { id: productId },
      select: { id: true, price: true, currency: true },
    });
    
    if (!product) return;
    
    await Promise.all([
      this.redis.set(
        `product:${productId}:price`,
        product.price.toString(),
        'EX', this.CACHE_TTL
      ),
      this.redis.set(
        `product:${productId}:currency`,
        product.currency,
        'EX', this.CACHE_TTL
      ),
    ]);
  }
  
  // Sync khi admin update skin
  async syncSkinPrice(skinId: string): Promise<void> {
    const skin = await this.prisma.cs2Skin.findUnique({
      where: { id: skinId },
      select: { id: true, price: true, isAvailable: true },
    });
    
    if (!skin) return;
    
    await Promise.all([
      this.redis.set(
        `skin:${skinId}:price`,
        skin.price.toString(),
        'EX', this.CACHE_TTL
      ),
      this.redis.set(
        `skin:${skinId}:available`,
        skin.isAvailable ? '1' : '0',
        'EX', this.CACHE_TTL
      ),
    ]);
  }
  
  // Sync khi admin update topup service
  async syncTopupPricing(serviceId: string): Promise<void> {
    const service = await this.prisma.gameTopupService.findUnique({
      where: { id: serviceId },
      select: { id: true, pricingOptions: true },
    });
    
    if (!service) return;
    
    await this.redis.set(
      `topup:${serviceId}:options`,
      JSON.stringify(service.pricingOptions),
      'EX', this.CACHE_TTL
    );
  }
  
  // Get price (Redis first, fallback to DB)
  async getProductPrice(productId: string): Promise<number> {
    // 1. Try Redis
    const cached = await this.redis.get(`product:${productId}:price`);
    if (cached) {
      return Number(cached);
    }
    
    // 2. Fallback to DB + cache
    const product = await this.prisma.product.findUnique({
      where: { id: productId },
      select: { price: true },
    });
    
    if (product) {
      await this.syncProductPrice(productId);
      return Number(product.price);
    }
    
    throw new NotFoundException('Product not found');
  }
}
```

### Order Creation with Price Verification

```typescript
// orders.service.ts
@Injectable()
export class OrdersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly priceCache: PriceCacheService,
  ) {}
  
  async createOrder(userId: string, dto: CreateOrderDto) {
    // 1. ⚠️ VERIFY ALL PRICES FROM REDIS/DB
    const verifiedItems = [];
    
    for (const item of dto.items) {
      const actualPrice = await this.priceCache.getProductPrice(item.productId);
      
      // So sánh giá client gửi với giá thực
      if (Number(item.unitPrice) !== actualPrice) {
        throw new BadRequestException({
          code: 'PRICE_CHANGED',
          message: 'Giá sản phẩm đã thay đổi. Vui lòng refresh trang.',
          details: {
            productId: item.productId,
            clientPrice: item.unitPrice,
            actualPrice: actualPrice,
          }
        });
      }
      
      verifiedItems.push({
        ...item,
        unitPrice: actualPrice, // Dùng giá từ server
      });
    }
    
    // 2. Tính lại total từ verified prices
    const subtotal = verifiedItems.reduce(
      (sum, item) => sum + item.unitPrice * item.quantity,
      0
    );
    
    // 3. Create order với giá đã verify
    // ⚠️ KHÔNG CHECK STOCK - cho phép tạo order kể cả hết hàng
    return this.prisma.$transaction(async (tx) => {
      const order = await tx.order.create({
        data: {
          orderNumber: this.generateOrderNumber(),
          userId,
          status: 'PENDING',
          subtotal,
          total: subtotal - (dto.discount || 0),
          items: {
            create: verifiedItems.map(item => ({
              productId: item.productId,
              productName: item.productName,
              productSku: item.productSku,
              quantity: item.quantity,
              unitPrice: item.unitPrice,
              totalPrice: item.unitPrice * item.quantity,
            })),
          },
        },
      });
      
      return order;
    });
  }
}
```

---

## 📦 FLOW 8: Auto-Delivery & 7-Day Cancel (Giao hàng tự động)

### Mục đích
- Cho phép tạo order kể cả khi hết stock (giữ khách)
- Tự động giao khi có stock (FIFO - ai đặt trước giao trước)
- Sau **7 ngày** không có hàng → Auto-cancel + Refund về ví

### Order Status Lifecycle

```
┌─────────────────────────────────────────────────────────────────┐
│                    ORDER LIFECYCLE                               │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  PENDING (Chờ thanh toán)                                       │
│      │                                                           │
│      ▼                                                           │
│  PAID (Đã thanh toán, chờ giao - tối đa 7 ngày)                 │
│      │                                                           │
│      ├──────────────────────┬───────────────────────┐           │
│      │                      │                       │           │
│      ▼                      ▼                       ▼           │
│  Có stock              Chờ stock              Quá 7 ngày        │
│  trong kho             (admin import)         không có          │
│      │                      │                       │           │
│      ▼                      ▼                       ▼           │
│  COMPLETED ◄────────── Auto-deliver          CANCELLED          │
│  (Đã giao acc)                               + Refund về ví     │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

### Delivery Triggers (2 cách kích hoạt)

| Trigger | Khi nào | Tần suất |
|---------|---------|----------|
| **Cron Job** | Tự động | Mỗi **1 tiếng** |
| **Import Acc** | Admin import xong | Ngay lập tức |

### Admin Dashboard - Pending Orders

```typescript
// admin/orders.service.ts
@Injectable()
export class AdminOrdersService {
  
  // Lấy danh sách đơn đã thanh toán nhưng chưa giao
  async getPendingDeliveryOrders(): Promise<PendingOrderDto[]> {
    const orders = await this.prisma.order.findMany({
      where: {
        status: 'PAID', // Đã thanh toán
        completedAt: null, // Chưa hoàn thành
      },
      include: {
        items: {
          include: {
            product: {
              select: {
                id: true,
                nameVi: true,
                stockCount: true,
              },
            },
          },
        },
        user: {
          select: { email: true, fullName: true },
        },
      },
      orderBy: { paidAt: 'asc' }, // FIFO - đơn cũ trước
    });
    
    return orders.map(order => ({
      ...order,
      canDeliver: this.checkCanDeliver(order),
      missingStock: this.getMissingStock(order),
    }));
  }
  
  // Kiểm tra có đủ stock để giao không
  private checkCanDeliver(order: Order): boolean {
    return order.items.every(
      item => item.product.stockCount >= item.quantity
    );
  }
  
  // Tính số lượng còn thiếu
  private getMissingStock(order: Order): MissingStockItem[] {
    return order.items
      .filter(item => item.product.stockCount < item.quantity)
      .map(item => ({
        productId: item.productId,
        productName: item.product.nameVi,
        needed: item.quantity,
        available: item.product.stockCount,
        missing: item.quantity - item.product.stockCount,
      }));
  }
  
  // Dashboard stats cho admin
  async getDeliveryStats() {
    const [
      pendingDelivery,
      awaitingStock,
      totalMissingProducts,
    ] = await Promise.all([
      // Đơn đã paid, chờ giao
      this.prisma.order.count({
        where: { status: 'PAID', completedAt: null },
      }),
      
      // Đơn thiếu stock
      this.prisma.$queryRaw`
        SELECT COUNT(DISTINCT o.id) as count
        FROM orders o
        JOIN order_items oi ON o.id = oi.order_id
        JOIN products p ON oi.product_id = p.id
        WHERE o.status = 'PAID'
        AND o.completed_at IS NULL
        AND p.stock_count < oi.quantity
      `,
      
      // Tổng số sản phẩm cần thêm stock
      this.prisma.$queryRaw`
        SELECT 
          p.id,
          p.name_vi,
          SUM(oi.quantity - p.stock_count) as needed
        FROM orders o
        JOIN order_items oi ON o.id = oi.order_id
        JOIN products p ON oi.product_id = p.id
        WHERE o.status = 'PAID'
        AND o.completed_at IS NULL
        AND p.stock_count < oi.quantity
        GROUP BY p.id, p.name_vi
      `,
    ]);
    
    return {
      pendingDelivery,
      awaitingStock: Number(awaitingStock[0]?.count || 0),
      productsNeedStock: totalMissingProducts,
    };
  }
}
```

### Delivery Service (Dùng chung cho Cron và Import Trigger)

```typescript
// services/order-delivery.service.ts
@Injectable()
export class OrderDeliveryService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly walletService: WalletService,
    private readonly logger: Logger,
  ) {}

  /**
   * Giao hàng cho các đơn PAID theo FIFO
   * Được gọi từ: Cron Job hoặc Admin Import
   */
  async deliverPendingOrders(): Promise<DeliveryResult> {
    const delivered: string[] = [];
    const failed: string[] = [];
    
    // Lấy đơn PAID, sort theo paidAt (FIFO - ai đặt trước giao trước)
    const pendingOrders = await this.prisma.order.findMany({
      where: {
        status: 'PAID',
        completedAt: null,
      },
      include: {
        items: {
          include: {
            product: {
              include: {
                accounts: {
                  where: { status: 'AVAILABLE' },
                  orderBy: { createdAt: 'asc' },
                },
              },
            },
          },
        },
      },
      orderBy: { paidAt: 'asc' }, // FIFO
    });
    
    for (const order of pendingOrders) {
      // Check có đủ stock không
      const canDeliver = order.items.every(
        item => item.product.accounts.length >= item.quantity
      );
      
      if (canDeliver) {
        try {
          await this.deliverOrder(order);
          delivered.push(order.orderNumber);
          this.logger.log(`Delivered: ${order.orderNumber}`);
        } catch (error) {
          failed.push(order.orderNumber);
          this.logger.error(`Failed to deliver ${order.orderNumber}: ${error.message}`);
        }
      }
      // Không đủ stock → skip, chờ đợt sau
    }
    
    return { delivered, failed, pending: pendingOrders.length - delivered.length };
  }
  
  /**
   * Giao acc cho 1 order cụ thể
   */
  private async deliverOrder(order: OrderWithItems): Promise<void> {
    await this.prisma.$transaction(async (tx) => {
      for (const item of order.items) {
        // Lấy đủ số acc cần giao
        const accounts = await tx.productAccount.findMany({
          where: { productId: item.productId, status: 'AVAILABLE' },
          take: item.quantity,
          orderBy: { createdAt: 'asc' },
        });
        
        // Decrypt và lưu vào deliveredData
        const deliveredData = accounts.map(acc => ({
          username: this.cryptoService.decrypt(acc.username),
          password: this.cryptoService.decrypt(acc.password),
          extraInfo: acc.extraInfo ? this.cryptoService.decrypt(acc.extraInfo) : null,
        }));
        
        // Update order item
        await tx.orderItem.update({
          where: { id: item.id },
          data: { deliveredData },
        });
        
        // Mark accounts as SOLD
        await tx.productAccount.updateMany({
          where: { id: { in: accounts.map(a => a.id) } },
          data: { status: 'SOLD', soldAt: new Date(), orderId: order.id },
        });
        
        // Update product stock count
        await tx.product.update({
          where: { id: item.productId },
          data: {
            stockCount: { decrement: item.quantity },
            soldCount: { increment: item.quantity },
          },
        });
      }
      
      // Update order status
      await tx.order.update({
        where: { id: order.id },
        data: { status: 'COMPLETED', completedAt: new Date() },
      });
    });
    
    // Notify user
    await this.notificationService.send({
      userId: order.userId,
      type: 'ORDER',
      titleVi: 'Đơn hàng đã giao',
      titleEn: 'Order delivered',
      messageVi: `Đơn ${order.orderNumber} đã được giao. Vào "Đơn hàng" để xem thông tin tài khoản.`,
      messageEn: `Order ${order.orderNumber} has been delivered. Check "Orders" to view account details.`,
    });
  }
}
```

### Cron Job: Auto-Deliver mỗi 1 TIẾNG

```typescript
// cron/order-delivery.cron.ts
@Injectable()
export class OrderDeliveryCron {
  constructor(private readonly deliveryService: OrderDeliveryService) {}

  // Chạy mỗi 1 TIẾNG
  @Cron('0 * * * *') // Phút 0 của mỗi giờ
  async autoDeliver() {
    this.logger.log('Running auto-deliver cron...');
    const result = await this.deliveryService.deliverPendingOrders();
    this.logger.log(`Delivered: ${result.delivered.length}, Pending: ${result.pending}`);
  }
}
```

### Trigger khi Admin Import Acc

```typescript
// admin/products.service.ts
@Injectable()
export class AdminProductsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly deliveryService: OrderDeliveryService,
  ) {}

  /**
   * Admin import danh sách acc mới
   */
  async importAccounts(productId: string, accounts: ImportAccountDto[]) {
    // 1. Import acc vào DB
    const encrypted = accounts.map(acc => ({
      productId,
      username: this.cryptoService.encrypt(acc.username),
      password: this.cryptoService.encrypt(acc.password),
      extraInfo: acc.extraInfo ? this.cryptoService.encrypt(acc.extraInfo) : null,
      status: 'AVAILABLE',
    }));
    
    await this.prisma.productAccount.createMany({ data: encrypted });
    
    // 2. Update stock count
    await this.prisma.product.update({
      where: { id: productId },
      data: { stockCount: { increment: accounts.length } },
    });
    
    // 3. ⚠️ TRIGGER: Giao hàng cho các đơn đang chờ
    const deliveryResult = await this.deliveryService.deliverPendingOrders();
    
    return {
      imported: accounts.length,
      delivered: deliveryResult.delivered.length,
      stillPending: deliveryResult.pending,
    };
  }
}
```

### Cron Job: Auto-Cancel sau 7 NGÀY + Refund về Ví

```typescript
// cron/order-cancel.cron.ts
@Injectable()
export class OrderCancelCron {
  constructor(
    private readonly prisma: PrismaService,
    private readonly walletService: WalletService,
  ) {}

  // Chạy mỗi 1 TIẾNG
  @Cron('0 * * * *')
  async autoCancelExpiredOrders() {
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    
    // Tìm đơn PAID quá 7 ngày
    const expiredOrders = await this.prisma.order.findMany({
      where: {
        status: 'PAID',
        paidAt: { lt: sevenDaysAgo },
      },
      include: { user: true },
    });
    
    for (const order of expiredOrders) {
      await this.prisma.$transaction(async (tx) => {
        // 1. Cancel order
        await tx.order.update({
          where: { id: order.id },
          data: {
            status: 'CANCELLED',
            cancelledAt: new Date(),
            adminNote: 'Tự động hủy: Quá 7 ngày không có hàng',
          },
        });
        
        // 2. Refund về ví user
        await this.walletService.refund(tx, {
          userId: order.userId,
          amount: Number(order.total),
          orderId: order.id,
          note: `Hoàn tiền đơn ${order.orderNumber} - Quá 7 ngày không có hàng`,
        });
      });
      
      // 3. Notify user
      await this.notificationService.send({
        userId: order.userId,
        type: 'ORDER',
        titleVi: 'Đơn hàng đã hủy - Tiền đã hoàn về ví',
        titleEn: 'Order cancelled - Refunded to wallet',
        messageVi: `Đơn ${order.orderNumber} đã hủy do quá 7 ngày. ${formatCurrency(order.total)} đã hoàn về ví.`,
        messageEn: `Order ${order.orderNumber} cancelled after 7 days. ${formatCurrency(order.total)} refunded to wallet.`,
      });
      
      this.logger.log(`Auto-cancelled & refunded: ${order.orderNumber}`);
    }
  }
}
```

---

## 💰 FLOW 9: Wallet System (Ví điện tử)

### Mục đích
- Lưu tiền refund từ đơn hủy
- User có thể dùng tiền trong ví để mua hàng
- User có thể rút **50%** số dư (cần admin duyệt)

### Wallet Service

```typescript
// services/wallet.service.ts
@Injectable()
export class WalletService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Hoàn tiền vào ví (từ đơn hủy)
   */
  async refund(
    tx: PrismaTransaction,
    data: { userId: string; amount: number; orderId: string; note: string }
  ) {
    const user = await tx.user.findUnique({ where: { id: data.userId } });
    const balanceBefore = Number(user.walletBalance);
    const balanceAfter = balanceBefore + data.amount;
    
    // 1. Cộng tiền vào ví
    await tx.user.update({
      where: { id: data.userId },
      data: { walletBalance: { increment: data.amount } },
    });
    
    // 2. Tạo transaction log
    await tx.walletTransaction.create({
      data: {
        userId: data.userId,
        type: 'REFUND',
        amount: data.amount,
        balanceBefore,
        balanceAfter,
        orderId: data.orderId,
        note: data.note,
      },
    });
  }

  /**
   * Thanh toán bằng ví
   */
  async pay(
    tx: PrismaTransaction,
    data: { userId: string; amount: number; orderId: string }
  ) {
    const user = await tx.user.findUnique({ where: { id: data.userId } });
    const balanceBefore = Number(user.walletBalance);
    
    if (balanceBefore < data.amount) {
      throw new BadRequestException('Số dư ví không đủ');
    }
    
    const balanceAfter = balanceBefore - data.amount;
    
    // 1. Trừ tiền từ ví
    await tx.user.update({
      where: { id: data.userId },
      data: { walletBalance: { decrement: data.amount } },
    });
    
    // 2. Tạo transaction log
    await tx.walletTransaction.create({
      data: {
        userId: data.userId,
        type: 'PURCHASE',
        amount: -data.amount,
        balanceBefore,
        balanceAfter,
        orderId: data.orderId,
        note: `Thanh toán đơn hàng`,
      },
    });
  }

  /**
   * Lấy số dư có thể rút (50% tổng số dư)
   */
  async getWithdrawableAmount(userId: string): Promise<number> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { walletBalance: true },
    });
    
    return Math.floor(Number(user.walletBalance) * 0.5); // 50%
  }
}
```

### Withdraw Request (Rút tiền - cần Admin duyệt)

```typescript
// services/withdraw.service.ts
@Injectable()
export class WithdrawService {
  
  /**
   * User tạo yêu cầu rút tiền (tối đa 50% số dư)
   */
  async createRequest(userId: string, dto: CreateWithdrawDto) {
    const maxWithdrawable = await this.walletService.getWithdrawableAmount(userId);
    
    if (dto.amount > maxWithdrawable) {
      throw new BadRequestException({
        code: 'EXCEED_LIMIT',
        message: `Chỉ được rút tối đa 50% số dư (${formatCurrency(maxWithdrawable)})`,
        maxWithdrawable,
      });
    }
    
    const requestNumber = this.generateRequestNumber('WD');
    
    return this.prisma.withdrawRequest.create({
      data: {
        requestNumber,
        userId,
        amount: dto.amount,
        bankName: dto.bankName,
        bankAccount: dto.bankAccount,
        bankHolder: dto.bankHolder,
        status: 'PENDING',
      },
    });
  }

  /**
   * Admin duyệt yêu cầu rút tiền
   */
  async approve(requestId: string, adminId: string) {
    const request = await this.prisma.withdrawRequest.findUnique({
      where: { id: requestId },
    });
    
    if (request.status !== 'PENDING') {
      throw new BadRequestException('Request đã được xử lý');
    }
    
    await this.prisma.$transaction(async (tx) => {
      // 1. Update request status
      await tx.withdrawRequest.update({
        where: { id: requestId },
        data: {
          status: 'APPROVED',
          processedBy: adminId,
          processedAt: new Date(),
        },
      });
      
      // 2. Trừ tiền từ ví
      const user = await tx.user.findUnique({ where: { id: request.userId } });
      const balanceBefore = Number(user.walletBalance);
      const balanceAfter = balanceBefore - Number(request.amount);
      
      await tx.user.update({
        where: { id: request.userId },
        data: { walletBalance: { decrement: request.amount } },
      });
      
      // 3. Tạo transaction log
      await tx.walletTransaction.create({
        data: {
          userId: request.userId,
          type: 'WITHDRAW',
          amount: -Number(request.amount),
          balanceBefore,
          balanceAfter,
          withdrawId: requestId,
          note: `Rút tiền - ${request.requestNumber}`,
        },
      });
    });
    
    // 4. Notify user
    await this.notificationService.send({
      userId: request.userId,
      type: 'WALLET',
      titleVi: 'Yêu cầu rút tiền đã duyệt',
      titleEn: 'Withdraw request approved',
      messageVi: `Yêu cầu ${request.requestNumber} đã được duyệt. Tiền sẽ chuyển trong 24h.`,
      messageEn: `Request ${request.requestNumber} approved. Transfer within 24h.`,
    });
  }

  /**
   * Admin từ chối yêu cầu rút tiền
   */
  async reject(requestId: string, adminId: string, reason: string) {
    await this.prisma.withdrawRequest.update({
      where: { id: requestId },
      data: {
        status: 'REJECTED',
        processedBy: adminId,
        processedAt: new Date(),
        adminNote: reason,
      },
    });
    
    // Notify user
    // ...
  }
}
```

---

## ⚠️ Error Handling & Edge Cases

### Các trường hợp cần xử lý

| Scenario | Xử lý |
|----------|-------|
| Payment timeout (30 phút) | Cron job hủy order, release reserved accounts |
| Double webhook callback | Check payment status trước khi xử lý |
| Race condition khi reserve | Dùng transaction + FOR UPDATE |
| Excel sync fail | Retry 3 lần, log error, notify admin |
| User hủy payment | Release reservation, update order status |
| Admin nạp sai | Manual refund flow trong admin panel |
| Trade offer expired | Admin retry, hoặc refund |

---

## 🛡️ FLOW 10: Access Control (Phân quyền Admin/Staff)

### Mô tả
Super Admin quản lý quyền của ADMIN/STAFF thông qua trang Access Control. Mỗi permission có 2 mức độ: **View** (chỉ xem) và **Edit** (xem + sửa).

### Permission Format

```
"key:view"  — Read-only access
"key:edit"  — Read + Write access
"key"       — Legacy full access (tương đương view + edit)
```

### Permission Check Flow

```
┌─────────────┐     ┌──────────────┐     ┌──────────────────────┐
│ User truy   │     │ Layout.tsx   │     │ PermissionsGuard     │
│ cập /admin  │────>│ (Frontend)   │────>│ (Backend)            │
│ /blog       │     │              │     │                      │
└─────────────┘     └──────┬───────┘     └──────────┬───────────┘
                           │                        │
                    1. getRequiredPermission()  2. @SetMetadata('permission', 'blog')
                    → returns 'blog'           → requiredPermission = 'blog'
                           │                        │
                    3. hasAccess(perms, 'blog')  4. Check: perms.includes('blog')
                       checks:                      || perms.includes('blog:view')
                       - 'blog' in perms?           || perms.includes('blog:edit')
                       - 'blog:view' in perms?      │
                       - 'blog:edit' in perms?      ▼
                           │                   Allow or 403 Forbidden
                           ▼
                      Allow or Redirect
```

### Frontend Permission Check (Layout + Sidebar)

```typescript
// Frontend/src/lib/permissions.ts

// Kiểm tra user có bất kỳ quyền nào với key
hasAccess(permissions, key): boolean
  → permissions.includes(key) || includes(key:view) || includes(key:edit)

// Kiểm tra user có quyền chỉnh sửa
canEdit(permissions, key): boolean
  → permissions.includes(key) || includes(key:edit)

// Kiểm tra user có quyền bắt đầu bằng prefix (cho chat, services)
hasAnyPermissionStartingWith(permissions, prefix): boolean
  → permissions.some(p => p === prefix || p.startsWith(prefix:) || p.startsWith(prefix/))

// Lấy route đầu tiên user có quyền
getFirstPermittedRoute(permissions): string
  → Duyệt ROUTE_PERMISSION_ORDER, trả về href đầu tiên match

// Map path segment → permission key
getRequiredPermission(pathname): string | null
  → '/admin' → 'dashboard'
  → '/admin/blog' → 'blog'
  → '/admin/access-control' → '__super_admin_only__'
```

### Backend Permission Check (PermissionsGuard)

```typescript
// Backend/src/common/guards/permissions.guard.ts

// Khi @SetMetadata('permission', 'blog:edit'):
//   → Cho phép nếu user có: 'blog:edit' hoặc 'blog' (legacy)

// Khi @SetMetadata('permission', 'blog:view'):
//   → Cho phép nếu user có: 'blog:view', 'blog:edit', hoặc 'blog' (legacy)

// Khi @SetMetadata('permission', 'blog'):
//   → Cho phép nếu user có: 'blog', 'blog:view', hoặc 'blog:edit'

// SUPER_ADMIN luôn trả về true (bypass)
```

### Access Control UI (SUPER_ADMIN only)

```
┌───────────────────────────────────────────────────────────┐
│  📊 Dashboard & Analytics                                  │
│  ┌─────────────────────────────────────┬───────┬────────┐ │
│  │ Permission                          │ View  │ Edit   │ │
│  ├─────────────────────────────────────┼───────┼────────┤ │
│  │ 📊 Dashboard                        │ [✓]🔵│ [✓]🟠 │ │
│  │ 📄 Activity Logs                    │ [✓]🔵│ [ ]    │ │
│  └─────────────────────────────────────┴───────┴────────┘ │
│                                                            │
│  🛍️ Products & Catalog                                     │
│  ┌─────────────────────────────────────┬───────┬────────┐ │
│  │ 📦 Products                         │ [✓]🔵│ [ ]    │ │
│  │ 📋 Inventory                        │ [ ]   │ [ ]    │ │
│  └─────────────────────────────────────┴───────┴────────┘ │
│                                                            │
│  [Grant All] [Revoke All]                                  │
└───────────────────────────────────────────────────────────┘
```

- Tick Edit → tự động tick View
- Bỏ tick View → tự động bỏ Edit
- Grant Group → cấp cả view + edit cho tất cả permissions trong group
- Legacy permission `"blog"` tự động migrate sang `"blog:view" + "blog:edit"`

### Dashboard Access Fix

**Bug trước đó:** ADMIN/STAFF luôn truy cập được `/admin` (dashboard) dù không có quyền.

**Nguyên nhân:** `getRequiredPermission('/admin')` trả về `null` vì path không có sub-segment, khiến permission check bị skip.

**Fix:**
1. `getRequiredPermission` trả về `'dashboard'` khi pathname là `/admin`
2. Layout kiểm tra `hasAccess(perms, 'dashboard')` — nếu false → redirect đến `getFirstPermittedRoute()`
3. Sidebar không còn luôn hiển thị Dashboard — dùng `hasAccess()` kiểm tra

### Files liên quan

| File | Vai trò |
|------|---------|
| `Frontend/src/lib/permissions.ts` | Shared permission utility functions |
| `Frontend/src/app/[locale]/(admin)/layout.tsx` | Route protection, redirect logic |
| `Frontend/src/components/features/admin/AdminSidebar.tsx` | Menu filtering theo permission |
| `Frontend/src/app/[locale]/(admin)/admin/access-control/page.tsx` | UI quản lý phân quyền |
| `Backend/src/common/guards/permissions.guard.ts` | API permission guard |

---

## FLOW 11: Service Project Lifecycle (WEBAPP: Fix Code / Web Dev / App)

### Overview

Flow quản lý dự án WEBAPP giá trị cao (3M-80M VND) với deposit payment, milestone tracking, revision policy, và in-app communication.

### Full Flow Diagram

```
Customer                          System                           Admin
   |                                |                                |
   |-- 1. Submit Requirement ------>|                                |
   |                                |-- Create PENDING project ----->|
   |                                |-- Notification --------------->|
   |                                |                                |
   |                                |<-- 2. Review + Send Quote -----|
   |<-- Quote notification ---------|                                |
   |                                |   Status: QUOTED               |
   |                                |                                |
   |-- 3. Pay Deposit ------------->|                                |
   |                                |-- Deduct wallet                |
   |                                |-- Status: DEPOSIT_PAID ------->|
   |                                |                                |
   |                                |<-- 4. Start Work --------------|
   |                                |   Status: IN_PROGRESS          |
   |                                |                                |
   |                                |<-- 5. Update Progress ---------|
   |<-- Progress notification ------|   progressPercent: 0-100%      |
   |                                |                                |
   |                                |<-- 6. Send for Review ---------|
   |<-- Review notification --------|   Status: REVIEW               |
   |                                |                                |
   |-- 7a. Approve delivery ------->|                                |
   |                                |   Status: FINAL_PAYMENT        |
   |-- 8. Pay final amount -------->|                                |
   |                                |-- Deduct wallet                |
   |                                |   Status: COMPLETED            |
   |                                |                                |
   |-- 7b. Request revision ------->|                                |
   |                                |   Status: REVISION             |
   |                                |   revisionCount++              |
   |                                |<-- Fix + Resubmit -------------|
   |                                |   Status: REVIEW (loop)        |
```

### Payment Tier Logic (Backend: calculatePaymentTier)

| Tier | Price Range | Deposit | Milestone | Final |
|------|------------|---------|-----------|-------|
| BASIC | < 5M VND | 100% upfront | - | 0% |
| STANDARD | 5M-30M VND | 30% | - | 70% |
| PREMIUM | > 30M VND | 20% | 40% | 40% |

### Status Transitions (Backend: ALLOWED_TRANSITIONS)

```
PENDING       -> QUOTED, CANCELLED
QUOTED        -> DEPOSIT_PAID, CANCELLED
DEPOSIT_PAID  -> IN_PROGRESS
IN_PROGRESS   -> MILESTONE_REVIEW, REVIEW, CANCELLED
MILESTONE_REVIEW -> IN_PROGRESS
REVIEW        -> REVISION, FINAL_PAYMENT
REVISION      -> REVIEW
FINAL_PAYMENT -> COMPLETED
COMPLETED     -> (terminal)
CANCELLED     -> (terminal)
```

### Revision Policy

- 3 free revisions per project (configurable per project)
- Each revision must include specific change description
- Minor changes only; major changes require new quotation
- Admin has 48h to address each revision

### Auto System Messages

System automatically creates messages in project chat for:
- Project submission
- Quote sent (with price breakdown)
- Deposit paid
- Status changes
- Revision requests (with revision count)
- Final payment completion

### Cancellation & Refund

- Before work starts: Full deposit refund possible
- After work starts: No refund (admin discretion on partial refund)
- Customer no-response 14 days: Auto-cancel eligible
- Admin can specify custom refund amount

### Data Model

ServiceProject lưu `serviceType` (String: `CODE_FIX` / `WEB_DEV` / `MOBILE_APP`) trực tiếp trong model, **KHÔNG** dùng `serviceId` hay relation tới `GameTopupService`. Hai hệ thống Topup và WEBAPP Service hoàn toàn tách biệt.

### Entry Point cho khách đặt hàng

Trang domain WEBAPP (ví dụ `/lam-web`) hiện mục "Đặt dịch vụ ngay" với 3 nút:
- Đặt làm Website → `/service-projects/new?type=WEB_DEV`
- Đặt sửa Code / AI → `/service-projects/new?type=CODE_FIX`
- Đặt làm App → `/service-projects/new?type=MOBILE_APP`

URL param `?type=` tự động chọn dịch vụ và nhảy thẳng tới bước 2 (điền requirement).

### Files liên quan

| File | Vai trò |
|------|---------|
| `Backend/src/modules/service-projects/service-projects.service.ts` | Business logic, payment tier, status transitions |
| `Backend/src/modules/service-projects/service-projects.controller.ts` | REST API endpoints (customer + admin) |
| `Backend/prisma/schema.prisma` | ServiceProject model (field `serviceType` String) |
| `Frontend/src/lib/api/service-projects.api.ts` | API client |
| `Frontend/src/app/[locale]/(admin)/admin/service-projects/page.tsx` | Admin list page |
| `Frontend/src/app/[locale]/(admin)/admin/service-projects/[id]/page.tsx` | Admin detail page |
| `Frontend/src/app/[locale]/(main)/(dashboard)/service-projects/page.tsx` | Customer project list ("Đơn dịch vụ WEBAPP") |
| `Frontend/src/app/[locale]/(main)/(dashboard)/service-projects/[id]/page.tsx` | Customer project detail |
| `Frontend/src/app/[locale]/(main)/(dashboard)/service-projects/new/page.tsx` | Form đặt dịch vụ mới (thay thế ServiceProjectForm.tsx cũ) |
| `Frontend/src/app/[locale]/(main)/[domainSlug]/page.tsx` | Trang domain hiện CTA đặt dịch vụ WEBAPP |

---

*Document version: 1.3*
*Last updated: 2026-02-27*
