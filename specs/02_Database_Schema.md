# 02. Database Schema - DailyAcc247

> **Mục đích**: Mô tả chi tiết cấu trúc dữ liệu, quan hệ giữa các bảng và các ràng buộc.

---

## 🗄 Database Overview

**Database**: PostgreSQL 16.x
**ORM**: Prisma 5.x
**Naming Convention**: snake_case cho tables và columns

### Danh sách Entities chính

| Entity | Mô tả |
|--------|-------|
| `users` | Người dùng (customer + admin) |
| `domain_types` | Loại domain (Account, Service, Skin) |
| `categories` | Danh mục sản phẩm |
| `products` | Sản phẩm (tài khoản game) |
| `product_accounts` | Chi tiết tài khoản trong sản phẩm |
| `cs2_skins` | Skin CS2 đang bán |
| `game_topup_services` | Dịch vụ nạp game |
| `orders` | Đơn hàng |
| `order_items` | Chi tiết đơn hàng |
| `payments` | Giao dịch thanh toán |
| `topup_requests` | Yêu cầu nạp tiền game |
| `skin_trade_requests` | Yêu cầu mua skin CS2 |
| `chat_conversations` | Cuộc hội thoại support |
| `chat_messages` | Tin nhắn chat |
| `chat_scripts` | Script trả lời tự động |
| `blog_posts` | Bài viết blog |
| `blog_categories` | Danh mục blog |
| `excel_sync_logs` | Log đồng bộ Excel |
| `notifications` | Thông báo |
| `settings` | Cấu hình hệ thống |

---

## 📊 Prisma Schema

```prisma
// prisma/schema.prisma

generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

// ==================== ENUMS ====================

enum UserRole {
  CUSTOMER
  STAFF         // Staff: Duyệt refund reports
  ADMIN         // Admin: Quản lý sản phẩm, đơn hàng, rút tiền
  SUPER_ADMIN   // Super Admin: Toàn quyền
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
  COMPLETED       // Hoàn thành (đã giao acc)
  CANCELLED       // Đã hủy (quá 7 ngày → refund về ví)
  REFUNDED        // Đã hoàn tiền về ví
}

enum WalletTransactionType {
  DEPOSIT         // Nạp tiền
  PURCHASE        // Mua hàng (trừ tiền)
  REFUND          // Hoàn tiền từ đơn hủy
  WITHDRAW        // Rút tiền
}

enum WithdrawStatus {
  PENDING         // Chờ duyệt
  APPROVED        // Đã duyệt, đang xử lý
  COMPLETED       // Đã chuyển tiền
  REJECTED        // Từ chối
}

enum PaymentMethod {
  PAYOS           // Thanh toán nội địa VN
  PAYPAL          // Thanh toán quốc tế
  BANK_TRANSFER   // Chuyển khoản thủ công
  WALLET          // Thanh toán bằng ví nội bộ
}

enum PaymentStatus {
  PENDING
  SUCCESS
  FAILED
  REFUNDED
}

enum ProductType {
  GAME_ACCOUNT    // Tài khoản game
  GAME_TOPUP      // Nạp tiền game
  CS2_SKIN        // Skin CS2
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
  PENDING         // Chờ xử lý
  PROCESSING      // Đang nạp
  COMPLETED       // Hoàn thành
  FAILED          // Thất bại
}

enum SkinTradeStatus {
  PENDING         // Chờ xác nhận
  PAID            // Đã thanh toán, chờ giao dịch
  WAITING_TRADE   // Chờ giao dịch Steam
  COMPLETED       // Hoàn thành
  CANCELLED       // Đã hủy
}

enum Language {
  VI
  EN
}

// Service input types for expanded topup services (Social, Boosting, AI)
enum ServiceInputType {
  CREDENTIALS     // User + Pass (Game, AI Upgrade, Boosting)
  LINK_ONLY       // URL + Note (Facebook, TikTok)
  UID_ONLY        // UID (Game Topup traditional)
  OTHER           // Custom
}

// Refund system enums
enum RefundReason {
  ACCOUNT_INVALID       // Tài khoản không đúng
  ACCOUNT_BANNED        // Tài khoản bị khóa
  WRONG_PRODUCT         // Giao sai sản phẩm
  DUPLICATE_DELIVERY    // Giao trùng
  OTHER                 // Lý do khác
}

enum RefundReportStatus {
  PENDING         // Chờ staff xử lý
  APPROVED        // Staff đã duyệt
  REJECTED        // Staff từ chối
  COMPLETED       // Đã hoàn tiền
}

// Admin activity logging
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
}

// ==================== USERS ====================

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
  preferredLanguage Language @default(VI) @map("preferred_language")
  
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
  refundReports       RefundReport[]
  leaderboard         Leaderboard?
  
  @@index([email])
  @@index([status])
  @@index([createdAt])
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

// ==================== WALLET ====================

model WalletTransaction {
  id              String                  @id @default(cuid())
  userId          String                  @map("user_id")
  
  type            WalletTransactionType
  amount          Decimal                 @db.Decimal(15, 2)
  balanceBefore   Decimal                 @map("balance_before") @db.Decimal(15, 2)
  balanceAfter    Decimal                 @map("balance_after") @db.Decimal(15, 2)
  
  // Reference (optional)
  orderId         String?                 @map("order_id")
  withdrawId      String?                 @map("withdraw_id")
  paymentId       String?                 @map("payment_id")
  
  note            String?
  createdAt       DateTime                @default(now()) @map("created_at")
  
  // Relations
  user            User                    @relation(fields: [userId], references: [id])
  payment         Payment?                @relation(fields: [paymentId], references: [id])
  
  @@index([userId])
  @@index([type])
  @@index([createdAt])
  @@map("wallet_transactions")
}

model WithdrawRequest {
  id              String          @id @default(cuid())
  requestNumber   String          @unique @map("request_number") // WD-20260122-XXXXX
  userId          String          @map("user_id")
  
  // Amount (chỉ được rút 50% số dư)
  amount          Decimal         @db.Decimal(15, 2)
  
  // Bank info
  bankName        String          @map("bank_name")
  bankAccount     String          @map("bank_account")
  bankHolder      String          @map("bank_holder")
  
  // Status
  status          WithdrawStatus  @default(PENDING)
  
  // Admin processing
  processedBy     String?         @map("processed_by")
  processedAt     DateTime?       @map("processed_at")
  adminNote       String?         @map("admin_note")
  
  // Timestamps
  createdAt       DateTime        @default(now()) @map("created_at")
  updatedAt       DateTime        @updatedAt @map("updated_at")
  
  // Relations
  user            User            @relation(fields: [userId], references: [id])
  
  @@index([requestNumber])
  @@index([userId])
  @@index([status])
  @@index([createdAt])
  @@map("withdraw_requests")
}

// ==================== REFUND REPORTS ====================

model RefundReport {
  id              String            @id @default(cuid())
  reportNumber    String            @unique @map("report_number") // RR-20260123-XXXX

  // Reference
  orderId         String            @map("order_id")
  paymentId       String            @map("payment_id")
  userId          String            @map("user_id")

  // Report details
  reason          RefundReason
  description     String
  evidenceUrls    String[]          @map("evidence_urls") // JSON array of image URLs

  // Status
  status          RefundReportStatus @default(PENDING)

  // Staff review (deadline 3 ngày)
  reviewedBy      String?           @map("reviewed_by")
  reviewedAt      DateTime?         @map("reviewed_at")
  adminNote       String?           @map("admin_note")

  // Refund amount (có thể partial)
  refundAmount    Decimal           @db.Decimal(15, 2) @map("refund_amount")
  refundedAt      DateTime?         @map("refunded_at")

  // Timestamps
  createdAt       DateTime          @default(now()) @map("created_at")
  updatedAt       DateTime          @updatedAt @map("updated_at")

  // Relations
  order           Order             @relation(fields: [orderId], references: [id])
  payment         Payment           @relation(fields: [paymentId], references: [id])
  user            User              @relation(fields: [userId], references: [id])

  @@index([reportNumber])
  @@index([userId])
  @@index([status])
  @@index([createdAt])
  @@map("refund_reports")
}

// ==================== LEADERBOARD ====================

model Leaderboard {
  id              String          @id @default(cuid())
  userId          String          @map("user_id")

  // Raw data từ transactions
  walletBalance   Decimal         @map("wallet_balance") @db.Decimal(15, 2)
  totalOrders     Int             @default(0) @map("total_orders")
  totalSpent      Decimal         @default(0) @map("total_spent") @db.Decimal(15, 2)
  totalTopups     Int             @default(0) @map("total_topups")
  totalSkinTrades Int             @default(0) @map("total_skin_trades")

  // Computed rankings (update bởi cron job)
  walletRank      Int?            @map("wallet_rank")
  spendingRank    Int?            @map("spending_rank")
  purchaseRank    Int?            @map("purchase_rank")

  // Timestamps
  lastUpdated     DateTime        @default(now()) @map("last_updated")
  createdAt       DateTime        @default(now()) @map("created_at")
  updatedAt       DateTime        @updatedAt @map("updated_at")

  // Relations
  user            User            @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@unique([userId])
  @@index([walletRank])
  @@index([spendingRank])
  @@index([purchaseRank])
  @@index([lastUpdated])
  @@map("leaderboards")
}

// ==================== DOMAIN TYPES ====================

model DomainType {
  id          String    @id @default(cuid())
  code        String    @unique             // 'ACCOUNT', 'SERVICE', 'SKIN'
  nameVi      String    @map("name_vi")
  nameEn      String    @map("name_en")
  icon        String?                       // Emoji hoặc icon class
  sortOrder   Int       @default(0) @map("sort_order")
  isActive    Boolean   @default(true) @map("is_active")
  createdAt   DateTime  @default(now()) @map("created_at")
  updatedAt   DateTime  @updatedAt @map("updated_at")
  
  // Relations
  categories  Category[]
  
  @@index([code])
  @@index([sortOrder])
  @@map("domain_types")
}

// ==================== CATEGORIES ====================

model Category {
  id          String      @id @default(cuid())
  
  // Domain Type relation
  domainTypeId String?    @map("domain_type_id")
  
  // SEO: Slug riêng cho mỗi ngôn ngữ
  slugVi      String    @unique @map("slug_vi")  // VD: "lien-minh-huyen-thoai"
  slugEn      String    @unique @map("slug_en")  // VD: "league-of-legends"
  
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
  
  // Self-relation for subcategories
  parent      Category?   @relation("CategoryHierarchy", fields: [parentId], references: [id])
  children    Category[]  @relation("CategoryHierarchy")
  
  // Domain Type relation
  domainType  DomainType? @relation(fields: [domainTypeId], references: [id])
  
  // Relations
  products    Product[]
  
  @@index([slugVi])
  @@index([slugEn])
  @@index([parentId])
  @@index([domainTypeId])
  @@map("categories")
}

// ==================== PRODUCTS (Game Accounts) ====================

model Product {
  id            String        @id @default(cuid())
  sku           String        @unique
  
  // SEO: Slug riêng cho mỗi ngôn ngữ
  slugVi        String        @unique @map("slug_vi")  // VD: "acc-lmht-kim-cuong"
  slugEn        String        @unique @map("slug_en")  // VD: "lol-diamond-account"
  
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
  images        String[]      // Array of image URLs
  
  // Game-specific info (JSON for flexibility)
  gameInfo      Json?         @map("game_info")
  // Example: { "server": "Garena", "rank": "Diamond", "champions": 150 }
  
  // Inventory (for account products)
  stockCount    Int           @default(0) @map("stock_count")
  
  // SEO
  metaTitleVi   String?       @map("meta_title_vi")
  metaTitleEn   String?       @map("meta_title_en")
  metaDescVi    String?       @map("meta_desc_vi")
  metaDescEn    String?       @map("meta_desc_en")

  // Product Plans & Variants
  planType      String?       @map("plan_type")      // "online", "offline", "challenger"
  planNameVi    String?       @map("plan_name_vi")   // "Acc Online", "Acc Offline"
  planNameEn    String?       @map("plan_name_en")
  planPrice     Decimal?      @map("plan_price")     @db.Decimal(15, 2)

  // Parent product for variants (self-relation)
  parentProductId String?     @map("parent_product_id")

  // Stats
  viewCount     Int           @default(0) @map("view_count")
  soldCount     Int           @default(0) @map("sold_count")
  
  // Timestamps
  createdAt     DateTime      @default(now()) @map("created_at")
  updatedAt     DateTime      @updatedAt @map("updated_at")
  
  // Relations
  category      Category      @relation(fields: [categoryId], references: [id])
  accounts      ProductAccount[]
  orderItems    OrderItem[]

  // Self-relation for product variants
  parentProduct Product?      @relation("ProductVariants", fields: [parentProductId], references: [id])
  variants      Product[]     @relation("ProductVariants")
  
  @@index([slugVi])
  @@index([slugEn])
  @@index([sku])
  @@index([categoryId])
  @@index([status])
  @@index([type])
  @@index([parentProductId])
  @@index([planType])
  @@index([price])
  @@index([createdAt])
  @@map("products")
}

// Chi tiết từng tài khoản trong sản phẩm
model ProductAccount {
  id            String        @id @default(cuid())
  productId     String        @map("product_id")
  
  // Account credentials (ENCRYPTED!)
  username      String        // Encrypted
  password      String        // Encrypted
  extraInfo     String?       @map("extra_info") // Encrypted, ví dụ: email recovery
  
  status        AccountStatus @default(AVAILABLE)
  
  // Tracking
  soldAt        DateTime?     @map("sold_at")
  orderId       String?       @map("order_id")
  
  createdAt     DateTime      @default(now()) @map("created_at")
  updatedAt     DateTime      @updatedAt @map("updated_at")
  
  // Relations
  product       Product       @relation(fields: [productId], references: [id], onDelete: Cascade)
  order         Order?        @relation(fields: [orderId], references: [id])
  
  @@index([productId])
  @@index([status])
  @@map("product_accounts")
}

// ==================== CS2 SKINS ====================

model Cs2Skin {
  id              String    @id @default(cuid())
  name            String
  marketHashName  String    @map("market_hash_name")
  
  // Pricing
  price           Decimal   @db.Decimal(15, 2)
  originalPrice   Decimal?  @map("original_price") @db.Decimal(15, 2)
  currency        String    @default("VND")
  
  // Skin details
  weapon          String    // AK-47, AWP, Knife, etc.
  skinType        String    @map("skin_type") // Covert, Classified, etc.
  exterior        String    // Factory New, Minimal Wear, etc.
  statTrak        Boolean   @default(false) @map("stat_trak")
  float           Decimal?  @db.Decimal(10, 8)
  
  // Media
  image           String?
  inspectLink     String?   @map("inspect_link")
  
  // Status
  isAvailable     Boolean   @default(true) @map("is_available")
  
  createdAt       DateTime  @default(now()) @map("created_at")
  updatedAt       DateTime  @updatedAt @map("updated_at")
  
  // Relations
  tradeRequests   SkinTradeRequest[]
  
  @@index([weapon])
  @@index([skinType])
  @@index([isAvailable])
  @@index([price])
  @@map("cs2_skins")
}

// ==================== GAME TOPUP SERVICES ====================

model GameTopupService {
  id            String    @id @default(cuid())
  
  // SEO: Slug riêng cho mỗi ngôn ngữ
  slugVi        String    @unique @map("slug_vi")  // VD: "nap-rp-lien-minh"
  slugEn        String    @unique @map("slug_en")  // VD: "lol-rp-topup"
  
  // Multilingual
  nameVi        String    @map("name_vi")
  nameEn        String    @map("name_en")
  descriptionVi String?   @map("description_vi")
  descriptionEn String?   @map("description_en")
  
  // Game info
  gameCode      String    @map("game_code") // LIENMINH, VALORANT, etc.
  image         String?
  
  // Input type for service expansion (Social, Boosting, AI)
  inputType     ServiceInputType @default(UID_ONLY) @map("input_type")
  
  // Pricing options stored as JSON
  // Example: [{ "amount": 100, "price": 22000, "bonus": 10 }]
  pricingOptions Json     @map("pricing_options")
  
  // Instructions
  instructionsVi String?  @map("instructions_vi") @db.Text
  instructionsEn String?  @map("instructions_en") @db.Text
  
  isActive      Boolean   @default(true) @map("is_active")
  sortOrder     Int       @default(0) @map("sort_order")
  
  createdAt     DateTime  @default(now()) @map("created_at")
  updatedAt     DateTime  @updatedAt @map("updated_at")
  
  // Relations
  topupRequests TopupRequest[]
  
  @@index([slugVi])
  @@index([slugEn])
  @@index([gameCode])
  @@index([isActive])
  @@map("game_topup_services")
}

// ==================== ORDERS ====================

model Order {
  id              String        @id @default(cuid())
  orderNumber     String        @unique @map("order_number") // AUTO: DA247-20260122-XXXXX
  userId          String        @map("user_id")
  
  // Order details
  status          OrderStatus   @default(PENDING)
  
  // Pricing
  subtotal        Decimal       @db.Decimal(15, 2)
  discount        Decimal       @default(0) @db.Decimal(15, 2)
  total           Decimal       @db.Decimal(15, 2)
  currency        String        @default("VND")
  
  // Customer info (snapshot at order time)
  customerEmail   String        @map("customer_email")
  customerName    String?       @map("customer_name")
  customerPhone   String?       @map("customer_phone")
  
  // Notes
  note            String?
  adminNote       String?       @map("admin_note")
  
  // Timestamps
  paidAt          DateTime?     @map("paid_at")
  completedAt     DateTime?     @map("completed_at")
  cancelledAt     DateTime?     @map("cancelled_at")
  createdAt       DateTime      @default(now()) @map("created_at")
  updatedAt       DateTime      @updatedAt @map("updated_at")
  
  // Relations
  user            User          @relation(fields: [userId], references: [id])
  items           OrderItem[]
  payments        Payment[]
  accounts        ProductAccount[]
  refundReports   RefundReport[]
  
  @@index([orderNumber])
  @@index([userId])
  @@index([status])
  @@index([createdAt])
  @@map("orders")
}

model OrderItem {
  id          String    @id @default(cuid())
  orderId     String    @map("order_id")
  productId   String    @map("product_id")
  
  // Snapshot at order time
  productName String    @map("product_name")
  productSku  String    @map("product_sku")
  
  quantity    Int       @default(1)
  unitPrice   Decimal   @map("unit_price") @db.Decimal(15, 2)
  totalPrice  Decimal   @map("total_price") @db.Decimal(15, 2)
  
  // Delivered account info (populated after payment)
  deliveredData Json?   @map("delivered_data")
  // Example: { "username": "xxx", "password": "xxx" }
  
  createdAt   DateTime  @default(now()) @map("created_at")
  
  // Relations
  order       Order     @relation(fields: [orderId], references: [id], onDelete: Cascade)
  product     Product   @relation(fields: [productId], references: [id])
  
  @@index([orderId])
  @@index([productId])
  @@map("order_items")
}

// ==================== PAYMENTS ====================

model Payment {
  id                String          @id @default(cuid())
  orderId           String          @map("order_id")
  userId            String          @map("user_id")
  
  // Payment info
  method            PaymentMethod
  status            PaymentStatus   @default(PENDING)
  amount            Decimal         @db.Decimal(15, 2)
  currency          String          @default("VND")
  
  // Gateway response
  gatewayTransId    String?         @map("gateway_trans_id") // ID từ PayOS/PayPal
  gatewayResponse   Json?           @map("gateway_response") // Full response JSON
  
  // PayOS specific
  payosOrderCode    String?         @map("payos_order_code")
  payosCheckoutUrl  String?         @map("payos_checkout_url")
  
  // PayPal specific
  paypalOrderId     String?         @map("paypal_order_id")
  paypalPayerId     String?         @map("paypal_payer_id")
  
  // Timestamps
  paidAt            DateTime?       @map("paid_at")
  createdAt         DateTime        @default(now()) @map("created_at")
  updatedAt         DateTime        @updatedAt @map("updated_at")
  
  // Relations
  order             Order           @relation(fields: [orderId], references: [id])
  user              User            @relation(fields: [userId], references: [id])
  refundReports     RefundReport[]
  
  @@index([orderId])
  @@index([userId])
  @@index([status])
  @@index([gatewayTransId])
  @@index([payosOrderCode])
  @@index([paypalOrderId])
  @@map("payments")
}

// ==================== TOPUP REQUESTS ====================

model TopupRequest {
  id              String        @id @default(cuid())
  requestNumber   String        @unique @map("request_number") // TP-20260122-XXXXX
  userId          String        @map("user_id")
  serviceId       String        @map("service_id")
  
  // User's game account (ENCRYPTED!) - For CREDENTIALS type
  gameUsername    String?       @map("game_username")
  gamePassword    String?       @map("game_password")
  gameServer      String?       @map("game_server")
  
  // Expanded input fields for Social/Boosting services
  facebookLink    String?       @map("facebook_link")    // For LINK_ONLY type (Facebook, TikTok)
  userNote        String?       @map("user_note")        // Custom note (rank info for Boosting, etc.)
  targetUid       String?       @map("target_uid")       // For UID_ONLY type (Game ID)
  
  // Topup details
  topupAmount     Int           @map("topup_amount") // Số tiền/RP/coin cần nạp
  price           Decimal       @db.Decimal(15, 2)
  currency        String        @default("VND")
  
  // Status
  status          TopupStatus   @default(PENDING)
  
  // Processing
  processedBy     String?       @map("processed_by") // Admin user ID
  processedAt     DateTime?     @map("processed_at")
  adminNote       String?       @map("admin_note")
  
  // Excel sync
  excelRowId      String?       @map("excel_row_id")
  excelSyncedAt   DateTime?     @map("excel_synced_at")
  
  // Timestamps
  createdAt       DateTime      @default(now()) @map("created_at")
  updatedAt       DateTime      @updatedAt @map("updated_at")
  
  // Relations
  user            User          @relation(fields: [userId], references: [id])
  service         GameTopupService @relation(fields: [serviceId], references: [id])
  payment         Payment?      @relation(fields: [paymentId], references: [id])
  paymentId       String?       @unique @map("payment_id")
  
  @@index([requestNumber])
  @@index([userId])
  @@index([serviceId])
  @@index([status])
  @@index([createdAt])
  @@map("topup_requests")
}

// ==================== SKIN TRADE REQUESTS ====================

model SkinTradeRequest {
  id              String            @id @default(cuid())
  requestNumber   String            @unique @map("request_number") // SK-20260122-XXXXX
  userId          String            @map("user_id")
  skinId          String            @map("skin_id")
  
  // Trade info
  steamTradeLink  String            @map("steam_trade_link")
  
  // Pricing
  price           Decimal           @db.Decimal(15, 2)
  currency        String            @default("VND")
  
  // Status
  status          SkinTradeStatus   @default(PENDING)
  
  // Processing
  processedBy     String?           @map("processed_by")
  processedAt     DateTime?         @map("processed_at")
  adminNote       String?           @map("admin_note")
  
  // Excel sync
  excelRowId      String?           @map("excel_row_id")
  excelSyncedAt   DateTime?         @map("excel_synced_at")
  
  // Timestamps
  createdAt       DateTime          @default(now()) @map("created_at")
  updatedAt       DateTime          @updatedAt @map("updated_at")
  
  // Relations
  user            User              @relation(fields: [userId], references: [id])
  skin            Cs2Skin           @relation(fields: [skinId], references: [id])
  payment         Payment?          @relation(fields: [paymentId], references: [id])
  paymentId       String?           @unique @map("payment_id")
  
  @@index([requestNumber])
  @@index([userId])
  @@index([skinId])
  @@index([status])
  @@index([createdAt])
  @@map("skin_trade_requests")
}

// ==================== CHAT SUPPORT ====================

model ChatConversation {
  id            String    @id @default(cuid())
  userId        String    @map("user_id")
  
  // Conversation info
  subject       String?
  status        String    @default("OPEN") // OPEN, RESOLVED, CLOSED
  
  // Assignment
  assignedTo    String?   @map("assigned_to") // Admin user ID
  
  // Stats
  unreadCount   Int       @default(0) @map("unread_count")
  lastMessageAt DateTime? @map("last_message_at")
  
  createdAt     DateTime  @default(now()) @map("created_at")
  updatedAt     DateTime  @updatedAt @map("updated_at")
  
  // Relations
  user          User      @relation(fields: [userId], references: [id])
  messages      ChatMessage[]
  
  @@index([userId])
  @@index([status])
  @@index([lastMessageAt])
  @@map("chat_conversations")
}

model ChatMessage {
  id              String    @id @default(cuid())
  conversationId  String    @map("conversation_id")
  
  // Sender
  senderId        String    @map("sender_id")
  senderType      String    @map("sender_type") // USER, ADMIN, BOT
  
  // Content
  content         String    @db.Text
  contentType     String    @default("TEXT") @map("content_type") // TEXT, IMAGE, FILE
  attachments     Json?     // Array of attachment URLs
  
  // Script (if sent by bot)
  scriptId        String?   @map("script_id")
  
  isRead          Boolean   @default(false) @map("is_read")
  readAt          DateTime? @map("read_at")
  
  createdAt       DateTime  @default(now()) @map("created_at")
  
  // Relations
  conversation    ChatConversation @relation(fields: [conversationId], references: [id], onDelete: Cascade)
  script          ChatScript?      @relation(fields: [scriptId], references: [id])
  
  @@index([conversationId])
  @@index([senderId])
  @@index([createdAt])
  @@map("chat_messages")
}

model ChatScript {
  id          String    @id @default(cuid())
  
  // Trigger
  keywords    String[]  // Từ khóa kích hoạt
  
  // Response (multilingual)
  responseVi  String    @map("response_vi") @db.Text
  responseEn  String    @map("response_en") @db.Text
  
  // Settings
  priority    Int       @default(0)
  isActive    Boolean   @default(true) @map("is_active")
  
  createdAt   DateTime  @default(now()) @map("created_at")
  updatedAt   DateTime  @updatedAt @map("updated_at")
  
  // Relations
  messages    ChatMessage[]
  
  @@index([isActive])
  @@map("chat_scripts")
}

// ==================== BLOG ====================

model BlogCategory {
  id          String    @id @default(cuid())
  
  // SEO: Slug riêng cho mỗi ngôn ngữ
  slugVi      String    @unique @map("slug_vi")  // VD: "huong-dan"
  slugEn      String    @unique @map("slug_en")  // VD: "guides"
  
  nameVi      String    @map("name_vi")
  nameEn      String    @map("name_en")
  descriptionVi String? @map("description_vi")
  descriptionEn String? @map("description_en")
  
  isActive    Boolean   @default(true) @map("is_active")
  sortOrder   Int       @default(0) @map("sort_order")
  
  createdAt   DateTime  @default(now()) @map("created_at")
  updatedAt   DateTime  @updatedAt @map("updated_at")
  
  // Relations
  posts       BlogPost[]
  
  @@index([slugVi])
  @@index([slugEn])
  @@map("blog_categories")
}

model BlogPost {
  id            String    @id @default(cuid())
  
  // SEO: Slug riêng cho mỗi ngôn ngữ
  slugVi        String    @unique @map("slug_vi")  // VD: "cach-choi-cs2-hay"
  slugEn        String    @unique @map("slug_en")  // VD: "how-to-play-cs2-pro"
  
  categoryId    String    @map("category_id")
  authorId      String    @map("author_id")
  
  // Multilingual content
  titleVi       String    @map("title_vi")
  titleEn       String    @map("title_en")
  excerptVi     String?   @map("excerpt_vi")
  excerptEn     String?   @map("excerpt_en")
  contentVi     String    @map("content_vi") @db.Text
  contentEn     String    @map("content_en") @db.Text
  
  // Media
  thumbnail     String?
  images        String[]
  
  // SEO
  metaTitleVi   String?   @map("meta_title_vi")
  metaTitleEn   String?   @map("meta_title_en")
  metaDescVi    String?   @map("meta_desc_vi")
  metaDescEn    String?   @map("meta_desc_en")
  
  // Status
  status        String    @default("DRAFT") // DRAFT, PUBLISHED, ARCHIVED
  publishedAt   DateTime? @map("published_at")
  
  // Stats
  viewCount     Int       @default(0) @map("view_count")
  
  createdAt     DateTime  @default(now()) @map("created_at")
  updatedAt     DateTime  @updatedAt @map("updated_at")
  
  // Relations
  category      BlogCategory @relation(fields: [categoryId], references: [id])
  
  @@index([slugVi])
  @@index([slugEn])
  @@index([categoryId])
  @@index([status])
  @@index([publishedAt])
  @@map("blog_posts")
}

// ==================== EXCEL SYNC ====================

model ExcelSyncLog {
  id            String    @id @default(cuid())
  
  // Sync info
  syncType      String    @map("sync_type") // TOPUP, SKIN_TRADE
  direction     String    // PUSH, PULL
  
  // Status
  status        String    // SUCCESS, FAILED
  errorMessage  String?   @map("error_message")
  
  // Data
  recordCount   Int       @default(0) @map("record_count")
  requestIds    String[]  @map("request_ids")
  
  // Excel info
  spreadsheetId String    @map("spreadsheet_id")
  sheetName     String    @map("sheet_name")
  
  createdAt     DateTime  @default(now()) @map("created_at")
  
  @@index([syncType])
  @@index([status])
  @@index([createdAt])
  @@map("excel_sync_logs")
}

// ==================== NOTIFICATIONS ====================

model Notification {
  id          String    @id @default(cuid())
  userId      String    @map("user_id")
  
  // Content (multilingual)
  titleVi     String    @map("title_vi")
  titleEn     String    @map("title_en")
  messageVi   String    @map("message_vi")
  messageEn   String    @map("message_en")
  
  type        String    // ORDER, PAYMENT, TOPUP, SKIN, SYSTEM
  data        Json?     // Extra data (orderId, etc.)
  
  isRead      Boolean   @default(false) @map("is_read")
  readAt      DateTime? @map("read_at")
  
  createdAt   DateTime  @default(now()) @map("created_at")
  
  // Relations
  user        User      @relation(fields: [userId], references: [id], onDelete: Cascade)
  
  @@index([userId])
  @@index([isRead])
  @@index([createdAt])
  @@map("notifications")
}

// ==================== SETTINGS ====================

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

// ==================== DELIVERY LOGS (PayPal Fulfillment) ====================

model DeliveryLog {
  id              String    @id @default(cuid())

  // Reference
  orderId         String?   @map("order_id")
  topupRequestId  String?   @map("topup_request_id")
  skinRequestId   String?   @map("skin_request_id")
  paymentId       String    @map("payment_id")

  // Delivery info
  deliveredAt     DateTime  @map("delivered_at")
  deliveryType    String    @map("delivery_type") // AUTO, MANUAL

  // User evidence (for dispute)
  userIp          String    @map("user_ip")
  userAgent       String    @map("user_agent")

  // PayPal fulfillment (anti-dispute)
  paypalShipped       Boolean   @default(false) @map("paypal_shipped")
  paypalShippedAt     DateTime? @map("paypal_shipped_at")
  paypalTrackingId    String?   @map("paypal_tracking_id")

  // TOS acceptance
  tosAccepted         Boolean   @default(false) @map("tos_accepted")
  tosAcceptedAt       DateTime? @map("tos_accepted_at")

  createdAt       DateTime  @default(now()) @map("created_at")

  @@index([orderId])
  @@index([paymentId])
  @@index([deliveredAt])
  @@map("delivery_logs")
}

// ==================== ADMIN ACTIVITY LOGS ====================

model AdminActivityLog {
  id              String        @id @default(cuid())
  userId          String        @map("user_id")

  // Action details
  action          AdminAction
  resourceType    ResourceType  @map("resource_type")
  resourceId      String?       @map("resource_id")

  // Change tracking
  oldValue        Json?         @map("old_value")
  newValue        Json?         @map("new_value")

  // Context
  ipAddress       String?       @map("ip_address")
  userAgent       String?       @map("user_agent")
  notes           String?

  createdAt       DateTime      @default(now()) @map("created_at")

  // Relations
  user            User          @relation(fields: [userId], references: [id])

  @@index([userId])
  @@index([action])
  @@index([resourceType])
  @@index([createdAt])
  @@map("admin_activity_logs")
}
```

---

## 🔗 Relationships Diagram

```
┌─────────────────────────────────────────────────────────────────────┐
│                           USERS                                      │
│  └── 1:N ──> Orders                                                 │
│  └── 1:N ──> Payments                                               │
│  └── 1:N ──> TopupRequests                                          │
│  └── 1:N ──> SkinTradeRequests                                      │
│  └── 1:N ──> ChatConversations                                      │
│  └── 1:N ──> Notifications                                          │
│  └── 1:N ──> RefreshTokens                                          │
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
│  └── 1:N ──> ProductAccounts (delivered accounts)                   │
└─────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────┐
│                       GAME TOPUP FLOW                                │
│  GameTopupService ──1:N──> TopupRequests ──N:1──> User              │
│                                  └──1:1──> Payment                  │
└─────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────┐
│                       CS2 SKIN TRADE FLOW                            │
│  Cs2Skin ──1:N──> SkinTradeRequests ──N:1──> User                   │
│                            └──1:1──> Payment                        │
└─────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────┐
│                        CHAT SYSTEM                                   │
│  User ──1:N──> ChatConversations ──1:N──> ChatMessages              │
│                                              └──N:1──> ChatScript   │
└─────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────┐
│                          BLOG                                        │
│  BlogCategory ──1:N──> BlogPosts                                    │
└─────────────────────────────────────────────────────────────────────┘
```

---

## 📦 Delivery Logs (Anti-Dispute)

```prisma
// Lưu bằng chứng giao hàng để chống dispute PayPal
model DeliveryLog {
  id              String    @id @default(cuid())
  
  // Reference
  orderId         String?   @map("order_id")
  topupRequestId  String?   @map("topup_request_id")
  skinRequestId   String?   @map("skin_request_id")
  paymentId       String    @map("payment_id")
  
  // Delivery info
  deliveredAt     DateTime  @map("delivered_at")
  deliveryType    String    @map("delivery_type") // INSTANT, MANUAL
  
  // User evidence (for dispute)
  userIp          String    @map("user_ip")
  userAgent       String    @map("user_agent")
  
  // PayPal fulfillment
  paypalShipped       Boolean   @default(false) @map("paypal_shipped")
  paypalShippedAt     DateTime? @map("paypal_shipped_at")
  paypalTrackingId    String?   @map("paypal_tracking_id")
  
  // TOS acceptance
  tosAccepted         Boolean   @default(false) @map("tos_accepted")
  tosAcceptedAt       DateTime? @map("tos_accepted_at")
  
  createdAt       DateTime  @default(now()) @map("created_at")
  
  @@index([orderId])
  @@index([paymentId])
  @@index([deliveredAt])
  @@map("delivery_logs")
}
```

// ==================== ADMIN ACTIVITY LOG ====================

model AdminActivityLog {
  id            String      @id @default(cuid())

  // Who performed the action
  adminId       String      @map("admin_id")
  admin         User        @relation(fields: [adminId], references: [id], onDelete: Cascade)

  // What action was performed
  action        AdminAction
  resourceType  ResourceType @map("resource_type")
  resourceId    String      @map("resource_id") // ID of affected record

  // Data changes (for UPDATE actions)
  oldValues     Json?       @map("old_values")  // Previous data
  newValues     Json?       @map("new_values")  // New data

  // Context
  ipAddress     String      @map("ip_address")
  userAgent     String?     @map("user_agent")
  details       Json?       // Additional context

  // Metadata
  timestamp     DateTime    @default(now())
  createdAt     DateTime    @default(now()) @map("created_at")

  @@index([adminId])
  @@index([resourceType])
  @@index([action])
  @@index([timestamp])
  @@map("admin_activity_logs")
}

enum AdminAction {
  CREATE      // Admin created new record
  UPDATE      // Admin updated existing record
  DELETE      // Admin deleted record
  READ        // Admin accessed sensitive data (passwords, etc.)
  EXPORT      // Admin exported data
  BULK_UPDATE // Admin performed bulk operations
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
}

// Add relation to User model
model User {
  // ... existing fields ...
  adminActivities AdminActivityLog[]
  // ... existing relations ...
}

---

## 🔒 Security Notes

### Encrypted Fields (Bắt buộc mã hóa trước khi lưu)
- `ProductAccount.username` - AES-256
- `ProductAccount.password` - AES-256
- `ProductAccount.extraInfo` - AES-256
- `TopupRequest.gameUsername` - AES-256
- `TopupRequest.gamePassword` - AES-256
- `SkinTradeRequest.steamTradeLink` - AES-256 (chứa token nhạy cảm)

### Hashed Fields (Một chiều, không decrypt được)
- `User.passwordHash` - bcrypt (cost 12)

### Index Strategy cho Performance
- Tất cả Foreign Keys đã được index
- Các field thường filter: `status`, `createdAt`, `slug`, `email`
- Các field search: Cân nhắc Full-text search cho `name`, `content`

---

*Document version: 1.1*
*Last updated: 2026-02-02*
