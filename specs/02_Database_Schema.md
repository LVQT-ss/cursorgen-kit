# 02. Database Schema - KeyHay

> **Mục đích**: Mô tả chi tiết cấu trúc dữ liệu, quan hệ giữa các bảng và các ràng buộc.

---

## 🗄 Database Overview

**Database**: PostgreSQL 16.x
**ORM**: Prisma 5.x
**Naming Convention**: snake_case cho tables và columns

### Danh sách Entities chính

| Entity | Mô tả |
|--------|-------|
| `users` | Người dùng (customer, staff, admin, super_admin) — có trường `permissions` cho RBAC |
| `refresh_tokens` | Token làm mới phiên đăng nhập (1 token / 1 user — single-device) |
| `domain_types` | Loại domain cấp cao nhất (Account, Service, Skin) — có slug đa ngôn ngữ |
| `categories` | Danh mục sản phẩm — liên kết với DomainType, hỗ trợ self-relation phân cấp |
| `products` | Sản phẩm tài khoản game — hỗ trợ plan/variant (self-relation) |
| `product_accounts` | Chi tiết từng tài khoản trong sản phẩm (mã hóa AES-256) |
| `product_likes` | Lượt thích sản phẩm của user (unique per user+product) |
| `product_comments` | Bình luận & đánh giá sản phẩm — hỗ trợ reply (self-relation), rating 1-5 sao |
| `cs2_skins` | Skin CS2 đang bán — có giá thị trường tham chiếu (Skinport API), rarity, collection |
| `game_topup_services` | Dịch vụ nạp game — hỗ trợ nhiều loại input (CREDENTIALS, LINK_ONLY, UID_ONLY) |
| `orders` | Đơn hàng |
| `order_items` | Chi tiết đơn hàng (snapshot giá tại thời điểm đặt) |
| `payments` | Giao dịch thanh toán — hỗ trợ PayOS, PayPal, Wallet, Bank Transfer; `orderId` optional để hỗ trợ nạp ví |
| `topup_requests` | Yêu cầu nạp tiền game — mở rộng thêm trường cho Social/Boosting services |
| `skin_trade_requests` | Yêu cầu mua skin CS2 |
| `wallet_transactions` | Lịch sử giao dịch ví (nạp, mua, hoàn tiền, rút) |
| `withdraw_requests` | Yêu cầu rút tiền (tối đa 50% số dư, cần admin duyệt) |
| `refund_reports` | Báo cáo hoàn tiền từ khách hàng (deadline 3 ngày cho staff xử lý) |
| `delivery_logs` | Log giao hàng — bằng chứng chống dispute PayPal, có TOS acceptance |
| `chat_conversations` | Cuộc hội thoại support — hỗ trợ context (domain, category, product, order) |
| `chat_messages` | Tin nhắn chat — có trạng thái SENT/DELIVERED/READ |
| `chat_scripts` | Script trả lời tự động theo keyword |
| `chat_quick_replies` | Mẫu trả lời nhanh cho admin chat — phân loại theo category, có shortcut |
| `blog_posts` | Bài viết blog đa ngôn ngữ |
| `blog_categories` | Danh mục blog |
| `excel_sync_logs` | Log đồng bộ Excel |
| `notifications` | Thông báo realtime |
| `settings` | Cấu hình hệ thống (legacy) |
| `system_settings` | Cấu hình hệ thống nâng cao — có type, category, isPublic, ai cập nhật cuối |
| `leaderboards` | Bảng xếp hạng user (ví, chi tiêu, số đơn) — cập nhật bởi cron job |
| `admin_activity_logs` | Nhật ký hoạt động admin — ghi lại mọi thay đổi (old/new values) |
| `service_projects` | Dự án dịch vụ WEBAPP (Fix Code, Web Dev, Mobile App) — giá trị 3M-80M VND |
| `service_project_messages` | Tin nhắn trong dự án dịch vụ — hỗ trợ file, status update |
| `deposit_promotions` | Chương trình khuyến mãi nạp ví — chiết khấu %, có min/max, thời hạn |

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
  SERVICE_PROJECT   // Dự án dịch vụ WEBAPP
}

// Trạng thái dự án dịch vụ WEBAPP
enum ServiceProjectStatus {
  PENDING           // Chờ báo giá
  QUOTED            // Đã báo giá, chờ khách đồng ý
  DEPOSIT_PAID      // Đã đặt cọc
  IN_PROGRESS       // Đang thực hiện
  MILESTONE_REVIEW  // Chờ review milestone (chỉ PREMIUM tier)
  REVIEW            // Chờ khách review
  REVISION          // Yêu cầu chỉnh sửa
  FINAL_PAYMENT     // Chờ thanh toán cuối
  COMPLETED         // Hoàn thành
  CANCELLED         // Đã hủy
}

// Gói tier dự án dịch vụ
enum ServiceProjectTier {
  BASIC             // Cọc 100%, không milestone
  STANDARD          // Cọc 30%, còn lại khi hoàn thành
  PREMIUM           // Cọc 20%, 30% milestone, 50% cuối
  CUSTOM            // Tùy chỉnh
}

// ==================== USERS ====================

model User {
  id            String      @id @default(cuid())
  email         String      @unique
  passwordHash  String?     @map("password_hash") // Optional for OAuth users
  googleId      String?     @unique @map("google_id") // Google OAuth ID
  provider      String      @default("LOCAL") // LOCAL, GOOGLE
  fullName      String?     @map("full_name")
  phone         String?
  avatar        String?
  role          UserRole    @default(CUSTOMER)
  status        UserStatus  @default(ACTIVE)
  permissions   String[]    @default([]) @map("permissions") // Danh sách quyền RBAC cho sidebar/features

  // Ví nội bộ
  walletBalance Decimal     @default(0) @map("wallet_balance") @db.Decimal(15, 2)

  // Tuỳ chọn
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
  assignedChats       ChatConversation[]  @relation("AssignedChats")   // Chat được phân công xử lý
  resolvedChats       ChatConversation[]  @relation("ResolvedChats")   // Chat đã resolve
  notifications       Notification[]
  refreshTokens       RefreshToken[]
  walletTransactions  WalletTransaction[]
  withdrawRequests    WithdrawRequest[]
  refundReports       RefundReport[]
  leaderboard         Leaderboard?
  adminActivityLogs   AdminActivityLog[]
  blogPosts           BlogPost[]          // Bài viết blog đã tạo
  productLikes        ProductLike[]       // Sản phẩm đã thích
  productComments     ProductComment[]    // Bình luận sản phẩm
  settingUpdates      SystemSetting[]     @relation("SettingUpdates") // Cài đặt đã cập nhật
  serviceProjects     ServiceProject[]    // Dự án dịch vụ WEBAPP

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
  code        String    @unique             // 'ACCOUNT', 'SERVICE', 'SKIN', v.v.
  slugVi      String    @unique @map("slug_vi")  // VD: "tai-khoan-game"
  slugEn      String    @unique @map("slug_en")  // VD: "game-accounts"
  nameVi      String    @map("name_vi")
  nameEn      String    @map("name_en")
  description String?                       // Mô tả ngắn
  icon        String?                       // Emoji hoặc icon class
  sortOrder   Int       @default(0) @map("sort_order")
  isActive    Boolean   @default(true) @map("is_active")

  createdAt   DateTime  @default(now()) @map("created_at")
  updatedAt   DateTime  @updatedAt @map("updated_at")

  // Relations
  categories        Category[]
  chatConversations ChatConversation[]  // Hội thoại liên quan đến domain này

  @@index([code])
  @@index([isActive])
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
  
  // Relations
  domainType        DomainType?        @relation(fields: [domainTypeId], references: [id])
  parent            Category?          @relation("CategoryHierarchy", fields: [parentId], references: [id])
  children          Category[]         @relation("CategoryHierarchy")
  products          Product[]
  services          GameTopupService[] // Dịch vụ nạp game thuộc danh mục này
  skins             Cs2Skin[]          // Skin CS2 thuộc danh mục này
  chatConversations ChatConversation[] // Hội thoại liên quan đến danh mục

  @@index([domainTypeId])
  @@index([slugVi])
  @@index([slugEn])
  @@index([parentId])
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

  // Thống kê
  viewCount     Int           @default(0) @map("view_count")
  soldCount     Int           @default(0) @map("sold_count")
  likeCount     Int           @default(0) @map("like_count")  // Denormalized từ ProductLike

  createdAt     DateTime      @default(now()) @map("created_at")
  updatedAt     DateTime      @updatedAt @map("updated_at")

  // Relations
  category          Category           @relation(fields: [categoryId], references: [id])
  parent            Product?           @relation("ProductVariants", fields: [parentProductId], references: [id])
  children          Product[]          @relation("ProductVariants")
  accounts          ProductAccount[]
  orderItems        OrderItem[]
  chatConversations ChatConversation[] // Hội thoại hỗ trợ liên quan đến sản phẩm
  likes             ProductLike[]      // Lượt thích sản phẩm
  comments          ProductComment[]   // Bình luận & đánh giá

  @@index([slugVi])
  @@index([slugEn])
  @@index([sku])
  @@index([categoryId])
  @@index([status])
  @@index([price])
  @@index([parentProductId])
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
  marketHashName  String    @unique @map("market_hash_name") // Tên hash trên Steam Market

  // Giá bán (admin đặt)
  price           Decimal   @db.Decimal(15, 2)
  originalPrice   Decimal?  @map("original_price") @db.Decimal(15, 2)
  currency        String    @default("VND")

  // Giá thị trường tham chiếu (từ Skinport API)
  marketPriceUsd  Decimal?  @map("market_price_usd") @db.Decimal(15, 2)
  marketPriceVnd  Decimal?  @map("market_price_vnd") @db.Decimal(15, 2)

  // Liên kết danh mục
  categoryId      String?   @map("category_id")

  // Chi tiết skin
  weapon          String    // AK-47, AWP, Knife, v.v.
  skinType        String    @map("skin_type") // Covert, Classified, v.v.
  exterior        String    // Factory New, Minimal Wear, v.v.
  rarity          String    @default("Mil-Spec")   // Mil-Spec, Restricted, Classified, Covert, Contraband
  rarityColor     String?   @map("rarity_color")   // Mã màu HEX cho hiển thị
  statTrak        Boolean   @default(false) @map("stat_trak")
  float           Decimal?  @db.Decimal(10, 8)

  description     String?   @db.Text     // Mô tả skin
  collection      String?                // Bộ sưu tập (VD: "The Bravo Collection")

  // Media
  image           String?
  inspectLink     String?   @map("inspect_link")

  // Trạng thái
  isAvailable     Boolean   @default(true) @map("is_available")
  priceOverridden Boolean   @default(false) @map("price_overridden") // true = admin đã ghi đè giá tự động

  createdAt       DateTime  @default(now()) @map("created_at")
  updatedAt       DateTime  @updatedAt @map("updated_at")

  // Relations
  category        Category?          @relation(fields: [categoryId], references: [id])
  tradeRequests   SkinTradeRequest[]

  @@index([categoryId])
  @@index([weapon])
  @@index([skinType])
  @@index([rarity])
  @@index([isAvailable])
  @@index([marketHashName])
  @@map("cs2_skins")
}

// ==================== GAME TOPUP SERVICES ====================

model GameTopupService {
  id            String    @id @default(cuid())

  // SEO: Slug riêng cho mỗi ngôn ngữ
  slugVi        String    @unique @map("slug_vi")  // VD: "nap-rp-lien-minh"
  slugEn        String    @unique @map("slug_en")  // VD: "lol-rp-topup"

  nameVi        String    @map("name_vi")
  nameEn        String    @map("name_en")
  gameCode      String    @map("game_code") // LIENMINH, VALORANT, v.v.
  image         String?

  // Liên kết danh mục
  categoryId    String?   @map("category_id")

  // Loại input dịch vụ mở rộng (Social, Boosting, AI)
  inputType     ServiceInputType @default(UID_ONLY) @map("input_type")

  // Bảng giá dạng JSON
  // VD: [{ "amount": 100, "price": 22000, "bonus": 10 }]
  pricingOptions Json     @map("pricing_options")

  // Hướng dẫn đa ngôn ngữ
  instructionsVi String?  @map("instructions_vi") @db.Text
  instructionsEn String?  @map("instructions_en") @db.Text

  isActive      Boolean   @default(true) @map("is_active")
  sortOrder     Int       @default(0) @map("sort_order")

  createdAt     DateTime  @default(now()) @map("created_at")
  updatedAt     DateTime  @updatedAt @map("updated_at")

  // Relations
  category      Category?      @relation(fields: [categoryId], references: [id])
  topupRequests TopupRequest[]

  @@index([categoryId])
  @@index([slugVi])
  @@index([slugEn])
  @@index([gameCode])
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
  user              User               @relation(fields: [userId], references: [id])
  items             OrderItem[]
  payments          Payment[]
  accounts          ProductAccount[]
  refundReports     RefundReport[]
  chatConversations ChatConversation[] // Hội thoại hỗ trợ liên quan đến đơn hàng

  @@index([orderNumber])
  @@index([userId])
  @@index([status])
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
  orderId           String?         @map("order_id") // Optional — null khi nạp ví hoặc thanh toán dự án
  userId            String          @map("user_id")

  // Thông tin thanh toán
  method            PaymentMethod
  status            PaymentStatus   @default(PENDING)
  amount            Decimal         @db.Decimal(15, 2)
  currency          String          @default("VND")

  // Phản hồi từ cổng thanh toán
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

  // Thanh toán dự án dịch vụ (optional)
  serviceProjectId  String?         @map("service_project_id")

  // Relations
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
  user            User             @relation(fields: [userId], references: [id])
  service         GameTopupService @relation(fields: [serviceId], references: [id])

  @@index([requestNumber])
  @@index([userId])
  @@index([status])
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

  @@index([requestNumber])
  @@index([userId])
  @@index([status])
  @@map("skin_trade_requests")
}

// ==================== CHAT SUPPORT ====================

model ChatConversation {
  id            String    @id @default(cuid())
  userId        String    @map("user_id")
  subject       String?
  status        String    @default("OPEN") // OPEN, CLOSED, RESOLVED, PENDING
  assignedToId  String?   @map("assigned_to_id")    // Staff/Admin được phân công
  unreadCount   Int       @default(0) @map("unread_count")
  lastMessageAt DateTime? @map("last_message_at")

  // Ngữ cảnh hội thoại — giúp staff hiểu context nhanh
  type          String    @default("GENERAL") // GENERAL, ORDER, PRODUCT

  domainTypeId  String?   @map("domain_type_id")    // Domain liên quan
  categoryId    String?   @map("category_id")        // Danh mục liên quan
  productId     String?   @map("product_id")          // Sản phẩm liên quan
  orderId       String?   @map("order_id")            // Đơn hàng liên quan

  contextData   Json?     @map("context_data")        // Dữ liệu ngữ cảnh bổ sung (JSON)

  // Theo dõi giải quyết
  resolvedAt    DateTime? @map("resolved_at")
  resolvedById  String?   @map("resolved_by_id")      // Staff/Admin đã resolve

  createdAt     DateTime  @default(now()) @map("created_at")
  updatedAt     DateTime  @updatedAt @map("updated_at")

  // Relations
  user          User        @relation(fields: [userId], references: [id])
  domainType    DomainType? @relation(fields: [domainTypeId], references: [id])
  category      Category?   @relation(fields: [categoryId], references: [id])
  product       Product?    @relation(fields: [productId], references: [id])
  order         Order?      @relation(fields: [orderId], references: [id])
  assignedTo    User?       @relation("AssignedChats", fields: [assignedToId], references: [id])
  resolvedBy    User?       @relation("ResolvedChats", fields: [resolvedById], references: [id])

  messages      ChatMessage[]

  @@index([userId])
  @@index([status])
  @@index([type])
  @@index([domainTypeId])
  @@index([categoryId])
  @@index([assignedToId])
  @@map("chat_conversations")
}

model ChatMessage {
  id              String    @id @default(cuid())
  conversationId  String    @map("conversation_id")

  // Người gửi
  senderId        String    @map("sender_id")
  senderType      String    @map("sender_type") // USER, ADMIN, BOT
  content         String    @db.Text
  contentType     String    @default("TEXT") @map("content_type") // TEXT, IMAGE, FILE
  attachments     Json?     // Mảng URL đính kèm

  // Script (nếu gửi bởi bot tự động)
  scriptId        String?   @map("script_id")

  isRead          Boolean   @default(false) @map("is_read")
  readAt          DateTime? @map("read_at")

  // Trạng thái tin nhắn
  status          String    @default("SENT") // SENT, DELIVERED, READ

  createdAt       DateTime  @default(now()) @map("created_at")

  // Relations
  conversation    ChatConversation @relation(fields: [conversationId], references: [id], onDelete: Cascade)
  script          ChatScript?      @relation(fields: [scriptId], references: [id])

  @@index([conversationId])
  @@index([senderId])
  @@index([status])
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

// Mẫu trả lời nhanh cho admin chat
model ChatQuickReply {
  id        String  @id @default(cuid())
  title     String                          // Tiêu đề ngắn để chọn nhanh
  content   String  @db.Text                // Nội dung trả lời
  category  String  @default("GENERAL")     // GENERAL, GREETING, PAYMENT, ORDER, CLOSING
  shortcut  String?                         // Phím tắt, VD: "/hi", "/thanks"
  isActive  Boolean @default(true) @map("is_active")
  sortOrder Int     @default(0) @map("sort_order")

  createdAt DateTime @default(now()) @map("created_at")
  updatedAt DateTime @updatedAt @map("updated_at")

  @@index([category])
  @@index([isActive])
  @@map("chat_quick_replies")
}

// ==================== BLOG ====================

model BlogCategory {
  id          String    @id @default(cuid())
  slugVi      String    @unique @map("slug_vi")  // VD: "huong-dan"
  slugEn      String    @unique @map("slug_en")  // VD: "guides"
  nameVi      String    @map("name_vi")
  nameEn      String    @map("name_en")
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
  author        User         @relation(fields: [authorId], references: [id])

  @@index([slugVi])
  @@index([slugEn])
  @@index([status])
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

// ==================== NHẬT KÝ HOẠT ĐỘNG ADMIN ====================

model AdminActivityLog {
  id              String        @id @default(cuid())

  // Ai thực hiện hành động
  adminId         String        @map("admin_id")
  admin           User          @relation(fields: [adminId], references: [id], onDelete: Cascade)

  // Hành động gì
  action          AdminAction
  resourceType    ResourceType  @map("resource_type")
  resourceId      String        @map("resource_id")    // ID bản ghi bị ảnh hưởng

  // Theo dõi thay đổi dữ liệu (cho hành động UPDATE)
  oldValues       Json?         @map("old_values")     // Dữ liệu trước
  newValues       Json?         @map("new_values")     // Dữ liệu sau

  // Ngữ cảnh
  ipAddress       String        @map("ip_address")
  userAgent       String?       @map("user_agent")
  details         Json?                                 // Thông tin bổ sung

  // Metadata
  timestamp       DateTime      @default(now())
  createdAt       DateTime      @default(now()) @map("created_at")

  @@index([adminId])
  @@index([resourceType])
  @@index([action])
  @@index([timestamp])
  @@map("admin_activity_logs")
}

// ==================== TƯƠNG TÁC SẢN PHẨM (THÍCH & BÌNH LUẬN) ====================

model ProductLike {
  id        String   @id @default(cuid())
  userId    String   @map("user_id")
  productId String   @map("product_id")

  createdAt DateTime @default(now()) @map("created_at")

  user    User    @relation(fields: [userId], references: [id], onDelete: Cascade)
  product Product @relation(fields: [productId], references: [id], onDelete: Cascade)

  @@unique([userId, productId]) // Mỗi user chỉ thích 1 lần / sản phẩm
  @@index([productId])
  @@index([userId])
  @@map("product_likes")
}

model ProductComment {
  id        String  @id @default(cuid())
  userId    String  @map("user_id")
  productId String  @map("product_id")
  content   String  @db.Text
  rating    Int?    // 1-5 sao (đánh giá tùy chọn)

  // Kiểm duyệt
  isApproved Boolean @default(true) @map("is_approved")

  // Bình luận cha cho reply (tùy chọn — self-relation)
  parentId  String? @map("parent_id")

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

// ==================== CÀI ĐẶT HỆ THỐNG NÂNG CAO ====================

model SystemSetting {
  id          String  @id @default(cuid())
  key         String  @unique             // VD: "site.name", "payment.payos.enabled"
  value       String  @db.Text            // Chuỗi JSON cho giá trị phức tạp
  type        String  @default("STRING")  // STRING, NUMBER, BOOLEAN, JSON
  category    String  @default("GENERAL") // GENERAL, PAYMENT, EMAIL, SECURITY, v.v.
  description String? @db.Text            // Mô tả cài đặt

  isPublic    Boolean @default(false) @map("is_public") // Có thể lấy không cần auth

  createdAt   DateTime @default(now()) @map("created_at")
  updatedAt   DateTime @updatedAt @map("updated_at")
  updatedById String?  @map("updated_by_id")            // Admin cập nhật cuối

  updatedBy   User?    @relation("SettingUpdates", fields: [updatedById], references: [id])

  @@index([category])
  @@index([isPublic])
  @@map("system_settings")
}

// ==================== DỰ ÁN DỊCH VỤ WEBAPP ====================

model ServiceProject {
  id            String @id @default(cuid())
  projectNumber String @unique @map("project_number") // VD: "WP-20260227-001"
  userId        String @map("user_id")
  serviceType   String @map("service_type")            // CODE_FIX, WEB_DEV, MOBILE_APP

  // Gói tier & giá
  tier            ServiceProjectTier @default(BASIC)
  tierLabel       String?            @map("tier_label")       // "Basic", "Standard", "Premium"
  quotedPrice     Decimal            @map("quoted_price") @db.Decimal(15, 2)
  currency        String             @default("VND")
  depositPercent  Int                @map("deposit_percent")   // 20, 30, hoặc 100
  depositAmount   Decimal            @map("deposit_amount") @db.Decimal(15, 2)
  milestoneAmount Decimal?           @map("milestone_amount") @db.Decimal(15, 2) // Chỉ PREMIUM
  finalAmount     Decimal            @map("final_amount") @db.Decimal(15, 2)

  // Theo dõi thanh toán
  depositPaidAt   DateTime? @map("deposit_paid_at")
  milestonePaidAt DateTime? @map("milestone_paid_at")
  finalPaidAt     DateTime? @map("final_paid_at")

  // Yêu cầu (JSON linh hoạt theo loại dịch vụ)
  requirements    Json      // Lưu toàn bộ form yêu cầu

  // Trạng thái
  status          ServiceProjectStatus @default(PENDING)

  // Tiến độ
  progressPercent Int     @default(0) @map("progress_percent") // 0-100
  progressNote    String? @map("progress_note") @db.Text

  // Timeline
  estimatedDays     Int?      @map("estimated_days")
  estimatedDelivery DateTime? @map("estimated_delivery")
  startedAt         DateTime? @map("started_at")
  actualDelivery    DateTime? @map("actual_delivery")

  // Theo dõi chỉnh sửa
  revisionCount    Int @default(0) @map("revision_count")
  maxFreeRevisions Int @default(3) @map("max_free_revisions")

  // Bàn giao
  deliveryUrl   String? @map("delivery_url") @db.Text
  deliveryFiles Json?   @map("delivery_files") // [{name, url, size, uploadedAt}]
  deliveryNote  String? @map("delivery_note") @db.Text

  // Quản lý admin
  assignedTo    String? @map("assigned_to")       // Admin được phân công
  adminNote     String? @map("admin_note") @db.Text

  // Phản hồi khách hàng
  customerRating  Int?    @map("customer_rating")  // 1-5 sao
  customerReview  String? @map("customer_review") @db.Text

  // Hủy dự án
  cancelledAt  DateTime? @map("cancelled_at")
  cancelReason String?   @map("cancel_reason") @db.Text
  refundAmount Decimal?  @map("refund_amount") @db.Decimal(15, 2)

  // Quản lý slot ưu tiên
  priority     Int @default(0)

  createdAt    DateTime @default(now()) @map("created_at")
  updatedAt    DateTime @updatedAt @map("updated_at")

  // Relations
  user     User                    @relation(fields: [userId], references: [id])
  messages ServiceProjectMessage[]
  payments Payment[]               @relation("ServiceProjectPayments")

  @@index([projectNumber])
  @@index([userId])
  @@index([serviceType])
  @@index([status])
  @@index([assignedTo])
  @@index([createdAt])
  @@map("service_projects")
}

// Tin nhắn trong dự án dịch vụ
model ServiceProjectMessage {
  id         String @id @default(cuid())
  projectId  String @map("project_id")
  senderId   String @map("sender_id")
  senderType String @map("sender_type") // "CUSTOMER", "ADMIN", "SYSTEM"

  content     String  @db.Text
  contentType String  @default("TEXT") @map("content_type") // TEXT, FILE, IMAGE, STATUS_UPDATE
  attachments Json?   // [{name, url, size, type}]

  // Cho tin nhắn cập nhật trạng thái
  statusFrom  String? @map("status_from")
  statusTo    String? @map("status_to")

  isRead      Boolean   @default(false) @map("is_read")
  readAt      DateTime? @map("read_at")

  createdAt   DateTime @default(now()) @map("created_at")

  project     ServiceProject @relation(fields: [projectId], references: [id], onDelete: Cascade)

  @@index([projectId])
  @@index([senderId])
  @@index([createdAt])
  @@map("service_project_messages")
}

// ==================== KHUYẾN MÃI NẠP VÍ ====================

model DepositPromotion {
  id              String @id @default(cuid())

  // Chi tiết khuyến mãi (đa ngôn ngữ)
  nameVi          String  @map("name_vi")
  nameEn          String  @map("name_en")
  descriptionVi   String? @map("description_vi") @db.Text
  descriptionEn   String? @map("description_en") @db.Text
  discountPercent Decimal @map("discount_percent") @db.Decimal(5, 2) // VD: 20.00 = 20%

  // Điều kiện
  minAmount       Decimal? @map("min_amount") @db.Decimal(15, 2)   // Số tiền nạp tối thiểu
  maxBonus        Decimal? @map("max_bonus") @db.Decimal(15, 2)    // Giới hạn tiền thưởng

  // Thời gian hiệu lực
  startDate       DateTime  @map("start_date")
  endDate         DateTime? @map("end_date")

  // Trạng thái
  isActive        Boolean @default(true) @map("is_active")

  // Metadata
  createdBy       String @map("created_by") // ID Super Admin tạo

  createdAt       DateTime @default(now()) @map("created_at")
  updatedAt       DateTime @updatedAt @map("updated_at")

  @@index([isActive])
  @@index([startDate])
  @@index([endDate])
  @@map("deposit_promotions")
}
```

---

## 🔗 Sơ đồ Quan hệ (Relationships Diagram)

```
┌─────────────────────────────────────────────────────────────────────────┐
│                             USERS (Trung tâm)                          │
│  └── 1:N ──> Orders              (đơn hàng)                           │
│  └── 1:N ──> Payments            (thanh toán)                          │
│  └── 1:N ──> TopupRequests       (yêu cầu nạp game)                   │
│  └── 1:N ──> SkinTradeRequests   (yêu cầu mua skin)                   │
│  └── 1:N ──> ChatConversations   (hội thoại hỗ trợ — owner)           │
│  └── 1:N ──> ChatConversations   (hội thoại — assigned, resolved)     │
│  └── 1:N ──> Notifications       (thông báo)                          │
│  └── 1:N ──> RefreshTokens       (phiên đăng nhập)                    │
│  └── 1:N ──> WalletTransactions  (giao dịch ví)                       │
│  └── 1:N ──> WithdrawRequests    (yêu cầu rút tiền)                   │
│  └── 1:N ──> RefundReports       (báo cáo hoàn tiền)                  │
│  └── 1:1 ──> Leaderboard         (bảng xếp hạng)                     │
│  └── 1:N ──> AdminActivityLogs   (nhật ký hoạt động admin)            │
│  └── 1:N ──> BlogPosts           (bài viết blog)                      │
│  └── 1:N ──> ProductLikes        (lượt thích sản phẩm)                │
│  └── 1:N ──> ProductComments     (bình luận sản phẩm)                 │
│  └── 1:N ──> SystemSettings      (cài đặt đã cập nhật)               │
│  └── 1:N ──> ServiceProjects     (dự án dịch vụ WEBAPP)              │
└─────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────┐
│                          DOMAIN TYPES                                  │
│  └── 1:N ──> Categories          (danh mục thuộc domain)              │
│  └── 1:N ──> ChatConversations   (hội thoại liên quan domain)         │
└─────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────┐
│                          CATEGORIES                                    │
│  └── Self-relation (parent/children) cho phân cấp danh mục            │
│  └── 1:N ──> Products            (sản phẩm tài khoản game)            │
│  └── 1:N ──> GameTopupServices   (dịch vụ nạp game)                   │
│  └── 1:N ──> Cs2Skins           (skin CS2)                            │
│  └── 1:N ──> ChatConversations   (hội thoại liên quan danh mục)       │
└─────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────┐
│                           PRODUCTS                                     │
│  └── N:1 ──> Category            (danh mục)                           │
│  └── Self-relation (parent/children) cho variant sản phẩm             │
│  └── 1:N ──> ProductAccounts     (kho tài khoản)                      │
│  └── 1:N ──> OrderItems          (chi tiết đơn hàng)                  │
│  └── 1:N ──> ProductLikes        (lượt thích)                         │
│  └── 1:N ──> ProductComments     (bình luận & đánh giá)               │
│  └── 1:N ──> ChatConversations   (hội thoại hỗ trợ sản phẩm)         │
└─────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────┐
│                            ORDERS                                      │
│  └── N:1 ──> User                (người mua)                          │
│  └── 1:N ──> OrderItems          (chi tiết đơn hàng)                  │
│  └── 1:N ──> Payments            (thanh toán)                         │
│  └── 1:N ──> ProductAccounts     (tài khoản đã giao)                  │
│  └── 1:N ──> RefundReports       (báo cáo hoàn tiền)                  │
│  └── 1:N ──> ChatConversations   (hội thoại hỗ trợ đơn hàng)         │
└─────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────┐
│                     LUỒNG NẠP GAME (TOPUP)                             │
│  Category? ──1:N──> GameTopupService ──1:N──> TopupRequests            │
│                                                   └── N:1 ──> User    │
└─────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────┐
│                     LUỒNG MUA SKIN CS2                                 │
│  Category? ──1:N──> Cs2Skin ──1:N──> SkinTradeRequests                │
│                                           └── N:1 ──> User            │
└─────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────┐
│                      HỆ THỐNG CHAT HỖ TRỢ                             │
│  User ──1:N──> ChatConversation ──1:N──> ChatMessages                  │
│                    │                          └── N:1 ──> ChatScript   │
│                    ├── N:1 ──> DomainType (ngữ cảnh)                  │
│                    ├── N:1 ──> Category   (ngữ cảnh)                  │
│                    ├── N:1 ──> Product    (ngữ cảnh)                  │
│                    ├── N:1 ──> Order      (ngữ cảnh)                  │
│                    ├── N:1 ──> User (assignedTo — staff phụ trách)    │
│                    └── N:1 ──> User (resolvedBy — staff đã resolve)   │
│  ChatQuickReply (độc lập — mẫu trả lời nhanh)                        │
└─────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────┐
│                           PAYMENTS                                     │
│  └── N:1 ──> Order?              (tùy chọn — null khi nạp ví)        │
│  └── N:1 ──> User                (người thanh toán)                   │
│  └── N:1 ──> ServiceProject?     (thanh toán dự án dịch vụ)          │
│  └── 1:N ──> RefundReports       (báo cáo hoàn tiền)                 │
│  └── 1:N ──> WalletTransactions  (giao dịch ví liên quan)            │
└─────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────┐
│                      DỰ ÁN DỊCH VỤ WEBAPP                             │
│  User ──1:N──> ServiceProject ──1:N──> ServiceProjectMessages          │
│                      └── 1:N ──> Payments (cọc, milestone, cuối)      │
└─────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────┐
│                            BLOG                                        │
│  BlogCategory ──1:N──> BlogPosts ──N:1──> User (tác giả)             │
└─────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────┐
│                    MÔ HÌNH ĐỘC LẬP (không có FK)                      │
│  • DepositPromotion   (khuyến mãi nạp ví)                             │
│  • ExcelSyncLog       (log đồng bộ Excel)                             │
│  • Setting            (cấu hình cũ — legacy)                          │
│  • DeliveryLog        (log giao hàng — chống dispute)                 │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## 🔒 Ghi chú Bảo mật

### Trường được mã hóa (AES-256 — bắt buộc mã hóa trước khi lưu)
- `ProductAccount.username` — Tên đăng nhập tài khoản game
- `ProductAccount.password` — Mật khẩu tài khoản game
- `ProductAccount.extraInfo` — Thông tin bổ sung (email recovery, v.v.)
- `TopupRequest.gameUsername` — Tên đăng nhập game (khi inputType = CREDENTIALS)
- `TopupRequest.gamePassword` — Mật khẩu game (khi inputType = CREDENTIALS)
- `SkinTradeRequest.steamTradeLink` — Link giao dịch Steam (chứa token nhạy cảm)

### Trường hash một chiều (không decrypt được)
- `User.passwordHash` — bcrypt (cost factor 12)

### Chiến lược Index cho Hiệu suất
- Tất cả Foreign Keys đã được index
- Các trường thường lọc: `status`, `createdAt`, `slug`, `email`, `isActive`
- Composite unique: `ProductLike(userId, productId)`, `RefreshToken(userId)`
- Các trường tìm kiếm: Cân nhắc Full-text search cho `name`, `content`, `description`

### Quy tắc Denormalization
- `Product.likeCount` — Denormalized từ `ProductLike` count (tránh COUNT query nặng)
- `Product.stockCount` — Denormalized từ `ProductAccount` count theo status AVAILABLE
- `Product.soldCount` — Denormalized từ `ProductAccount` count theo status SOLD
- `Leaderboard.*Rank` — Computed rankings cập nhật bởi cron job (tránh ORDER BY nặng)
- `ChatConversation.unreadCount` — Denormalized từ tin nhắn chưa đọc

### Lưu ý quan trọng
- `RefreshToken.userId` có constraint `@unique` → mỗi user chỉ có 1 phiên đăng nhập (single-device)
- `Payment.orderId` là optional → `null` khi thanh toán nạp ví hoặc thanh toán dự án dịch vụ
- `SystemSetting` khác `Setting` — `SystemSetting` là bản nâng cao với type/category/isPublic/audit trail
- `ServiceProject` hỗ trợ 3 loại thanh toán theo tier: cọc 100% (BASIC), cọc 30% + 70% cuối (STANDARD), cọc 20% + 30% milestone + 50% cuối (PREMIUM)

---

*Phiên bản tài liệu: 2.0*
*Cập nhật lần cuối: 2026-03-02*
