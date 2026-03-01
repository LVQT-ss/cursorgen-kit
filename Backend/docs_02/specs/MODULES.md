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

  async getProductPlans(productId: string) {
    // 1. Check if product has parent (is variant)
    const product = await this.prisma.product.findUnique({
      where: { id: productId },
      select: { parentProductId: true }
    });

    // 2. If has parent, get parent's variants
    //    If no parent, get its variants
    const parentId = product?.parentProductId || productId;

    const variants = await this.prisma.product.findMany({
      where: {
        OR: [
          { id: parentId },  // Parent product
          { parentProductId: parentId }  // Child variants
        ]
      },
      select: {
        id: true,
        planType: true,
        planNameVi: true,
        planNameEn: true,
        planPrice: true,
        stockCount: true,
        soldCount: true
      }
    });

    return variants;
  }

  async createProductWithPlans(dto: CreateProductWithPlansDto) {
    return this.prisma.$transaction(async (tx) => {
      // 1. Create parent product
      const parentProduct = await tx.product.create({
        data: {
          sku: dto.sku,
          slugVi: dto.slugVi,
          slugEn: dto.slugEn,
          nameVi: dto.nameVi,
          nameEn: dto.nameEn,
          categoryId: dto.categoryId,
          type: dto.type,
          status: 'ACTIVE'
        }
      });

      // 2. Create plan variants
      if (dto.plans && dto.plans.length > 0) {
        for (const plan of dto.plans) {
          await tx.product.create({
            data: {
              sku: `${dto.sku}-${plan.type}`,
              slugVi: `${dto.slugVi}-${plan.type}`,
              slugEn: `${dto.slugEn}-${plan.type}`,
              nameVi: `${dto.nameVi} ${plan.nameVi}`,
              nameEn: `${dto.nameEn} ${plan.nameEn}`,
              price: plan.price,
              planType: plan.type,
              planNameVi: plan.nameVi,
              planNameEn: plan.nameEn,
              planPrice: plan.price,
              parentProductId: parentProduct.id,
              categoryId: dto.categoryId,
              type: dto.type,
              status: 'ACTIVE'
            }
          });
        }
      }

      return parentProduct;
    });
  }

  async getCategoryTree() {
    // 1. Get all active categories
    const categories = await this.prisma.category.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: 'asc' }
    });

    // 2. Build tree structure
    const categoryMap = new Map();
    const roots: any[] = [];

    // Create category map for quick lookup
    categories.forEach(cat => {
      categoryMap.set(cat.id, { ...cat, children: [] });
    });

    // Build tree
    categories.forEach(cat => {
      if (cat.parentId) {
        const parent = categoryMap.get(cat.parentId);
        if (parent) {
          parent.children.push(categoryMap.get(cat.id));
        }
      } else {
        roots.push(categoryMap.get(cat.id));
      }
    });

    return roots;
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
  constructor(
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
    private readonly logger: Logger,
  ) {}

  async createPaymentLink(dto: CreatePaymentDto) {
    const maxRetries = 3;
    let lastError: Error;

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        this.logger.log(`PayOS createPaymentLink attempt ${attempt}/${maxRetries}`);

        const payosConfig = this.configService.get('payos');
        const response = await this.httpService.post(
          `${payosConfig.baseUrl}/v2/payment-requests`,
          {
            orderCode: dto.orderCode,
            amount: dto.amount,
            description: dto.description,
            returnUrl: dto.returnUrl,
            cancelUrl: dto.cancelUrl,
            signature: this.generateSignature(dto),
          },
          {
            headers: {
              'x-client-id': payosConfig.clientId,
              'x-api-key': payosConfig.apiKey,
            },
            timeout: 10000, // 10 seconds
          }
        ).toPromise();

        return {
          paymentId: response.data.data.id,
          checkoutUrl: response.data.data.checkoutUrl,
          qrCode: response.data.data.qrCode,
        };

      } catch (error) {
        lastError = error;
        this.logger.error(`PayOS createPaymentLink failed (attempt ${attempt}):`, error.message);

        // Don't retry on client errors (4xx)
        if (error.response?.status >= 400 && error.response?.status < 500) {
          throw new BadRequestException(`PayOS payment creation failed: ${error.response.data.message}`);
        }

        // Wait before retry (exponential backoff)
        if (attempt < maxRetries) {
          await this.delay(Math.pow(2, attempt) * 1000);
        }
      }
    }

    // All retries failed
    this.logger.error('PayOS createPaymentLink failed after all retries', lastError);
    throw new InternalServerErrorException('Payment gateway temporarily unavailable. Please try again later.');
  }

  async handleWebhook(payload: PayOSWebhook) {
    try {
      // 1. Verify signature
      const isValidSignature = this.verifySignature(payload);
      if (!isValidSignature) {
        throw new UnauthorizedException('Invalid webhook signature');
      }

      // 2. Check for duplicate processing (idempotency)
      const existingPayment = await this.prisma.payment.findFirst({
        where: { payosOrderCode: payload.data.orderCode }
      });

      if (existingPayment?.status === 'SUCCESS') {
        this.logger.log(`Duplicate webhook for payment ${payload.data.orderCode}`);
        return { processed: true, duplicate: true };
      }

      // 3. Update payment status with transaction details
      await this.prisma.payment.updateMany({
        where: { payosOrderCode: payload.data.orderCode },
        data: {
          status: payload.data.code === '00' ? 'SUCCESS' : 'FAILED',
          gatewayTransId: payload.data.transactionId,
          gatewayResponse: payload,
          paidAt: payload.data.code === '00' ? new Date(payload.data.transactionDateTime) : null,
        }
      });

      // 4. Trigger delivery for successful payments
      if (payload.data.code === '00') {
        await this.paymentService.handleSuccessfulPayment(payload.data.orderCode);
      }

      this.logger.log(`PayOS webhook processed: ${payload.data.orderCode} - ${payload.data.code}`);
      return { processed: true, success: payload.data.code === '00' };

    } catch (error) {
      this.logger.error('PayOS webhook processing failed:', error);
      throw error;
    }
  }

  private generateSignature(dto: CreatePaymentDto): string {
    // HMAC-SHA256 signature generation
    const payosConfig = this.configService.get('payos');
    const payload = `${dto.orderCode}${dto.amount}${payosConfig.checksumKey}`;
    return require('crypto').createHmac('sha256', payosConfig.checksumKey).update(payload).digest('hex');
  }

  private verifySignature(payload: PayOSWebhook): boolean {
    // Verify webhook signature
    const payosConfig = this.configService.get('payos');
    const signature = payload.signature;
    const expectedSignature = require('crypto')
      .createHmac('sha256', payosConfig.checksumKey)
      .update(JSON.stringify(payload.data))
      .digest('hex');

    return signature === expectedSignature;
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}
```

### PayPal Integration (Anti-Dispute)

```typescript
// paypal.service.ts
@Injectable()
export class PayPalService {
  constructor(
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
    private readonly logger: Logger,
  ) {}

  async createOrder(dto: CreatePayPalDto) {
    const maxRetries = 3;
    let lastError: Error;

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        this.logger.log(`PayPal createOrder attempt ${attempt}/${maxRetries}`);

        const paypalConfig = this.configService.get('paypal');
        const authToken = await this.getAccessToken();

        const response = await this.httpService.post(
          `${paypalConfig.baseUrl}/v2/checkout/orders`,
          {
            intent: 'CAPTURE',
            purchase_units: [{
              reference_id: dto.orderId,
              description: 'Premium Digital Gaming Content', // ⚠️ "Clean" product name
              amount: {
                currency_code: dto.currency || 'USD',
                value: (dto.amount / (dto.currency === 'VND' ? 23000 : 1)).toFixed(2),
              },
              payee: {
                email_address: paypalConfig.merchantEmail,
              },
            }],
            application_context: {
              return_url: dto.returnUrl,
              cancel_url: dto.cancelUrl,
              user_action: 'PAY_NOW',
            },
          },
          {
            headers: {
              'Authorization': `Bearer ${authToken}`,
              'Content-Type': 'application/json',
            },
            timeout: 15000, // PayPal can be slower
          }
        ).toPromise();

        return {
          paypalOrderId: response.data.id,
          approveUrl: response.data.links.find((link: any) => link.rel === 'approve').href,
          status: response.data.status,
        };

      } catch (error) {
        lastError = error;
        this.logger.error(`PayPal createOrder failed (attempt ${attempt}):`, error.message);

        // Handle specific PayPal errors
        if (error.response?.data?.details) {
          const paypalError = error.response.data.details[0];
          if (paypalError.issue === 'DUPLICATE_INVOICE_ID') {
            throw new BadRequestException('Order already exists');
          }
        }

        // Don't retry on client errors
        if (error.response?.status >= 400 && error.response?.status < 500) {
          throw new BadRequestException(`PayPal order creation failed: ${error.response?.data?.message || error.message}`);
        }

        // Wait before retry
        if (attempt < maxRetries) {
          await this.delay(Math.pow(2, attempt) * 1000);
        }
      }
    }

    this.logger.error('PayPal createOrder failed after all retries', lastError);
    throw new InternalServerErrorException('Payment gateway temporarily unavailable. Please try again later.');
  }

  async capturePayment(paypalOrderId: string) {
    const maxRetries = 2; // Fewer retries for capture
    let lastError: Error;

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        this.logger.log(`PayPal capturePayment attempt ${attempt}/${maxRetries}`);

        const paypalConfig = this.configService.get('paypal');
        const authToken = await this.getAccessToken();

        const response = await this.httpService.post(
          `${paypalConfig.baseUrl}/v2/checkout/orders/${paypalOrderId}/capture`,
          {},
          {
            headers: {
              'Authorization': `Bearer ${authToken}`,
              'Content-Type': 'application/json',
            },
            timeout: 10000,
          }
        ).toPromise();

        // ⚠️ CRITICAL: Immediately mark as shipped for anti-dispute
        await this.markAsShipped(paypalOrderId, response.data.purchase_units[0].payments.captures[0].id);

        return {
          captureId: response.data.purchase_units[0].payments.captures[0].id,
          status: response.data.status,
          amount: response.data.purchase_units[0].payments.captures[0].amount,
        };

      } catch (error) {
        lastError = error;
        this.logger.error(`PayPal capturePayment failed (attempt ${attempt}):`, error.message);

        // Handle specific capture errors
        if (error.response?.data?.details) {
          const paypalError = error.response.data.details[0];
          if (paypalError.issue === 'ORDER_ALREADY_CAPTURED') {
            throw new BadRequestException('Payment already captured');
          }
          if (paypalError.issue === 'INSTRUMENT_DECLINED') {
            throw new BadRequestException('Payment method declined');
          }
        }

        if (attempt < maxRetries) {
          await this.delay(2000);
        }
      }
    }

    this.logger.error('PayPal capturePayment failed after all retries', lastError);
    throw new InternalServerErrorException('Payment capture failed. Please contact support.');
  }

  async markAsShipped(paypalOrderId: string, captureId: string) {
    try {
      const paypalConfig = this.configService.get('paypal');
      const authToken = await this.getAccessToken();

      // Get order details to find tracking number
      const order = await this.prisma.order.findFirst({
        where: { payments: { some: { paypalOrderId } } }
      });

      if (!order) {
        throw new NotFoundException('Order not found for shipping update');
      }

      await this.httpService.post(
        `${paypalConfig.baseUrl}/v2/checkout/orders/${paypalOrderId}/track`,
        {
          capture_id: captureId,
          tracking_number: order.orderNumber,
          carrier: 'OTHER',
          notify_payer: true,
        },
        {
          headers: {
            'Authorization': `Bearer ${authToken}`,
            'Content-Type': 'application/json',
          },
        }
      ).toPromise();

      this.logger.log(`PayPal order ${paypalOrderId} marked as shipped with tracking ${order.orderNumber}`);

    } catch (error) {
      // Log but don't throw - shipping update is not critical for payment success
      this.logger.error(`Failed to mark PayPal as shipped: ${error.message}`);
    }
  }

  private async getAccessToken(): Promise<string> {
    const paypalConfig = this.configService.get('paypal');

    // Implement token caching here
    const auth = Buffer.from(`${paypalConfig.clientId}:${paypalConfig.clientSecret}`).toString('base64');

    const response = await this.httpService.post(
      `${paypalConfig.baseUrl}/v1/oauth2/token`,
      'grant_type=client_credentials',
      {
        headers: {
          'Authorization': `Basic ${auth}`,
          'Content-Type': 'application/x-www-form-urlencoded',
        },
      }
    ).toPromise();

    return response.data.access_token;
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}
```

### Circuit Breaker Pattern

```typescript
// circuit-breaker.service.ts
@Injectable()
export class CircuitBreakerService {
  private readonly circuits = new Map<string, CircuitBreakerState>();

  private readonly FAILURE_THRESHOLD = 5;
  private readonly TIMEOUT = 60000; // 1 minute
  private readonly MONITOR_INTERVAL = 30000; // 30 seconds

  constructor() {
    // Monitor and reset circuits periodically
    setInterval(() => this.monitorCircuits(), this.MONITOR_INTERVAL);
  }

  async execute<T>(serviceName: string, operation: () => Promise<T>): Promise<T> {
    const circuit = this.getCircuit(serviceName);

    if (circuit.state === 'OPEN') {
      if (Date.now() - circuit.lastFailureTime < this.TIMEOUT) {
        throw new ServiceUnavailableException(`${serviceName} is temporarily unavailable`);
      }
      // Half-open: allow one request to test
      circuit.state = 'HALF_OPEN';
    }

    try {
      const result = await operation();
      this.recordSuccess(serviceName);
      return result;
    } catch (error) {
      this.recordFailure(serviceName);
      throw error;
    }
  }

  private getCircuit(serviceName: string): CircuitBreakerState {
    if (!this.circuits.has(serviceName)) {
      this.circuits.set(serviceName, {
        state: 'CLOSED',
        failureCount: 0,
        lastFailureTime: 0,
      });
    }
    return this.circuits.get(serviceName)!;
  }

  private recordSuccess(serviceName: string) {
    const circuit = this.circuits.get(serviceName)!;
    circuit.failureCount = 0;
    circuit.state = 'CLOSED';
  }

  private recordFailure(serviceName: string) {
    const circuit = this.circuits.get(serviceName)!;
    circuit.failureCount++;
    circuit.lastFailureTime = Date.now();

    if (circuit.failureCount >= this.FAILURE_THRESHOLD) {
      circuit.state = 'OPEN';
    }
  }

  private monitorCircuits() {
    for (const [serviceName, circuit] of this.circuits.entries()) {
      if (circuit.state === 'OPEN' && Date.now() - circuit.lastFailureTime >= this.TIMEOUT) {
        circuit.state = 'HALF_OPEN';
      }
    }
  }
}

interface CircuitBreakerState {
  state: 'CLOSED' | 'OPEN' | 'HALF_OPEN';
  failureCount: number;
  lastFailureTime: number;
}
```

### Payment Gateway Manager

```typescript
// payment-gateway-manager.service.ts
@Injectable()
export class PaymentGatewayManagerService {
  constructor(
    private readonly payosService: PayOSService,
    private readonly paypalService: PayPalService,
    private readonly circuitBreaker: CircuitBreakerService,
    private readonly logger: Logger,
  ) {}

  async createPayment(dto: CreatePaymentDto) {
    const { gateway } = dto;

    if (gateway === 'PAYOS') {
      return this.circuitBreaker.execute('PAYOS', () =>
        this.payosService.createPaymentLink(dto)
      );
    }

    if (gateway === 'PAYPAL') {
      return this.circuitBreaker.execute('PAYPAL', () =>
        this.paypalService.createOrder(dto)
      );
    }

    throw new BadRequestException('Unsupported payment gateway');
  }

  async processWebhook(gateway: string, payload: any) {
    try {
      if (gateway === 'PAYOS') {
        return await this.payosService.handleWebhook(payload);
      }

      if (gateway === 'PAYPAL') {
        // PayPal webhooks are handled differently
        return await this.paypalService.handleWebhook(payload);
      }

      throw new BadRequestException('Unsupported gateway');

    } catch (error) {
      this.logger.error(`Webhook processing failed for ${gateway}:`, error);
      throw error;
    }
  }

  // Health check for payment gateways
  async healthCheck() {
    const results = await Promise.allSettled([
      this.checkPayOSHealth(),
      this.checkPayPalHealth(),
    ]);

    return {
      payos: results[0].status === 'fulfilled' ? 'healthy' : 'unhealthy',
      paypal: results[1].status === 'fulfilled' ? 'healthy' : 'unhealthy',
      timestamp: new Date().toISOString(),
    };
  }

  private async checkPayOSHealth(): Promise<boolean> {
    try {
      // Simple health check - try to get payment methods or similar
      return true; // Implement actual health check
    } catch {
      return false;
    }
  }

  private async checkPayPalHealth(): Promise<boolean> {
    try {
      await this.paypalService.getAccessToken();
      return true;
    } catch {
      return false;
    }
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
// PermissionsGuard - Check granular view/edit permissions
```

### PermissionsGuard (View/Edit Granularity)

Hỗ trợ 3 format permission:

| Decorator | Required Permission | Cho phép nếu user có |
|-----------|-------------------|---------------------|
| `@SetMetadata('permission', 'blog')` | Bất kỳ quyền blog | `blog`, `blog:view`, hoặc `blog:edit` |
| `@SetMetadata('permission', 'blog:edit')` | Quyền chỉnh sửa | `blog:edit` hoặc `blog` (legacy) |
| `@SetMetadata('permission', 'blog:view')` | Quyền xem | `blog:view`, `blog:edit`, hoặc `blog` |

- SUPER_ADMIN bypass tất cả permission checks
- User không có permission → trả về 403 Forbidden

```typescript
// Ví dụ sử dụng trong controller:
@UseGuards(JwtAuthGuard, PermissionsGuard)
@SetMetadata('permission', 'blog:edit')
@Post()
async createBlogPost(@Body() dto: CreateBlogDto) { ... }

@UseGuards(JwtAuthGuard, PermissionsGuard)
@SetMetadata('permission', 'blog')  // view hoặc edit đều được
@Get()
async getBlogPosts() { ... }
```

### Permission Storage

Permissions được lưu trong `User.permissions` (String[] trong PostgreSQL):

```
["dashboard:view", "dashboard:edit", "blog:view", "blog:edit", "chat:general", "chat:order"]
```

Legacy format `"blog"` vẫn được hỗ trợ và tương đương `"blog:view" + "blog:edit"`.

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

## 💸 Refund Reports Module

### Files

```
modules/refund-reports/
├── dto/
│   ├── create-refund-report.dto.ts
│   ├── approve-refund-report.dto.ts
│   └── reject-refund-report.dto.ts
├── refund-reports.controller.ts
├── refund-reports.service.ts
├── refund-reports.module.ts
└── refund-reports.spec.ts
```

### Key Logic

```typescript
// refund-reports.service.ts
@Injectable()
export class RefundReportsService {
  async createReport(userId: string, dto: CreateRefundReportDto) {
    // 1. Validate order đã COMPLETED & no existing report
    const order = await this.prisma.order.findUnique({
      where: { id: dto.orderId, userId },
      include: { payments: true }
    });

    if (!order || order.status !== 'COMPLETED') {
      throw new BadRequestException('Đơn hàng chưa hoàn thành');
    }

    // 2. Tạo report number: RR-YYYYMMDD-XXXX
    const reportNumber = await this.generateReportNumber();

    // 3. Tạo refund report (PENDING)
    const report = await this.prisma.refundReport.create({
      data: {
        reportNumber,
        orderId: dto.orderId,
        paymentId: dto.paymentId,
        userId,
        reason: dto.reason,
        description: dto.description,
        evidenceUrls: dto.evidenceUrls,
        refundAmount: order.total, // Full amount initially
        status: 'PENDING'
      }
    });

    // 4. Notify staff via WebSocket/Email
    await this.notifyStaffNewReport(report);

    return report;
  }

  async approveReport(staffId: string, reportId: string, dto: ApproveRefundReportDto) {
    return this.prisma.$transaction(async (tx) => {
      // 1. Update report status
      const report = await tx.refundReport.update({
        where: { id: reportId },
        data: {
          status: 'APPROVED',
          reviewedBy: staffId,
          reviewedAt: new Date(),
          adminNote: dto.adminNote,
          refundAmount: dto.refundAmount
        }
      });

      // 2. Refund to wallet
      await this.walletService.refund(report.userId, dto.refundAmount, report.orderId);

      // 3. Update report status to COMPLETED
      await tx.refundReport.update({
        where: { id: reportId },
        data: { status: 'COMPLETED', refundedAt: new Date() }
      });

      // 4. Notify user
      await this.notifyUserRefundCompleted(report.userId, dto.refundAmount);

      return report;
    });
  }

  async rejectReport(staffId: string, reportId: string, adminNote: string) {
    // 1. Update report status
    const report = await this.prisma.refundReport.update({
      where: { id: reportId },
      data: {
        status: 'REJECTED',
        reviewedBy: staffId,
        reviewedAt: new Date(),
        adminNote
      }
    });

    // 2. Notify user
    await this.notifyUserReportRejected(report.userId, adminNote);

    return report;
  }

  // Cron job: Auto-reject expired reports (3 days)
  @Cron('0 0 * * *') // Daily at midnight
  async autoRejectExpiredReports() {
    const expiredReports = await this.prisma.refundReport.findMany({
      where: {
        status: 'PENDING',
        createdAt: {
          lt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000) // 3 days ago
        }
      },
      include: { user: true }
    });

    for (const report of expiredReports) {
      await this.rejectReport('SYSTEM', report.id, 'Quá hạn 3 ngày chưa duyệt');
    }
  }
}
```

### DTOs

```typescript
// create-refund-report.dto.ts
export class CreateRefundReportDto {
  @IsString()
  orderId: string;

  @IsString()
  paymentId: string;

  @IsEnum(RefundReason)
  reason: RefundReason;

  @IsString()
  @IsOptional()
  description?: string;

  @IsArray()
  @IsUrl({}, { each: true })
  evidenceUrls: string[];
}

// approve-refund-report.dto.ts
export class ApproveRefundReportDto {
  @IsNumber()
  @Min(0)
  refundAmount: number;

  @IsString()
  @IsOptional()
  adminNote?: string;
}
```

### Controller

```typescript
// refund-reports.controller.ts
@Controller('refund-reports')
@UseGuards(JwtAuthGuard)
export class RefundReportsController {
  constructor(private readonly service: RefundReportsService) {}

  @Post()
  async createReport(@CurrentUser() user, @Body() dto: CreateRefundReportDto) {
    return this.service.createReport(user.id, dto);
  }

  @Get()
  async getUserReports(@CurrentUser() user, @Query() query) {
    return this.service.getUserReports(user.id, query);
  }

  @Get(':id')
  async getReport(@CurrentUser() user, @Param('id') id: string) {
    return this.service.getReport(user.id, id);
  }
}

// Staff controller
@Controller('staff/refund-reports')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('STAFF', 'ADMIN', 'SUPER_ADMIN')
export class StaffRefundReportsController {
  @Get()
  async getPendingReports(@Query() query) {
    return this.service.getPendingReports(query);
  }

  @Post(':id/approve')
  async approveReport(@CurrentUser() user, @Param('id') id, @Body() dto) {
    return this.service.approveReport(user.id, id, dto);
  }

  @Post(':id/reject')
  async rejectReport(@CurrentUser() user, @Param('id') id, @Body() dto) {
    return this.service.rejectReport(user.id, id, dto.adminNote);
  }
}
```

---

## 🏆 Leaderboard Module

### Files

```
modules/leaderboard/
├── leaderboard.controller.ts
├── leaderboard.service.ts
├── leaderboard.module.ts
└── leaderboard.spec.ts
```

### Key Logic

```typescript
// leaderboard.service.ts
@Injectable()
export class LeaderboardService {
  constructor(
    private prisma: PrismaService,
    private walletService: WalletService,
  ) {}

  async getWalletLeaderboard(limit = 10) {
    return this.prisma.leaderboard.findMany({
      where: { walletRank: { not: null } },
      orderBy: { walletRank: 'asc' },
      take: limit,
      include: {
        user: {
          select: {
            id: true,
            fullName: true,
          }
        }
      }
    });
  }

  async getSpendingLeaderboard(limit = 10) {
    return this.prisma.leaderboard.findMany({
      where: { spendingRank: { not: null } },
      orderBy: { spendingRank: 'asc' },
      take: limit,
      include: {
        user: {
          select: {
            id: true,
            fullName: true,
          }
        }
      }
    });
  }

  async getPurchaseLeaderboard(limit = 10) {
    return this.prisma.leaderboard.findMany({
      where: { purchaseRank: { not: null } },
      orderBy: { purchaseRank: 'asc' },
      take: limit,
      include: {
        user: {
          select: {
            id: true,
            fullName: true,
          }
        }
      }
    });
  }

  async getUserRank(userId: string) {
    const userLeaderboard = await this.prisma.leaderboard.findUnique({
      where: { userId }
    });

    if (!userLeaderboard) {
      return null;
    }

    return {
      walletRank: userLeaderboard.walletRank,
      spendingRank: userLeaderboard.spendingRank,
      purchaseRank: userLeaderboard.purchaseRank,
      stats: {
        walletBalance: userLeaderboard.walletBalance,
        totalSpent: userLeaderboard.totalSpent,
        totalOrders: userLeaderboard.totalOrders,
        totalTopups: userLeaderboard.totalTopups,
        totalSkinTrades: userLeaderboard.totalSkinTrades,
      }
    };
  }

  // Cron job: Update rankings mỗi 24 tiếng
  @Cron('0 2 * * *') // 2 AM daily
  async updateDailyRankings() {
    console.log('🕒 Starting daily leaderboard update...');

    try {
      // 1. Get all users with stats
      const users = await this.prisma.user.findMany({
        select: {
          id: true,
          walletBalance: true,
          _count: {
            select: {
              orders: {
                where: { status: 'COMPLETED' }
              },
              topupRequests: {
                where: { status: 'COMPLETED' }
              },
              skinTradeRequests: {
                where: { status: 'COMPLETED' }
              }
            }
          }
        }
      });

      // 2. Calculate total spent from orders
      const userStats = await Promise.all(
        users.map(async (user) => {
          const totalSpent = await this.prisma.order.aggregate({
            where: {
              userId: user.id,
              status: 'COMPLETED'
            },
            _sum: {
              total: true
            }
          });

          return {
            userId: user.id,
            walletBalance: user.walletBalance || 0,
            totalOrders: user._count.orders,
            totalSpent: totalSpent._sum.total || 0,
            totalTopups: user._count.topupRequests,
            totalSkinTrades: user._count.skinTradeRequests,
          };
        })
      );

      // 3. Sort and assign rankings
      const walletRanked = [...userStats]
        .sort((a, b) => Number(b.walletBalance) - Number(a.walletBalance))
        .map((user, index) => ({ ...user, walletRank: index + 1 }));

      const spendingRanked = [...userStats]
        .sort((a, b) => Number(b.totalSpent) - Number(a.totalSpent))
        .map((user, index) => ({ ...user, spendingRank: index + 1 }));

      const purchaseRanked = [...userStats]
        .sort((a, b) => b.totalOrders - a.totalOrders)
        .map((user, index) => ({ ...user, purchaseRank: index + 1 }));

      // 4. Create ranking map
      const rankingMap = new Map();
      userStats.forEach(user => {
        const walletRank = walletRanked.find(u => u.userId === user.userId)?.walletRank;
        const spendingRank = spendingRanked.find(u => u.userId === user.userId)?.spendingRank;
        const purchaseRank = purchaseRanked.find(u => u.userId === user.userId)?.purchaseRank;

        rankingMap.set(user.userId, {
          walletRank,
          spendingRank,
          purchaseRank,
          ...user
        });
      });

      // 5. Bulk upsert leaderboards
      const leaderboardData = Array.from(rankingMap.values()).map(user => ({
        userId: user.userId,
        walletBalance: user.walletBalance,
        totalOrders: user.totalOrders,
        totalSpent: user.totalSpent,
        totalTopups: user.totalTopups,
        totalSkinTrades: user.totalSkinTrades,
        walletRank: user.walletRank,
        spendingRank: user.spendingRank,
        purchaseRank: user.purchaseRank,
        lastUpdated: new Date(),
      }));

      // Use transaction for bulk upsert
      await this.prisma.$transaction(
        leaderboardData.map(data =>
          this.prisma.leaderboard.upsert({
            where: { userId: data.userId },
            update: data,
            create: data,
          })
        )
      );

      console.log(`✅ Updated leaderboard rankings for ${leaderboardData.length} users`);

    } catch (error) {
      console.error('❌ Error updating leaderboard:', error);
      throw error;
    }
  }
}

// leaderboard.controller.ts
@Controller('leaderboard')
export class LeaderboardController {
  constructor(private readonly leaderboardService: LeaderboardService) {}

  @Get('wallet')
  async getWalletLeaderboard(@Query('limit') limit?: string) {
    const data = await this.leaderboardService.getWalletLeaderboard(
      limit ? parseInt(limit) : 10
    );
    return { success: true, data };
  }

  @Get('spending')
  async getSpendingLeaderboard(@Query('limit') limit?: string) {
    const data = await this.leaderboardService.getSpendingLeaderboard(
      limit ? parseInt(limit) : 10
    );
    return { success: true, data };
  }

  @Get('purchase')
  async getPurchaseLeaderboard(@Query('limit') limit?: string) {
    const data = await this.leaderboardService.getPurchaseLeaderboard(
      limit ? parseInt(limit) : 10
    );
    return { success: true, data };
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  async getMyRank(@CurrentUser() user) {
    const data = await this.leaderboardService.getUserRank(user.id);
    return { success: true, data };
  }
}
```

---

---

## 💰 Wallet Module

### Files

```
modules/wallet/
├── dto/
│   ├── deposit.dto.ts
│   ├── withdraw.dto.ts
├── wallet.controller.ts
├── wallet.service.ts
└── wallet.module.ts
```

### Key Logic

```typescript
// wallet.service.ts
@Injectable()
export class WalletService {
  async deposit(userId: string, amount: number) {
    // 1. Create PayOS Link specific for Deposit
    // 2. No Order ID attached
  }

  async processDepositWebhook(payment: Payment) {
    // 1. Verify Payment
    // 2. Update User Balance (Atomic Increment)
    // 3. Log WalletTransaction (DEPOSIT)
  }

  async deductForOrder(userId: string, amount: number, orderId: string) {
    // 1. Check Balance
    // 2. Deduct Balance
    // 3. Log WalletTransaction (PURCHASE)
  }
}
```

---

## 🛡️ Admin Audit System

### Files
```
modules/admin-audit/
├── admin-audit.service.ts
├── admin-audit.module.ts
└── admin-audit.spec.ts
```

### Implementation

```typescript
// admin-audit.service.ts
@Injectable()
export class AdminAuditService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Log admin activity
   */
  async logActivity(dto: CreateAuditLogDto) {
    return this.prisma.adminActivityLog.create({
      data: {
        adminId: dto.adminId,
        action: dto.action,
        resourceType: dto.resourceType,
        resourceId: dto.resourceId,
        oldValues: dto.oldValues,
        newValues: dto.newValues,
        ipAddress: dto.ipAddress,
        userAgent: dto.userAgent,
        details: dto.details,
      },
    });
  }

  /**
   * Get audit logs with filtering
   */
  async getAuditLogs(filters: AuditLogFilters) {
    const where: any = {};

    if (filters.adminId) where.adminId = filters.adminId;
    if (filters.resourceType) where.resourceType = filters.resourceType;
    if (filters.action) where.action = filters.action;
    if (filters.startDate) where.timestamp = { gte: filters.startDate };
    if (filters.endDate) where.timestamp = { ...where.timestamp, lte: filters.endDate };

    return this.prisma.adminActivityLog.findMany({
      where,
      include: {
        admin: {
          select: { id: true, email: true, fullName: true }
        }
      },
      orderBy: { timestamp: 'desc' },
      skip: (filters.page - 1) * filters.limit,
      take: filters.limit,
    });
  }

  /**
   * Helper: Log user CRUD operations
   */
  async logUserOperation(adminId: string, action: AdminAction, userId: string, oldData?: any, newData?: any, context?: any) {
    return this.logActivity({
      adminId,
      action,
      resourceType: 'USER',
      resourceId: userId,
      oldValues: oldData,
      newValues: newData,
      ...context,
    });
  }

  /**
   * Helper: Log product CRUD operations
   */
  async logProductOperation(adminId: string, action: AdminAction, productId: string, oldData?: any, newData?: any, context?: any) {
    return this.logActivity({
      adminId,
      action,
      resourceType: 'PRODUCT',
      resourceId: productId,
      oldValues: oldData,
      newValues: newData,
      ...context,
    });
  }

  /**
   * Helper: Log sensitive data access
   */
  async logSensitiveAccess(adminId: string, resourceType: ResourceType, resourceId: string, context?: any) {
    return this.logActivity({
      adminId,
      action: 'READ',
      resourceType,
      resourceId,
      details: { sensitiveAccess: true, ...context },
      ...context,
    });
  }
}
```

### Usage in Other Services

```typescript
// Example: In UsersService
@Injectable()
export class UsersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditService: AdminAuditService,
  ) {}

  async updateUser(adminId: string, userId: string, dto: UpdateUserDto, context: RequestContext) {
    // Get old data
    const oldUser = await this.prisma.user.findUnique({ where: { id: userId } });

    // Update user
    const updatedUser = await this.prisma.user.update({
      where: { id: userId },
      data: dto,
    });

    // Log activity
    await this.auditService.logUserOperation(
      adminId,
      'UPDATE',
      userId,
      oldUser,
      updatedUser,
      {
        ipAddress: context.ip,
        userAgent: context.userAgent,
        details: { fieldsChanged: Object.keys(dto) }
      }
    );

    return updatedUser;
  }

  async deleteUser(adminId: string, userId: string, context: RequestContext) {
    // Get user before deletion
    const user = await this.prisma.user.findUnique({ where: { id: userId } });

    // Delete user
    await this.prisma.user.delete({ where: { id: userId } });

    // Log activity
    await this.auditService.logUserOperation(
      adminId,
      'DELETE',
      userId,
      user,
      null,
      {
        ipAddress: context.ip,
        userAgent: context.userAgent,
        details: { userEmail: user?.email }
      }
    );
  }
}
```

### DTOs

```typescript
// create-audit-log.dto.ts
export class CreateAuditLogDto {
  adminId: string;
  action: AdminAction;
  resourceType: ResourceType;
  resourceId: string;
  oldValues?: any;
  newValues?: any;
  ipAddress: string;
  userAgent?: string;
  details?: any;
}

// audit-log-filters.dto.ts
export class AuditLogFilters {
  adminId?: string;
  resourceType?: ResourceType;
  action?: AdminAction;
  startDate?: Date;
  endDate?: Date;
  page: number = 1;
  limit: number = 20;
}
```

---

## 🚦 Rate Limiting Implementation

### Rate Limiter Service

```typescript
// rate-limiter.service.ts
@Injectable()
export class RateLimiterService {
  constructor(private readonly redis: Redis) {}

  async checkLimit(
    key: string,
    limit: number,
    windowMs: number
  ): Promise<{ allowed: boolean; remaining: number; resetTime: number }> {

    const now = Date.now();
    const windowStart = now - windowMs;

    // Remove old requests outside window
    await this.redis.zremrangebyscore(key, 0, windowStart);

    // Count current requests in window
    const requestCount = await this.redis.zcard(key);

    if (requestCount >= limit) {
      // Get reset time (next request time)
      const oldestRequest = await this.redis.zrange(key, 0, 0, 'WITHSCORES');
      const resetTime = parseInt(oldestRequest[1]) + windowMs;

      return {
        allowed: false,
        remaining: 0,
        resetTime
      };
    }

    // Add current request
    await this.redis.zadd(key, now, `${now}-${Math.random()}`);

    // Set expiration for cleanup
    await this.redis.expire(key, Math.ceil(windowMs / 1000) * 2);

    return {
      allowed: true,
      remaining: limit - requestCount - 1,
      resetTime: now + windowMs
    };
  }
}
```

### Rate Limit Guard

```typescript
// rate-limit.guard.ts
@Injectable()
export class RateLimitGuard implements CanActivate {
  constructor(
    private readonly rateLimiter: RateLimiterService,
    private readonly reflector: Reflector,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const response = context.switchToHttp().getResponse();
    const { method, url } = request;
    const user = request.user;
    const ip = this.getClientIP(request);

    // Generate key based on user/role + endpoint
    const key = this.generateKey(user, ip, method, url);

    // Get limit based on endpoint type or custom decorator
    const limitOverride = this.reflector.get<RateLimitOptions>('rateLimit', context.getHandler());
    const limit = limitOverride || this.getLimitForEndpoint(method, url, user);

    const result = await this.rateLimiter.checkLimit(key, limit.limit, limit.window);

    // Add headers for client
    response.setHeader('X-RateLimit-Limit', limit.limit);
    response.setHeader('X-RateLimit-Remaining', result.remaining);
    response.setHeader('X-RateLimit-Reset', result.resetTime);

    if (!result.allowed) {
      throw new HttpException({
        success: false,
        message: 'Rate limit exceeded',
        errorCode: 'RATE_LIMIT_EXCEEDED',
        retryAfter: Math.ceil((result.resetTime - Date.now()) / 1000),
        limit: limit.limit,
        window: limit.window
      }, HttpStatus.TOO_MANY_REQUESTS);
    }

    return true;
  }

  private generateKey(user: any, ip: string, method: string, url: string): string {
    // User-specific key for authenticated requests
    if (user?.id) {
      return `rate:${user.id}:${method}:${url}`;
    }

    // IP-based key for anonymous requests
    return `rate:ip:${ip}:${method}:${url}`;
  }

  private getLimitForEndpoint(method: string, url: string, user: any) {
    // Payment endpoints - strict limits
    if (url.includes('/payments/')) {
      return { limit: 50, window: 60 * 60 * 1000 }; // 50/hour
    }

    // Authentication endpoints
    if (url.includes('/auth/')) {
      return { limit: 10, window: 60 * 60 * 1000 }; // 10/hour per IP
    }

    // Admin endpoints
    if (url.includes('/admin/') && user?.role === 'ADMIN') {
      return { limit: 5000, window: 60 * 60 * 1000 }; // 5000/hour
    }

    // User endpoints
    if (user) {
      return { limit: 1000, window: 60 * 60 * 1000 }; // 1000/hour
    }

    // Public endpoints
    return { limit: 100, window: 60 * 60 * 1000 }; // 100/hour
  }

  private getClientIP(request: any): string {
    return request.ip ||
           request.connection?.remoteAddress ||
           request.socket?.remoteAddress ||
           request.headers['x-forwarded-for']?.split(',')[0] ||
           'unknown';
  }
}

// Custom decorator for specific limits
export const RateLimit = (options: RateLimitOptions) =>
  SetMetadata('rateLimit', options);

export interface RateLimitOptions {
  limit: number;
  window: number; // milliseconds
}
```

### Usage in Controllers

```typescript
// app.controller.ts - Global rate limiting
@Controller()
@UseGuards(RateLimitGuard)
export class AppController {
  // All endpoints automatically rate limited
}

// Specific override for critical endpoints
@Post('/payments/paypal/webhook')
@UseGuards(RateLimitGuard)
@RateLimit({ limit: 1000, window: 60 * 1000 }) // 1000/minute
async handlePayPalWebhook() {
  // Webhook processing
}
```

### Rate Limit Monitoring

```typescript
// rate-limit.monitor.service.ts
@Injectable()
export class RateLimitMonitorService {
  constructor(private readonly redis: Redis) {}

  @Cron('*/5 * * * *') // Every 5 minutes
  async checkRateLimitHealth() {
    const keys = await this.redis.keys('rate:*');

    let totalRequests = 0;
    let blockedRequests = 0;

    for (const key of keys) {
      const count = await this.redis.zcard(key);
      totalRequests += count;

      // Check if key has been blocked recently
      const recentBlocks = await this.redis.zcount(key, Date.now() - 60000, Date.now());
      if (recentBlocks > 10) { // More than 10 blocks in last minute
        blockedRequests += recentBlocks;
      }
    }

    // Alert if high block rate
    if (blockedRequests > totalRequests * 0.1) { // >10% blocked
      await this.alertHighBlockRate(blockedRequests, totalRequests);
    }
  }

  private async alertHighBlockRate(blocked: number, total: number) {
    // Send alert to monitoring system
    console.error(`🚨 HIGH RATE LIMIT BLOCKS: ${blocked}/${total} (${(blocked/total*100).toFixed(1)}%)`);

    // Could integrate with:
    // - Sentry
    // - Slack notifications
    // - Email alerts
    // - PagerDuty
  }
}
```

---

## 🔄 Delta Sync System

### Overview
Delta Sync cho phép frontend chỉ sync **changes** thay vì **full data**, giảm 95% bandwidth và server load.

### Architecture

```
Frontend (IndexedDB) ↔ Delta API ↔ Backend (PostgreSQL)
       ↓                        ↓               ↓
   Apply Changes        Return Only Changes    Track Changes
   (INSERT/UPDATE/DELETE)    Since timestamp      Via Triggers
```

### 1. Database Change Tracking

#### Schema Setup
```sql
-- Create change tracking tables for each entity
CREATE TABLE product_changes (
  id SERIAL PRIMARY KEY,
  product_id VARCHAR REFERENCES products(id) ON DELETE CASCADE,
  operation VARCHAR(10) CHECK (operation IN ('INSERT', 'UPDATE', 'DELETE')),
  old_data JSONB,
  new_data JSONB,
  changed_at TIMESTAMP DEFAULT NOW(),
  changed_by VARCHAR REFERENCES users(id)
);

-- Indexes for performance
CREATE INDEX idx_product_changes_product_id ON product_changes(product_id);
CREATE INDEX idx_product_changes_changed_at ON product_changes(changed_at);
CREATE INDEX idx_product_changes_operation ON product_changes(operation);

-- Similar for categories, skins, topup_services, blog_posts
CREATE TABLE category_changes ( ... );
CREATE TABLE skin_changes ( ... );
CREATE TABLE topup_service_changes ( ... );
CREATE TABLE blog_post_changes ( ... );
```

#### Triggers for Auto-Tracking
```sql
-- Function to track changes
CREATE OR REPLACE FUNCTION track_product_changes() RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    INSERT INTO product_changes (product_id, operation, new_data, changed_by)
    VALUES (NEW.id, 'INSERT', row_to_json(NEW), NEW.updated_by);
    RETURN NEW;
  ELSIF TG_OP = 'UPDATE' THEN
    INSERT INTO product_changes (product_id, operation, old_data, new_data, changed_by)
    VALUES (NEW.id, 'UPDATE', row_to_json(OLD), row_to_json(NEW), NEW.updated_by);
    RETURN NEW;
  ELSIF TG_OP = 'DELETE' THEN
    INSERT INTO product_changes (product_id, operation, old_data, changed_by)
    VALUES (OLD.id, 'DELETE', row_to_json(OLD), OLD.updated_by);
    RETURN OLD;
  END IF;
  RETURN NULL;
END;
$$ LANGUAGE plpgsql;

-- Attach trigger to products table
CREATE TRIGGER product_changes_trigger
  AFTER INSERT OR UPDATE OR DELETE ON products
  FOR EACH ROW EXECUTE FUNCTION track_product_changes();
```

#### Apply to All Tables
```sql
-- Categories
CREATE TRIGGER category_changes_trigger
  AFTER INSERT OR UPDATE OR DELETE ON categories
  FOR EACH ROW EXECUTE FUNCTION track_category_changes();

-- Skins
CREATE TRIGGER skin_changes_trigger
  AFTER INSERT OR UPDATE OR DELETE ON skins
  FOR EACH ROW EXECUTE FUNCTION track_skin_changes();

-- Topup Services
CREATE TRIGGER topup_service_changes_trigger
  AFTER INSERT OR UPDATE OR DELETE ON topup_services
  FOR EACH ROW EXECUTE FUNCTION track_topup_service_changes();

-- Blog Posts
CREATE TRIGGER blog_post_changes_trigger
  AFTER INSERT OR UPDATE OR DELETE ON blog_posts
  FOR EACH ROW EXECUTE FUNCTION track_blog_post_changes();
```

### 2. Sync Controller

```typescript
// controllers/sync.controller.ts
import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { SyncService } from './sync.service';

@Controller('sync')
@UseGuards(JwtAuthGuard)
export class SyncController {
  constructor(private readonly syncService: SyncService) {}

  @Get('versions')
  async getVersions() {
    return {
      success: true,
      data: await this.syncService.getAllVersions()
    };
  }

  @Get('products/delta')
  async getProductsDelta(
    @Query('since') since: string,
    @Query('limit') limit = 100
  ) {
    const changes = await this.syncService.getProductsDelta(
      new Date(since),
      Math.min(limit, 1000) // Max 1000 changes
    );

    return {
      success: true,
      data: {
        changes: changes.map(change => ({
          type: change.operation,
          id: change.product_id,
          data: change.operation !== 'DELETE' ? change.new_data : undefined
        })),
        hasMore: changes.length === limit,
        nextSince: changes.length > 0 ? changes[changes.length - 1].changed_at : since,
        totalChanges: changes.length
      }
    };
  }

  // Similar endpoints for categories, skins, topup-services, blog-posts
  @Get('categories/delta')
  async getCategoriesDelta(@Query('since') since: string, @Query('limit') limit = 100) {
    const changes = await this.syncService.getCategoriesDelta(new Date(since), limit);
    return this.formatDeltaResponse(changes, since, limit);
  }

  @Get('skins/delta')
  async getSkinsDelta(@Query('since') since: string, @Query('limit') limit = 500) {
    const changes = await this.syncService.getSkinsDelta(new Date(since), limit);
    return this.formatDeltaResponse(changes, since, limit);
  }

  @Get('topup-services/delta')
  async getTopupServicesDelta(@Query('since') since: string, @Query('limit') limit = 50) {
    const changes = await this.syncService.getTopupServicesDelta(new Date(since), limit);
    return this.formatDeltaResponse(changes, since, limit);
  }

  @Get('blog-posts/delta')
  async getBlogPostsDelta(@Query('since') since: string, @Query('limit') limit = 100) {
    const changes = await this.syncService.getBlogPostsDelta(new Date(since), limit);
    return this.formatDeltaResponse(changes, since, limit);
  }

  private formatDeltaResponse(changes: any[], since: string, limit: number) {
    return {
      success: true,
      data: {
        changes: changes.map(change => ({
          type: change.operation,
          id: change[`${change.tableName.slice(0, -1)}_id`], // product_id, category_id, etc.
          data: change.operation !== 'DELETE' ? change.new_data : undefined
        })),
        hasMore: changes.length === limit,
        nextSince: changes.length > 0 ? changes[changes.length - 1].changed_at : since,
        totalChanges: changes.length
      }
    };
  }
}
```

### 3. Sync Service

```typescript
// services/sync.service.ts
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class SyncService {
  constructor(private prisma: PrismaService) {}

  async getAllVersions() {
    const [products, categories, skins, topupServices, blogPosts] = await Promise.all([
      this.getTableVersion('products'),
      this.getTableVersion('categories'),
      this.getTableVersion('skins'),
      this.getTableVersion('topup_services'),
      this.getTableVersion('blog_posts')
    ]);

    return {
      products,
      categories,
      skins,
      topupServices,
      blogPosts
    };
  }

  private async getTableVersion(tableName: string) {
    const latestChange = await this.prisma.$queryRaw`
      SELECT MAX(changed_at) as last_updated,
             COUNT(*) as total_records
      FROM ${tableName}_changes
      WHERE changed_at > NOW() - INTERVAL '30 days'
    ` as any;

    // Generate version string from timestamp
    const version = latestChange.last_updated
      ? new Date(latestChange.last_updated).getTime().toString(36)
      : '1.0.0';

    return {
      version,
      lastUpdated: latestChange.last_updated || new Date().toISOString(),
      totalRecords: parseInt(latestChange.total_records) || 0
    };
  }

  async getProductsDelta(since: Date, limit: number) {
    return await this.prisma.$queryRaw`
      SELECT pc.product_id, pc.operation, pc.old_data, pc.new_data, pc.changed_at,
             p.name_vi, p.name_en, p.price, p.sku -- Include current product data for context
      FROM product_changes pc
      LEFT JOIN products p ON pc.product_id = p.id
      WHERE pc.changed_at > ${since}
      ORDER BY pc.changed_at ASC
      LIMIT ${limit}
    `;
  }

  // Similar methods for other tables
  async getCategoriesDelta(since: Date, limit: number) {
    return await this.prisma.$queryRaw`
      SELECT cc.category_id, cc.operation, cc.old_data, cc.new_data, cc.changed_at,
             c.name_vi, c.name_en, c.slug_vi, c.slug_en
      FROM category_changes cc
      LEFT JOIN categories c ON cc.category_id = c.id
      WHERE cc.changed_at > ${since}
      ORDER BY cc.changed_at ASC
      LIMIT ${limit}
    `;
  }

  async getSkinsDelta(since: Date, limit: number) {
    return await this.prisma.$queryRaw`
      SELECT sc.skin_id, sc.operation, sc.old_data, sc.new_data, sc.changed_at,
             s.name, s.price, s.weapon, s.skin_type
      FROM skin_changes sc
      LEFT JOIN skins s ON sc.skin_id = s.id
      WHERE sc.changed_at > ${since}
      ORDER BY sc.changed_at ASC
      LIMIT ${limit}
    `;
  }

  async getTopupServicesDelta(since: Date, limit: number) {
    return await this.prisma.$queryRaw`
      SELECT tsc.topup_service_id, tsc.operation, tsc.old_data, tsc.new_data, tsc.changed_at,
             ts.name_vi, ts.name_en, ts.game_code
      FROM topup_service_changes tsc
      LEFT JOIN topup_services ts ON tsc.topup_service_id = ts.id
      WHERE tsc.changed_at > ${since}
      ORDER BY tsc.changed_at ASC
      LIMIT ${limit}
    `;
  }

  async getBlogPostsDelta(since: Date, limit: number) {
    return await this.prisma.$queryRaw`
      SELECT bpc.blog_post_id, bpc.operation, bpc.old_data, bpc.new_data, bpc.changed_at,
             bp.title_vi, bp.title_en, bp.slug_vi, bp.slug_en
      FROM blog_post_changes bpc
      LEFT JOIN blog_posts bp ON bpc.blog_post_id = bp.id
      WHERE bpc.changed_at > ${since}
      ORDER BY bpc.changed_at ASC
      LIMIT ${limit}
    `;
  }

  // Cleanup old changes (keep last 30 days)
  @Cron('0 2 * * *') // Daily at 2 AM
  async cleanupOldChanges() {
    const tables = ['product', 'category', 'skin', 'topup_service', 'blog_post'];

    for (const table of tables) {
      await this.prisma.$executeRaw`
        DELETE FROM ${table}_changes WHERE changed_at < NOW() - INTERVAL '30 days';
      `;
    }

    this.logger.log('Cleaned up old change tracking records');
  }
}
```

### 4. Version-based Cache Invalidation

```typescript
// services/cache-invalidation.service.ts
@Injectable()
export class CacheInvalidationService {
  constructor(private readonly redis: Redis) {}

  async invalidateTableCache(tableName: string) {
    // Invalidate Redis cache for this table
    await this.redis.del(`cache:${tableName}:*`);

    // Broadcast to connected clients via WebSocket
    this.websocketGateway.broadcast({
      type: 'CACHE_INVALIDATED',
      table: tableName,
      timestamp: new Date().toISOString()
    });
  }

  // Call this after bulk operations
  async handleBulkUpdate(tableName: string, operation: string) {
    await this.invalidateTableCache(tableName);

    // Log for monitoring
    this.logger.log(`Bulk ${operation} on ${tableName}, cache invalidated`);
  }
}
```

---

## 🛒 LocalStorage Cart Service

### Implementation (Frontend)

```typescript
// services/cart.service.ts
import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export interface CartItem {
  productId: string;
  productName: string;
  productSku: string;
  productImage?: string;
  quantity: number;
  unitPrice: number;
  addedAt: number;
}

@Injectable({ providedIn: 'root' })
export class CartService {
  private readonly CART_KEY = 'dailyacc247_cart';
  private cartItems = new BehaviorSubject<CartItem[]>([]);

  // Observable để components subscribe
  cartItems$ = this.cartItems.asObservable();

  constructor() {
    this.loadFromLocalStorage();
  }

  // Load từ localStorage
  private loadFromLocalStorage(): void {
    try {
      const stored = localStorage.getItem(this.CART_KEY);
      if (stored) {
        const items = JSON.parse(stored);
        if (Array.isArray(items)) {
          this.cartItems.next(items);
        }
      }
    } catch (error) {
      console.error('Failed to load cart:', error);
      this.clearCart();
    }
  }

  // Save vào localStorage
  private saveToLocalStorage(items: CartItem[]): void {
    try {
      localStorage.setItem(this.CART_KEY, JSON.stringify(items));
    } catch (error) {
      alert('Lưu giỏ hàng thất bại. Bộ nhớ đầy.');
    }
  }

  // Thêm sản phẩm
  addToCart(product: Product, quantity = 1): void {
    const currentItems = this.cartItems.value;
    const existingIndex = currentItems.findIndex(
      item => item.productId === product.id
    );

    if (existingIndex >= 0) {
      currentItems[existingIndex].quantity += quantity;
    } else {
      currentItems.push({
        productId: product.id,
        productName: product.nameVi || product.nameEn,
        productSku: product.sku,
        productImage: product.thumbnail,
        quantity,
        unitPrice: product.price,
        addedAt: Date.now(),
      });
    }

    this.saveToLocalStorage(currentItems);
    this.cartItems.next([...currentItems]);
  }

  // Xóa sản phẩm
  removeFromCart(productId: string): void {
    const filtered = this.cartItems.value.filter(
      item => item.productId !== productId
    );
    this.saveToLocalStorage(filtered);
    this.cartItems.next(filtered);
  }

  // Update số lượng
  updateQuantity(productId: string, quantity: number): void {
    if (quantity <= 0) {
      this.removeFromCart(productId);
      return;
    }

    const currentItems = this.cartItems.value;
    const itemIndex = currentItems.findIndex(
      item => item.productId === productId
    );

    if (itemIndex >= 0) {
      currentItems[itemIndex].quantity = quantity;
      this.saveToLocalStorage(currentItems);
      this.cartItems.next([...currentItems]);
    }
  }

  // Clear giỏ hàng
  clearCart(): void {
    this.saveToLocalStorage([]);
    this.cartItems.next([]);
  }

  // Computed values
  getTotalItems(): number {
    return this.cartItems.value.reduce((sum, item) => sum + item.quantity, 0);
  }

  getTotalPrice(): number {
    return this.cartItems.value.reduce(
      (sum, item) => sum + (item.unitPrice * item.quantity),
      0
    );
  }

  // Sync với backend khi checkout
  async syncWithBackend(orderData: any): Promise<any> {
    // Gọi API tạo order - CHỈ LÚC NÀY MỚI GỌI API
    return this.http.post('/api/orders', orderData);
  }

  // Validate trước checkout
  validateCart(): { valid: boolean; errors: string[] } {
    const errors: string[] = [];
    const items = this.cartItems.value;

    if (items.length === 0) {
      errors.push('Giỏ hàng trống');
    }

    return { valid: errors.length === 0, errors };
  }

  // Export for checkout
  exportForCheckout(): any {
    return {
      items: this.cartItems.value.map(item => ({
        productId: item.productId,
        productSku: item.productSku,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
      })),
      total: this.getTotalPrice(),
      itemCount: this.getTotalItems(),
    };
  }
}
```

### Tại sao LocalStorage tốt hơn Cache?

| **Tiêu chí** | **LocalStorage** | **Cache System** |
|--------------|------------------|------------------|
| **Simplicity** | ⭐⭐⭐⭐⭐ | ⭐⭐ |
| **Reliability** | ⭐⭐⭐⭐⭐ | ⭐⭐⭐ |
| **Persistence** | ⭐⭐⭐⭐⭐ | ⭐⭐⭐ |
| **Performance** | ⭐⭐⭐⭐ | ⭐⭐⭐ |
| **Maintenance** | ⭐⭐⭐⭐⭐ | ⭐⭐ |

### Khi nào gọi API cho Cart?

```typescript
// ❌ KHÔNG gọi API:
addToCart(product)     // LocalStorage
removeFromCart(id)     // LocalStorage
updateQuantity(id, qty) // LocalStorage
viewCart()            // LocalStorage

// ✅ CHỈ gọi API khi:
checkout(orderData)   // → POST /api/orders
```

## 🔌 WebSocket Gateway for Real-time Notifications

### WebSocket Implementation

```typescript
// websocket/websocket.gateway.ts
import {
  WebSocketGateway,
  WebSocketServer,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { JwtService } from '@nestjs/jwt';

@WebSocketGateway({
  cors: { origin: process.env.FRONTEND_URL, credentials: true },
})
export class WebSocketGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private connectedUsers = new Map<string, Socket>();

  constructor(private readonly jwtService: JwtService) {}

  async handleConnection(client: Socket): Promise<void> {
    try {
      const token = client.handshake.auth.token;
      const payload = this.jwtService.verify(token);
      const userId = payload.sub;

      this.connectedUsers.set(userId, client);
      client.data.userId = userId;
    } catch (error) {
      client.disconnect();
    }
  }

  handleDisconnect(client: Socket): void {
    const userId = client.data.userId;
    if (userId) {
      this.connectedUsers.delete(userId);
    }
  }

  emitToUser(userId: string, event: string, data: any): void {
    const userSocket = this.connectedUsers.get(userId);
    if (userSocket) {
      userSocket.emit(event, data);
    }
  }
}
```

### Notification Service with WebSocket

```typescript
@Injectable()
export class NotificationService {
  constructor(
    private readonly websocketGateway: WebSocketGateway,
    private readonly prisma: PrismaService,
  ) {}

  async createAndEmitNotification(
    userId: string,
    notificationData: CreateNotificationDto,
  ): Promise<void> {
    // Create notification in DB
    const notification = await this.prisma.notification.create({
      data: {
        userId,
        ...notificationData,
        priority: this.calculatePriority(notificationData.type),
      },
    });

    // Emit real-time via WebSocket
    this.websocketGateway.emitToUser(userId, 'notification:new', {
      notification,
      unreadCount: await this.getUnreadCount(userId),
    });

    // Emit specific business event
    this.emitBusinessEvent(userId, notificationData.type, notificationData);
  }

  private calculatePriority(type: string): 'HIGH' | 'MEDIUM' | 'LOW' {
    const highPriority = ['ORDER_PLACED', 'ORDER_COMPLETED', 'PAYMENT_FAILED'];
    if (highPriority.includes(type)) return 'HIGH';
    return 'MEDIUM';
  }

  private emitBusinessEvent(userId: string, type: string, data: any): void {
    const eventMap = {
      ORDER_PLACED: 'order:placed',
      ORDER_COMPLETED: 'order:completed',
      PAYMENT_FAILED: 'payment:failed',
    };

    const eventName = eventMap[type];
    if (eventName) {
      this.websocketGateway.emitToUser(userId, eventName, data);
    }
  }

  private async getUnreadCount(userId: string): Promise<number> {
    return await this.prisma.notification.count({
      where: { userId, isRead: false },
    });
  }
}
```

---

## 🌐 WEBAPP Domain - Seed Data (Web & App Development)

### Domain Type

```typescript
// prisma/seed.ts
{
  code: 'WEBAPP',
  nameVi: 'Web & App Development',
  nameEn: 'Web & App Development',
  slugVi: 'lam-web',
  slugEn: 'web-app-dev',
  descriptionVi: 'Dịch vụ thiết kế và phát triển Website, App Mobile chuyên nghiệp',
  descriptionEn: 'Professional Web & Mobile App development services',
  icon: 'Globe',
}
```

### Categories (3)

| Slug VI | Slug EN | Name VI | Name EN |
|---------|---------|---------|---------|
| `lam-website` | `web-dev-service` | Làm Website | Web Development |
| `fix-code-ai` | `ai-code-fix` | Fix Code / AI | AI Code Fix |
| `lam-app-mobile` | `mobile-app-dev` | Làm App Mobile | Mobile App Development |

### Services & Pricing Tiers

Mỗi service có 3 tier pricing trong `pricingOptions` (JSON array):

#### 🌐 Website Development (`WEB_DEV`)

| Tier | Price VND | Price USD | Key Features |
|------|-----------|-----------|-------------|
| ⭐ Basic | 3,000,000 | $99 | Landing page 1-3 trang, Responsive, SEO cơ bản, 3-5 ngày |
| 🚀 Standard | 10,000,000 | $349 | Website 5-10 trang, CMS, Admin panel, SEO nâng cao, 7-14 ngày |
| 👑 Premium | 30,000,000 | $999 | Web app custom, Database, Auth, Payment, CI/CD, 14-30 ngày |

#### 🤖 AI Code Fix (`CODE_FIX`)

| Tier | Price VND | Price USD | Key Features |
|------|-----------|-----------|-------------|
| ⭐ Basic | 500,000 | $19 | Fix 1-3 bugs, Review code, hotfix 24h |
| 🚀 Standard | 2,000,000 | $79 | Refactor module, Optimize performance, 2-3 ngày |
| 👑 Premium | 5,000,000 | $199 | Audit toàn bộ, AI optimization, CI/CD setup, 3-7 ngày |

#### 📱 Mobile App (`MOBILE_APP`)

| Tier | Price VND | Price USD | Key Features |
|------|-----------|-----------|-------------|
| ⭐ Basic | 10,000,000 | $349 | App đơn giản 3-5 màn, 1 platform, 14-21 ngày |
| 🚀 Standard | 30,000,000 | $999 | App 10+ màn, Auth + API, Push notif, 30-45 ngày |
| 👑 Premium | 80,000,000 | $2999 | App phức tạp, cả 2 platform, Admin panel, 60-90 ngày |

### PricingOption Object Structure

```typescript
interface PricingOption {
  id: string;           // e.g. 'web-basic'
  name: string;         // English name: '⭐ Basic'
  nameVi: string;       // Vietnamese name: '⭐ Gói Cơ Bản'
  price: number;        // VND price
  priceUsd: number;     // USD price
  features: string[];   // Vietnamese feature list
  featuresEn: string[]; // English feature list
}
```

---

## ServiceProjects Module (`service-projects/`)

Module quản lý dự án WEBAPP (Fix Code, Web Development, Mobile App) với flow đặt hàng, báo giá, thanh toán cọc, thực hiện, review, và giao hàng.

### Files

| File | Vai trò |
|------|---------|
| `service-projects.controller.ts` | REST endpoints cho customer + admin |
| `service-projects.service.ts` | Business logic (CRUD, status transitions, payment) |
| `service-projects.module.ts` | NestJS module registration |
| `dto/create-project.dto.ts` | Customer order submission DTO |
| `dto/update-project.dto.ts` | Admin update DTOs (quote, progress, delivery, status, cancel) |
| `dto/project-filter.dto.ts` | Admin filter/pagination DTO |
| `dto/create-message.dto.ts` | Project chat message DTO |

### Database Models

**ServiceProject** - Main project model with:
- `serviceType`: String trực tiếp (`CODE_FIX`, `WEB_DEV`, `MOBILE_APP`) - KHÔNG liên kết GameTopupService
- `projectNumber`: Format `WP-YYYYMMDD-NNN`
- `tier` / `tierLabel`: BASIC / STANDARD / PREMIUM / CUSTOM
- Payment tracking: `quotedPrice`, `depositAmount`, `milestoneAmount`, `finalAmount`
- Progress: `progressPercent`, `progressNote`, `estimatedDelivery`
- Delivery: `deliveryUrl`, `deliveryFiles`, `deliveryNote`
- Revision: `revisionCount`, `maxFreeRevisions` (default 3)
- Customer feedback: `customerRating`, `customerReview`

> **Lưu ý**: ServiceProject hoàn toàn tách biệt với GameTopupService/TopupRequest. Không dùng `serviceId` hay bất kỳ relation nào tới bảng Topup.

**ServiceProjectMessage** - Project-specific chat with:
- `senderType`: CUSTOMER / ADMIN / SYSTEM
- `contentType`: TEXT / FILE / IMAGE / STATUS_UPDATE
- `statusFrom` / `statusTo`: For system status change messages

### Status Flow

```
PENDING -> QUOTED -> DEPOSIT_PAID -> IN_PROGRESS -> REVIEW -> FINAL_PAYMENT -> COMPLETED
                                         |                       |
                                   MILESTONE_REVIEW          REVISION
                                         |
                                     CANCELLED (from most states)
```

### Payment Tier Logic

| Tier | Price Range | Deposit | Milestone | Final |
|------|------------|---------|-----------|-------|
| BASIC | < 5M VND | 100% | - | 0% |
| STANDARD | 5M-30M VND | 30% | - | 70% |
| PREMIUM | > 30M VND | 20% | 40% | 40% |

### API Endpoints

**Customer:**
- `POST /service-projects` - Submit new project
- `GET /service-projects` - List my projects
- `GET /service-projects/:id` - Project detail with messages
- `POST /service-projects/:id/messages` - Send message
- `PATCH /service-projects/:id/approve` - Approve delivery/milestone
- `PATCH /service-projects/:id/revision` - Request revision
- `POST /service-projects/:id/pay-deposit` - Pay deposit
- `POST /service-projects/:id/pay-final` - Pay final amount

**Admin (ADMIN, SUPER_ADMIN):**
- `GET /service-projects/admin/all` - List all with filters
- `GET /service-projects/admin/stats` - Dashboard stats
- `GET /service-projects/admin/:id` - Full project detail
- `PATCH /service-projects/admin/:id/quote` - Send quotation
- `PATCH /service-projects/admin/:id/status` - Update status
- `PATCH /service-projects/admin/:id/progress` - Update progress
- `PATCH /service-projects/admin/:id/delivery` - Upload deliverables
- `POST /service-projects/admin/:id/messages` - Admin send message
- `PATCH /service-projects/admin/:id/cancel` - Cancel with refund

---

*Last updated: 2026-02-27*
