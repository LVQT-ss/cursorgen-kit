# Database Schema - Backend

> Prisma schema chi tiết cho PostgreSQL database.

---

## 🗄 Overview

- **Database**: PostgreSQL 16.x
- **ORM**: Prisma 5.x
- **Naming**: snake_case cho tables và columns

---

## 📊 Entity Relationship

```
┌─────────────────────────────────────────────────────────────────────┐
│                           USERS                                      │
│  └── 1:N ──> Orders                                                 │
│  └── 1:N ──> Payments                                               │
│  └── 1:N ──> TopupRequests                                          │
│  └── 1:N ──> SkinTradeRequests                                      │
│  └── 1:N ──> ChatConversations                                      │
│  └── 1:N ──> Notifications                                          │
│  └── 1:N ──> WalletTransactions                                     │
│  └── 1:N ──> WithdrawRequests                                       │
└─────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────┐
│                         CATEGORIES                                   │
│  └── 1:N ──> Products                                               │
│  └── Self-reference (parent/children) for hierarchy                 │
└─────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────┐
│                          PRODUCTS                                    │
│  └── N:1 ──> Category                                               │
│  └── 1:N ──> ProductAccounts (inventory)                            │
│  └── 1:N ──> OrderItems                                             │
└─────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────┐
│                           ORDERS                                     │
│  └── N:1 ──> User                                                   │
│  └── 1:N ──> OrderItems                                             │
│  └── 1:N ──> Payments                                               │
│  └── 1:N ──> ProductAccounts (delivered)                            │
└─────────────────────────────────────────────────────────────────────┘
```

---

## 📋 Enums

```prisma
enum UserRole {
  CUSTOMER
  ADMIN
  SUPER_ADMIN
}

enum UserStatus {
  ACTIVE
  INACTIVE
  BANNED
}

enum OrderStatus {
  PENDING         // Chờ thanh toán
  PAID            // Đã thanh toán, chờ giao (tối đa 7 ngày)
  PROCESSING      // Đang xử lý
  COMPLETED       // Hoàn thành
  CANCELLED       // Đã hủy (quá 7 ngày → refund về ví)
  REFUNDED        // Đã hoàn tiền
}

enum PaymentMethod {
  PAYOS           // Nội địa VN
  PAYPAL          // Quốc tế
  WALLET          // Thanh toán bằng ví
  BANK_TRANSFER   // Chuyển khoản thủ công
}

enum PaymentStatus {
  PENDING
  SUCCESS
  FAILED
  REFUNDED
}

enum ProductType {
  GAME_ACCOUNT
  GAME_TOPUP
  CS2_SKIN
}

enum ProductStatus {
  DRAFT
  ACTIVE
  OUT_OF_STOCK
  DISCONTINUED
}

enum AccountStatus {
  AVAILABLE       // Còn hàng
  RESERVED        // Đang giữ chỗ
  SOLD            // Đã bán
}

enum TopupStatus {
  PENDING
  PROCESSING
  COMPLETED
  FAILED
}

enum SkinTradeStatus {
  PENDING
  WAITING_TRADE
  COMPLETED
  CANCELLED
}

enum WalletTransactionType {
  DEPOSIT
  PURCHASE
  REFUND
  WITHDRAW
}

enum WithdrawStatus {
  PENDING
  APPROVED
  COMPLETED
  REJECTED
}
```

---

## 👤 Users & Auth

```prisma
model User {
  id            String      @id @default(cuid())
  email         String      @unique
  passwordHash  String      @map("password_hash")
  fullName      String?     @map("full_name")
  phone         String?
  avatar        String?
  role          UserRole    @default(CUSTOMER)
  status        UserStatus  @default(ACTIVE)
  
  // Wallet
  walletBalance Decimal     @default(0) @map("wallet_balance") @db.Decimal(15, 2)
  
  // Preferences
  preferredLanguage String  @default("VI") @map("preferred_language")
  
  // Timestamps
  lastLoginAt   DateTime?   @map("last_login_at")
  createdAt     DateTime    @default(now()) @map("created_at")
  updatedAt     DateTime    @updatedAt @map("updated_at")
  
  // Relations
  orders              Order[]
  payments            Payment[]
  topupRequests       TopupRequest[]
  skinTradeRequests   SkinTradeRequest[]
  chatConversations   ChatConversation[]
  notifications       Notification[]
  refreshTokens       RefreshToken[]
  walletTransactions  WalletTransaction[]
  withdrawRequests    WithdrawRequest[]
  
  @@index([email])
  @@index([status])
  @@map("users")
}

model RefreshToken {
  id        String   @id @default(cuid())
  token     String   @unique
  userId    String   @map("user_id")
  expiresAt DateTime @map("expires_at")
  createdAt DateTime @default(now()) @map("created_at")
  
  user User @relation(fields: [userId], references: [id], onDelete: Cascade)
  
  @@index([token])
  @@index([userId])
  @@map("refresh_tokens")
}
```

---

## 💰 Wallet System

```prisma
model WalletTransaction {
  id              String                  @id @default(cuid())
  userId          String                  @map("user_id")
  
  type            WalletTransactionType
  amount          Decimal                 @db.Decimal(15, 2)
  balanceBefore   Decimal                 @map("balance_before") @db.Decimal(15, 2)
  balanceAfter    Decimal                 @map("balance_after") @db.Decimal(15, 2)
  
  // Reference
  orderId         String?                 @map("order_id")
  withdrawId      String?                 @map("withdraw_id")
  
  note            String?
  createdAt       DateTime                @default(now()) @map("created_at")
  
  user            User                    @relation(fields: [userId], references: [id])
  
  @@index([userId])
  @@index([type])
  @@map("wallet_transactions")
}

model WithdrawRequest {
  id              String          @id @default(cuid())
  requestNumber   String          @unique @map("request_number")
  userId          String          @map("user_id")
  
  // Amount (chỉ được rút 50% số dư)
  amount          Decimal         @db.Decimal(15, 2)
  
  // Bank info
  bankName        String          @map("bank_name")
  bankAccount     String          @map("bank_account")
  bankHolder      String          @map("bank_holder")
  
  status          WithdrawStatus  @default(PENDING)
  
  // Admin processing
  processedBy     String?         @map("processed_by")
  processedAt     DateTime?       @map("processed_at")
  adminNote       String?         @map("admin_note")
  
  createdAt       DateTime        @default(now()) @map("created_at")
  updatedAt       DateTime        @updatedAt @map("updated_at")
  
  user            User            @relation(fields: [userId], references: [id])
  
  @@index([requestNumber])
  @@index([userId])
  @@index([status])
  @@map("withdraw_requests")
}
```

---

## 📦 Products & Categories

```prisma
model Category {
  id          String    @id @default(cuid())
  
  // SEO: Slug riêng cho mỗi ngôn ngữ
  slugVi      String    @unique @map("slug_vi")
  slugEn      String    @unique @map("slug_en")
  
  nameVi      String    @map("name_vi")
  nameEn      String    @map("name_en")
  descriptionVi String? @map("description_vi")
  descriptionEn String? @map("description_en")
  image       String?
  parentId    String?   @map("parent_id")
  sortOrder   Int       @default(0) @map("sort_order")
  isActive    Boolean   @default(true) @map("is_active")
  
  createdAt   DateTime  @default(now()) @map("created_at")
  updatedAt   DateTime  @updatedAt @map("updated_at")
  
  parent      Category?   @relation("CategoryHierarchy", fields: [parentId], references: [id])
  children    Category[]  @relation("CategoryHierarchy")
  products    Product[]
  
  @@index([slugVi])
  @@index([slugEn])
  @@index([parentId])
  @@map("categories")
}

model Product {
  id            String        @id @default(cuid())
  sku           String        @unique
  
  // SEO: Slug riêng cho mỗi ngôn ngữ
  slugVi        String        @unique @map("slug_vi")
  slugEn        String        @unique @map("slug_en")
  
  // Multilingual
  nameVi        String        @map("name_vi")
  nameEn        String        @map("name_en")
  descriptionVi String?       @map("description_vi") @db.Text
  descriptionEn String?       @map("description_en") @db.Text
  
  // Pricing
  price         Decimal       @db.Decimal(15, 2)
  originalPrice Decimal?      @map("original_price") @db.Decimal(15, 2)
  currency      String        @default("VND")
  
  // Product info
  type          ProductType   @default(GAME_ACCOUNT)
  categoryId    String        @map("category_id")
  status        ProductStatus @default(DRAFT)
  
  // Media
  thumbnail     String?
  images        String[]
  
  // Game-specific info (JSON)
  gameInfo      Json?         @map("game_info")
  
  // Inventory
  stockCount    Int           @default(0) @map("stock_count")
  
  // SEO
  metaTitleVi   String?       @map("meta_title_vi")
  metaTitleEn   String?       @map("meta_title_en")
  metaDescVi    String?       @map("meta_desc_vi")
  metaDescEn    String?       @map("meta_desc_en")
  
  // Stats
  viewCount     Int           @default(0) @map("view_count")
  soldCount     Int           @default(0) @map("sold_count")
  
  createdAt     DateTime      @default(now()) @map("created_at")
  updatedAt     DateTime      @updatedAt @map("updated_at")
  
  category      Category      @relation(fields: [categoryId], references: [id])
  accounts      ProductAccount[]
  orderItems    OrderItem[]
  
  @@index([slugVi])
  @@index([slugEn])
  @@index([sku])
  @@index([categoryId])
  @@index([status])
  @@index([price])
  @@map("products")
}

model ProductAccount {
  id            String        @id @default(cuid())
  productId     String        @map("product_id")
  
  // ENCRYPTED fields
  username      String
  password      String
  extraInfo     String?       @map("extra_info")
  
  status        AccountStatus @default(AVAILABLE)
  
  soldAt        DateTime?     @map("sold_at")
  orderId       String?       @map("order_id")
  
  createdAt     DateTime      @default(now()) @map("created_at")
  updatedAt     DateTime      @updatedAt @map("updated_at")
  
  product       Product       @relation(fields: [productId], references: [id], onDelete: Cascade)
  order         Order?        @relation(fields: [orderId], references: [id])
  
  @@index([productId])
  @@index([status])
  @@map("product_accounts")
}
```

---

## 🛒 Orders & Payments

```prisma
model Order {
  id              String        @id @default(cuid())
  orderNumber     String        @unique @map("order_number")
  userId          String        @map("user_id")
  
  status          OrderStatus   @default(PENDING)
  
  // Pricing
  subtotal        Decimal       @db.Decimal(15, 2)
  discount        Decimal       @default(0) @db.Decimal(15, 2)
  total           Decimal       @db.Decimal(15, 2)
  currency        String        @default("VND")
  
  // Customer info (snapshot)
  customerEmail   String        @map("customer_email")
  customerName    String?       @map("customer_name")
  customerPhone   String?       @map("customer_phone")
  
  note            String?
  adminNote       String?       @map("admin_note")
  
  // Timestamps
  paidAt          DateTime?     @map("paid_at")
  completedAt     DateTime?     @map("completed_at")
  cancelledAt     DateTime?     @map("cancelled_at")
  createdAt       DateTime      @default(now()) @map("created_at")
  updatedAt       DateTime      @updatedAt @map("updated_at")
  
  user            User          @relation(fields: [userId], references: [id])
  items           OrderItem[]
  payments        Payment[]
  accounts        ProductAccount[]
  
  @@index([orderNumber])
  @@index([userId])
  @@index([status])
  @@map("orders")
}

model OrderItem {
  id          String    @id @default(cuid())
  orderId     String    @map("order_id")
  productId   String    @map("product_id")
  
  // Snapshot
  productName String    @map("product_name")
  productSku  String    @map("product_sku")
  
  quantity    Int       @default(1)
  unitPrice   Decimal   @map("unit_price") @db.Decimal(15, 2)
  totalPrice  Decimal   @map("total_price") @db.Decimal(15, 2)
  
  // Delivered data (after payment)
  deliveredData Json?   @map("delivered_data")
  
  createdAt   DateTime  @default(now()) @map("created_at")
  
  order       Order     @relation(fields: [orderId], references: [id], onDelete: Cascade)
  product     Product   @relation(fields: [productId], references: [id])
  
  @@index([orderId])
  @@index([productId])
  @@map("order_items")
}

model Payment {
  id                String          @id @default(cuid())
  orderId           String          @map("order_id")
  userId            String          @map("user_id")
  
  method            PaymentMethod
  status            PaymentStatus   @default(PENDING)
  amount            Decimal         @db.Decimal(15, 2)
  currency          String          @default("VND")
  
  // Gateway response
  gatewayTransId    String?         @map("gateway_trans_id")
  gatewayResponse   Json?           @map("gateway_response")
  
  // PayOS
  payosOrderCode    String?         @map("payos_order_code")
  payosCheckoutUrl  String?         @map("payos_checkout_url")
  
  // PayPal
  paypalOrderId     String?         @map("paypal_order_id")
  paypalPayerId     String?         @map("paypal_payer_id")
  
  paidAt            DateTime?       @map("paid_at")
  createdAt         DateTime        @default(now()) @map("created_at")
  updatedAt         DateTime        @updatedAt @map("updated_at")
  
  order             Order           @relation(fields: [orderId], references: [id])
  user              User            @relation(fields: [userId], references: [id])
  
  @@index([orderId])
  @@index([userId])
  @@index([status])
  @@index([payosOrderCode])
  @@index([paypalOrderId])
  @@map("payments")
}
```

---

## 🎮 Topup & Skins

```prisma
model GameTopupService {
  id            String    @id @default(cuid())
  slugVi        String    @unique @map("slug_vi")
  slugEn        String    @unique @map("slug_en")
  
  nameVi        String    @map("name_vi")
  nameEn        String    @map("name_en")
  gameCode      String    @map("game_code")
  image         String?
  
  // Pricing options (JSON)
  pricingOptions Json     @map("pricing_options")
  
  instructionsVi String?  @map("instructions_vi") @db.Text
  instructionsEn String?  @map("instructions_en") @db.Text
  
  isActive      Boolean   @default(true) @map("is_active")
  sortOrder     Int       @default(0) @map("sort_order")
  
  createdAt     DateTime  @default(now()) @map("created_at")
  updatedAt     DateTime  @updatedAt @map("updated_at")
  
  topupRequests TopupRequest[]
  
  @@index([slugVi])
  @@index([slugEn])
  @@index([gameCode])
  @@map("game_topup_services")
}

model TopupRequest {
  id              String        @id @default(cuid())
  requestNumber   String        @unique @map("request_number")
  userId          String        @map("user_id")
  serviceId       String        @map("service_id")
  
  // ENCRYPTED
  gameUsername    String        @map("game_username")
  gamePassword    String        @map("game_password")
  gameServer      String?       @map("game_server")
  
  topupAmount     Int           @map("topup_amount")
  price           Decimal       @db.Decimal(15, 2)
  currency        String        @default("VND")
  
  status          TopupStatus   @default(PENDING)
  
  processedBy     String?       @map("processed_by")
  processedAt     DateTime?     @map("processed_at")
  adminNote       String?       @map("admin_note")
  
  // Excel sync
  excelRowId      String?       @map("excel_row_id")
  excelSyncedAt   DateTime?     @map("excel_synced_at")
  
  createdAt       DateTime      @default(now()) @map("created_at")
  updatedAt       DateTime      @updatedAt @map("updated_at")
  
  user            User          @relation(fields: [userId], references: [id])
  service         GameTopupService @relation(fields: [serviceId], references: [id])
  
  @@index([requestNumber])
  @@index([userId])
  @@index([status])
  @@map("topup_requests")
}

model Cs2Skin {
  id              String    @id @default(cuid())
  name            String
  marketHashName  String    @map("market_hash_name")
  
  price           Decimal   @db.Decimal(15, 2)
  originalPrice   Decimal?  @map("original_price") @db.Decimal(15, 2)
  currency        String    @default("VND")
  
  weapon          String
  skinType        String    @map("skin_type")
  exterior        String
  statTrak        Boolean   @default(false) @map("stat_trak")
  float           Decimal?  @db.Decimal(10, 8)
  
  image           String?
  inspectLink     String?   @map("inspect_link")
  isAvailable     Boolean   @default(true) @map("is_available")
  
  createdAt       DateTime  @default(now()) @map("created_at")
  updatedAt       DateTime  @updatedAt @map("updated_at")
  
  tradeRequests   SkinTradeRequest[]
  
  @@index([weapon])
  @@index([skinType])
  @@index([isAvailable])
  @@map("cs2_skins")
}

model SkinTradeRequest {
  id              String            @id @default(cuid())
  requestNumber   String            @unique @map("request_number")
  userId          String            @map("user_id")
  skinId          String            @map("skin_id")
  
  // ENCRYPTED
  steamTradeLink  String            @map("steam_trade_link")
  
  price           Decimal           @db.Decimal(15, 2)
  currency        String            @default("VND")
  
  status          SkinTradeStatus   @default(PENDING)
  
  processedBy     String?           @map("processed_by")
  processedAt     DateTime?         @map("processed_at")
  adminNote       String?           @map("admin_note")
  
  // Excel sync
  excelRowId      String?           @map("excel_row_id")
  excelSyncedAt   DateTime?         @map("excel_synced_at")
  
  createdAt       DateTime          @default(now()) @map("created_at")
  updatedAt       DateTime          @updatedAt @map("updated_at")
  
  user            User              @relation(fields: [userId], references: [id])
  skin            Cs2Skin           @relation(fields: [skinId], references: [id])
  
  @@index([requestNumber])
  @@index([userId])
  @@index([status])
  @@map("skin_trade_requests")
}
```

---

## 💬 Chat & Notifications

```prisma
model ChatConversation {
  id            String    @id @default(cuid())
  userId        String    @map("user_id")
  subject       String?
  status        String    @default("OPEN")
  assignedTo    String?   @map("assigned_to")
  unreadCount   Int       @default(0) @map("unread_count")
  lastMessageAt DateTime? @map("last_message_at")
  
  createdAt     DateTime  @default(now()) @map("created_at")
  updatedAt     DateTime  @updatedAt @map("updated_at")
  
  user          User      @relation(fields: [userId], references: [id])
  messages      ChatMessage[]
  
  @@index([userId])
  @@index([status])
  @@map("chat_conversations")
}

model ChatMessage {
  id              String    @id @default(cuid())
  conversationId  String    @map("conversation_id")
  senderId        String    @map("sender_id")
  senderType      String    @map("sender_type") // USER, ADMIN, BOT
  content         String    @db.Text
  contentType     String    @default("TEXT") @map("content_type")
  attachments     Json?
  scriptId        String?   @map("script_id")
  isRead          Boolean   @default(false) @map("is_read")
  readAt          DateTime? @map("read_at")
  
  createdAt       DateTime  @default(now()) @map("created_at")
  
  conversation    ChatConversation @relation(fields: [conversationId], references: [id], onDelete: Cascade)
  script          ChatScript?      @relation(fields: [scriptId], references: [id])
  
  @@index([conversationId])
  @@index([senderId])
  @@map("chat_messages")
}

model ChatScript {
  id          String    @id @default(cuid())
  keywords    String[]
  responseVi  String    @map("response_vi") @db.Text
  responseEn  String    @map("response_en") @db.Text
  priority    Int       @default(0)
  isActive    Boolean   @default(true) @map("is_active")
  
  createdAt   DateTime  @default(now()) @map("created_at")
  updatedAt   DateTime  @updatedAt @map("updated_at")
  
  messages    ChatMessage[]
  
  @@index([isActive])
  @@map("chat_scripts")
}

model Notification {
  id          String    @id @default(cuid())
  userId      String    @map("user_id")
  titleVi     String    @map("title_vi")
  titleEn     String    @map("title_en")
  messageVi   String    @map("message_vi")
  messageEn   String    @map("message_en")
  type        String
  data        Json?
  isRead      Boolean   @default(false) @map("is_read")
  readAt      DateTime? @map("read_at")
  
  createdAt   DateTime  @default(now()) @map("created_at")
  
  user        User      @relation(fields: [userId], references: [id], onDelete: Cascade)
  
  @@index([userId])
  @@index([isRead])
  @@map("notifications")
}
```

---

## 📝 Blog & Settings

```prisma
model BlogCategory {
  id          String    @id @default(cuid())
  slugVi      String    @unique @map("slug_vi")
  slugEn      String    @unique @map("slug_en")
  nameVi      String    @map("name_vi")
  nameEn      String    @map("name_en")
  isActive    Boolean   @default(true) @map("is_active")
  sortOrder   Int       @default(0) @map("sort_order")
  
  createdAt   DateTime  @default(now()) @map("created_at")
  updatedAt   DateTime  @updatedAt @map("updated_at")
  
  posts       BlogPost[]
  
  @@index([slugVi])
  @@index([slugEn])
  @@map("blog_categories")
}

model BlogPost {
  id            String    @id @default(cuid())
  slugVi        String    @unique @map("slug_vi")
  slugEn        String    @unique @map("slug_en")
  categoryId    String    @map("category_id")
  authorId      String    @map("author_id")
  
  titleVi       String    @map("title_vi")
  titleEn       String    @map("title_en")
  excerptVi     String?   @map("excerpt_vi")
  excerptEn     String?   @map("excerpt_en")
  contentVi     String    @map("content_vi") @db.Text
  contentEn     String    @map("content_en") @db.Text
  
  thumbnail     String?
  images        String[]
  
  metaTitleVi   String?   @map("meta_title_vi")
  metaTitleEn   String?   @map("meta_title_en")
  metaDescVi    String?   @map("meta_desc_vi")
  metaDescEn    String?   @map("meta_desc_en")
  
  status        String    @default("DRAFT")
  publishedAt   DateTime? @map("published_at")
  viewCount     Int       @default(0) @map("view_count")
  
  createdAt     DateTime  @default(now()) @map("created_at")
  updatedAt     DateTime  @updatedAt @map("updated_at")
  
  category      BlogCategory @relation(fields: [categoryId], references: [id])
  
  @@index([slugVi])
  @@index([slugEn])
  @@index([status])
  @@map("blog_posts")
}

model Setting {
  id        String    @id @default(cuid())
  key       String    @unique
  value     Json
  group     String    @default("GENERAL")
  
  createdAt DateTime  @default(now()) @map("created_at")
  updatedAt DateTime  @updatedAt @map("updated_at")
  
  @@index([key])
  @@index([group])
  @@map("settings")
}
```

---

## 🔒 Security Notes

### Encrypted Fields (AES-256)

| Table | Field | Encryption |
|-------|-------|------------|
| `product_accounts` | `username` | AES-256 |
| `product_accounts` | `password` | AES-256 |
| `product_accounts` | `extra_info` | AES-256 |
| `topup_requests` | `game_username` | AES-256 |
| `topup_requests` | `game_password` | AES-256 |
| `skin_trade_requests` | `steam_trade_link` | AES-256 |

### Hashed Fields

| Table | Field | Hash |
|-------|-------|------|
| `users` | `password_hash` | bcrypt (cost 12) |

---

## 📊 Common Queries

```typescript
// Lấy products với pagination
const products = await prisma.product.findMany({
  where: { status: 'ACTIVE', categoryId },
  include: { category: true },
  skip: (page - 1) * limit,
  take: limit,
  orderBy: { createdAt: 'desc' },
});

// Lấy orders chờ giao (FIFO)
const pendingOrders = await prisma.order.findMany({
  where: { 
    status: 'PAID',
    completedAt: null,
  },
  orderBy: { paidAt: 'asc' },
  include: { items: { include: { product: true } } },
});

// Lấy available accounts
const accounts = await prisma.productAccount.findMany({
  where: { 
    productId,
    status: 'AVAILABLE',
  },
  take: quantity,
});
```

---

*Last updated: 2026-01-23*
