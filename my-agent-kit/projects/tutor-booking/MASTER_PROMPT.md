# TUTOR BOOKING — Master Prompt

Bạn là senior fullstack developer. Build cho tôi **TUTOR BOOKING** — sàn tìm kiếm & booking gia sư "Không lừa đảo". Kết nối trực tiếp phụ huynh với sinh viên/gia sư đã xác thực — bỏ qua trung tâm trung gian thu phí cao, giảm rủi ro lừa đảo mất cọc.

---

## Tổng quan sản phẩm

### Vấn đề tại VN
- Phụ huynh cần tìm sinh viên giỏi dạy kèm con
- Sinh viên muốn đi dạy kiếm tiền
- Ở giữa là các "Trung tâm gia sư" thu phí nhận lớp rất cao (500k–1.5tr/lớp), rủi ro lừa đảo mất cọc
- "Phốt trung tâm gia sư" rất nhiều trên mạng xã hội

### Giải pháp TUTOR BOOKING
- Gia sư phải xác thực hồ sơ: ảnh thẻ sinh viên, bảng điểm, CMND/CCCD → Admin duyệt
- Phụ huynh nạp tiền vào ví trên nền tảng (không trả trực tiếp cho gia sư)
- Book lớp → Học thử 1 buổi miễn phí (nền tảng giữ tiền)
- Phụ huynh xác nhận OK → Tiền tự động trả cho gia sư theo tuần
- Phụ huynh không OK → Hoàn tiền 100%, không mất gì
- Nền tảng chỉ cắt % nhỏ (10-15%) để duy trì hệ thống — rẻ hơn nhiều so với trung tâm
- Rating + review minh bạch, gia sư dở tự bị đào thải

---

## Tech Stack — BẮT BUỘC

```
Backend:   NestJS 10 + Prisma + PostgreSQL 16 + Redis 7
Frontend:  Next.js (latest) + React + Tailwind 4
Admin UI:  shadcn/ui (luôn luôn)
Trang công khai (gia sư + phụ huynh): Minimalism theme (tin cậy, chuyên nghiệp)
Auth:      JWT httpOnly cookies + refresh token
Thanh toán: VNPay + Chuyển khoản ngân hàng (nạp ví)
Upload:    Cloudflare R2 hoặc S3 (ảnh xác thực, avatar)
Email:     Resend hoặc SMTP (xác nhận booking, nhắc lịch dạy, thông báo thanh toán)
Cron:      @nestjs/schedule (thanh toán tự động hàng tuần, nhắc lịch)
Realtime:  Socket.IO (chat gia sư ↔ phụ huynh)
```

---

## RBAC — 3 Vai trò

```
ADMIN (Quản trị viên nền tảng)
  ✅ Xác thực hồ sơ gia sư (duyệt/từ chối thẻ sinh viên, bảng điểm)
  ✅ Quản lý gia sư, phụ huynh, bookings
  ✅ Xử lý tranh chấp, hoàn tiền
  ✅ Quản lý tài chính: ví, giải ngân, hoa hồng
  ✅ Xem báo cáo doanh thu, thống kê
  ✅ Cài đặt hệ thống (% hoa hồng, số buổi học thử, v.v.)

TUTOR (Gia sư / Sinh viên)
  ✅ Tạo hồ sơ: giới thiệu, môn dạy, khu vực, giá/buổi, lịch rảnh
  ✅ Upload xác thực: ảnh thẻ sinh viên, bảng điểm, CMND/CCCD
  ✅ Nhận booking từ phụ huynh
  ✅ Xác nhận/từ chối booking
  ✅ Check-in buổi dạy
  ✅ Xem lịch dạy, lịch sử, thu nhập
  ✅ Chat với phụ huynh (sau khi booking)
  ✅ Rút tiền từ ví gia sư
  ❌ KHÔNG xem thông tin phụ huynh trước khi có booking
  ❌ KHÔNG truy cập admin

PARENT (Phụ huynh)
  ✅ Tìm gia sư: filter môn, khu vực, giá, rating, giới tính
  ✅ Xem hồ sơ gia sư (đã xác thực)
  ✅ Nạp tiền vào ví
  ✅ Book lớp + chọn lịch học thử
  ✅ Xác nhận sau buổi học thử (OK → tiếp tục / Không OK → hoàn tiền)
  ✅ Đánh giá gia sư sau mỗi tuần
  ✅ Chat với gia sư (sau khi booking)
  ✅ Xem lịch sử booking, thanh toán
  ❌ KHÔNG xem SĐT/liên lạc gia sư trước khi booking
  ❌ KHÔNG truy cập admin
```

---

## Database Schema — Prisma

```prisma
enum UserRole {
  ADMIN
  TUTOR
  PARENT
}

enum UserStatus {
  ACTIVE
  INACTIVE
  BANNED
}

enum Gender {
  MALE
  FEMALE
  OTHER
}

enum TutorVerificationStatus {
  PENDING
  APPROVED
  REJECTED
  RESUBMIT
}

enum Subject {
  MATH
  PHYSICS
  CHEMISTRY
  BIOLOGY
  LITERATURE
  ENGLISH
  HISTORY
  GEOGRAPHY
  INFORMATICS
  MUSIC
  ART
  IELTS
  TOEIC
  SAT
  PRIMARY_ALL
  OTHER
}

enum GradeLevel {
  PRIMARY_1
  PRIMARY_2
  PRIMARY_3
  PRIMARY_4
  PRIMARY_5
  SECONDARY_6
  SECONDARY_7
  SECONDARY_8
  SECONDARY_9
  HIGH_10
  HIGH_11
  HIGH_12
  UNIVERSITY
  ADULT
}

enum TeachingMode {
  ONLINE
  OFFLINE
  BOTH
}

enum BookingStatus {
  PENDING
  TUTOR_ACCEPTED
  TRIAL_SCHEDULED
  TRIAL_COMPLETED
  PARENT_CONFIRMED
  ACTIVE
  PAUSED
  COMPLETED
  CANCELLED
  DISPUTED
}

enum SessionStatus {
  SCHEDULED
  TUTOR_CHECKED_IN
  PARENT_CONFIRMED
  COMPLETED
  MISSED_TUTOR
  MISSED_STUDENT
  CANCELLED
}

enum WalletTransactionType {
  DEPOSIT
  WITHDRAWAL
  TUITION_HOLD
  TUITION_RELEASE
  TUITION_REFUND
  PAYOUT_TO_TUTOR
  PLATFORM_FEE
  REFUND_TO_PARENT
}

enum WalletTransactionStatus {
  PENDING
  COMPLETED
  FAILED
  CANCELLED
}

enum PaymentMethod {
  VNPAY
  BANK_TRANSFER
}

enum DisputeStatus {
  OPEN
  INVESTIGATING
  RESOLVED_REFUND
  RESOLVED_NO_REFUND
  CLOSED
}

model User {
  id           String     @id @default(cuid())
  email        String     @unique
  passwordHash String?    @map("password_hash")
  fullName     String     @map("full_name")
  phone        String?
  avatar       String?
  gender       Gender?
  dateOfBirth  DateTime?  @map("date_of_birth")
  role         UserRole   @default(PARENT)
  status       UserStatus @default(ACTIVE)

  createdAt DateTime @default(now()) @map("created_at")
  updatedAt DateTime @updatedAt @map("updated_at")

  tutorProfile   TutorProfile?
  parentProfile  ParentProfile?
  wallet         Wallet?
  sentMessages   ChatMessage[]    @relation("SentMessages")
  notifications  Notification[]
  reviews        Review[]         @relation("ReviewAuthor")
  reviewsReceived Review[]        @relation("ReviewTarget")

  @@map("users")
}

model RefreshToken {
  id        String   @id @default(cuid())
  token     String   @unique
  userId    String   @unique @map("user_id")
  expiresAt DateTime @map("expires_at")
  createdAt DateTime @default(now()) @map("created_at")

  @@map("refresh_tokens")
}

model TutorProfile {
  id     String @id @default(cuid())
  userId String @unique @map("user_id")

  // Thông tin cá nhân
  headline      String
  bio           String    @db.Text
  university    String
  major         String
  yearOfStudy   Int?      @map("year_of_study")
  gpa           Decimal?  @db.Decimal(3, 2)

  // Xác thực
  verificationStatus TutorVerificationStatus @default(PENDING) @map("verification_status")
  studentCardImage   String?    @map("student_card_image")
  transcriptImage    String?    @map("transcript_image")
  idCardImage        String?    @map("id_card_image")
  verifiedAt         DateTime?  @map("verified_at")
  rejectionReason    String?    @map("rejection_reason") @db.Text
  verifiedBy         String?    @map("verified_by")

  // Dạy học
  subjects       Subject[]
  gradeLevels    GradeLevel[]    @map("grade_levels")
  teachingMode   TeachingMode    @default(BOTH) @map("teaching_mode")
  pricePerSession Decimal        @map("price_per_session") @db.Decimal(15, 2)
  sessionDuration Int            @default(90) @map("session_duration")

  // Khu vực (offline)
  city       String?
  districts  String[]
  address    String?

  // Lịch rảnh
  availableSchedule Json? @map("available_schedule")

  // Thống kê
  totalStudents   Int     @default(0) @map("total_students")
  totalSessions   Int     @default(0) @map("total_sessions")
  avgRating       Decimal @default(0) @map("avg_rating") @db.Decimal(3, 2)
  totalReviews    Int     @default(0) @map("total_reviews")
  responseRate    Decimal @default(100) @map("response_rate") @db.Decimal(5, 2)
  completionRate  Decimal @default(100) @map("completion_rate") @db.Decimal(5, 2)

  isActive    Boolean @default(true) @map("is_active")
  isFeatured  Boolean @default(false) @map("is_featured")

  createdAt DateTime @default(now()) @map("created_at")
  updatedAt DateTime @updatedAt @map("updated_at")

  user     User      @relation(fields: [userId], references: [id])
  bookings Booking[]

  @@index([verificationStatus])
  @@index([city])
  @@index([isActive])
  @@index([avgRating])
  @@map("tutor_profiles")
}

model ParentProfile {
  id     String @id @default(cuid())
  userId String @unique @map("user_id")

  // Thông tin
  city      String?
  district  String?
  address   String?

  // Con em
  children  Child[]

  createdAt DateTime @default(now()) @map("created_at")
  updatedAt DateTime @updatedAt @map("updated_at")

  user     User      @relation(fields: [userId], references: [id])
  bookings Booking[]

  @@map("parent_profiles")
}

model Child {
  id              String @id @default(cuid())
  parentProfileId String @map("parent_profile_id")

  fullName   String    @map("full_name")
  gradeLevel GradeLevel @map("grade_level")
  school     String?
  note       String?   @db.Text

  createdAt DateTime @default(now()) @map("created_at")

  parentProfile ParentProfile @relation(fields: [parentProfileId], references: [id], onDelete: Cascade)
  bookings      Booking[]

  @@index([parentProfileId])
  @@map("children")
}

model Booking {
  id            String @id @default(cuid())
  bookingNumber String @unique @map("booking_number")

  parentProfileId String @map("parent_profile_id")
  tutorProfileId  String @map("tutor_profile_id")
  childId         String @map("child_id")

  subject      Subject
  gradeLevel   GradeLevel    @map("grade_level")
  teachingMode TeachingMode  @map("teaching_mode")
  status       BookingStatus @default(PENDING)

  // Lịch học
  sessionsPerWeek Int      @default(2) @map("sessions_per_week")
  schedule        Json
  startDate       DateTime @map("start_date")
  endDate         DateTime? @map("end_date")

  // Giá
  pricePerSession   Decimal @map("price_per_session") @db.Decimal(15, 2)
  platformFeePercent Decimal @default(12) @map("platform_fee_percent") @db.Decimal(5, 2)

  // Học thử
  trialSessionDate DateTime? @map("trial_session_date")
  trialNote        String?   @map("trial_note") @db.Text
  trialResult      String?   @map("trial_result")

  // Địa điểm (offline)
  location      String?
  locationNote  String? @map("location_note")

  // Ghi chú
  parentNote    String? @map("parent_note") @db.Text
  tutorNote     String? @map("tutor_note") @db.Text
  adminNote     String? @map("admin_note") @db.Text

  cancelReason  String? @map("cancel_reason") @db.Text
  cancelledBy   String? @map("cancelled_by")

  confirmedAt   DateTime? @map("confirmed_at")
  cancelledAt   DateTime? @map("cancelled_at")
  completedAt   DateTime? @map("completed_at")

  createdAt DateTime @default(now()) @map("created_at")
  updatedAt DateTime @updatedAt @map("updated_at")

  parentProfile ParentProfile @relation(fields: [parentProfileId], references: [id])
  tutorProfile  TutorProfile  @relation(fields: [tutorProfileId], references: [id])
  child         Child         @relation(fields: [childId], references: [id])
  sessions      Session[]
  weeklyPayouts WeeklyPayout[]
  chatRoom      ChatRoom?
  disputes      Dispute[]

  @@index([parentProfileId])
  @@index([tutorProfileId])
  @@index([status])
  @@index([subject])
  @@map("bookings")
}

model Session {
  id        String @id @default(cuid())
  bookingId String @map("booking_id")

  sessionNumber Int           @map("session_number")
  status        SessionStatus @default(SCHEDULED)
  isTrial       Boolean       @default(false) @map("is_trial")

  scheduledAt   DateTime  @map("scheduled_at")
  duration      Int       @default(90)

  // Check-in
  tutorCheckedInAt  DateTime? @map("tutor_checked_in_at")
  parentConfirmedAt DateTime? @map("parent_confirmed_at")

  // Ghi chú
  tutorNote   String? @map("tutor_note") @db.Text
  parentNote  String? @map("parent_note") @db.Text
  topic       String?

  cancelReason String? @map("cancel_reason")
  cancelledAt  DateTime? @map("cancelled_at")

  createdAt DateTime @default(now()) @map("created_at")
  updatedAt DateTime @updatedAt @map("updated_at")

  booking Booking @relation(fields: [bookingId], references: [id], onDelete: Cascade)

  @@unique([bookingId, sessionNumber])
  @@index([bookingId])
  @@index([scheduledAt])
  @@index([status])
  @@map("sessions")
}

model WeeklyPayout {
  id        String @id @default(cuid())
  bookingId String @map("booking_id")

  weekNumber     Int      @map("week_number")
  weekStartDate  DateTime @map("week_start_date")
  weekEndDate    DateTime @map("week_end_date")

  totalSessions     Int     @map("total_sessions")
  completedSessions Int     @map("completed_sessions")
  totalAmount        Decimal @map("total_amount") @db.Decimal(15, 2)
  platformFee        Decimal @map("platform_fee") @db.Decimal(15, 2)
  tutorPayout        Decimal @map("tutor_payout") @db.Decimal(15, 2)

  isPaid    Boolean   @default(false) @map("is_paid")
  paidAt    DateTime? @map("paid_at")

  createdAt DateTime @default(now()) @map("created_at")

  booking Booking @relation(fields: [bookingId], references: [id])

  @@unique([bookingId, weekNumber])
  @@index([bookingId])
  @@index([isPaid])
  @@map("weekly_payouts")
}

model Wallet {
  id     String @id @default(cuid())
  userId String @unique @map("user_id")

  balance      Decimal @default(0) @db.Decimal(15, 2)
  holdBalance  Decimal @default(0) @map("hold_balance") @db.Decimal(15, 2)
  totalDeposit Decimal @default(0) @map("total_deposit") @db.Decimal(15, 2)
  totalSpent   Decimal @default(0) @map("total_spent") @db.Decimal(15, 2)
  totalEarned  Decimal @default(0) @map("total_earned") @db.Decimal(15, 2)
  totalWithdrawn Decimal @default(0) @map("total_withdrawn") @db.Decimal(15, 2)
  currency     String  @default("VND")

  createdAt DateTime @default(now()) @map("created_at")
  updatedAt DateTime @updatedAt @map("updated_at")

  user         User                @relation(fields: [userId], references: [id])
  transactions WalletTransaction[]

  @@map("wallets")
}

model WalletTransaction {
  id       String @id @default(cuid())
  walletId String @map("wallet_id")

  type     WalletTransactionType
  status   WalletTransactionStatus @default(PENDING)
  amount   Decimal                 @db.Decimal(15, 2)
  currency String                  @default("VND")

  // Nạp tiền
  paymentMethod  PaymentMethod?  @map("payment_method")
  vnpayTransId   String?         @map("vnpay_trans_id")
  bankTransRef   String?         @map("bank_trans_ref")
  receiptImage   String?         @map("receipt_image")

  // Rút tiền
  bankName       String?  @map("bank_name")
  bankAccount    String?  @map("bank_account")
  bankHolder     String?  @map("bank_holder")

  // Liên kết
  bookingId      String?  @map("booking_id")
  weeklyPayoutId String?  @map("weekly_payout_id")

  description String? @db.Text
  note        String? @db.Text

  confirmedById String?   @map("confirmed_by_id")
  confirmedAt   DateTime? @map("confirmed_at")

  createdAt DateTime @default(now()) @map("created_at")
  updatedAt DateTime @updatedAt @map("updated_at")

  wallet Wallet @relation(fields: [walletId], references: [id])

  @@index([walletId])
  @@index([type])
  @@index([status])
  @@map("wallet_transactions")
}

model Review {
  id       String @id @default(cuid())
  authorId String @map("author_id")
  targetId String @map("target_id")
  bookingId String @map("booking_id")

  rating     Int
  content    String    @db.Text
  isApproved Boolean   @default(true) @map("is_approved")

  // Parent đánh giá theo tiêu chí
  teachingQuality  Int? @map("teaching_quality")
  punctuality      Int?
  communication    Int?
  patience         Int?

  createdAt DateTime @default(now()) @map("created_at")
  updatedAt DateTime @updatedAt @map("updated_at")

  author User @relation("ReviewAuthor", fields: [authorId], references: [id])
  target User @relation("ReviewTarget", fields: [targetId], references: [id])

  @@unique([authorId, bookingId])
  @@index([targetId])
  @@map("reviews")
}

model ChatRoom {
  id        String @id @default(cuid())
  bookingId String @unique @map("booking_id")

  isActive Boolean @default(true) @map("is_active")

  createdAt DateTime @default(now()) @map("created_at")

  booking  Booking       @relation(fields: [bookingId], references: [id])
  messages ChatMessage[]

  @@map("chat_rooms")
}

model ChatMessage {
  id         String @id @default(cuid())
  chatRoomId String @map("chat_room_id")
  senderId   String @map("sender_id")

  content     String  @db.Text
  attachments Json?
  isRead      Boolean @default(false) @map("is_read")

  createdAt DateTime @default(now()) @map("created_at")

  chatRoom ChatRoom @relation(fields: [chatRoomId], references: [id], onDelete: Cascade)
  sender   User     @relation("SentMessages", fields: [senderId], references: [id])

  @@index([chatRoomId])
  @@index([senderId])
  @@map("chat_messages")
}

model Dispute {
  id        String @id @default(cuid())
  bookingId String @map("booking_id")
  filedById String @map("filed_by_id")

  reason      String @db.Text
  evidence    String[]
  status      DisputeStatus @default(OPEN)

  adminNote   String? @map("admin_note") @db.Text
  resolution  String? @db.Text
  resolvedById String? @map("resolved_by_id")

  refundAmount Decimal? @map("refund_amount") @db.Decimal(15, 2)

  createdAt  DateTime  @default(now()) @map("created_at")
  resolvedAt DateTime? @map("resolved_at")

  booking Booking @relation(fields: [bookingId], references: [id])

  @@index([bookingId])
  @@index([status])
  @@map("disputes")
}

model Notification {
  id      String @id @default(cuid())
  userId  String @map("user_id")

  type    String
  title   String
  message String @db.Text
  data    Json?

  isRead  Boolean   @default(false) @map("is_read")
  readAt  DateTime? @map("read_at")

  createdAt DateTime @default(now()) @map("created_at")

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([userId])
  @@index([isRead])
  @@map("notifications")
}

model Setting {
  id    String @id @default(cuid())
  key   String @unique
  value Json

  updatedAt DateTime @updatedAt @map("updated_at")

  @@map("settings")
}
```

---

## Cơ chế tài chính — Escrow (Ký quỹ)

### Nguyên tắc cốt lõi: TIỀN LUÔN AN TOÀN

```
1. Phụ huynh nạp tiền vào VÍ trên nền tảng (không trả trực tiếp cho gia sư)
2. Khi book lớp → Nền tảng HOLD tiền (tuition_hold) = pricePerSession × sessionsPerWeek
   (giữ tiền tuần đầu tiên)
3. Buổi học thử → KHÔNG trừ tiền
4. Phụ huynh xác nhận OK → Booking chuyển ACTIVE
5. Cuối mỗi tuần (Chủ nhật 23:59):
   - Đếm số buổi COMPLETED trong tuần
   - Tính: tutorPayout = completedSessions × pricePerSession × (1 - platformFeePercent/100)
   - Tính: platformFee = completedSessions × pricePerSession × platformFeePercent/100
   - Chuyển tutorPayout vào ví gia sư
   - Ghi nhận platformFee
   - HOLD tiền tuần tiếp theo từ ví phụ huynh
6. Nếu ví phụ huynh không đủ tiền HOLD tuần tiếp → Thông báo nạp thêm, tạm dừng booking
7. Gia sư rút tiền từ ví → Chuyển khoản ngân hàng (Admin xác nhận)
```

### Công thức

```
Giá 1 buổi:          pricePerSession (gia sư tự đặt)
Phí nền tảng:         platformFeePercent% (mặc định 12%)
Gia sư nhận:          pricePerSession × (1 - 12/100) = 88% giá buổi
Nền tảng nhận:        pricePerSession × 12/100 = 12% giá buổi

Ví dụ: Giá 300,000 VND/buổi, 2 buổi/tuần
  → Phụ huynh trả/tuần: 600,000 VND
  → Gia sư nhận/tuần:   528,000 VND (88%)
  → Nền tảng nhận/tuần:  72,000 VND (12%)
```

---

## Tất cả trang cần build

### Admin Panel — prefix `/admin`

```
/admin                              Dashboard (tổng gia sư, phụ huynh, bookings, doanh thu tháng)
/admin/verifications                Duyệt hồ sơ gia sư (pending → approved/rejected)
/admin/verifications/[id]           Chi tiết hồ sơ + ảnh xác thực + nút duyệt/từ chối
/admin/tutors                       Danh sách gia sư (filter trạng thái xác thực, môn, khu vực)
/admin/tutors/[id]                  Chi tiết gia sư (hồ sơ, bookings, reviews, thu nhập)
/admin/parents                      Danh sách phụ huynh
/admin/parents/[id]                 Chi tiết phụ huynh (con em, bookings, số dư ví)
/admin/bookings                     Tất cả bookings (filter trạng thái, môn, ngày)
/admin/bookings/[id]                Chi tiết booking (sessions, thanh toán, chat)
/admin/finance                      Tổng quan tài chính (nạp, chi, hoa hồng)
/admin/finance/deposits             Duyệt nạp tiền chuyển khoản
/admin/finance/payouts              Duyệt rút tiền gia sư
/admin/finance/weekly-settlements   Thanh toán hàng tuần
/admin/disputes                     Tranh chấp
/admin/disputes/[id]                Chi tiết tranh chấp + xử lý
/admin/reviews                      Tất cả đánh giá
/admin/reports                      Báo cáo (doanh thu, gia sư top, môn hot, khu vực)
/admin/settings                     Cài đặt (% hoa hồng, quy tắc, email templates)
```

### Trang Gia sư — prefix `/tutor`

```
/tutor                              Dashboard (lịch dạy tuần này, thu nhập, booking mới)
/tutor/profile                      Hồ sơ cá nhân + chỉnh sửa
/tutor/profile/verification         Upload xác thực (thẻ SV, bảng điểm, CCCD)
/tutor/bookings                     Danh sách booking (mới, đang dạy, đã xong)
/tutor/bookings/[id]                Chi tiết booking (lịch, sessions, chat)
/tutor/schedule                     Lịch dạy dạng calendar
/tutor/sessions                     Danh sách buổi dạy (check-in, ghi chú)
/tutor/earnings                     Thu nhập (tuần này, tháng, tổng, lịch sử)
/tutor/wallet                       Ví gia sư (số dư, rút tiền, lịch sử giao dịch)
/tutor/reviews                      Đánh giá từ phụ huynh
/tutor/notifications                Thông báo
```

### Trang Phụ huynh — prefix `/parent`

```
/parent                             Dashboard (con em, booking đang học, lịch sắp tới)
/parent/children                    Quản lý con em (thêm, sửa)
/parent/children/new                Thêm con em
/parent/find-tutor                  Tìm gia sư (trang chính, filter thông minh)
/parent/tutor/[id]                  Xem hồ sơ gia sư (verified badge, reviews, giá)
/parent/book/[tutorId]              Book lớp (chọn con, môn, lịch, ghi chú)
/parent/bookings                    Danh sách booking
/parent/bookings/[id]               Chi tiết booking (sessions, thanh toán tuần, chat)
/parent/bookings/[id]/trial-review  Đánh giá sau buổi học thử (OK / Không OK)
/parent/wallet                      Ví phụ huynh (nạp tiền, số dư, lịch sử)
/parent/wallet/deposit              Nạp tiền (VNPay / Chuyển khoản)
/parent/reviews                     Đánh giá đã viết
/parent/notifications               Thông báo
/parent/profile                     Hồ sơ cá nhân
```

### Trang công khai

```
/                                   Trang chủ (hero, cách hoạt động, gia sư nổi bật, thống kê)
/how-it-works                       Cách hoạt động (3 bước, so sánh vs trung tâm)
/find-tutor                         Tìm gia sư (public, cần đăng nhập để book)
/tutor/[slug]                       Hồ sơ công khai gia sư (reviews, môn dạy, giá)
/register                           Đăng ký (chọn: Tôi là Gia sư / Tôi là Phụ huynh)
/register/tutor                     Đăng ký gia sư (thông tin + upload xác thực)
/register/parent                    Đăng ký phụ huynh
/login                              Đăng nhập
/forgot-password                    Quên mật khẩu
/about                              Giới thiệu
/faq                                Câu hỏi thường gặp
/terms                              Điều khoản sử dụng
/privacy                            Chính sách bảo mật
```

---

## Logic nghiệp vụ

### Luồng 1: Đăng ký gia sư + Xác thực
```
Sinh viên vào /register/tutor → Nhập thông tin cá nhân
  → Tạo tài khoản (role: TUTOR)
  → Tạo TutorProfile (verificationStatus: PENDING)
  → Upload: ảnh thẻ sinh viên + bảng điểm + CCCD
  → Admin nhận notification "Hồ sơ mới cần duyệt"
  → Admin vào /admin/verifications/[id]
    → Xem ảnh xác thực, đối chiếu thông tin
    → Duyệt (APPROVED) → Gia sư xuất hiện trên tìm kiếm, có badge ✓ Đã xác thực
    → Từ chối (REJECTED + lý do) → Gia sư nhận email, có thể upload lại (RESUBMIT)
  → Gia sư CHƯA xác thực → KHÔNG hiển thị trên kết quả tìm kiếm
```

### Luồng 2: Phụ huynh tìm & book gia sư
```
Phụ huynh vào /parent/find-tutor
  → Filter: môn, lớp, khu vực, giá min-max, rating, giới tính, hình thức (online/offline)
  → Kết quả: danh sách gia sư ĐÃ XÁC THỰC (có badge ✓)
  → Bấm vào → Xem hồ sơ chi tiết (bio, trường, GPA, reviews, tỷ lệ phản hồi)
  → Bấm "Book gia sư" → /parent/book/[tutorId]
    → Chọn con em (từ danh sách children)
    → Chọn môn + lớp + hình thức
    → Chọn lịch học (ngày trong tuần + giờ)
    → Ghi chú cho gia sư
  → Tạo Booking (status: PENDING)
  → Gia sư nhận notification
```

### Luồng 3: Gia sư nhận/từ chối booking
```
Gia sư nhận notification "Booking mới"
  → Vào /tutor/bookings/[id] → Xem thông tin: môn, lớp, lịch học, ghi chú phụ huynh
  → Chấp nhận → status: TUTOR_ACCEPTED
    → Tự động đề xuất ngày học thử (buổi đầu tiên theo lịch)
    → Phụ huynh nhận notification "Gia sư đã nhận, lịch học thử: ..."
  → Từ chối → status: CANCELLED + lý do
    → Phụ huynh nhận notification + gợi ý gia sư khác
  → Nếu gia sư không phản hồi trong 48h → Auto cancel + giảm responseRate
```

### Luồng 4: Buổi học thử
```
Buổi học thử (isTrial = true):
  → Tới giờ dạy → Gia sư check-in (tutorCheckedInAt)
  → Sau buổi học → Phụ huynh nhận notification "Đánh giá buổi học thử"
  → Phụ huynh vào /parent/bookings/[id]/trial-review
    → OK (PARENT_CONFIRMED):
      - Booking status → ACTIVE
      - Hệ thống HOLD tiền tuần đầu từ ví phụ huynh
      - Nếu ví không đủ → Yêu cầu nạp thêm, booking PAUSED
      - Tạo sessions cho tuần tiếp theo
      - Mở ChatRoom
    → Không OK:
      - Booking status → CANCELLED
      - KHÔNG trừ tiền (buổi thử miễn phí)
      - Phụ huynh có thể ghi lý do
      - Gợi ý gia sư khác
  → Nếu phụ huynh không phản hồi trong 72h → Tự động nhắc nhở (tối đa 2 lần)
```

### Luồng 5: Học đều đặn + Thanh toán hàng tuần
```
Booking ACTIVE → Sessions được tạo tự động mỗi tuần theo lịch:
  → Mỗi buổi:
    - Gia sư check-in (bấm nút khi bắt đầu dạy)
    - Sau buổi: Phụ huynh xác nhận (PARENT_CONFIRMED → COMPLETED)
    - Nếu phụ huynh không xác nhận trong 24h → Tự động COMPLETED
    - Nếu gia sư không check-in → MISSED_TUTOR → giảm completionRate

Thanh toán (Cron: Chủ nhật 23:59):
  → Với mỗi Booking ACTIVE:
    - Đếm sessions COMPLETED trong tuần
    - Tạo WeeklyPayout:
      totalAmount = completedSessions × pricePerSession
      platformFee = totalAmount × platformFeePercent%
      tutorPayout = totalAmount - platformFee
    - Chuyển tutorPayout vào ví gia sư
    - Trừ totalAmount từ holdBalance phụ huynh
    - HOLD tiền tuần tiếp theo
    - Gửi email tóm tắt cho cả hai bên
```

### Luồng 6: Nạp tiền vào ví
```
Phụ huynh vào /parent/wallet/deposit → Chọn số tiền
  → VNPay: Redirect → Thanh toán → Callback → Cộng vào wallet.balance
  → Chuyển khoản:
    - Hiển thị thông tin tài khoản nền tảng + mã giao dịch
    - Phụ huynh chuyển khoản + upload biên lai
    - Admin vào /admin/finance/deposits → Xác nhận → Cộng vào wallet.balance
```

### Luồng 7: Gia sư rút tiền
```
Gia sư vào /tutor/wallet → Bấm "Rút tiền"
  → Nhập số tiền (≤ wallet.balance), thông tin ngân hàng
  → Tạo WalletTransaction (type: WITHDRAWAL, status: PENDING)
  → Admin vào /admin/finance/payouts → Xác nhận đã chuyển → status: COMPLETED
  → Trừ wallet.balance, cộng wallet.totalWithdrawn
  → Gia sư nhận notification + email
```

### Luồng 8: Tranh chấp
```
Phụ huynh hoặc gia sư vào booking → Bấm "Báo cáo vấn đề"
  → Mô tả vấn đề + upload bằng chứng
  → Tạo Dispute (status: OPEN)
  → Admin nhận notification
  → Admin điều tra → Xem chat, sessions, reviews
  → Quyết định:
    - RESOLVED_REFUND: Hoàn tiền phụ huynh (toàn bộ hoặc 1 phần)
    - RESOLVED_NO_REFUND: Không hoàn tiền (gia sư đúng)
  → Gửi email giải thích cho cả hai bên
  → Nếu gia sư bị nhiều dispute → Xem xét ban tài khoản
```

---

## API Endpoints

### Auth
```
POST   /auth/register/tutor            (đăng ký gia sư)
POST   /auth/register/parent           (đăng ký phụ huynh)
POST   /auth/login
POST   /auth/refresh
POST   /auth/logout
GET    /auth/me
POST   /auth/forgot-password
POST   /auth/reset-password
```

### Tutor Profiles
```
GET    /tutors                          (public: tìm kiếm gia sư đã xác thực)
GET    /tutors/featured                 (public: gia sư nổi bật)
GET    /tutors/:slug                    (public: hồ sơ công khai)
GET    /tutors/me                       (TUTOR: hồ sơ của mình)
PATCH  /tutors/me                       (TUTOR: cập nhật hồ sơ)
PATCH  /tutors/me/schedule              (TUTOR: cập nhật lịch rảnh)
POST   /tutors/me/verification          (TUTOR: upload ảnh xác thực)
PATCH  /tutors/me/verification          (TUTOR: upload lại khi bị từ chối)
```

### Tutor Verification (ADMIN)
```
GET    /admin/verifications             (danh sách hồ sơ cần duyệt)
GET    /admin/verifications/:id         (chi tiết)
PATCH  /admin/verifications/:id/approve (duyệt)
PATCH  /admin/verifications/:id/reject  (từ chối + lý do)
```

### Parent Profiles
```
GET    /parents/me                      (PARENT: hồ sơ)
PATCH  /parents/me                      (PARENT: cập nhật)
```

### Children
```
GET    /children                        (PARENT: danh sách con em)
POST   /children                        (PARENT: thêm con)
PATCH  /children/:id                    (PARENT: sửa)
DELETE /children/:id                    (PARENT: xóa)
```

### Bookings
```
POST   /bookings                        (PARENT: tạo booking)
GET    /bookings                        (TUTOR/PARENT: bookings của mình / ADMIN: tất cả)
GET    /bookings/:id                    (chi tiết)
PATCH  /bookings/:id/accept             (TUTOR: chấp nhận)
PATCH  /bookings/:id/reject             (TUTOR: từ chối)
PATCH  /bookings/:id/trial-confirm      (PARENT: xác nhận sau học thử — OK)
PATCH  /bookings/:id/trial-reject       (PARENT: không OK sau học thử)
PATCH  /bookings/:id/pause              (PARENT/ADMIN: tạm dừng)
PATCH  /bookings/:id/resume             (PARENT/ADMIN: tiếp tục)
PATCH  /bookings/:id/complete           (ADMIN: hoàn thành)
PATCH  /bookings/:id/cancel             (PARENT/TUTOR: hủy + lý do)
```

### Sessions
```
GET    /bookings/:id/sessions           (danh sách buổi học)
PATCH  /sessions/:id/check-in           (TUTOR: check-in)
PATCH  /sessions/:id/confirm            (PARENT: xác nhận buổi học)
PATCH  /sessions/:id/cancel             (TUTOR/PARENT: hủy buổi)
PATCH  /sessions/:id/note               (TUTOR: ghi chú buổi học)
```

### Wallet
```
GET    /wallet                          (số dư + thống kê)
GET    /wallet/transactions             (lịch sử giao dịch)
POST   /wallet/deposit/vnpay            (PARENT: nạp qua VNPay)
POST   /wallet/deposit/vnpay/callback   (webhook VNPay)
POST   /wallet/deposit/bank-transfer    (PARENT: nạp chuyển khoản + biên lai)
POST   /wallet/withdraw                 (TUTOR: yêu cầu rút tiền)
```

### Finance (ADMIN)
```
GET    /admin/finance/overview          (tổng quan tài chính)
GET    /admin/finance/deposits          (danh sách nạp tiền chờ duyệt)
PATCH  /admin/finance/deposits/:id/confirm  (xác nhận nạp tiền CK)
GET    /admin/finance/payouts           (danh sách rút tiền chờ duyệt)
PATCH  /admin/finance/payouts/:id/confirm   (xác nhận rút tiền)
GET    /admin/finance/weekly-settlements    (thanh toán hàng tuần)
```

### Reviews
```
GET    /tutors/:id/reviews              (public: đánh giá gia sư)
POST   /bookings/:id/review             (PARENT: gửi đánh giá)
PATCH  /reviews/:id                     (PARENT: sửa đánh giá)
DELETE /reviews/:id                     (ADMIN: xóa)
```

### Chat
```
GET    /bookings/:id/chat               (lịch sử chat)
POST   /bookings/:id/chat               (gửi tin nhắn)
GET    /chat/unread-count               (số tin chưa đọc)
```

### Disputes
```
POST   /disputes                        (PARENT/TUTOR: tạo tranh chấp)
GET    /disputes                        (ADMIN: tất cả / user: của mình)
GET    /disputes/:id                    (chi tiết)
PATCH  /disputes/:id/resolve            (ADMIN: xử lý)
```

### Notifications
```
GET    /notifications                   (của user)
PATCH  /notifications/:id/read          (đánh dấu đã đọc)
PATCH  /notifications/read-all          (đọc tất cả)
GET    /notifications/unread-count      (số chưa đọc)
```

### Reports (ADMIN)
```
GET    /reports/revenue                 (doanh thu theo khoảng thời gian)
GET    /reports/bookings                (thống kê bookings)
GET    /reports/top-tutors              (gia sư top rating + thu nhập)
GET    /reports/subjects                (môn học phổ biến)
GET    /reports/regions                 (khu vực hoạt động)
GET    /reports/retention               (tỷ lệ tiếp tục sau học thử)
```

### Settings (ADMIN)
```
GET    /settings
PATCH  /settings
```

---

## Dữ liệu mẫu (Seed)

```typescript
// Tài khoản
{ email: "admin@tutorbooking.vn", fullName: "Admin Nền Tảng", role: "ADMIN", password: "Admin@123" }

// Gia sư đã xác thực
{ email: "minhthu@gmail.com", fullName: "Nguyễn Minh Thu", role: "TUTOR", gender: "FEMALE", password: "Tutor@123",
  profile: { university: "ĐH Bách Khoa HCM", major: "Toán Ứng Dụng", yearOfStudy: 3, gpa: 3.6,
    subjects: ["MATH", "PHYSICS"], gradeLevels: ["HIGH_10", "HIGH_11", "HIGH_12"],
    pricePerSession: 250000, city: "Hồ Chí Minh", districts: ["Quận 1", "Quận 3", "Bình Thạnh"],
    teachingMode: "BOTH", verificationStatus: "APPROVED", headline: "Gia sư Toán Lý - ĐHBK HCM" }}

{ email: "duchoang@gmail.com", fullName: "Trần Đức Hoàng", role: "TUTOR", gender: "MALE", password: "Tutor@123",
  profile: { university: "ĐH Sư Phạm HCM", major: "Sư phạm Tiếng Anh", yearOfStudy: 4, gpa: 3.8,
    subjects: ["ENGLISH", "IELTS"], gradeLevels: ["SECONDARY_6", "SECONDARY_7", "SECONDARY_8", "SECONDARY_9", "ADULT"],
    pricePerSession: 350000, city: "Hồ Chí Minh", districts: ["Quận 7", "Quận 4", "Nhà Bè"],
    teachingMode: "BOTH", verificationStatus: "APPROVED", headline: "Gia sư Tiếng Anh - IELTS 7.5" }}

{ email: "thaolinh@gmail.com", fullName: "Lê Thảo Linh", role: "TUTOR", gender: "FEMALE", password: "Tutor@123",
  profile: { university: "ĐH Khoa Học Tự Nhiên", major: "Hóa Học", yearOfStudy: 2, gpa: 3.4,
    subjects: ["CHEMISTRY", "BIOLOGY"], gradeLevels: ["HIGH_10", "HIGH_11", "HIGH_12"],
    pricePerSession: 200000, city: "Hồ Chí Minh", districts: ["Thủ Đức", "Quận 9", "Dĩ An"],
    teachingMode: "OFFLINE", verificationStatus: "APPROVED", headline: "Gia sư Hóa Sinh - ĐH KHTN" }}

// Gia sư chờ duyệt
{ email: "vannam@gmail.com", fullName: "Phạm Văn Nam", role: "TUTOR", gender: "MALE", password: "Tutor@123",
  profile: { university: "ĐH FPT", major: "Công Nghệ Thông Tin", yearOfStudy: 3, gpa: 3.2,
    subjects: ["INFORMATICS", "MATH"], gradeLevels: ["HIGH_10", "HIGH_11", "HIGH_12", "UNIVERSITY"],
    pricePerSession: 300000, city: "Hồ Chí Minh", teachingMode: "ONLINE",
    verificationStatus: "PENDING", headline: "Gia sư Tin Học - ĐH FPT" }}

// Phụ huynh
{ email: "chihoa.ph@gmail.com", fullName: "Trần Thị Chi Hoa", role: "PARENT", password: "Parent@123",
  profile: { city: "Hồ Chí Minh", district: "Quận 3" },
  children: [
    { fullName: "Trần Minh Khôi", gradeLevel: "HIGH_11", school: "THPT Lê Quý Đôn" },
    { fullName: "Trần Minh Ngọc", gradeLevel: "SECONDARY_8", school: "THCS Colette" }
  ]}

{ email: "anhvu.ph@gmail.com", fullName: "Nguyễn Anh Vũ", role: "PARENT", password: "Parent@123",
  profile: { city: "Hồ Chí Minh", district: "Quận 7" },
  children: [
    { fullName: "Nguyễn Hải Đăng", gradeLevel: "HIGH_10", school: "THPT Nguyễn Thị Minh Khai" }
  ]}

// Bookings mẫu (đủ trạng thái)
{ bookingNumber: "BK-20260301-001", parent: "chihoa.ph@gmail.com", tutor: "minhthu@gmail.com",
  child: "Trần Minh Khôi", subject: "MATH", gradeLevel: "HIGH_11", status: "ACTIVE",
  pricePerSession: 250000, sessionsPerWeek: 2, teachingMode: "OFFLINE",
  schedule: { "Thứ 3": "18:00-19:30", "Thứ 6": "18:00-19:30" } }

{ bookingNumber: "BK-20260305-002", parent: "anhvu.ph@gmail.com", tutor: "duchoang@gmail.com",
  child: "Nguyễn Hải Đăng", subject: "ENGLISH", gradeLevel: "HIGH_10", status: "TRIAL_SCHEDULED",
  pricePerSession: 350000, sessionsPerWeek: 2, teachingMode: "ONLINE",
  schedule: { "Thứ 2": "19:00-20:30", "Thứ 5": "19:00-20:30" } }

{ bookingNumber: "BK-20260310-003", parent: "chihoa.ph@gmail.com", tutor: "thaolinh@gmail.com",
  child: "Trần Minh Ngọc", subject: "CHEMISTRY", gradeLevel: "SECONDARY_8", status: "PENDING",
  pricePerSession: 200000, sessionsPerWeek: 1, teachingMode: "OFFLINE" }

// Wallet mẫu
{ user: "chihoa.ph@gmail.com", balance: 2500000, holdBalance: 500000, totalDeposit: 5000000, totalSpent: 2000000 }
{ user: "anhvu.ph@gmail.com", balance: 1000000, holdBalance: 0, totalDeposit: 1000000, totalSpent: 0 }
{ user: "minhthu@gmail.com", balance: 1760000, totalEarned: 2200000, totalWithdrawn: 440000 }
{ user: "duchoang@gmail.com", balance: 0, totalEarned: 0 }

// WeeklyPayout mẫu
{ booking: "BK-20260301-001", weekNumber: 1, completedSessions: 2, totalAmount: 500000,
  platformFee: 60000, tutorPayout: 440000, isPaid: true }
{ booking: "BK-20260301-001", weekNumber: 2, completedSessions: 2, totalAmount: 500000,
  platformFee: 60000, tutorPayout: 440000, isPaid: true }

// Reviews mẫu
{ author: "chihoa.ph@gmail.com", target: "minhthu@gmail.com", booking: "BK-20260301-001",
  rating: 5, content: "Bạn Thu dạy rất dễ hiểu, con tôi tiến bộ rõ rệt sau 2 tuần",
  teachingQuality: 5, punctuality: 5, communication: 5, patience: 5 }

// Dispute mẫu
// (không có — hệ thống mới, chưa có tranh chấp)
```

---

## Thứ tự build

```
Phase 1: Nền tảng
  1. Init Backend (NestJS + Prisma + PostgreSQL)
  2. Init Frontend (Next.js + Tailwind + shadcn cho admin)
  3. Database schema + migrations + seed
  4. Auth (đăng ký gia sư + đăng ký phụ huynh, đăng nhập, JWT, RBAC guards)
  5. Layout: Admin (shadcn) + Tutor dashboard (shadcn nhẹ) + Parent/Public (Minimalism)

Phase 2: Hồ sơ + Xác thực
  6. TutorProfile CRUD
  7. Upload xác thực (thẻ SV, bảng điểm, CCCD) → R2/S3
  8. Admin duyệt/từ chối hồ sơ gia sư
  9. ParentProfile + Children CRUD
  10. Trang hồ sơ công khai gia sư (có badge xác thực)

Phase 3: Tìm kiếm + Booking
  11. Trang tìm gia sư (filter môn, lớp, khu vực, giá, rating, giới tính, mode)
  12. Trang chi tiết gia sư (public)
  13. Flow booking (tạo → gia sư nhận/từ chối → lịch học thử)
  14. Buổi học thử (check-in, đánh giá, OK/Không OK)
  15. Booking ACTIVE → tạo sessions tự động

Phase 4: Tài chính (Escrow)
  16. Wallet system (ví phụ huynh + ví gia sư)
  17. Nạp tiền (VNPay + Chuyển khoản)
  18. Hold/Release tiền khi booking
  19. Thanh toán tự động hàng tuần (Cron)
  20. Rút tiền gia sư + Admin duyệt

Phase 5: Tương tác
  21. Session check-in/confirm flow
  22. Reviews + rating (sau mỗi tuần)
  23. Chat realtime (Socket.IO) giữa gia sư ↔ phụ huynh
  24. Notification system (in-app + email)
  25. Dispute handling

Phase 6: Dashboard + Báo cáo
  26. Admin dashboard (thống kê tổng quan, biểu đồ)
  27. Tutor dashboard (lịch dạy, thu nhập)
  28. Parent dashboard (con em, booking, lịch)
  29. Báo cáo doanh thu, gia sư top, môn hot, khu vực
  30. Tỷ lệ chuyển đổi (học thử → ACTIVE)

Phase 7: Hoàn thiện
  31. Trang chủ public (hero, cách hoạt động, so sánh vs trung tâm)
  32. SEO (meta tags, sitemap, structured data)
  33. Responsive (mobile-first cho trang phụ huynh)
  34. FAQ, Terms, Privacy
  35. Performance (lazy load, caching, pagination)
  36. Kiểm tra bảo mật (ẩn thông tin liên lạc, rate limiting)
```

---

## Phong cách giao diện

```
Admin:  shadcn/ui (luôn luôn)
  - Dashboard: Card KPI, biểu đồ Recharts
  - Bảng: DataTable + filter + pagination

Tutor dashboard:  shadcn/ui (nhẹ, tập trung chức năng)
  - Calendar: Lịch dạy trong tuần
  - Cards: Thu nhập, booking, rating

Trang phụ huynh + Public:  Minimalism theme
  - Mục tiêu: TIN CẬY, CHUYÊN NGHIỆP, DỄ DÙNG
  - Màu chính: Trắng (#FFFFFF) + Xanh dương (#2563EB) + Đen (#111827)
  - Accent phụ: Xanh lá nhạt (#10B981) cho badge "Đã xác thực"
  - Font: Inter, regular/medium, cỡ chữ dễ đọc
  - Card gia sư: Avatar tròn, badge ✓, rating sao vàng, giá nổi bật
  - Search: Thanh tìm kiếm lớn, filter sidebar (desktop) / bottom sheet (mobile)
  - Trust signals: Badge "Đã xác thực", "X năm kinh nghiệm", "Y học sinh đang dạy"
  - Nút CTA: Màu xanh dương, rounded, nổi bật
  - Khoảng cách: Rộng rãi, thoáng, section padding 60-100px
  - Tham khảo: Preply.com, Superprof.vn, Vercel.com
```
