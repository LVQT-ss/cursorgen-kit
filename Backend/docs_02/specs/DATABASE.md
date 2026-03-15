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
DOMAIN TYPES
  └── 1:N --> Categories
  └── 1:N --> ChatConversations

USERS
  └── 1:N --> Orders
  └── 1:N --> Payments
  └── 1:N --> TopupRequests
  └── 1:N --> SkinTradeRequests
  └── 1:N --> ChatConversations
  └── 1:N --> ChatConversations (assignedChats)
  └── 1:N --> ChatConversations (resolvedChats)
  └── 1:N --> Notifications
  └── 1:N --> WalletTransactions
  └── 1:N --> WithdrawRequests
  └── 1:N --> RefundReports
  └── 1:N --> AdminActivityLogs
  └── 1:N --> BlogPosts
  └── 1:N --> ProductLikes
  └── 1:N --> ProductComments
  └── 1:N --> SystemSettings (settingUpdates)
  └── 1:N --> ServiceProjects
  └── 1:1 --> RefreshToken
  └── 1:1 --> Leaderboard

CATEGORIES
  └── N:1 --> DomainType
  └── 1:N --> Products
  └── 1:N --> GameTopupServices
  └── 1:N --> Cs2Skins
  └── 1:N --> ChatConversations
  └── Self-reference (parent/children) for hierarchy

PRODUCTS
  └── N:1 --> Category
  └── 1:N --> ProductAccounts (inventory)
  └── 1:N --> OrderItems
  └── 1:N --> ChatConversations
  └── 1:N --> ProductLikes
  └── 1:N --> ProductComments
  └── Self-reference (parent/children) for variants

ORDERS
  └── N:1 --> User
  └── 1:N --> OrderItems
  └── 1:N --> Payments
  └── 1:N --> ProductAccounts (delivered)
  └── 1:N --> RefundReports
  └── 1:N --> ChatConversations

SERVICE PROJECTS
  └── N:1 --> User
  └── 1:N --> ServiceProjectMessages
  └── 1:N --> Payments
```

---

## 📋 Enums

```prisma
enum UserRole {
  CUSTOMER
  STAFF
  ADMIN
  SUPER_ADMIN
}

enum UserStatus {
  ACTIVE
  INACTIVE
  BANNED
}

enum OrderStatus {
  PENDING
  PAID
  PROCESSING
  COMPLETED
  CANCELLED
  REFUNDED
}

enum PaymentMethod {
  PAYOS
  PAYPAL
  BANK_TRANSFER
  WALLET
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
  AVAILABLE
  RESERVED
  SOLD
}

enum TopupStatus {
  PENDING
  PROCESSING
  COMPLETED
  FAILED
}

enum SkinTradeStatus {
  PENDING
  PAID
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

enum ServiceProjectStatus {
  PENDING
  QUOTED
  DEPOSIT_PAID
  IN_PROGRESS
  MILESTONE_REVIEW
  REVIEW
  REVISION
  FINAL_PAYMENT
  COMPLETED
  CANCELLED
}

enum ServiceProjectTier {
  BASIC
  STANDARD
  PREMIUM
  CUSTOM
}

enum ServiceInputType {
  CREDENTIALS   // User + Pass (Game, AI Upgrade, Boosting)
  LINK_ONLY     // URL + Note (Facebook, TikTok)
  UID_ONLY      // UID (Game Topup traditional)
  OTHER         // Custom
}

enum Language {
  VI
  EN
}

enum RefundReason {
  ACCOUNT_INVALID
  ACCOUNT_BANNED
  WRONG_PRODUCT
  DUPLICATE_DELIVERY
  OTHER
}

enum RefundReportStatus {
  PENDING
  APPROVED
  REJECTED
  COMPLETED
}

enum AdminAction {
  CREATE
  UPDATE
  DELETE
  READ
  EXPORT
  BULK_UPDATE
}

enum ResourceType {
  USER
  PRODUCT
  ORDER
  PAYMENT
  CATEGORY
  BLOG_POST
  SETTING
  WITHDRAW_REQUEST
  REFUND_REPORT
  TOPUP_REQUEST
  SKIN_TRADE_REQUEST
  SERVICE_PROJECT
}
```

---

## 🏷 Domain Types

```prisma
model DomainType {
  id          String  @id @default(cuid())
  code        String  @unique
  slugVi      String  @unique @map("slug_vi")
  slugEn      String  @unique @map("slug_en")
  nameVi      String  @map("name_vi")
  nameEn      String  @map("name_en")
  description String?
  icon        String?
  sortOrder   Int     @default(0) @map("sort_order")
  isActive    Boolean @default(true) @map("is_active")

  createdAt DateTime @default(now()) @map("created_at")
  updatedAt DateTime @updatedAt @map("updated_at")

  // Relations
  categories        Category[]
  chatConversations ChatConversation[]

  @@index([code])
  @@index([isActive])
  @@map("domain_types")
}
```

---

## 👤 Users & Auth

```prisma
model User {
  id           String     @id @default(cuid())
  email        String     @unique
  passwordHash String?    @map("password_hash")
  fullName     String?    @map("full_name")
  phone        String?
  avatar       String?
  role         UserRole   @default(CUSTOMER)
  status       UserStatus @default(ACTIVE)
  permissions  String[]   @default([]) @map("permissions")

  // OAuth
  googleId String? @unique @map("google_id")
  provider String  @default("LOCAL")

  // Wallet
  walletBalance Decimal @default(0) @map("wallet_balance") @db.Decimal(15, 2)

  // Preferences
  preferredLanguage Language @default(VI) @map("preferred_language")

  // Timestamps
  lastLoginAt DateTime? @map("last_login_at")
  createdAt   DateTime  @default(now()) @map("created_at")
  updatedAt   DateTime  @updatedAt @map("updated_at")

  // Relations
  orders             Order[]
  payments           Payment[]
  topupRequests      TopupRequest[]
  skinTradeRequests  SkinTradeRequest[]
  chatConversations  ChatConversation[]
  assignedChats      ChatConversation[]  @relation("AssignedChats")
  resolvedChats      ChatConversation[]  @relation("ResolvedChats")
  notifications      Notification[]
  refreshTokens      RefreshToken[]
  walletTransactions WalletTransaction[]
  withdrawRequests   WithdrawRequest[]
  refundReports      RefundReport[]
  leaderboard        Leaderboard?
  adminActivityLogs  AdminActivityLog[]
  blogPosts          BlogPost[]
  productLikes       ProductLike[]
  productComments    ProductComment[]
  settingUpdates     SystemSetting[]     @relation("SettingUpdates")
  serviceProjects    ServiceProject[]

  @@index([email])
  @@index([status])
  @@index([googleId])
  @@map("users")
}

model RefreshToken {
  id        String   @id @default(cuid())
  token     String   @unique
  userId    String   @unique @map("user_id")
  expiresAt DateTime @map("expires_at")
  createdAt DateTime @default(now()) @map("created_at")

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([token])
  @@index([userId])
  @@map("refresh_tokens")
}
```

---

## 🏆 Leaderboard

```prisma
model Leaderboard {
  id     String @id @default(cuid())
  userId String @unique @map("user_id")

  // Raw data từ transactions
  walletBalance   Decimal @map("wallet_balance") @db.Decimal(15, 2)
  totalOrders     Int     @default(0) @map("total_orders")
  totalSpent      Decimal @default(0) @map("total_spent") @db.Decimal(15, 2)
  totalTopups     Int     @default(0) @map("total_topups")
  totalSkinTrades Int     @default(0) @map("total_skin_trades")

  // Computed rankings (update bởi cron job)
  walletRank   Int? @map("wallet_rank")
  spendingRank Int? @map("spending_rank")
  purchaseRank Int? @map("purchase_rank")

  // Timestamps
  lastUpdated DateTime @default(now()) @map("last_updated")
  createdAt   DateTime @default(now()) @map("created_at")
  updatedAt   DateTime @updatedAt @map("updated_at")

  // Relations
  user User @relation(fields: [userId], references: [id])

  @@index([userId])
  @@index([walletRank])
  @@index([spendingRank])
  @@index([purchaseRank])
  @@map("leaderboards")
}
```

---

## 📦 Products & Categories

```prisma
model Category {
  id String @id @default(cuid())

  // Domain Type - top level categorization
  domainTypeId String? @map("domain_type_id")

  // SEO: Slug riêng cho mỗi ngôn ngữ
  slugVi String @unique @map("slug_vi")
  slugEn String @unique @map("slug_en")

  nameVi        String  @map("name_vi")
  nameEn        String  @map("name_en")
  descriptionVi String? @map("description_vi")
  descriptionEn String? @map("description_en")
  image         String?
  parentId      String? @map("parent_id")
  sortOrder     Int     @default(0) @map("sort_order")
  isActive      Boolean @default(true) @map("is_active")

  createdAt DateTime @default(now()) @map("created_at")
  updatedAt DateTime @updatedAt @map("updated_at")

  // Relations
  domainType        DomainType?        @relation(fields: [domainTypeId], references: [id])
  parent            Category?          @relation("CategoryHierarchy", fields: [parentId], references: [id])
  children          Category[]         @relation("CategoryHierarchy")
  products          Product[]
  services          GameTopupService[]
  skins             Cs2Skin[]
  chatConversations ChatConversation[]

  @@index([domainTypeId])
  @@index([slugVi])
  @@index([slugEn])
  @@index([parentId])
  @@map("categories")
}

model Product {
  id  String @id @default(cuid())
  sku String @unique

  // SEO: Slug riêng cho mỗi ngôn ngữ
  slugVi String @unique @map("slug_vi")
  slugEn String @unique @map("slug_en")

  // Multilingual
  nameVi        String  @map("name_vi")
  nameEn        String  @map("name_en")
  descriptionVi String? @map("description_vi") @db.Text
  descriptionEn String? @map("description_en") @db.Text

  // Pricing
  price         Decimal  @db.Decimal(15, 2)
  originalPrice Decimal? @map("original_price") @db.Decimal(15, 2)
  currency      String   @default("VND")

  // Product info
  type       ProductType   @default(GAME_ACCOUNT)
  categoryId String        @map("category_id")
  status     ProductStatus @default(DRAFT)

  // Media
  thumbnail String?
  images    String[]

  // Game-specific info (JSON)
  gameInfo Json? @map("game_info")

  // Inventory
  stockCount Int @default(0) @map("stock_count")

  // SEO
  metaTitleVi String? @map("meta_title_vi")
  metaTitleEn String? @map("meta_title_en")
  metaDescVi  String? @map("meta_desc_vi")
  metaDescEn  String? @map("meta_desc_en")

  // Product Plans & Variants
  planType   String?  @map("plan_type")
  planNameVi String?  @map("plan_name_vi")
  planNameEn String?  @map("plan_name_en")
  planPrice  Decimal? @map("plan_price") @db.Decimal(15, 2)

  // Parent product for variants (self-relation)
  parentProductId String? @map("parent_product_id")

  // Stats
  viewCount Int @default(0) @map("view_count")
  soldCount Int @default(0) @map("sold_count")
  likeCount Int @default(0) @map("like_count")

  createdAt DateTime @default(now()) @map("created_at")
  updatedAt DateTime @updatedAt @map("updated_at")

  category          Category           @relation(fields: [categoryId], references: [id])
  parent            Product?           @relation("ProductVariants", fields: [parentProductId], references: [id])
  children          Product[]          @relation("ProductVariants")
  accounts          ProductAccount[]
  orderItems        OrderItem[]
  chatConversations ChatConversation[]
  likes             ProductLike[]
  comments          ProductComment[]

  @@index([slugVi])
  @@index([slugEn])
  @@index([sku])
  @@index([categoryId])
  @@index([status])
  @@index([price])
  @@index([parentProductId])
  @@map("products")
}

model ProductAccount {
  id        String @id @default(cuid())
  productId String @map("product_id")

  // ENCRYPTED fields
  username  String
  password  String
  extraInfo String? @map("extra_info")

  status AccountStatus @default(AVAILABLE)

  soldAt  DateTime? @map("sold_at")
  orderId String?   @map("order_id")

  createdAt DateTime @default(now()) @map("created_at")
  updatedAt DateTime @updatedAt @map("updated_at")

  product Product @relation(fields: [productId], references: [id], onDelete: Cascade)
  order   Order?  @relation(fields: [orderId], references: [id])

  @@index([productId])
  @@index([status])
  @@map("product_accounts")
}
```

---

## 🛒 Orders & Payments

```prisma
model Order {
  id          String @id @default(cuid())
  orderNumber String @unique @map("order_number")
  userId      String @map("user_id")

  status OrderStatus @default(PENDING)

  // Pricing
  subtotal Decimal @db.Decimal(15, 2)
  discount Decimal @default(0) @db.Decimal(15, 2)
  total    Decimal @db.Decimal(15, 2)
  currency String  @default("VND")

  // Customer info (snapshot)
  customerEmail String  @map("customer_email")
  customerName  String? @map("customer_name")
  customerPhone String? @map("customer_phone")

  note      String?
  adminNote String? @map("admin_note")

  // Timestamps
  paidAt      DateTime? @map("paid_at")
  completedAt DateTime? @map("completed_at")
  cancelledAt DateTime? @map("cancelled_at")
  createdAt   DateTime  @default(now()) @map("created_at")
  updatedAt   DateTime  @updatedAt @map("updated_at")

  user              User               @relation(fields: [userId], references: [id])
  items             OrderItem[]
  payments          Payment[]
  accounts          ProductAccount[]
  refundReports     RefundReport[]
  chatConversations ChatConversation[]

  @@index([orderNumber])
  @@index([userId])
  @@index([status])
  @@map("orders")
}

model OrderItem {
  id        String @id @default(cuid())
  orderId   String @map("order_id")
  productId String @map("product_id")

  // Snapshot
  productName String @map("product_name")
  productSku  String @map("product_sku")

  quantity   Int     @default(1)
  unitPrice  Decimal @map("unit_price") @db.Decimal(15, 2)
  totalPrice Decimal @map("total_price") @db.Decimal(15, 2)

  // Delivered data (after payment)
  deliveredData Json? @map("delivered_data")

  createdAt DateTime @default(now()) @map("created_at")

  order   Order   @relation(fields: [orderId], references: [id], onDelete: Cascade)
  product Product @relation(fields: [productId], references: [id])

  @@index([orderId])
  @@index([productId])
  @@map("order_items")
}

model Payment {
  id      String  @id @default(cuid())
  orderId String? @map("order_id")
  userId  String  @map("user_id")

  method   PaymentMethod
  status   PaymentStatus @default(PENDING)
  amount   Decimal       @db.Decimal(15, 2)
  currency String        @default("VND")

  // Gateway response
  gatewayTransId  String? @map("gateway_trans_id")
  gatewayResponse Json?   @map("gateway_response")

  // PayOS
  payosOrderCode   String? @map("payos_order_code")
  payosCheckoutUrl String? @map("payos_checkout_url")

  // PayPal
  paypalOrderId String? @map("paypal_order_id")
  paypalPayerId String? @map("paypal_payer_id")

  paidAt    DateTime? @map("paid_at")
  createdAt DateTime  @default(now()) @map("created_at")
  updatedAt DateTime  @updatedAt @map("updated_at")

  // Service Project payment
  serviceProjectId String? @map("service_project_id")

  order              Order?              @relation(fields: [orderId], references: [id])
  user               User                @relation(fields: [userId], references: [id])
  serviceProject     ServiceProject?     @relation("ServiceProjectPayments", fields: [serviceProjectId], references: [id])
  refundReports      RefundReport[]
  walletTransactions WalletTransaction[]

  @@index([orderId])
  @@index([userId])
  @@index([status])
  @@index([payosOrderCode])
  @@index([paypalOrderId])
  @@index([serviceProjectId])
  @@map("payments")
}

model RefundReport {
  id           String @id @default(cuid())
  reportNumber String @unique @map("report_number")

  // Reference
  orderId   String @map("order_id")
  paymentId String @map("payment_id")
  userId    String @map("user_id")

  // Report details
  reason       RefundReason
  description  String
  evidenceUrls String[]     @map("evidence_urls")

  // Status
  status RefundReportStatus @default(PENDING)

  // Staff review (deadline 3 ngày)
  reviewedBy String?   @map("reviewed_by")
  reviewedAt DateTime? @map("reviewed_at")
  adminNote  String?   @map("admin_note")

  // Refund amount (có thể partial)
  refundAmount Decimal   @map("refund_amount") @db.Decimal(15, 2)
  refundedAt   DateTime? @map("refunded_at")

  // Timestamps
  createdAt DateTime @default(now()) @map("created_at")
  updatedAt DateTime @updatedAt @map("updated_at")

  // Relations
  order   Order   @relation(fields: [orderId], references: [id])
  payment Payment @relation(fields: [paymentId], references: [id])
  user    User    @relation(fields: [userId], references: [id])

  @@index([reportNumber])
  @@index([userId])
  @@index([status])
  @@index([createdAt])
  @@map("refund_reports")
}

model DeliveryLog {
  id String @id @default(cuid())

  // Reference
  orderId        String? @map("order_id")
  topupRequestId String? @map("topup_request_id")
  skinRequestId  String? @map("skin_request_id")
  paymentId      String  @map("payment_id")

  // Delivery info
  deliveredAt  DateTime @map("delivered_at")
  deliveryType String   @map("delivery_type")

  // User evidence (for dispute)
  userIp    String @map("user_ip")
  userAgent String @map("user_agent")

  // PayPal fulfillment
  paypalShipped    Boolean   @default(false) @map("paypal_shipped")
  paypalShippedAt  DateTime? @map("paypal_shipped_at")
  paypalTrackingId String?   @map("paypal_tracking_id")

  // TOS acceptance
  tosAccepted   Boolean   @default(false) @map("tos_accepted")
  tosAcceptedAt DateTime? @map("tos_accepted_at")

  createdAt DateTime @default(now()) @map("created_at")

  @@index([orderId])
  @@index([paymentId])
  @@index([deliveredAt])
  @@map("delivery_logs")
}
```

---

## 🎮 Topup & Skins

```prisma
model GameTopupService {
  id     String @id @default(cuid())
  slugVi String @unique @map("slug_vi")
  slugEn String @unique @map("slug_en")

  nameVi   String  @map("name_vi")
  nameEn   String  @map("name_en")
  gameCode String  @map("game_code")
  image    String?

  // Category link
  categoryId String? @map("category_id")

  inputType ServiceInputType @default(UID_ONLY) @map("input_type")

  // Pricing options (JSON)
  pricingOptions Json @map("pricing_options")

  instructionsVi String? @map("instructions_vi") @db.Text
  instructionsEn String? @map("instructions_en") @db.Text

  isActive  Boolean @default(true) @map("is_active")
  sortOrder Int     @default(0) @map("sort_order")

  createdAt DateTime @default(now()) @map("created_at")
  updatedAt DateTime @updatedAt @map("updated_at")

  // Relations
  category      Category?      @relation(fields: [categoryId], references: [id])
  topupRequests TopupRequest[]

  @@index([categoryId])
  @@index([slugVi])
  @@index([slugEn])
  @@index([gameCode])
  @@map("game_topup_services")
}

model TopupRequest {
  id            String @id @default(cuid())
  requestNumber String @unique @map("request_number")
  userId        String @map("user_id")
  serviceId     String @map("service_id")

  // ENCRYPTED CREDENTIALS (for CREDENTIALS type)
  gameUsername String? @map("game_username")
  gamePassword String? @map("game_password")
  gameServer   String? @map("game_server")

  // OTHER INPUTS (for LINK_ONLY / UID_ONLY)
  facebookLink String? @map("facebook_link")
  userNote     String? @map("user_note")
  targetUid    String? @map("target_uid")

  topupAmount Int     @map("topup_amount")
  price       Decimal @db.Decimal(15, 2)
  currency    String  @default("VND")

  status TopupStatus @default(PENDING)

  processedBy String?   @map("processed_by")
  processedAt DateTime? @map("processed_at")
  adminNote   String?   @map("admin_note")

  // Excel sync
  excelRowId    String?   @map("excel_row_id")
  excelSyncedAt DateTime? @map("excel_synced_at")

  createdAt DateTime @default(now()) @map("created_at")
  updatedAt DateTime @updatedAt @map("updated_at")

  user    User             @relation(fields: [userId], references: [id])
  service GameTopupService @relation(fields: [serviceId], references: [id])

  @@index([requestNumber])
  @@index([userId])
  @@index([status])
  @@map("topup_requests")
}

model Cs2Skin {
  id             String @id @default(cuid())
  name           String
  marketHashName String @unique @map("market_hash_name")

  // Admin selling price
  price         Decimal  @db.Decimal(15, 2)
  originalPrice Decimal? @map("original_price") @db.Decimal(15, 2)
  currency      String   @default("VND")

  // Market reference prices (from Skinport API)
  marketPriceUsd Decimal? @map("market_price_usd") @db.Decimal(15, 2)
  marketPriceVnd Decimal? @map("market_price_vnd") @db.Decimal(15, 2)

  // Category link
  categoryId String? @map("category_id")

  weapon      String
  skinType    String   @map("skin_type")
  exterior    String
  rarity      String   @default("Mil-Spec")
  rarityColor String?  @map("rarity_color")
  statTrak    Boolean  @default(false) @map("stat_trak")
  float       Decimal? @db.Decimal(10, 8)

  description String? @db.Text
  collection  String?

  image           String?
  inspectLink     String? @map("inspect_link")
  isAvailable     Boolean @default(true) @map("is_available")
  priceOverridden Boolean @default(false) @map("price_overridden")

  createdAt DateTime @default(now()) @map("created_at")
  updatedAt DateTime @updatedAt @map("updated_at")

  // Relations
  category      Category?          @relation(fields: [categoryId], references: [id])
  tradeRequests SkinTradeRequest[]

  @@index([categoryId])
  @@index([weapon])
  @@index([skinType])
  @@index([rarity])
  @@index([isAvailable])
  @@index([marketHashName])
  @@map("cs2_skins")
}

model SkinTradeRequest {
  id            String @id @default(cuid())
  requestNumber String @unique @map("request_number")
  userId        String @map("user_id")
  skinId        String @map("skin_id")

  // ENCRYPTED
  steamTradeLink String @map("steam_trade_link")

  price    Decimal @db.Decimal(15, 2)
  currency String  @default("VND")

  status SkinTradeStatus @default(PENDING)

  processedBy String?   @map("processed_by")
  processedAt DateTime? @map("processed_at")
  adminNote   String?   @map("admin_note")

  // Excel sync
  excelRowId    String?   @map("excel_row_id")
  excelSyncedAt DateTime? @map("excel_synced_at")

  createdAt DateTime @default(now()) @map("created_at")
  updatedAt DateTime @updatedAt @map("updated_at")

  user User    @relation(fields: [userId], references: [id])
  skin Cs2Skin @relation(fields: [skinId], references: [id])

  @@index([requestNumber])
  @@index([userId])
  @@index([status])
  @@map("skin_trade_requests")
}
```

---

## 💰 Wallet System

```prisma
model WalletTransaction {
  id     String @id @default(cuid())
  userId String @map("user_id")

  type          WalletTransactionType
  amount        Decimal               @db.Decimal(15, 2)
  balanceBefore Decimal               @map("balance_before") @db.Decimal(15, 2)
  balanceAfter  Decimal               @map("balance_after") @db.Decimal(15, 2)

  // Reference
  orderId    String? @map("order_id")
  withdrawId String? @map("withdraw_id")
  paymentId  String? @map("payment_id")

  note      String?
  createdAt DateTime @default(now()) @map("created_at")

  user    User     @relation(fields: [userId], references: [id])
  payment Payment? @relation(fields: [paymentId], references: [id])

  @@index([userId])
  @@index([type])
  @@map("wallet_transactions")
}

model WithdrawRequest {
  id            String @id @default(cuid())
  requestNumber String @unique @map("request_number")
  userId        String @map("user_id")

  // Amount (chỉ được rút 50% số dư)
  amount Decimal @db.Decimal(15, 2)

  // Bank info
  bankName    String @map("bank_name")
  bankAccount String @map("bank_account")
  bankHolder  String @map("bank_holder")

  status WithdrawStatus @default(PENDING)

  // Admin processing
  processedBy String?   @map("processed_by")
  processedAt DateTime? @map("processed_at")
  adminNote   String?   @map("admin_note")

  createdAt DateTime @default(now()) @map("created_at")
  updatedAt DateTime @updatedAt @map("updated_at")

  user User @relation(fields: [userId], references: [id])

  @@index([requestNumber])
  @@index([userId])
  @@index([status])
  @@map("withdraw_requests")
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
  assignedToId  String?   @map("assigned_to_id")
  unreadCount   Int       @default(0) @map("unread_count")
  lastMessageAt DateTime? @map("last_message_at")

  // Context Fields
  type String @default("GENERAL")

  domainTypeId String? @map("domain_type_id")
  categoryId   String? @map("category_id")
  productId    String? @map("product_id")
  orderId      String? @map("order_id")

  contextData Json? @map("context_data")

  // Resolution tracking
  resolvedAt   DateTime? @map("resolved_at")
  resolvedById String?   @map("resolved_by_id")

  createdAt DateTime @default(now()) @map("created_at")
  updatedAt DateTime @updatedAt @map("updated_at")

  user       User        @relation(fields: [userId], references: [id])
  domainType DomainType? @relation(fields: [domainTypeId], references: [id])
  category   Category?   @relation(fields: [categoryId], references: [id])
  product    Product?    @relation(fields: [productId], references: [id])
  order      Order?      @relation(fields: [orderId], references: [id])
  assignedTo User?       @relation("AssignedChats", fields: [assignedToId], references: [id])
  resolvedBy User?       @relation("ResolvedChats", fields: [resolvedById], references: [id])

  messages ChatMessage[]

  @@index([userId])
  @@index([status])
  @@index([type])
  @@index([domainTypeId])
  @@index([categoryId])
  @@index([assignedToId])
  @@map("chat_conversations")
}

model ChatMessage {
  id             String    @id @default(cuid())
  conversationId String    @map("conversation_id")
  senderId       String    @map("sender_id")
  senderType     String    @map("sender_type")
  content        String    @db.Text
  contentType    String    @default("TEXT") @map("content_type")
  attachments    Json?
  scriptId       String?   @map("script_id")
  isRead         Boolean   @default(false) @map("is_read")
  readAt         DateTime? @map("read_at")

  // Message status
  status String @default("SENT")

  createdAt DateTime @default(now()) @map("created_at")

  conversation ChatConversation @relation(fields: [conversationId], references: [id], onDelete: Cascade)
  script       ChatScript?      @relation(fields: [scriptId], references: [id])

  @@index([conversationId])
  @@index([senderId])
  @@index([status])
  @@map("chat_messages")
}

model ChatScript {
  id         String   @id @default(cuid())
  keywords   String[]
  responseVi String   @map("response_vi") @db.Text
  responseEn String   @map("response_en") @db.Text
  priority   Int      @default(0)
  isActive   Boolean  @default(true) @map("is_active")

  createdAt DateTime @default(now()) @map("created_at")
  updatedAt DateTime @updatedAt @map("updated_at")

  messages ChatMessage[]

  @@index([isActive])
  @@map("chat_scripts")
}

model ChatQuickReply {
  id        String  @id @default(cuid())
  title     String
  content   String  @db.Text
  category  String  @default("GENERAL")
  shortcut  String?
  isActive  Boolean @default(true) @map("is_active")
  sortOrder Int     @default(0) @map("sort_order")

  createdAt DateTime @default(now()) @map("created_at")
  updatedAt DateTime @updatedAt @map("updated_at")

  @@index([category])
  @@index([isActive])
  @@map("chat_quick_replies")
}

model Notification {
  id        String    @id @default(cuid())
  userId    String    @map("user_id")
  titleVi   String    @map("title_vi")
  titleEn   String    @map("title_en")
  messageVi String    @map("message_vi")
  messageEn String    @map("message_en")
  type      String
  data      Json?
  isRead    Boolean   @default(false) @map("is_read")
  readAt    DateTime? @map("read_at")

  createdAt DateTime @default(now()) @map("created_at")

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([userId])
  @@index([isRead])
  @@map("notifications")
}
```

---

## 📝 Blog & Content

```prisma
model BlogCategory {
  id        String  @id @default(cuid())
  slugVi    String  @unique @map("slug_vi")
  slugEn    String  @unique @map("slug_en")
  nameVi    String  @map("name_vi")
  nameEn    String  @map("name_en")
  isActive  Boolean @default(true) @map("is_active")
  sortOrder Int     @default(0) @map("sort_order")

  createdAt DateTime @default(now()) @map("created_at")
  updatedAt DateTime @updatedAt @map("updated_at")

  posts BlogPost[]

  @@index([slugVi])
  @@index([slugEn])
  @@map("blog_categories")
}

model BlogPost {
  id         String @id @default(cuid())
  slugVi     String @unique @map("slug_vi")
  slugEn     String @unique @map("slug_en")
  categoryId String @map("category_id")
  authorId   String @map("author_id")

  titleVi   String  @map("title_vi")
  titleEn   String  @map("title_en")
  excerptVi String? @map("excerpt_vi")
  excerptEn String? @map("excerpt_en")
  contentVi String  @map("content_vi") @db.Text
  contentEn String  @map("content_en") @db.Text

  thumbnail String?
  images    String[]

  metaTitleVi String? @map("meta_title_vi")
  metaTitleEn String? @map("meta_title_en")
  metaDescVi  String? @map("meta_desc_vi")
  metaDescEn  String? @map("meta_desc_en")

  status      String    @default("DRAFT")
  publishedAt DateTime? @map("published_at")
  viewCount   Int       @default(0) @map("view_count")

  createdAt DateTime @default(now()) @map("created_at")
  updatedAt DateTime @updatedAt @map("updated_at")

  category BlogCategory @relation(fields: [categoryId], references: [id])
  author   User         @relation(fields: [authorId], references: [id])

  @@index([slugVi])
  @@index([slugEn])
  @@index([status])
  @@map("blog_posts")
}
```

---

## 👍 Product Reactions (Likes & Comments)

```prisma
model ProductLike {
  id        String @id @default(cuid())
  userId    String @map("user_id")
  productId String @map("product_id")

  createdAt DateTime @default(now()) @map("created_at")

  user    User    @relation(fields: [userId], references: [id], onDelete: Cascade)
  product Product @relation(fields: [productId], references: [id], onDelete: Cascade)

  @@unique([userId, productId])
  @@index([productId])
  @@index([userId])
  @@map("product_likes")
}

model ProductComment {
  id        String @id @default(cuid())
  userId    String @map("user_id")
  productId String @map("product_id")
  content   String @db.Text
  rating    Int?

  // Moderation
  isApproved Boolean @default(true) @map("is_approved")

  // Parent comment for replies (optional)
  parentId String? @map("parent_id")

  createdAt DateTime @default(now()) @map("created_at")
  updatedAt DateTime @updatedAt @map("updated_at")

  user    User             @relation(fields: [userId], references: [id], onDelete: Cascade)
  product Product          @relation(fields: [productId], references: [id], onDelete: Cascade)
  parent  ProductComment?  @relation("CommentReplies", fields: [parentId], references: [id])
  replies ProductComment[] @relation("CommentReplies")

  @@index([productId])
  @@index([userId])
  @@index([parentId])
  @@index([isApproved])
  @@map("product_comments")
}
```

---

## ⚙️ Settings & Admin

```prisma
model Setting {
  id    String @id @default(cuid())
  key   String @unique
  value Json
  group String @default("GENERAL")

  createdAt DateTime @default(now()) @map("created_at")
  updatedAt DateTime @updatedAt @map("updated_at")

  @@index([key])
  @@index([group])
  @@map("settings")
}

model SystemSetting {
  id          String  @id @default(cuid())
  key         String  @unique
  value       String  @db.Text
  type        String  @default("STRING")
  category    String  @default("GENERAL")
  description String? @db.Text

  isPublic Boolean @default(false) @map("is_public")

  createdAt   DateTime @default(now()) @map("created_at")
  updatedAt   DateTime @updatedAt @map("updated_at")
  updatedById String?  @map("updated_by_id")

  updatedBy User? @relation("SettingUpdates", fields: [updatedById], references: [id])

  @@index([category])
  @@index([isPublic])
  @@map("system_settings")
}

model AdminActivityLog {
  id String @id @default(cuid())

  // Who performed the action
  adminId String @map("admin_id")
  admin   User   @relation(fields: [adminId], references: [id], onDelete: Cascade)

  // What action was performed
  action       AdminAction
  resourceType ResourceType @map("resource_type")
  resourceId   String       @map("resource_id")

  // Data changes
  oldValues Json? @map("old_values")
  newValues Json? @map("new_values")

  // Context
  ipAddress String  @map("ip_address")
  userAgent String? @map("user_agent")
  details   Json?

  // Metadata
  timestamp DateTime @default(now())
  createdAt DateTime @default(now()) @map("created_at")

  @@index([adminId])
  @@index([resourceType])
  @@index([action])
  @@index([timestamp])
  @@map("admin_activity_logs")
}

model ExcelSyncLog {
  id String @id @default(cuid())

  // Sync info
  syncType     String  @map("sync_type")
  direction    String
  status       String
  errorMessage String? @map("error_message")

  // Data
  recordCount Int      @default(0) @map("record_count")
  requestIds  String[] @map("request_ids")

  // Excel info
  spreadsheetId String @map("spreadsheet_id")
  sheetName     String @map("sheet_name")

  createdAt DateTime @default(now()) @map("created_at")

  @@index([syncType])
  @@index([status])
  @@index([createdAt])
  @@map("excel_sync_logs")
}
```

---

## 🛠 Service Projects

```prisma
model ServiceProject {
  id            String @id @default(cuid())
  projectNumber String @unique @map("project_number")
  userId        String @map("user_id")
  serviceType   String @map("service_type")

  // Tier & Pricing
  tier            ServiceProjectTier @default(BASIC)
  tierLabel       String?            @map("tier_label")
  quotedPrice     Decimal            @map("quoted_price") @db.Decimal(15, 2)
  currency        String             @default("VND")
  depositPercent  Int                @map("deposit_percent")
  depositAmount   Decimal            @map("deposit_amount") @db.Decimal(15, 2)
  milestoneAmount Decimal?           @map("milestone_amount") @db.Decimal(15, 2)
  finalAmount     Decimal            @map("final_amount") @db.Decimal(15, 2)

  // Payment tracking
  depositPaidAt   DateTime? @map("deposit_paid_at")
  milestonePaidAt DateTime? @map("milestone_paid_at")
  finalPaidAt     DateTime? @map("final_paid_at")

  // Requirement (flexible JSON per service type)
  requirements Json

  // Status
  status ServiceProjectStatus @default(PENDING)

  // Progress
  progressPercent Int     @default(0) @map("progress_percent")
  progressNote    String? @map("progress_note") @db.Text

  // Timeline
  estimatedDays     Int?      @map("estimated_days")
  estimatedDelivery DateTime? @map("estimated_delivery")
  startedAt         DateTime? @map("started_at")
  actualDelivery    DateTime? @map("actual_delivery")

  // Revision tracking
  revisionCount    Int @default(0) @map("revision_count")
  maxFreeRevisions Int @default(3) @map("max_free_revisions")

  // Delivery
  deliveryUrl   String? @map("delivery_url") @db.Text
  deliveryFiles Json?   @map("delivery_files")
  deliveryNote  String? @map("delivery_note") @db.Text

  // Admin management
  assignedTo String? @map("assigned_to")
  adminNote  String? @map("admin_note") @db.Text

  // Customer feedback
  customerRating  Int?    @map("customer_rating")
  customerReview  String? @map("customer_review") @db.Text

  // Cancellation
  cancelledAt  DateTime? @map("cancelled_at")
  cancelReason String?   @map("cancel_reason") @db.Text
  refundAmount Decimal?  @map("refund_amount") @db.Decimal(15, 2)

  // Slot management
  priority Int @default(0)

  createdAt DateTime @default(now()) @map("created_at")
  updatedAt DateTime @updatedAt @map("updated_at")

  // Relations
  user     User @relation(fields: [userId], references: [id])
  messages ServiceProjectMessage[]
  payments Payment[]        @relation("ServiceProjectPayments")

  @@index([projectNumber])
  @@index([userId])
  @@index([serviceType])
  @@index([status])
  @@index([assignedTo])
  @@index([createdAt])
  @@map("service_projects")
}

model ServiceProjectMessage {
  id         String @id @default(cuid())
  projectId  String @map("project_id")
  senderId   String @map("sender_id")
  senderType String @map("sender_type")

  content     String  @db.Text
  contentType String  @default("TEXT") @map("content_type")
  attachments Json?

  // For status update messages
  statusFrom String? @map("status_from")
  statusTo   String? @map("status_to")

  isRead Boolean   @default(false) @map("is_read")
  readAt DateTime? @map("read_at")

  createdAt DateTime @default(now()) @map("created_at")

  project ServiceProject @relation(fields: [projectId], references: [id], onDelete: Cascade)

  @@index([projectId])
  @@index([senderId])
  @@index([createdAt])
  @@map("service_project_messages")
}
```

---

## 🎁 Deposit Promotions

```prisma
model DepositPromotion {
  id String @id @default(cuid())

  // Promotion details
  nameVi          String  @map("name_vi")
  nameEn          String  @map("name_en")
  descriptionVi   String? @map("description_vi") @db.Text
  descriptionEn   String? @map("description_en") @db.Text
  discountPercent Decimal @map("discount_percent") @db.Decimal(5, 2)

  // Conditions
  minAmount Decimal? @map("min_amount") @db.Decimal(15, 2)
  maxBonus  Decimal? @map("max_bonus") @db.Decimal(15, 2)

  // Validity period
  startDate DateTime  @map("start_date")
  endDate   DateTime? @map("end_date")

  // Status
  isActive Boolean @default(true) @map("is_active")

  // Metadata
  createdBy String @map("created_by")

  createdAt DateTime @default(now()) @map("created_at")
  updatedAt DateTime @updatedAt @map("updated_at")

  @@index([isActive])
  @@index([startDate])
  @@index([endDate])
  @@map("deposit_promotions")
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

*Last updated: 2026-03-15*
