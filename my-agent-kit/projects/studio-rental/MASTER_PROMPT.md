# STUDIO RENTAL HUB — Master Prompt

Bạn là senior fullstack developer. Build cho tôi **STUDIO RENTAL HUB** — nền tảng cho thuê studio & thiết bị quay chụp. Giúp thợ ảnh/quay phim tìm studio trống theo thời gian thực từng giờ, đặt phòng + thuê thiết bị lẻ, thanh toán online, nhận mã mở cửa thông minh (smart lock) nếu thuê giờ tự phục vụ.

---

## Tổng quan sản phẩm

### Vấn đề
- Thợ ảnh/quay phim khó tìm studio nào đang trống lịch, nhất là khi cần đặt gấp
- Không biết thiết bị nào còn sẵn để thuê kèm
- Phải gọi điện/nhắn tin hỏi từng nơi, chờ phản hồi
- Quy trình đặt thủ công → dễ đặt trùng giờ (double-booking)

### Giải pháp STUDIO RENTAL HUB
- Lịch availability real-time từng giờ cho mỗi studio
- Thư viện ảnh 360° của studio (khách xem trước không gian)
- Giỏ hàng kết hợp: thuê phòng + thiết bị lẻ trong cùng 1 đơn
- Chống double-booking bằng database lock + optimistic concurrency
- Tính phí đặt cọc động (% tùy theo peak/off-peak, thời lượng, thiết bị)
- API phát mã smart lock cho khách thuê giờ tự phục vụ (không cần nhân viên)
- Check-in/check-out tự động, ghi nhận thời gian sử dụng thực tế

---

## Tech Stack — BẮT BUỘC

```
Backend:   NestJS 10 + Prisma + PostgreSQL 16 + Redis 7
Frontend:  Next.js (latest) + React + Tailwind 4
Admin UI:  shadcn/ui (luôn luôn)
Trang khách hàng: Glassmorphism theme (hiện đại, sáng tạo, phù hợp ngành ảnh)
Auth:      JWT httpOnly cookies + refresh token
Thanh toán: VNPay + Chuyển khoản ngân hàng
Upload:    Cloudflare R2 hoặc S3 (ảnh studio, ảnh 360°, ảnh thiết bị)
Email:     Resend hoặc SMTP (xác nhận booking, gửi mã smart lock, nhắc lịch)
Cron:      @nestjs/schedule (nhắc lịch, auto-release slot, hết hạn cọc)
Redis:     Distributed lock cho chống double-booking + cache availability
```

---

## RBAC — 3 Vai trò

```
ADMIN (Chủ studio / Quản lý)
  ✅ Toàn quyền: studio, thiết bị, bookings, tài chính, smart lock, cài đặt
  ✅ Quản lý STAFF
  ✅ Tạo/sửa bảng giá (peak/off-peak, theo giờ/nửa ngày/cả ngày)
  ✅ Cấu hình smart lock (API key, lock ID)
  ✅ Xem báo cáo doanh thu, công suất studio
  ✅ Duyệt hoàn tiền

STAFF (Nhân viên vận hành)
  ✅ Xem lịch bookings, check-in/check-out khách
  ✅ Kiểm tra tình trạng thiết bị trước/sau cho thuê
  ✅ Xử lý hỗ trợ khách (thay đổi giờ, sự cố)
  ✅ Cập nhật trạng thái thiết bị (sẵn sàng, đang sửa, hỏng)
  ❌ KHÔNG sửa giá, KHÔNG quản lý tài chính, KHÔNG cấu hình smart lock

CUSTOMER (Thợ ảnh / Quay phim / Khách thuê)
  ✅ Tìm studio theo vị trí, loại, ngày giờ trống
  ✅ Xem ảnh 360°, thông tin studio, thiết bị
  ✅ Đặt phòng + thuê thiết bị (giỏ hàng kết hợp)
  ✅ Thanh toán đặt cọc + phần còn lại
  ✅ Nhận mã smart lock (nếu tự phục vụ)
  ✅ Xem lịch sử booking, đánh giá
  ❌ KHÔNG truy cập admin
```

---

## Database Schema — Prisma

```prisma
enum UserRole {
  ADMIN
  STAFF
  CUSTOMER
}

enum UserStatus {
  ACTIVE
  INACTIVE
  BANNED
}

enum StudioType {
  PHOTOGRAPHY
  VIDEOGRAPHY
  PODCAST
  EVENT
  MULTI_PURPOSE
}

enum StudioStatus {
  ACTIVE
  MAINTENANCE
  INACTIVE
}

enum EquipmentCategory {
  CAMERA
  LENS
  LIGHTING
  BACKDROP
  AUDIO
  TRIPOD_STABILIZER
  PROP
  ACCESSORY
  OTHER
}

enum EquipmentStatus {
  AVAILABLE
  RENTED
  MAINTENANCE
  DAMAGED
  RETIRED
}

enum BookingStatus {
  PENDING_PAYMENT
  DEPOSIT_PAID
  FULLY_PAID
  CHECKED_IN
  CHECKED_OUT
  COMPLETED
  CANCELLED
  NO_SHOW
  REFUND_REQUESTED
  REFUNDED
}

enum BookingType {
  SELF_SERVICE
  STAFFED
}

enum TimeSlotStatus {
  AVAILABLE
  HELD
  BOOKED
  BLOCKED
}

enum PaymentStatus {
  PENDING
  SUCCESS
  FAILED
  REFUNDED
  PARTIALLY_REFUNDED
}

enum PaymentMethod {
  VNPAY
  BANK_TRANSFER
}

enum PaymentType {
  DEPOSIT
  REMAINING
  FULL
  DAMAGE_FEE
  OVERTIME_FEE
  REFUND
}

enum PricingTier {
  OFF_PEAK
  STANDARD
  PEAK
  WEEKEND
  HOLIDAY
}

enum SmartLockCodeStatus {
  ACTIVE
  USED
  EXPIRED
  REVOKED
}

enum ReviewStatus {
  PENDING
  APPROVED
  REJECTED
}

model User {
  id           String     @id @default(cuid())
  email        String     @unique
  passwordHash String?    @map("password_hash")
  fullName     String     @map("full_name")
  phone        String?
  avatar       String?
  role         UserRole   @default(CUSTOMER)
  status       UserStatus @default(ACTIVE)

  // Khách hàng
  company      String?
  taxCode      String?    @map("tax_code")

  createdAt DateTime @default(now()) @map("created_at")
  updatedAt DateTime @updatedAt @map("updated_at")

  bookings      Booking[]
  reviews       Review[]
  notifications Notification[]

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

model Studio {
  id          String @id @default(cuid())
  slug        String @unique
  name        String
  type        StudioType
  status      StudioStatus @default(ACTIVE)

  // Mô tả
  description  String  @db.Text
  shortDesc    String  @map("short_desc")
  area         Int                           // Diện tích m²
  maxCapacity  Int     @map("max_capacity")  // Số người tối đa

  // Hình ảnh
  thumbnail    String
  images       String[]
  images360    String[] @map("images_360")    // Ảnh 360°
  videoTour    String?  @map("video_tour")    // Video tour URL

  // Vị trí
  address      String
  city         String
  district     String
  latitude     Decimal?  @db.Decimal(10, 8)
  longitude    Decimal?  @db.Decimal(11, 8)
  directions   String?   @db.Text            // Hướng dẫn đi

  // Tiện nghi
  amenities    String[]                      // ["Điều hòa", "WiFi", "Phòng makeup", "Parking"]
  features     String[]                      // ["Trần cao 4m", "Cửa sổ lớn", "Phông nền sẵn"]

  // Smart lock
  hasSmartLock     Boolean @default(false) @map("has_smart_lock")
  smartLockId      String? @map("smart_lock_id")
  allowSelfService Boolean @default(false) @map("allow_self_service")

  // Giờ hoạt động
  openTime     String @default("07:00") @map("open_time")   // HH:mm
  closeTime    String @default("22:00") @map("close_time")  // HH:mm
  minBookingHours Int @default(1) @map("min_booking_hours")
  maxBookingHours Int @default(12) @map("max_booking_hours")

  // Thống kê
  avgRating     Decimal @default(0) @map("avg_rating") @db.Decimal(3, 2)
  totalBookings Int     @default(0) @map("total_bookings")
  totalReviews  Int     @default(0) @map("total_reviews")

  isFeatured Boolean @default(false) @map("is_featured")
  sortOrder  Int     @default(0) @map("sort_order")

  createdAt DateTime @default(now()) @map("created_at")
  updatedAt DateTime @updatedAt @map("updated_at")

  pricingRules   StudioPricing[]
  timeSlots      TimeSlot[]
  bookings       Booking[]
  reviews        Review[]
  equipment      StudioEquipment[]
  blockedDates   BlockedDate[]

  @@index([type])
  @@index([status])
  @@index([city])
  @@index([isFeatured])
  @@map("studios")
}

model StudioPricing {
  id       String @id @default(cuid())
  studioId String @map("studio_id")

  tier          PricingTier
  pricePerHour  Decimal     @map("price_per_hour") @db.Decimal(15, 2)
  priceHalfDay  Decimal?    @map("price_half_day") @db.Decimal(15, 2)   // 4-5 giờ
  priceFullDay  Decimal?    @map("price_full_day") @db.Decimal(15, 2)   // 8+ giờ
  currency      String      @default("VND")

  // Quy tắc áp dụng
  dayOfWeek     Int[]       @map("day_of_week")    // 0=CN, 1=T2, ... 6=T7
  startTime     String?     @map("start_time")     // HH:mm (nếu peak theo giờ)
  endTime       String?     @map("end_time")       // HH:mm

  isActive Boolean @default(true) @map("is_active")

  createdAt DateTime @default(now()) @map("created_at")
  updatedAt DateTime @updatedAt @map("updated_at")

  studio Studio @relation(fields: [studioId], references: [id], onDelete: Cascade)

  @@index([studioId])
  @@map("studio_pricings")
}

model TimeSlot {
  id       String @id @default(cuid())
  studioId String @map("studio_id")

  date      DateTime       @db.Date
  startTime String         @map("start_time")    // HH:mm
  endTime   String         @map("end_time")      // HH:mm
  status    TimeSlotStatus @default(AVAILABLE)

  // Tạm giữ (khi khách đang thanh toán)
  heldBy     String?   @map("held_by")
  heldUntil  DateTime? @map("held_until")

  bookingId  String?   @map("booking_id")

  createdAt DateTime @default(now()) @map("created_at")
  updatedAt DateTime @updatedAt @map("updated_at")

  studio  Studio   @relation(fields: [studioId], references: [id], onDelete: Cascade)
  booking Booking? @relation(fields: [bookingId], references: [id])

  @@unique([studioId, date, startTime])
  @@index([studioId, date])
  @@index([status])
  @@index([heldUntil])
  @@map("time_slots")
}

model BlockedDate {
  id       String @id @default(cuid())
  studioId String @map("studio_id")

  date   DateTime @db.Date
  reason String?

  createdAt DateTime @default(now()) @map("created_at")

  studio Studio @relation(fields: [studioId], references: [id], onDelete: Cascade)

  @@unique([studioId, date])
  @@map("blocked_dates")
}

model Equipment {
  id          String @id @default(cuid())
  sku         String @unique
  name        String
  category    EquipmentCategory
  brand       String
  model       String

  description String? @db.Text
  specs       Json?
  thumbnail   String?
  images      String[]

  // Giá thuê
  pricePerHour Decimal @map("price_per_hour") @db.Decimal(15, 2)
  pricePerDay  Decimal @map("price_per_day") @db.Decimal(15, 2)
  depositAmount Decimal @map("deposit_amount") @db.Decimal(15, 2)
  replacementValue Decimal @map("replacement_value") @db.Decimal(15, 2)
  currency     String  @default("VND")

  // Trạng thái
  status       EquipmentStatus @default(AVAILABLE)
  condition    String?
  serialNumber String? @map("serial_number")
  purchaseDate DateTime? @map("purchase_date")

  // Số lượng (nếu có nhiều cái giống nhau)
  totalQuantity     Int @default(1) @map("total_quantity")
  availableQuantity Int @default(1) @map("available_quantity")

  isActive Boolean @default(true) @map("is_active")

  createdAt DateTime @default(now()) @map("created_at")
  updatedAt DateTime @updatedAt @map("updated_at")

  studioEquipment StudioEquipment[]
  bookingItems    BookingEquipment[]

  @@index([category])
  @@index([status])
  @@map("equipment")
}

model StudioEquipment {
  id          String @id @default(cuid())
  studioId    String @map("studio_id")
  equipmentId String @map("equipment_id")

  isIncluded Boolean @default(false) @map("is_included")

  studio    Studio    @relation(fields: [studioId], references: [id], onDelete: Cascade)
  equipment Equipment @relation(fields: [equipmentId], references: [id])

  @@unique([studioId, equipmentId])
  @@map("studio_equipment")
}

model Booking {
  id            String @id @default(cuid())
  bookingNumber String @unique @map("booking_number")
  userId        String @map("user_id")
  studioId      String @map("studio_id")

  status  BookingStatus @default(PENDING_PAYMENT)
  type    BookingType   @default(STAFFED)

  // Thời gian
  bookingDate  DateTime @map("booking_date") @db.Date
  startTime    String   @map("start_time")    // HH:mm
  endTime      String   @map("end_time")      // HH:mm
  totalHours   Decimal  @map("total_hours") @db.Decimal(4, 1)

  // Chi phí
  studioCost      Decimal @map("studio_cost") @db.Decimal(15, 2)
  equipmentCost   Decimal @default(0) @map("equipment_cost") @db.Decimal(15, 2)
  subtotal        Decimal @db.Decimal(15, 2)
  discountAmount  Decimal @default(0) @map("discount_amount") @db.Decimal(15, 2)
  totalAmount     Decimal @map("total_amount") @db.Decimal(15, 2)
  depositAmount   Decimal @map("deposit_amount") @db.Decimal(15, 2)
  depositPercent  Decimal @map("deposit_percent") @db.Decimal(5, 2)
  remainingAmount Decimal @map("remaining_amount") @db.Decimal(15, 2)
  currency        String  @default("VND")

  // Phí phát sinh
  overtimeFee  Decimal @default(0) @map("overtime_fee") @db.Decimal(15, 2)
  damageFee    Decimal @default(0) @map("damage_fee") @db.Decimal(15, 2)

  // Pricing tier áp dụng
  pricingTier PricingTier @map("pricing_tier")

  // Ghi chú
  customerNote String? @map("customer_note") @db.Text
  staffNote    String? @map("staff_note") @db.Text
  adminNote    String? @map("admin_note") @db.Text

  // Check-in / Check-out
  checkedInAt   DateTime? @map("checked_in_at")
  checkedOutAt  DateTime? @map("checked_out_at")
  checkedInBy   String?   @map("checked_in_by")
  checkedOutBy  String?   @map("checked_out_by")

  // Hủy
  cancelReason  String? @map("cancel_reason") @db.Text
  cancelledAt   DateTime? @map("cancelled_at")
  refundAmount  Decimal?  @map("refund_amount") @db.Decimal(15, 2)

  // Coupon
  couponCode String? @map("coupon_code")

  createdAt DateTime @default(now()) @map("created_at")
  updatedAt DateTime @updatedAt @map("updated_at")

  user           User              @relation(fields: [userId], references: [id])
  studio         Studio            @relation(fields: [studioId], references: [id])
  timeSlots      TimeSlot[]
  equipmentItems BookingEquipment[]
  payments       Payment[]
  smartLockCodes SmartLockCode[]
  review         Review?

  @@index([userId])
  @@index([studioId])
  @@index([status])
  @@index([bookingDate])
  @@map("bookings")
}

model BookingEquipment {
  id          String @id @default(cuid())
  bookingId   String @map("booking_id")
  equipmentId String @map("equipment_id")

  quantity      Int     @default(1)
  pricePerHour  Decimal @map("price_per_hour") @db.Decimal(15, 2)
  totalHours    Decimal @map("total_hours") @db.Decimal(4, 1)
  totalPrice    Decimal @map("total_price") @db.Decimal(15, 2)
  depositAmount Decimal @map("deposit_amount") @db.Decimal(15, 2)

  // Tình trạng trả
  conditionBefore String? @map("condition_before")
  conditionAfter  String? @map("condition_after")
  damageNote      String? @map("damage_note") @db.Text
  damageFee       Decimal @default(0) @map("damage_fee") @db.Decimal(15, 2)

  booking   Booking   @relation(fields: [bookingId], references: [id], onDelete: Cascade)
  equipment Equipment @relation(fields: [equipmentId], references: [id])

  @@index([bookingId])
  @@map("booking_equipment")
}

model Payment {
  id        String @id @default(cuid())
  bookingId String @map("booking_id")

  type     PaymentType
  method   PaymentMethod
  status   PaymentStatus @default(PENDING)
  amount   Decimal       @db.Decimal(15, 2)
  currency String        @default("VND")

  // Gateway
  vnpayTransId  String? @map("vnpay_trans_id")
  bankTransRef  String? @map("bank_trans_ref")
  receiptImage  String? @map("receipt_image")

  // Xác nhận
  confirmedById String?   @map("confirmed_by_id")
  confirmedAt   DateTime? @map("confirmed_at")

  paidAt    DateTime? @map("paid_at")
  createdAt DateTime  @default(now()) @map("created_at")

  booking Booking @relation(fields: [bookingId], references: [id])

  @@index([bookingId])
  @@index([status])
  @@map("payments")
}

model SmartLockCode {
  id        String @id @default(cuid())
  bookingId String @map("booking_id")

  code        String
  lockId      String              @map("lock_id")
  status      SmartLockCodeStatus @default(ACTIVE)

  validFrom   DateTime @map("valid_from")
  validUntil  DateTime @map("valid_until")

  usedAt      DateTime? @map("used_at")
  revokedAt   DateTime? @map("revoked_at")
  revokeReason String?  @map("revoke_reason")

  createdAt DateTime @default(now()) @map("created_at")

  booking Booking @relation(fields: [bookingId], references: [id])

  @@index([bookingId])
  @@index([code])
  @@index([status])
  @@map("smart_lock_codes")
}

model Coupon {
  id    String @id @default(cuid())
  code  String @unique

  description    String?
  discountType   String  @map("discount_type")    // "PERCENT" | "FIXED"
  discountValue  Decimal @map("discount_value") @db.Decimal(15, 2)
  maxDiscount    Decimal? @map("max_discount") @db.Decimal(15, 2)
  minBookingAmount Decimal? @map("min_booking_amount") @db.Decimal(15, 2)

  usageLimit    Int?     @map("usage_limit")
  usedCount     Int      @default(0) @map("used_count")
  validFrom     DateTime @map("valid_from")
  validUntil    DateTime @map("valid_until")

  isActive Boolean @default(true) @map("is_active")

  createdAt DateTime @default(now()) @map("created_at")
  updatedAt DateTime @updatedAt @map("updated_at")

  @@map("coupons")
}

model Review {
  id        String @id @default(cuid())
  bookingId String @unique @map("booking_id")
  userId    String @map("user_id")
  studioId  String @map("studio_id")

  rating   Int
  content  String @db.Text
  images   String[]
  status   ReviewStatus @default(PENDING)

  // Đánh giá chi tiết
  cleanlinessRating Int? @map("cleanliness_rating")
  equipmentRating   Int? @map("equipment_rating")
  locationRating    Int? @map("location_rating")
  valueRating       Int? @map("value_rating")

  // Phản hồi từ studio
  replyContent String?   @map("reply_content") @db.Text
  repliedAt    DateTime? @map("replied_at")

  createdAt DateTime @default(now()) @map("created_at")
  updatedAt DateTime @updatedAt @map("updated_at")

  booking Booking @relation(fields: [bookingId], references: [id])
  user    User    @relation(fields: [userId], references: [id])
  studio  Studio  @relation(fields: [studioId], references: [id])

  @@index([studioId])
  @@index([userId])
  @@map("reviews")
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

## Cơ chế chống Double-Booking

### Chiến lược: Redis Distributed Lock + Database Unique Constraint + Hold Timer

```typescript
async function bookTimeSlots(studioId: string, date: Date, startTime: string, endTime: string, userId: string) {
  const lockKey = `booking:lock:${studioId}:${date}`;

  // 1. Acquire Redis distributed lock (TTL 30s)
  const lock = await redisLock.acquire(lockKey, 30000);

  try {
    // 2. Kiểm tra tất cả time slots trong khoảng giờ → phải AVAILABLE
    const slots = await prisma.timeSlot.findMany({
      where: { studioId, date, startTime: { gte: startTime }, endTime: { lte: endTime } }
    });

    const allAvailable = slots.every(s => s.status === 'AVAILABLE');
    if (!allAvailable) throw new ConflictException('Khung giờ này đã có người đặt');

    // 3. HOLD tất cả slots (tạm giữ 15 phút để khách thanh toán)
    await prisma.timeSlot.updateMany({
      where: { id: { in: slots.map(s => s.id) } },
      data: { status: 'HELD', heldBy: userId, heldUntil: addMinutes(new Date(), 15) }
    });

    // 4. Tạo booking (PENDING_PAYMENT)
    const booking = await prisma.booking.create({ ... });

    return booking;
  } finally {
    // 5. Release lock
    await lock.release();
  }
}

// Cron: Mỗi phút kiểm tra HELD slots đã hết hạn → release về AVAILABLE
@Cron('* * * * *')
async function releaseExpiredHolds() {
  await prisma.timeSlot.updateMany({
    where: { status: 'HELD', heldUntil: { lt: new Date() } },
    data: { status: 'AVAILABLE', heldBy: null, heldUntil: null, bookingId: null }
  });
  // Cancel booking tương ứng
}
```

### Database constraint
```
@@unique([studioId, date, startTime])  // Không thể tạo 2 slot trùng
```

---

## Cơ chế tính phí đặt cọc động

```typescript
function calculateDeposit(booking: BookingInput): DepositResult {
  let depositPercent = 30; // Mặc định 30%

  // Peak hours (17:00-21:00 ngày thường, cả ngày cuối tuần) → 50%
  if (isPeakTime(booking)) depositPercent = 50;

  // Booking > 4 giờ → giảm 5%
  if (booking.totalHours > 4) depositPercent -= 5;

  // Có thuê thiết bị giá trị cao (>5tr) → +10%
  if (booking.equipmentValue > 5_000_000) depositPercent += 10;

  // Holiday → 70%
  if (isHoliday(booking.date)) depositPercent = 70;

  // Khách VIP (>10 bookings hoàn thành) → giảm 10%
  if (customer.completedBookings > 10) depositPercent -= 10;

  depositPercent = Math.max(20, Math.min(80, depositPercent)); // Clamp 20-80%

  const depositAmount = booking.totalAmount * depositPercent / 100;
  return { depositPercent, depositAmount, remainingAmount: booking.totalAmount - depositAmount };
}
```

---

## API Smart Lock (Tự phục vụ)

```typescript
// Khi booking FULLY_PAID + type SELF_SERVICE → phát mã mở cửa
async function generateSmartLockCode(booking: Booking): Promise<SmartLockCode> {
  // 1. Gọi API smart lock provider (TTLock, Nuki, August, hoặc custom)
  const code = await smartLockProvider.generateTemporaryCode({
    lockId: booking.studio.smartLockId,
    validFrom: combineDateAndTime(booking.bookingDate, booking.startTime),
    validUntil: combineDateAndTime(booking.bookingDate, booking.endTime),
    type: 'TEMPORARY_PIN',   // Mã PIN tạm thời
  });

  // 2. Lưu vào DB
  const lockCode = await prisma.smartLockCode.create({
    data: {
      bookingId: booking.id,
      code: code.pin,
      lockId: booking.studio.smartLockId,
      validFrom: code.validFrom,
      validUntil: code.validUntil,
      status: 'ACTIVE',
    }
  });

  // 3. Gửi mã qua email + notification (30 phút trước giờ thuê)
  await emailService.sendSmartLockCode(booking.user.email, {
    studioName: booking.studio.name,
    code: code.pin,
    validFrom: code.validFrom,
    validUntil: code.validUntil,
    instructions: 'Nhập mã PIN này trên bàn phím khóa cửa studio',
  });

  return lockCode;
}

// Cron: 30 phút trước giờ booking → gửi mã smart lock
// Cron: Sau giờ kết thúc → revoke mã (thu hồi quyền mở cửa)
// Cron: Auto check-in khi smart lock detect mở cửa lần đầu
```

---

## Tất cả trang cần build

### Admin Panel — prefix `/admin`

```
/admin                              Dashboard (bookings hôm nay, doanh thu tháng, công suất studio)
/admin/studios                      Danh sách studio (CRUD)
/admin/studios/new                  Thêm studio mới
/admin/studios/[id]                 Chi tiết studio (thông tin, lịch, giá, thiết bị, reviews)
/admin/studios/[id]/edit            Sửa studio
/admin/studios/[id]/pricing         Cấu hình bảng giá (peak/off-peak/weekend/holiday)
/admin/studios/[id]/gallery         Quản lý ảnh + ảnh 360°
/admin/studios/[id]/smart-lock      Cấu hình smart lock
/admin/studios/[id]/blocked-dates   Ngày nghỉ / bảo trì
/admin/equipment                    Danh sách thiết bị (CRUD)
/admin/equipment/new                Thêm thiết bị
/admin/equipment/[id]               Chi tiết thiết bị
/admin/equipment/[id]/edit          Sửa thiết bị
/admin/bookings                     Tất cả bookings (filter ngày, studio, trạng thái)
/admin/bookings/[id]                Chi tiết booking (thanh toán, smart lock, thiết bị)
/admin/bookings/calendar            Lịch bookings tất cả studio (calendar view)
/admin/payments                     Thanh toán (duyệt chuyển khoản, hoàn tiền)
/admin/coupons                      Quản lý mã giảm giá
/admin/coupons/new                  Tạo coupon
/admin/reviews                      Duyệt đánh giá + phản hồi
/admin/customers                    Danh sách khách hàng
/admin/customers/[id]               Chi tiết khách (bookings, chi tiêu)
/admin/reports                      Báo cáo (doanh thu, công suất, thiết bị phổ biến)
/admin/reports/revenue              Doanh thu theo khoảng thời gian
/admin/reports/occupancy            Tỷ lệ lấp đầy studio
/admin/reports/equipment            Thống kê thiết bị cho thuê
/admin/staff                        Quản lý nhân viên
/admin/settings                     Cài đặt (đặt cọc mặc định, hold time, smart lock API)
```

### Trang Staff — prefix `/staff`

```
/staff                              Dashboard (bookings hôm nay, check-in/out cần xử lý)
/staff/bookings                     Lịch bookings hôm nay (theo studio)
/staff/bookings/[id]                Chi tiết booking + check-in/check-out
/staff/bookings/[id]/equipment-check Kiểm tra thiết bị trước/sau
/staff/equipment                    Trạng thái thiết bị (sẵn/đang thuê/đang sửa)
/staff/calendar                     Lịch tất cả studio hôm nay/tuần này
/staff/notifications                Thông báo
```

### Trang Khách hàng — giao diện Glassmorphism

```
/                                   Trang chủ (hero, studio nổi bật, tìm kiếm nhanh)
/studios                            Tìm studio (filter loại, vị trí, ngày giờ, giá, tiện nghi)
/studios/[slug]                     Chi tiết studio (ảnh 360°, calendar availability, thiết bị, reviews)
/studios/[slug]/book                Đặt studio (chọn giờ + thiết bị → giỏ hàng)
/equipment                          Duyệt thiết bị cho thuê
/cart                               Giỏ hàng (studio + thiết bị)
/checkout                           Thanh toán (đặt cọc hoặc trả full)
/login                              Đăng nhập
/register                           Đăng ký
/forgot-password                    Quên mật khẩu
/account                            Dashboard khách (bookings sắp tới, lịch sử)
/account/bookings                   Danh sách bookings
/account/bookings/[id]              Chi tiết booking + mã smart lock + hướng dẫn
/account/bookings/[id]/review       Đánh giá sau khi sử dụng
/account/profile                    Hồ sơ cá nhân
/account/notifications              Thông báo
```

---

## Logic nghiệp vụ

### Luồng 1: Tìm studio + Xem lịch trống real-time
```
Khách vào /studios → Filter: loại studio, ngày, giờ bắt đầu, giờ kết thúc, khu vực
  → Backend query TimeSlot: tìm studio có slots AVAILABLE liên tục trong khoảng giờ yêu cầu
  → Kết quả: danh sách studio + giá theo tier (tự tính peak/off-peak)
  → Bấm vào studio → /studios/[slug]
    → Xem ảnh 360° (xoay 360 độ trong viewer)
    → Xem calendar availability (ô giờ xanh = trống, đỏ = đã đặt, vàng = đang giữ)
    → Xem thiết bị sẵn có tại studio
    → Xem reviews từ khách trước
```

### Luồng 2: Đặt phòng + thiết bị (Giỏ hàng kết hợp)
```
Khách chọn ngày + giờ bắt đầu + giờ kết thúc trên calendar
  → Chọn thêm thiết bị lẻ (nếu cần): camera, đèn, backdrop, v.v.
  → Bấm "Thêm vào giỏ" → /cart
  → Giỏ hàng hiển thị:
    - Studio: [tên], [ngày], [giờ], [tiền phòng]
    - Thiết bị 1: [tên], [số lượng], [tiền]
    - Thiết bị 2: ...
    - Phí đặt cọc: [x%] = [số tiền]
    - Nhập coupon (nếu có)
    - Tổng cộng
  → Bấm "Đặt" → Backend:
    1. Acquire Redis lock
    2. Kiểm tra slots vẫn AVAILABLE
    3. Kiểm tra equipment availableQuantity đủ
    4. HOLD slots (15 phút)
    5. Giảm equipment availableQuantity
    6. Tạo Booking + BookingEquipment
    7. Tính depositAmount (đặt cọc động)
    8. Release lock
  → Redirect /checkout
```

### Luồng 3: Thanh toán
```
/checkout → Hiển thị: đặt cọc [x%] hoặc trả full
  → Chọn phương thức: VNPay / Chuyển khoản
  → VNPay: Redirect → Thanh toán → Callback:
    - Deposit: status → DEPOSIT_PAID, slots → BOOKED
    - Full: status → FULLY_PAID, slots → BOOKED
  → Chuyển khoản: Upload biên lai → Admin/Staff xác nhận
  → Nếu không thanh toán trong 15 phút:
    - Release tất cả HELD slots về AVAILABLE
    - Hoàn lại equipment availableQuantity
    - Cancel booking
  → Khi DEPOSIT_PAID:
    - Gửi email xác nhận booking
    - Nhắc thanh toán phần còn lại trước 24h booking
  → Khi FULLY_PAID + SELF_SERVICE:
    - Tạo SmartLockCode (gửi 30 phút trước giờ thuê)
```

### Luồng 4: Smart Lock — Tự phục vụ
```
30 phút trước giờ thuê (Cron):
  → Với mỗi booking SELF_SERVICE + FULLY_PAID:
    - Gọi API smart lock → tạo mã PIN tạm thời
    - Lưu SmartLockCode
    - Gửi email + notification cho khách: mã PIN + hướng dẫn sử dụng
  → Khách đến studio → Nhập mã PIN → Cửa mở
  → Smart lock callback (webhook) → Ghi nhận checkedInAt
  → Khi hết giờ thuê:
    - Gửi notification "Còn 15 phút"
    - Sau giờ kết thúc: revoke mã PIN (cửa không mở được nữa)
    - Ghi nhận checkedOutAt = endTime
  → Nếu khách ở quá giờ (detected by smart lock):
    - Tính overtimeFee = thời gian quá × 1.5 × pricePerHour
    - Tạo Payment (OVERTIME_FEE)
    - Gửi notification + email
```

### Luồng 5: Check-in/Check-out có nhân viên (STAFFED)
```
Booking STAFFED + FULLY_PAID:
  → Khách đến → Staff bấm "Check-in" → checkedInAt = now()
  → Staff kiểm tra thiết bị cho thuê → Ghi conditionBefore
  → Khách sử dụng studio
  → Hết giờ → Staff bấm "Check-out" → checkedOutAt = now()
  → Staff kiểm tra thiết bị → Ghi conditionAfter
  → Nếu thiết bị hư hỏng → Ghi damageNote + damageFee
  → Tạo Payment (DAMAGE_FEE) nếu có
  → Booking → COMPLETED
  → Hoàn lại equipment availableQuantity
  → Gửi email tóm tắt + link đánh giá
```

### Luồng 6: Hủy booking + Hoàn tiền
```
Khách hủy booking:
  → Trước 48h: Hoàn 100% đặt cọc
  → Trước 24h: Hoàn 50% đặt cọc
  → Dưới 24h: Không hoàn cọc
  → Backend:
    - Booking → CANCELLED
    - Release TimeSlots → AVAILABLE
    - Hoàn lại equipment availableQuantity
    - Revoke SmartLockCode (nếu có)
    - Tạo Payment (REFUND) theo chính sách
    - Gửi email xác nhận hủy + hoàn tiền
```

### Luồng 7: Báo cáo + Thống kê
```
ADMIN vào /admin/reports:
  → Doanh thu: theo khoảng thời gian, theo studio (bar chart)
  → Công suất: tỷ lệ lấp đầy từng studio theo ngày/tuần/tháng (heatmap)
  → Thiết bị: top thiết bị được thuê nhiều, doanh thu thiết bị
  → Khung giờ: giờ nào đông nhất, ngày nào đông nhất
  → Khách hàng: top khách chi tiêu, khách quay lại
  → So sánh tháng này vs tháng trước
```

---

## API Endpoints

### Auth
```
POST   /auth/register
POST   /auth/login
POST   /auth/refresh
POST   /auth/logout
GET    /auth/me
POST   /auth/forgot-password
POST   /auth/reset-password
```

### Studios
```
GET    /studios                         (public: tìm studio, filter loại/vị trí/ngày giờ)
GET    /studios/featured                (public: studio nổi bật)
GET    /studios/:slug                   (public: chi tiết)
GET    /studios/:slug/availability      (public: lịch trống real-time theo ngày)
GET    /studios/:slug/equipment         (public: thiết bị sẵn có)
GET    /studios/:slug/pricing           (public: bảng giá)
POST   /studios                         (ADMIN: tạo)
PATCH  /studios/:id                     (ADMIN: sửa)
DELETE /studios/:id                     (ADMIN: ngưng hoạt động)
POST   /studios/:id/upload-images       (ADMIN: upload ảnh thường)
POST   /studios/:id/upload-360          (ADMIN: upload ảnh 360°)
POST   /studios/:id/blocked-dates       (ADMIN: thêm ngày nghỉ)
DELETE /studios/:id/blocked-dates/:dateId (ADMIN: bỏ ngày nghỉ)
```

### Studio Pricing
```
GET    /studios/:id/pricing-rules       (ADMIN: danh sách pricing rules)
POST   /studios/:id/pricing-rules       (ADMIN: tạo rule)
PATCH  /pricing-rules/:id               (ADMIN: sửa)
DELETE /pricing-rules/:id               (ADMIN: xóa)
```

### Studio Smart Lock
```
GET    /studios/:id/smart-lock          (ADMIN: cấu hình smart lock)
PATCH  /studios/:id/smart-lock          (ADMIN: cập nhật)
POST   /studios/:id/smart-lock/test     (ADMIN: test kết nối)
```

### Equipment
```
GET    /equipment                       (public: danh sách thiết bị, filter category/status)
GET    /equipment/:id                   (public: chi tiết)
POST   /equipment                       (ADMIN: tạo)
PATCH  /equipment/:id                   (ADMIN/STAFF: sửa)
DELETE /equipment/:id                   (ADMIN: retire)
PATCH  /equipment/:id/status            (STAFF: cập nhật trạng thái)
POST   /equipment/:id/upload-images     (ADMIN: upload ảnh)
```

### Studio Equipment (gán thiết bị cho studio)
```
GET    /studios/:id/equipment           (thiết bị của studio)
POST   /studios/:id/equipment           (ADMIN: gán)
DELETE /studios/:id/equipment/:equipId  (ADMIN: bỏ gán)
```

### Bookings
```
POST   /bookings                        (CUSTOMER: đặt phòng + thiết bị)
GET    /bookings                        (CUSTOMER: của mình / ADMIN: tất cả)
GET    /bookings/:id                    (chi tiết)
PATCH  /bookings/:id/cancel             (CUSTOMER: hủy + chính sách hoàn tiền)
PATCH  /bookings/:id/check-in           (STAFF: check-in khách)
PATCH  /bookings/:id/check-out          (STAFF: check-out + kiểm tra thiết bị)
GET    /bookings/:id/smart-lock-code    (CUSTOMER: lấy mã smart lock)
GET    /bookings/calendar               (ADMIN/STAFF: calendar view)
```

### Booking Equipment Check
```
PATCH  /bookings/:id/equipment/:itemId/condition-before  (STAFF: ghi trước)
PATCH  /bookings/:id/equipment/:itemId/condition-after   (STAFF: ghi sau + damage)
```

### Payments
```
POST   /payments/deposit/vnpay          (CUSTOMER: đặt cọc qua VNPay)
POST   /payments/remaining/vnpay        (CUSTOMER: thanh toán còn lại)
POST   /payments/full/vnpay             (CUSTOMER: trả full)
POST   /payments/vnpay/callback         (webhook VNPay)
POST   /payments/bank-transfer          (CUSTOMER: chuyển khoản + biên lai)
PATCH  /payments/:id/confirm            (ADMIN/STAFF: xác nhận CK)
POST   /payments/refund/:bookingId      (ADMIN: hoàn tiền)
GET    /payments                        (ADMIN: tất cả giao dịch)
```

### Coupons
```
GET    /coupons                         (ADMIN: danh sách)
POST   /coupons                         (ADMIN: tạo)
PATCH  /coupons/:id                     (ADMIN: sửa)
DELETE /coupons/:id                     (ADMIN: xóa)
POST   /coupons/validate                (CUSTOMER: kiểm tra mã)
```

### Reviews
```
GET    /studios/:slug/reviews           (public: đánh giá)
POST   /bookings/:id/review             (CUSTOMER: đánh giá sau sử dụng)
PATCH  /reviews/:id/approve             (ADMIN: duyệt)
PATCH  /reviews/:id/reject              (ADMIN: từ chối)
POST   /reviews/:id/reply               (ADMIN: phản hồi)
DELETE /reviews/:id                     (ADMIN: xóa)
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
GET    /reports/revenue/by-studio       (doanh thu theo studio)
GET    /reports/occupancy               (tỷ lệ lấp đầy)
GET    /reports/occupancy/heatmap       (heatmap giờ/ngày)
GET    /reports/equipment-usage         (thiết bị được thuê nhiều)
GET    /reports/customers               (top khách hàng)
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
{ email: "admin@studiohub.vn", fullName: "Admin Studio Hub", role: "ADMIN", password: "Admin@123" }
{ email: "staff1@studiohub.vn", fullName: "Nguyễn Thị Hương", role: "STAFF", password: "Staff@123" }
{ email: "staff2@studiohub.vn", fullName: "Trần Văn Hùng", role: "STAFF", password: "Staff@123" }
{ email: "photographer1@gmail.com", fullName: "Lê Minh Quân", role: "CUSTOMER", phone: "0901234567", company: "QM Photography", password: "Customer@123" }
{ email: "videographer1@gmail.com", fullName: "Phạm Hải Yến", role: "CUSTOMER", phone: "0912345678", company: "Yến Films", password: "Customer@123" }
{ email: "creator1@gmail.com", fullName: "Võ Đức Anh", role: "CUSTOMER", phone: "0923456789", password: "Customer@123" }

// Studios (4 studio)
{ slug: "white-box-studio", name: "White Box Studio", type: "PHOTOGRAPHY", area: 80, maxCapacity: 10,
  address: "123 Nguyễn Huệ, Q1", city: "Hồ Chí Minh", district: "Quận 1",
  amenities: ["Điều hòa", "WiFi", "Phòng makeup", "Toilet riêng", "Parking"],
  features: ["Trần cao 4m", "Tường trắng 3 mặt", "Cửa sổ lớn ánh sáng tự nhiên", "3 phông nền sẵn"],
  hasSmartLock: true, allowSelfService: true, openTime: "07:00", closeTime: "22:00",
  isFeatured: true, avgRating: 4.8 }

{ slug: "dark-room-studio", name: "Dark Room Studio", type: "VIDEOGRAPHY", area: 120, maxCapacity: 15,
  address: "456 Lý Tự Trọng, Q1", city: "Hồ Chí Minh", district: "Quận 1",
  amenities: ["Điều hòa", "WiFi", "Cách âm", "Green screen", "Parking"],
  features: ["Trần cao 5m", "Cách âm chuyên nghiệp", "Green screen 6x4m", "Hệ thống treo đèn rail"],
  hasSmartLock: false, allowSelfService: false, openTime: "08:00", closeTime: "23:00",
  isFeatured: true, avgRating: 4.6 }

{ slug: "podcast-corner", name: "Podcast Corner", type: "PODCAST", area: 25, maxCapacity: 4,
  address: "789 Hai Bà Trưng, Q3", city: "Hồ Chí Minh", district: "Quận 3",
  amenities: ["Điều hòa", "WiFi", "Cách âm", "Monitor"],
  features: ["Cách âm chuyên nghiệp", "2 mic condenser sẵn", "Audio interface sẵn", "Bàn podcast 4 người"],
  hasSmartLock: true, allowSelfService: true, openTime: "08:00", closeTime: "21:00",
  avgRating: 4.9 }

{ slug: "rooftop-studio", name: "Rooftop Studio", type: "MULTI_PURPOSE", area: 200, maxCapacity: 30,
  address: "321 Võ Văn Tần, Q3", city: "Hồ Chí Minh", district: "Quận 3",
  amenities: ["View thành phố", "WiFi", "Toilet", "Bàn ghế sự kiện", "Parking"],
  features: ["Sân thượng view 360°", "Phù hợp chụp ngoài trời", "Đèn fairy light sẵn", "Khu vực trong nhà + ngoài trời"],
  hasSmartLock: false, allowSelfService: false, openTime: "06:00", closeTime: "22:00",
  avgRating: 4.5 }

// Studio Pricing
{ studio: "white-box-studio", tier: "OFF_PEAK", pricePerHour: 300000, priceHalfDay: 1200000, priceFullDay: 2000000, dayOfWeek: [1,2,3,4,5], startTime: "07:00", endTime: "17:00" }
{ studio: "white-box-studio", tier: "PEAK", pricePerHour: 450000, priceHalfDay: 1800000, priceFullDay: 3000000, dayOfWeek: [1,2,3,4,5], startTime: "17:00", endTime: "22:00" }
{ studio: "white-box-studio", tier: "WEEKEND", pricePerHour: 500000, priceHalfDay: 2000000, priceFullDay: 3500000, dayOfWeek: [0,6] }
{ studio: "dark-room-studio", tier: "STANDARD", pricePerHour: 500000, priceHalfDay: 2000000, priceFullDay: 3500000, dayOfWeek: [1,2,3,4,5] }
{ studio: "dark-room-studio", tier: "WEEKEND", pricePerHour: 650000, priceHalfDay: 2600000, priceFullDay: 4500000, dayOfWeek: [0,6] }
{ studio: "podcast-corner", tier: "STANDARD", pricePerHour: 200000, priceHalfDay: 700000, dayOfWeek: [0,1,2,3,4,5,6] }
{ studio: "rooftop-studio", tier: "STANDARD", pricePerHour: 800000, priceHalfDay: 3000000, priceFullDay: 5000000, dayOfWeek: [1,2,3,4,5] }
{ studio: "rooftop-studio", tier: "WEEKEND", pricePerHour: 1200000, priceHalfDay: 4500000, priceFullDay: 7500000, dayOfWeek: [0,6] }

// Equipment (8 thiết bị)
{ sku: "CAM-SONY-A7IV", name: "Sony A7 IV Body", category: "CAMERA", brand: "Sony", model: "A7 IV",
  pricePerHour: 150000, pricePerDay: 800000, depositAmount: 5000000, replacementValue: 45000000, totalQuantity: 2, availableQuantity: 2 }
{ sku: "LENS-SONY-2470GM", name: "Sony 24-70mm f/2.8 GM II", category: "LENS", brand: "Sony", model: "FE 24-70mm f/2.8 GM II",
  pricePerHour: 100000, pricePerDay: 500000, depositAmount: 3000000, replacementValue: 35000000, totalQuantity: 2, availableQuantity: 2 }
{ sku: "LIGHT-GODOX-SL150", name: "Godox SL150 II Bi", category: "LIGHTING", brand: "Godox", model: "SL150 II Bi",
  pricePerHour: 50000, pricePerDay: 250000, depositAmount: 1000000, replacementValue: 8000000, totalQuantity: 4, availableQuantity: 4 }
{ sku: "LIGHT-NANLITE-FORZA", name: "Nanlite Forza 300B", category: "LIGHTING", brand: "Nanlite", model: "Forza 300B",
  pricePerHour: 80000, pricePerDay: 400000, depositAmount: 2000000, replacementValue: 18000000, totalQuantity: 2, availableQuantity: 2 }
{ sku: "BACK-SAVAGE-WHITE", name: "Phông nền trắng Savage 2.7x11m", category: "BACKDROP", brand: "Savage", model: "White 2.7x11m",
  pricePerHour: 30000, pricePerDay: 150000, depositAmount: 200000, replacementValue: 1500000, totalQuantity: 3, availableQuantity: 3 }
{ sku: "TRIPOD-MANFROTTO-190", name: "Tripod Manfrotto 190", category: "TRIPOD_STABILIZER", brand: "Manfrotto", model: "MT190XPRO4",
  pricePerHour: 30000, pricePerDay: 150000, depositAmount: 500000, replacementValue: 5000000, totalQuantity: 3, availableQuantity: 3 }
{ sku: "AUDIO-RODE-NTUSB", name: "Rode NT-USB Mini", category: "AUDIO", brand: "Rode", model: "NT-USB Mini",
  pricePerHour: 30000, pricePerDay: 150000, depositAmount: 300000, replacementValue: 2500000, totalQuantity: 4, availableQuantity: 4 }
{ sku: "STAB-DJI-RS3", name: "DJI RS 3 Pro", category: "TRIPOD_STABILIZER", brand: "DJI", model: "RS 3 Pro",
  pricePerHour: 80000, pricePerDay: 400000, depositAmount: 2000000, replacementValue: 18000000, totalQuantity: 1, availableQuantity: 1 }

// Bookings mẫu (đủ trạng thái)
{ bookingNumber: "SH-20260316-001", user: "photographer1@gmail.com", studio: "white-box-studio",
  status: "COMPLETED", type: "SELF_SERVICE", bookingDate: "2026-03-14", startTime: "09:00", endTime: "12:00",
  totalHours: 3, studioCost: 900000, equipmentCost: 450000, totalAmount: 1350000,
  depositAmount: 405000, pricingTier: "OFF_PEAK",
  equipment: [
    { sku: "LIGHT-GODOX-SL150", quantity: 2, pricePerHour: 50000, totalHours: 3, totalPrice: 300000 },
    { sku: "BACK-SAVAGE-WHITE", quantity: 1, pricePerHour: 30000, totalHours: 3, totalPrice: 90000, note: "Phông 3 không vết bẩn" }
  ]}

{ bookingNumber: "SH-20260316-002", user: "videographer1@gmail.com", studio: "dark-room-studio",
  status: "FULLY_PAID", type: "STAFFED", bookingDate: "2026-03-17", startTime: "14:00", endTime: "20:00",
  totalHours: 6, studioCost: 3250000, equipmentCost: 960000, totalAmount: 4210000,
  depositAmount: 2105000, pricingTier: "STANDARD",
  equipment: [
    { sku: "CAM-SONY-A7IV", quantity: 1, pricePerHour: 150000, totalHours: 6, totalPrice: 900000 },
    { sku: "STAB-DJI-RS3", quantity: 1, pricePerHour: 80000, totalHours: 6, totalPrice: 480000 }
  ]}

{ bookingNumber: "SH-20260316-003", user: "creator1@gmail.com", studio: "podcast-corner",
  status: "DEPOSIT_PAID", type: "SELF_SERVICE", bookingDate: "2026-03-18", startTime: "10:00", endTime: "13:00",
  totalHours: 3, studioCost: 600000, equipmentCost: 0, totalAmount: 600000,
  depositAmount: 180000, pricingTier: "STANDARD" }

{ bookingNumber: "SH-20260316-004", user: "photographer1@gmail.com", studio: "rooftop-studio",
  status: "CANCELLED", type: "STAFFED", bookingDate: "2026-03-20", startTime: "16:00", endTime: "19:00",
  cancelReason: "Thay đổi lịch chụp", refundAmount: 1200000 }

// Reviews mẫu
{ booking: "SH-20260316-001", user: "photographer1@gmail.com", studio: "white-box-studio",
  rating: 5, content: "Studio rất sạch, ánh sáng tự nhiên tuyệt vời, smart lock tiện lợi",
  cleanlinessRating: 5, equipmentRating: 4, locationRating: 5, valueRating: 4, status: "APPROVED" }

// Smart Lock Code mẫu
{ booking: "SH-20260316-001", code: "847293", lockId: "WBS-LOCK-01", status: "USED",
  validFrom: "2026-03-14T08:30", validUntil: "2026-03-14T12:30", usedAt: "2026-03-14T08:55" }
```

---

## Thứ tự build

```
Phase 1: Nền tảng
  1. Init Backend (NestJS + Prisma + PostgreSQL + Redis)
  2. Init Frontend (Next.js + Tailwind + shadcn cho admin)
  3. Database schema + migrations + seed
  4. Auth (đăng ký, đăng nhập, JWT, RBAC guards)
  5. Layout: Admin (shadcn) + Staff (shadcn nhẹ) + Customer (Glassmorphism)

Phase 2: Studio + Thiết bị
  6. Studios CRUD (admin)
  7. Upload ảnh thường + ảnh 360° (R2/S3)
  8. Viewer ảnh 360° (Pannellum hoặc Photo Sphere Viewer)
  9. Studio Pricing rules (peak/off-peak/weekend/holiday)
  10. Equipment CRUD (admin)
  11. Studio ↔ Equipment gán thiết bị
  12. Trang tìm studio (public: filter, search)
  13. Trang chi tiết studio (ảnh 360°, tiện nghi, giá)

Phase 3: Availability + Booking
  14. TimeSlot generation (tự động tạo slots theo giờ mở/đóng)
  15. Calendar availability real-time (xanh/đỏ/vàng)
  16. Blocked dates (ngày nghỉ, bảo trì)
  17. Booking flow (chọn giờ + thiết bị → giỏ hàng → đặt)
  18. Redis distributed lock — chống double-booking
  19. Hold mechanism (15 phút thanh toán)
  20. Cron release expired holds

Phase 4: Thanh toán + Smart Lock
  21. Tính phí đặt cọc động
  22. Thanh toán VNPay (deposit + remaining + full)
  23. Thanh toán chuyển khoản + admin xác nhận
  24. Coupon system
  25. Smart lock API integration
  26. Tạo + gửi mã PIN tạm thời (30 phút trước)
  27. Revoke mã sau khi hết giờ

Phase 5: Vận hành
  28. Staff check-in/check-out flow
  29. Equipment condition check (trước/sau)
  30. Damage fee + overtime fee
  31. Hủy booking + chính sách hoàn tiền
  32. Notification system (nhắc lịch, mã smart lock, thanh toán)
  33. Email templates

Phase 6: Đánh giá + Báo cáo
  34. Reviews + rating (đánh giá chi tiết + phản hồi)
  35. Admin dashboard (bookings hôm nay, doanh thu, công suất)
  36. Báo cáo doanh thu (theo studio, theo tháng)
  37. Heatmap tỷ lệ lấp đầy (giờ × ngày)
  38. Thống kê thiết bị cho thuê

Phase 7: Hoàn thiện
  39. Customer dashboard (bookings sắp tới, lịch sử)
  40. Trang chủ public (hero, studio nổi bật, tìm kiếm nhanh)
  41. SEO (meta tags, sitemap, structured data cho studio)
  42. Mobile responsive
  43. Performance (Redis cache availability, lazy load ảnh 360°)
  44. Kiểm tra bảo mật (rate limiting, smart lock code brute-force protection)
```

---

## Phong cách giao diện

```
Admin + Staff:  shadcn/ui (luôn luôn)
  - Dashboard: Card KPI, calendar lịch bookings, biểu đồ Recharts
  - Calendar: FullCalendar — hiển thị bookings theo studio/ngày
  - Bảng: DataTable filter + pagination

Trang khách hàng:  Glassmorphism theme
  - Mục tiêu: SÁNG TẠO, HIỆN ĐẠI, TRỰC QUAN — phù hợp ngành creative
  - Background: Gradient tím-xanh-hồng nhẹ (#667eea → #764ba2 → #f093fb)
  - Card: backdrop-blur-md, bg-white/20, border border-white/30, rounded-2xl
  - Nút: bg-white/25 hover:bg-white/40, backdrop-blur-sm
  - Text: Trắng trên nền gradient, đen trên card sáng
  - Font: Inter, regular/medium
  - Ảnh 360°: Viewer toàn trang, nút xoay/zoom trực quan
  - Calendar availability: Ô giờ với gradient xanh (trống) / đỏ mờ (đã đặt)
  - Giỏ hàng: Slide-over panel bên phải, glass effect
  - Khoảng cách: Rộng rãi, sections padding 60-100px
  - Tham khảo: Linear.app (glass elements), Stripe.com (gradients), Airbnb (booking UX)
```
