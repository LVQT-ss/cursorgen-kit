# FLEET MAINTENANCE TRACKER — Master Prompt

Bạn là senior fullstack developer. Build cho tôi **FLEET MAINTENANCE TRACKER** — hệ thống quản lý bảo trì đội xe giao hàng nhỏ. Giúp công ty logistics/nhà xe nhỏ theo dõi lịch bảo trì, đăng kiểm, bảo hiểm, chi phí sửa chữa — tránh hỏng hóc dọc đường, giảm downtime.

---

## Tổng quan sản phẩm

FLEET MAINTENANCE TRACKER giúp:
- Quản lý toàn bộ đội xe (thông tin, biển số, loại xe, năm sản xuất)
- Dashboard trạng thái xe theo màu: 🟢 Xanh (tốt), 🟡 Vàng (sắp bảo trì), 🔴 Đỏ (quá hạn/hỏng)
- Tự động tính ngày bảo trì tiếp theo dựa trên số km hiện tại và chu kỳ bảo trì
- Gửi email nhắc lịch đăng kiểm/bảo hiểm trước 1 tháng
- Lưu trữ toàn bộ hồ sơ sửa chữa, thay phụ tùng
- Biểu đồ chi phí bảo trì theo xe, theo tháng, theo loại bảo trì
- Tài xế tự cập nhật số km và báo sự cố từ điện thoại

---

## Tech Stack — BẮT BUỘC

```
Backend:   NestJS 10 + Prisma + PostgreSQL 16 + Redis 7
Frontend:  Next.js (latest) + React + Tailwind 4
Admin UI:  shadcn/ui (luôn luôn)
Trang tài xế: Minimalism theme (sạch, dễ dùng trên mobile)
Auth:      JWT httpOnly cookies + refresh token
Email:     Resend hoặc SMTP (gửi nhắc lịch bảo trì, đăng kiểm, bảo hiểm)
Cron:      @nestjs/schedule (kiểm tra hàng ngày → gửi nhắc nhở)
Upload:    Cloudflare R2 hoặc S3 (ảnh sự cố, biên lai sửa chữa)
```

---

## RBAC — 3 Vai trò

```
ADMIN (Chủ đội xe / Quản lý)
  ✅ Toàn quyền: xe, lịch bảo trì, tài xế, thợ máy, chi phí, báo cáo, cài đặt
  ✅ Quản lý nhân viên (MECHANIC, DRIVER)
  ✅ Duyệt chi phí sửa chữa
  ✅ Xem biểu đồ chi phí, thống kê đội xe

MECHANIC (Thợ máy / Kỹ thuật viên)
  ✅ Xem danh sách xe cần bảo trì
  ✅ Tiếp nhận và hoàn thành lệnh bảo trì
  ✅ Ghi nhận phụ tùng thay thế, chi phí
  ✅ Upload ảnh trước/sau sửa chữa
  ❌ KHÔNG quản lý tài xế, KHÔNG xem báo cáo tài chính, KHÔNG sửa cài đặt

DRIVER (Tài xế)
  ✅ Xem xe được giao và trạng thái bảo trì
  ✅ Cập nhật số km (odometer)
  ✅ Báo sự cố / hỏng hóc (kèm ảnh, mô tả)
  ✅ Xem lịch sử bảo trì xe mình lái
  ❌ KHÔNG truy cập admin, KHÔNG xem chi phí, KHÔNG quản lý xe khác
```

---

## Database Schema — Prisma

```prisma
enum UserRole {
  ADMIN
  MECHANIC
  DRIVER
}

enum UserStatus {
  ACTIVE
  INACTIVE
}

enum VehicleStatus {
  ACTIVE
  IN_MAINTENANCE
  DECOMMISSIONED
}

enum VehicleHealthStatus {
  GREEN
  YELLOW
  RED
}

enum VehicleType {
  MOTORCYCLE
  VAN
  TRUCK_SMALL
  TRUCK_MEDIUM
  TRUCK_LARGE
  CAR
}

enum FuelType {
  GASOLINE
  DIESEL
  ELECTRIC
  HYBRID
}

enum MaintenanceType {
  OIL_CHANGE
  TIRE_ROTATION
  TIRE_REPLACEMENT
  BRAKE_CHECK
  BRAKE_REPLACEMENT
  ENGINE_CHECK
  TRANSMISSION
  BATTERY
  AIR_FILTER
  COOLANT
  BELT_REPLACEMENT
  GENERAL_INSPECTION
  REGISTRATION_RENEWAL
  INSURANCE_RENEWAL
  OTHER
}

enum MaintenanceStatus {
  SCHEDULED
  IN_PROGRESS
  COMPLETED
  CANCELLED
  OVERDUE
}

enum MaintenancePriority {
  LOW
  MEDIUM
  HIGH
  CRITICAL
}

enum IncidentSeverity {
  MINOR
  MODERATE
  SEVERE
  CRITICAL
}

enum IncidentStatus {
  REPORTED
  ACKNOWLEDGED
  IN_REPAIR
  RESOLVED
  CLOSED
}

model User {
  id           String     @id @default(cuid())
  email        String     @unique
  passwordHash String?    @map("password_hash")
  fullName     String     @map("full_name")
  avatar       String?
  phone        String?
  role         UserRole   @default(DRIVER)
  status       UserStatus @default(ACTIVE)

  createdAt DateTime @default(now()) @map("created_at")
  updatedAt DateTime @updatedAt @map("updated_at")

  assignedVehicles  VehicleAssignment[]
  maintenanceTasks  MaintenanceRecord[]  @relation("MechanicMaintenance")
  incidents         Incident[]
  odometerLogs      OdometerLog[]
  notifications     Notification[]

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

model Vehicle {
  id             String        @id @default(cuid())
  licensePlate   String        @unique @map("license_plate")
  name           String
  type           VehicleType
  brand          String
  model          String
  year           Int
  color          String?
  vin            String?       @unique
  fuelType       FuelType      @map("fuel_type")

  status         VehicleStatus       @default(ACTIVE)
  healthStatus   VehicleHealthStatus @default(GREEN) @map("health_status")

  currentOdometer  Int       @default(0) @map("current_odometer")
  lastOdometerAt   DateTime? @map("last_odometer_at")

  // Đăng kiểm
  registrationExpiry  DateTime? @map("registration_expiry")
  // Bảo hiểm
  insuranceExpiry     DateTime? @map("insurance_expiry")

  // Chu kỳ bảo trì (km)
  oilChangeIntervalKm    Int @default(5000) @map("oil_change_interval_km")
  tireRotationIntervalKm Int @default(10000) @map("tire_rotation_interval_km")
  generalCheckIntervalKm Int @default(20000) @map("general_check_interval_km")

  // Lần bảo trì gần nhất (km)
  lastOilChangeKm      Int @default(0) @map("last_oil_change_km")
  lastTireRotationKm   Int @default(0) @map("last_tire_rotation_km")
  lastGeneralCheckKm   Int @default(0) @map("last_general_check_km")

  thumbnail    String?
  images       String[]
  notes        String?  @db.Text

  createdAt DateTime @default(now()) @map("created_at")
  updatedAt DateTime @updatedAt @map("updated_at")

  assignments       VehicleAssignment[]
  maintenanceRecords MaintenanceRecord[]
  incidents          Incident[]
  odometerLogs       OdometerLog[]
  maintenanceSchedules MaintenanceSchedule[]

  @@index([status])
  @@index([healthStatus])
  @@index([type])
  @@map("vehicles")
}

model VehicleAssignment {
  id        String   @id @default(cuid())
  vehicleId String   @map("vehicle_id")
  driverId  String   @map("driver_id")
  isPrimary Boolean  @default(false) @map("is_primary")

  assignedAt   DateTime  @default(now()) @map("assigned_at")
  unassignedAt DateTime? @map("unassigned_at")

  vehicle Vehicle @relation(fields: [vehicleId], references: [id])
  driver  User    @relation(fields: [driverId], references: [id])

  @@unique([vehicleId, driverId])
  @@index([driverId])
  @@map("vehicle_assignments")
}

model OdometerLog {
  id        String @id @default(cuid())
  vehicleId String @map("vehicle_id")
  driverId  String @map("driver_id")

  previousKm Int @map("previous_km")
  currentKm  Int @map("current_km")
  note       String?

  recordedAt DateTime @default(now()) @map("recorded_at")

  vehicle Vehicle @relation(fields: [vehicleId], references: [id])
  driver  User    @relation(fields: [driverId], references: [id])

  @@index([vehicleId])
  @@index([driverId])
  @@map("odometer_logs")
}

model MaintenanceSchedule {
  id        String @id @default(cuid())
  vehicleId String @map("vehicle_id")

  type            MaintenanceType
  intervalKm      Int?            @map("interval_km")
  intervalDays    Int?            @map("interval_days")
  nextDueKm       Int?            @map("next_due_km")
  nextDueDate     DateTime?       @map("next_due_date")
  lastCompletedAt DateTime?       @map("last_completed_at")
  lastCompletedKm Int?            @map("last_completed_km")

  isActive Boolean @default(true) @map("is_active")

  createdAt DateTime @default(now()) @map("created_at")
  updatedAt DateTime @updatedAt @map("updated_at")

  vehicle Vehicle @relation(fields: [vehicleId], references: [id])

  @@unique([vehicleId, type])
  @@index([nextDueDate])
  @@map("maintenance_schedules")
}

model MaintenanceRecord {
  id            String @id @default(cuid())
  recordNumber  String @unique @map("record_number")
  vehicleId     String @map("vehicle_id")
  mechanicId    String? @map("mechanic_id")

  type          MaintenanceType
  status        MaintenanceStatus @default(SCHEDULED)
  priority      MaintenancePriority @default(MEDIUM)

  description   String  @db.Text
  odometerAtService Int @map("odometer_at_service")

  // Chi phí
  laborCost     Decimal @default(0) @map("labor_cost") @db.Decimal(15, 2)
  partsCost     Decimal @default(0) @map("parts_cost") @db.Decimal(15, 2)
  totalCost     Decimal @default(0) @map("total_cost") @db.Decimal(15, 2)
  currency      String  @default("VND")

  // Thời gian
  scheduledDate DateTime  @map("scheduled_date")
  startedAt     DateTime? @map("started_at")
  completedAt   DateTime? @map("completed_at")
  cancelledAt   DateTime? @map("cancelled_at")

  // Ghi chú
  mechanicNotes String? @map("mechanic_notes") @db.Text
  adminNotes    String? @map("admin_notes") @db.Text
  images        String[]
  receiptImages String[] @map("receipt_images")

  createdAt DateTime @default(now()) @map("created_at")
  updatedAt DateTime @updatedAt @map("updated_at")

  vehicle  Vehicle @relation(fields: [vehicleId], references: [id])
  mechanic User?   @relation("MechanicMaintenance", fields: [mechanicId], references: [id])
  parts    MaintenancePart[]

  @@index([vehicleId])
  @@index([mechanicId])
  @@index([status])
  @@index([type])
  @@index([scheduledDate])
  @@map("maintenance_records")
}

model MaintenancePart {
  id                String @id @default(cuid())
  maintenanceId     String @map("maintenance_id")

  partName    String  @map("part_name")
  partNumber  String? @map("part_number")
  quantity    Int     @default(1)
  unitPrice   Decimal @map("unit_price") @db.Decimal(15, 2)
  totalPrice  Decimal @map("total_price") @db.Decimal(15, 2)
  supplier    String?

  createdAt DateTime @default(now()) @map("created_at")

  maintenance MaintenanceRecord @relation(fields: [maintenanceId], references: [id], onDelete: Cascade)

  @@index([maintenanceId])
  @@map("maintenance_parts")
}

model Incident {
  id            String @id @default(cuid())
  incidentNumber String @unique @map("incident_number")
  vehicleId     String @map("vehicle_id")
  reportedById  String @map("reported_by_id")

  severity    IncidentSeverity
  status      IncidentStatus @default(REPORTED)

  title       String
  description String @db.Text
  location    String?
  odometerAt  Int    @map("odometer_at")

  images      String[]

  reportedAt  DateTime  @default(now()) @map("reported_at")
  resolvedAt  DateTime? @map("resolved_at")

  // Liên kết bảo trì (nếu sự cố dẫn đến lệnh sửa)
  maintenanceRecordId String? @map("maintenance_record_id")

  vehicle    Vehicle @relation(fields: [vehicleId], references: [id])
  reportedBy User    @relation(fields: [reportedById], references: [id])

  @@index([vehicleId])
  @@index([reportedById])
  @@index([status])
  @@index([severity])
  @@map("incidents")
}

model Notification {
  id      String @id @default(cuid())
  userId  String @map("user_id")

  type    String
  title   String
  message String @db.Text
  data    Json?

  isRead  Boolean  @default(false) @map("is_read")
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

## Thuật toán tính trạng thái xe + ngày bảo trì

### Tính VehicleHealthStatus (chạy mỗi khi cập nhật km hoặc cron hàng ngày)

```typescript
function calculateHealthStatus(vehicle: Vehicle): VehicleHealthStatus {
  const now = new Date();
  const oneMonthFromNow = addDays(now, 30);

  // 🔴 RED — Quá hạn hoặc hỏng
  if (vehicle.registrationExpiry && vehicle.registrationExpiry < now) return 'RED';
  if (vehicle.insuranceExpiry && vehicle.insuranceExpiry < now) return 'RED';
  if (vehicle.currentOdometer - vehicle.lastOilChangeKm > vehicle.oilChangeIntervalKm) return 'RED';
  if (vehicle.currentOdometer - vehicle.lastTireRotationKm > vehicle.tireRotationIntervalKm) return 'RED';
  if (vehicle.currentOdometer - vehicle.lastGeneralCheckKm > vehicle.generalCheckIntervalKm) return 'RED';
  if (vehicle.status === 'IN_MAINTENANCE') return 'RED';

  // 🟡 YELLOW — Sắp đến hạn (trong 30 ngày hoặc 80% chu kỳ km)
  if (vehicle.registrationExpiry && vehicle.registrationExpiry < oneMonthFromNow) return 'YELLOW';
  if (vehicle.insuranceExpiry && vehicle.insuranceExpiry < oneMonthFromNow) return 'YELLOW';

  const oilUsed = vehicle.currentOdometer - vehicle.lastOilChangeKm;
  if (oilUsed >= vehicle.oilChangeIntervalKm * 0.8) return 'YELLOW';

  const tireUsed = vehicle.currentOdometer - vehicle.lastTireRotationKm;
  if (tireUsed >= vehicle.tireRotationIntervalKm * 0.8) return 'YELLOW';

  const checkUsed = vehicle.currentOdometer - vehicle.lastGeneralCheckKm;
  if (checkUsed >= vehicle.generalCheckIntervalKm * 0.8) return 'YELLOW';

  // 🟢 GREEN — Tốt
  return 'GREEN';
}
```

### Tính ngày bảo trì tiếp theo

```typescript
function calculateNextMaintenanceKm(vehicle: Vehicle, type: MaintenanceType): number {
  switch (type) {
    case 'OIL_CHANGE':
      return vehicle.lastOilChangeKm + vehicle.oilChangeIntervalKm;
    case 'TIRE_ROTATION':
      return vehicle.lastTireRotationKm + vehicle.tireRotationIntervalKm;
    case 'GENERAL_INSPECTION':
      return vehicle.lastGeneralCheckKm + vehicle.generalCheckIntervalKm;
  }
}

// Ước tính ngày dựa trên tốc độ km trung bình/ngày
function estimateNextMaintenanceDate(vehicle: Vehicle, nextKm: number): Date {
  const avgKmPerDay = calculateAvgKmPerDay(vehicle.id); // từ OdometerLog 30 ngày gần nhất
  const remainingKm = nextKm - vehicle.currentOdometer;
  const estimatedDays = Math.ceil(remainingKm / avgKmPerDay);
  return addDays(new Date(), estimatedDays);
}
```

### Cron job nhắc nhở (chạy 8:00 AM hàng ngày)

```typescript
// 1. Kiểm tra đăng kiểm hết hạn trong 30 ngày → gửi email ADMIN
// 2. Kiểm tra bảo hiểm hết hạn trong 30 ngày → gửi email ADMIN
// 3. Kiểm tra xe đạt 80% chu kỳ km → tạo notification ADMIN + DRIVER
// 4. Kiểm tra xe quá hạn bảo trì → gửi email ADMIN + đổi trạng thái RED
// 5. Cập nhật healthStatus cho tất cả xe ACTIVE
```

---

## Tất cả trang cần build

### Admin Panel — prefix `/admin`

```
/admin                              Dashboard (tổng xe, xe Xanh/Vàng/Đỏ, chi phí tháng, lịch sắp tới)
/admin/vehicles                     Danh sách xe (filter trạng thái, loại xe, tìm biển số)
/admin/vehicles/new                 Thêm xe mới
/admin/vehicles/[id]                Chi tiết xe (thông tin, lịch sử bảo trì, km, sự cố)
/admin/vehicles/[id]/edit           Sửa thông tin xe
/admin/maintenance                  Tất cả lệnh bảo trì (filter trạng thái, loại, xe)
/admin/maintenance/new              Tạo lệnh bảo trì mới
/admin/maintenance/[id]             Chi tiết lệnh bảo trì (phụ tùng, chi phí, ảnh)
/admin/maintenance/[id]/edit        Sửa lệnh bảo trì
/admin/maintenance/calendar         Lịch bảo trì dạng calendar
/admin/incidents                    Tất cả sự cố báo cáo
/admin/incidents/[id]               Chi tiết sự cố + tạo lệnh sửa chữa
/admin/drivers                      Danh sách tài xế + xe được giao
/admin/drivers/[id]                 Chi tiết tài xế (xe, km, sự cố)
/admin/mechanics                    Danh sách thợ máy
/admin/reports                      Báo cáo (chi phí theo xe, theo tháng, theo loại bảo trì)
/admin/reports/costs                Biểu đồ chi phí bảo trì
/admin/reports/vehicles             Thống kê sức khỏe đội xe
/admin/notifications                Thông báo hệ thống
/admin/settings                     Cài đặt (tên công ty, email, chu kỳ mặc định, ngưỡng nhắc)
```

### Trang Thợ máy — prefix `/mechanic`

```
/mechanic                           Dashboard (lệnh được giao, đang xử lý, hoàn thành hôm nay)
/mechanic/tasks                     Danh sách lệnh bảo trì được giao
/mechanic/tasks/[id]                Chi tiết lệnh (bắt đầu, ghi nhận phụ tùng, hoàn thành)
/mechanic/history                   Lịch sử công việc đã hoàn thành
/mechanic/profile                   Hồ sơ cá nhân
```

### Trang Tài xế — giao diện Minimalism (mobile-friendly)

```
/driver                             Dashboard (xe được giao, trạng thái, km hiện tại)
/driver/vehicle                     Thông tin chi tiết xe đang lái
/driver/odometer                    Cập nhật số km (form đơn giản)
/driver/incidents                   Danh sách sự cố đã báo
/driver/incidents/new               Báo sự cố mới (ảnh + mô tả + vị trí)
/driver/history                     Lịch sử bảo trì xe mình lái
/driver/notifications               Thông báo (nhắc bảo trì, đăng kiểm)
/driver/profile                     Hồ sơ cá nhân
```

### Trang chung

```
/login                              Đăng nhập
/forgot-password                    Quên mật khẩu
```

---

## Logic nghiệp vụ

### Luồng 1: Cập nhật số km (Odometer)
```
Tài xế mở /driver/odometer → Nhập số km mới
  → Backend kiểm tra: km mới > km cũ? (KHÔNG cho nhập nhỏ hơn)
  → Lưu OdometerLog (previousKm, currentKm)
  → Cập nhật vehicle.currentOdometer + lastOdometerAt
  → Chạy calculateHealthStatus() → cập nhật vehicle.healthStatus
  → Nếu healthStatus đổi sang YELLOW → tạo Notification cho ADMIN + DRIVER
  → Nếu healthStatus đổi sang RED → tạo Notification + gửi email ADMIN
  → Kiểm tra MaintenanceSchedule → cập nhật nextDueKm nếu cần
```

### Luồng 2: Tạo lệnh bảo trì
```
ADMIN vào /admin/maintenance/new → Chọn xe + loại bảo trì + ngày lịch + thợ máy
  → Tạo MaintenanceRecord (status: SCHEDULED)
  → Gửi Notification cho MECHANIC được giao
  → Gửi Notification cho DRIVER của xe đó
  → MECHANIC bấm "Bắt đầu" → status: IN_PROGRESS, startedAt = now()
  → MECHANIC ghi nhận phụ tùng (MaintenancePart) + chi phí
  → MECHANIC upload ảnh trước/sau
  → MECHANIC bấm "Hoàn thành" → status: COMPLETED, completedAt = now()
  → Backend tự động:
    - Cập nhật totalCost = laborCost + sum(partsCost)
    - Cập nhật vehicle.lastOilChangeKm (hoặc tương ứng) = odometerAtService
    - Chạy lại calculateHealthStatus()
    - Cập nhật MaintenanceSchedule.lastCompletedAt + nextDueKm
    - Gửi Notification cho ADMIN
```

### Luồng 3: Báo sự cố
```
Tài xế đang giao hàng, xe hỏng → Mở /driver/incidents/new
  → Nhập: tiêu đề, mô tả, mức độ (MINOR/MODERATE/SEVERE/CRITICAL), chụp ảnh, vị trí
  → Tạo Incident (status: REPORTED)
  → Gửi Notification cho ADMIN ngay lập tức
  → Nếu severity CRITICAL → gửi email ADMIN
  → ADMIN xem → bấm "Xác nhận" → status: ACKNOWLEDGED
  → ADMIN tạo lệnh bảo trì từ sự cố → link Incident ↔ MaintenanceRecord
  → Khi MaintenanceRecord COMPLETED → Incident status: RESOLVED → CLOSED
```

### Luồng 4: Nhắc đăng kiểm / bảo hiểm
```
Cron chạy 8:00 AM mỗi ngày:
  → Quét tất cả xe ACTIVE
  → Với mỗi xe:
    - registrationExpiry trong 30 ngày? → tạo Notification ADMIN + gửi email
    - registrationExpiry đã quá? → tạo Notification CRITICAL + vehicle.healthStatus = RED
    - insuranceExpiry trong 30 ngày? → tạo Notification ADMIN + gửi email
    - insuranceExpiry đã quá? → tạo Notification CRITICAL + vehicle.healthStatus = RED
  → Email gồm: biển số, loại giấy tờ, ngày hết hạn, số ngày còn lại
```

### Luồng 5: Gán xe cho tài xế
```
ADMIN vào /admin/drivers/[id] → Gán xe
  → Tạo VehicleAssignment (isPrimary = true nếu xe chính)
  → Mỗi tài xế có 1 xe chính (isPrimary) + có thể lái xe phụ
  → Khi bỏ gán: set unassignedAt = now() (KHÔNG xóa record, giữ lịch sử)
  → Tài xế chỉ thấy xe đang được gán (unassignedAt = null)
```

### Luồng 6: Báo cáo chi phí
```
ADMIN vào /admin/reports/costs
  → Chọn khoảng thời gian (tháng, quý, năm, tùy chỉnh)
  → Backend tổng hợp từ MaintenanceRecord (COMPLETED):
    - Tổng chi phí theo xe (bar chart)
    - Tổng chi phí theo loại bảo trì (pie chart)
    - Chi phí theo tháng (line chart)
    - Chi phí trung bình / xe / tháng
    - Xe tốn kém nhất (top 5)
    - So sánh tháng này vs tháng trước
```

---

## API Endpoints

### Auth
```
POST   /auth/login
POST   /auth/refresh
POST   /auth/logout
GET    /auth/me
POST   /auth/forgot-password
POST   /auth/reset-password
```

### Vehicles
```
GET    /vehicles                        (ADMIN: tất cả, DRIVER: xe được gán)
GET    /vehicles/:id                    (chi tiết xe)
POST   /vehicles                        (ADMIN: thêm xe)
PATCH  /vehicles/:id                    (ADMIN: sửa thông tin)
DELETE /vehicles/:id                    (ADMIN: ngưng hoạt động xe — soft delete)
GET    /vehicles/:id/maintenance-history (lịch sử bảo trì)
GET    /vehicles/:id/odometer-history   (lịch sử km)
GET    /vehicles/:id/incidents          (sự cố của xe)
GET    /vehicles/dashboard/stats        (ADMIN: thống kê Xanh/Vàng/Đỏ)
```

### Vehicle Assignments
```
GET    /vehicles/:id/assignments        (ADMIN: danh sách gán)
POST   /vehicles/:id/assignments        (ADMIN: gán tài xế)
PATCH  /assignments/:id                 (ADMIN: sửa gán)
DELETE /assignments/:id                 (ADMIN: bỏ gán)
```

### Odometer
```
POST   /odometer                        (DRIVER: cập nhật km)
GET    /odometer/vehicle/:vehicleId     (lịch sử km của xe)
```

### Maintenance
```
GET    /maintenance                     (ADMIN: tất cả / MECHANIC: được giao)
GET    /maintenance/:id                 (chi tiết)
POST   /maintenance                     (ADMIN: tạo lệnh bảo trì)
PATCH  /maintenance/:id                 (ADMIN: sửa)
PATCH  /maintenance/:id/start           (MECHANIC: bắt đầu)
PATCH  /maintenance/:id/complete        (MECHANIC: hoàn thành)
PATCH  /maintenance/:id/cancel          (ADMIN: hủy)
POST   /maintenance/:id/parts           (MECHANIC: thêm phụ tùng)
PATCH  /maintenance/:id/parts/:partId   (MECHANIC: sửa phụ tùng)
DELETE /maintenance/:id/parts/:partId   (MECHANIC: xóa phụ tùng)
POST   /maintenance/:id/upload-images   (MECHANIC: upload ảnh)
GET    /maintenance/calendar            (ADMIN: dữ liệu calendar)
```

### Maintenance Schedules
```
GET    /schedules/vehicle/:vehicleId    (lịch bảo trì định kỳ của xe)
POST   /schedules                       (ADMIN: tạo lịch)
PATCH  /schedules/:id                   (ADMIN: sửa chu kỳ)
DELETE /schedules/:id                   (ADMIN: xóa lịch)
```

### Incidents
```
GET    /incidents                       (ADMIN: tất cả / DRIVER: của mình)
GET    /incidents/:id                   (chi tiết)
POST   /incidents                       (DRIVER: báo sự cố)
PATCH  /incidents/:id/acknowledge       (ADMIN: xác nhận)
PATCH  /incidents/:id/resolve           (ADMIN: đánh dấu đã sửa)
PATCH  /incidents/:id/close             (ADMIN: đóng)
POST   /incidents/:id/create-maintenance (ADMIN: tạo lệnh bảo trì từ sự cố)
POST   /incidents/:id/upload-images     (DRIVER: upload ảnh sự cố)
```

### Drivers (ADMIN)
```
GET    /drivers                         (danh sách tài xế)
GET    /drivers/:id                     (chi tiết tài xế + xe)
POST   /drivers                         (tạo tài khoản tài xế)
PATCH  /drivers/:id                     (sửa)
DELETE /drivers/:id                     (vô hiệu hóa)
```

### Mechanics (ADMIN)
```
GET    /mechanics                       (danh sách thợ máy)
GET    /mechanics/:id                   (chi tiết + công việc)
POST   /mechanics                       (tạo tài khoản thợ máy)
PATCH  /mechanics/:id                   (sửa)
DELETE /mechanics/:id                   (vô hiệu hóa)
```

### Reports (ADMIN)
```
GET    /reports/costs                   (chi phí bảo trì theo khoảng thời gian)
GET    /reports/costs/by-vehicle        (chi phí theo xe)
GET    /reports/costs/by-type           (chi phí theo loại bảo trì)
GET    /reports/fleet-health            (thống kê sức khỏe đội xe)
GET    /reports/top-expensive           (xe tốn kém nhất)
GET    /reports/maintenance-frequency   (tần suất bảo trì)
```

### Notifications
```
GET    /notifications                   (của user hiện tại)
PATCH  /notifications/:id/read         (đánh dấu đã đọc)
PATCH  /notifications/read-all         (đọc tất cả)
GET    /notifications/unread-count     (số chưa đọc)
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
{ email: "admin@fleet.vn", fullName: "Nguyễn Văn Admin", role: "ADMIN", password: "Admin@123" }
{ email: "thomy1@fleet.vn", fullName: "Trần Văn Thợ", role: "MECHANIC", password: "Mechanic@123" }
{ email: "thomy2@fleet.vn", fullName: "Lê Quốc Kỹ Thuật", role: "MECHANIC", password: "Mechanic@123" }
{ email: "taixe1@fleet.vn", fullName: "Phạm Hùng Tài", role: "DRIVER", password: "Driver@123" }
{ email: "taixe2@fleet.vn", fullName: "Võ Minh Đức", role: "DRIVER", password: "Driver@123" }
{ email: "taixe3@fleet.vn", fullName: "Hoàng Anh Tú", role: "DRIVER", password: "Driver@123" }

// Xe (6 xe đa dạng)
{ licensePlate: "51C-123.45", name: "Xe Tải Nhỏ 01", type: "TRUCK_SMALL", brand: "Hyundai", model: "Porter 150", year: 2022, fuelType: "DIESEL", currentOdometer: 45200, healthStatus: "GREEN", registrationExpiry: "2026-08-15", insuranceExpiry: "2026-06-20" }
{ licensePlate: "51C-678.90", name: "Xe Van 01", type: "VAN", brand: "Suzuki", model: "Carry", year: 2021, fuelType: "GASOLINE", currentOdometer: 62800, healthStatus: "YELLOW", registrationExpiry: "2026-04-10", insuranceExpiry: "2026-09-30" }
{ licensePlate: "51D-111.22", name: "Xe Tải Trung 01", type: "TRUCK_MEDIUM", brand: "Isuzu", model: "QKR 270", year: 2023, fuelType: "DIESEL", currentOdometer: 28500, healthStatus: "GREEN", registrationExpiry: "2027-01-20", insuranceExpiry: "2026-12-15" }
{ licensePlate: "51C-333.44", name: "Xe Máy Giao Hàng 01", type: "MOTORCYCLE", brand: "Honda", model: "Wave RSX", year: 2023, fuelType: "GASOLINE", currentOdometer: 15600, healthStatus: "GREEN", registrationExpiry: "2028-03-01", insuranceExpiry: "2027-03-01" }
{ licensePlate: "51D-555.66", name: "Xe Tải Nhỏ 02", type: "TRUCK_SMALL", brand: "Kia", model: "K200", year: 2020, fuelType: "DIESEL", currentOdometer: 98700, healthStatus: "RED", registrationExpiry: "2026-03-01", insuranceExpiry: "2026-05-15" }
{ licensePlate: "51C-777.88", name: "Xe Van 02", type: "VAN", brand: "Toyota", model: "HiAce", year: 2022, fuelType: "DIESEL", currentOdometer: 51000, healthStatus: "GREEN", registrationExpiry: "2026-11-30", insuranceExpiry: "2026-10-20" }

// Gán xe cho tài xế
{ vehicle: "51C-123.45", driver: "taixe1@fleet.vn", isPrimary: true }
{ vehicle: "51C-678.90", driver: "taixe2@fleet.vn", isPrimary: true }
{ vehicle: "51D-111.22", driver: "taixe3@fleet.vn", isPrimary: true }
{ vehicle: "51C-333.44", driver: "taixe1@fleet.vn", isPrimary: false }

// Lệnh bảo trì (đủ trạng thái)
{ recordNumber: "MT-20260301-001", vehicle: "51C-123.45", mechanic: "thomy1@fleet.vn", type: "OIL_CHANGE", status: "COMPLETED", odometerAtService: 45000, laborCost: 150000, partsCost: 350000, totalCost: 500000, scheduledDate: "2026-03-01", completedAt: "2026-03-01" }
{ recordNumber: "MT-20260310-002", vehicle: "51C-678.90", mechanic: "thomy1@fleet.vn", type: "TIRE_ROTATION", status: "IN_PROGRESS", odometerAtService: 62500, laborCost: 200000, scheduledDate: "2026-03-10", startedAt: "2026-03-10" }
{ recordNumber: "MT-20260320-003", vehicle: "51D-555.66", mechanic: "thomy2@fleet.vn", type: "BRAKE_CHECK", status: "SCHEDULED", priority: "HIGH", odometerAtService: 98700, scheduledDate: "2026-03-20" }
{ recordNumber: "MT-20260315-004", vehicle: "51D-111.22", mechanic: null, type: "GENERAL_INSPECTION", status: "SCHEDULED", odometerAtService: 28500, scheduledDate: "2026-04-15" }

// Phụ tùng thay thế mẫu
{ maintenance: "MT-20260301-001", partName: "Nhớt Castrol 10W-40", partNumber: "CST-10W40-4L", quantity: 1, unitPrice: 280000, totalPrice: 280000, supplier: "Castrol VN" }
{ maintenance: "MT-20260301-001", partName: "Lọc nhớt Hyundai", partNumber: "HYD-OF-150", quantity: 1, unitPrice: 70000, totalPrice: 70000, supplier: "Hyundai Parts" }

// Sự cố mẫu
{ incidentNumber: "INC-20260308-001", vehicle: "51D-555.66", reportedBy: "taixe2@fleet.vn", severity: "SEVERE", status: "IN_REPAIR", title: "Phanh kêu khi dừng xe", description: "Xe phát ra tiếng kêu lớn khi đạp phanh, cảm giác phanh yếu", location: "Quốc lộ 1A, Bình Dương", odometerAt: 98500 }
{ incidentNumber: "INC-20260312-002", vehicle: "51C-123.45", reportedBy: "taixe1@fleet.vn", severity: "MINOR", status: "RESOLVED", title: "Đèn báo engine check sáng", description: "Đèn check engine sáng trên dashboard, xe vẫn chạy bình thường", odometerAt: 45100 }

// OdometerLog mẫu (30 ngày gần nhất)
{ vehicle: "51C-123.45", driver: "taixe1@fleet.vn", previousKm: 44800, currentKm: 45000, recordedAt: "2026-03-01" }
{ vehicle: "51C-123.45", driver: "taixe1@fleet.vn", previousKm: 45000, currentKm: 45200, recordedAt: "2026-03-08" }
{ vehicle: "51C-678.90", driver: "taixe2@fleet.vn", previousKm: 62300, currentKm: 62800, recordedAt: "2026-03-05" }
```

---

## Thứ tự build

```
Phase 1: Nền tảng
  1. Init Backend (NestJS + Prisma + PostgreSQL)
  2. Init Frontend (Next.js + Tailwind + shadcn cho admin)
  3. Database schema + migrations + seed
  4. Auth (đăng nhập, JWT, RBAC guards — KHÔNG đăng ký công khai, ADMIN tạo tài khoản)
  5. Layout: Admin (shadcn) + Mechanic (shadcn đơn giản) + Driver (Minimalism, mobile-first)

Phase 2: Quản lý xe
  6. Vehicles CRUD (admin)
  7. Upload ảnh xe (R2/S3)
  8. Vehicle dashboard — danh sách xe kèm trạng thái Xanh/Vàng/Đỏ
  9. Chi tiết xe (thông tin, lịch sử, km)
  10. Gán xe cho tài xế (VehicleAssignment)

Phase 3: Bảo trì
  11. Maintenance CRUD (admin tạo lệnh)
  12. Mechanic workflow (nhận → bắt đầu → ghi phụ tùng → hoàn thành)
  13. Phụ tùng thay thế (MaintenancePart)
  14. Thuật toán tính healthStatus + nextMaintenanceKm
  15. MaintenanceSchedule (lịch định kỳ)
  16. Calendar view (admin)

Phase 4: Tài xế
  17. Cập nhật odometer (form đơn giản, mobile-friendly)
  18. Báo sự cố (ảnh + mô tả + vị trí)
  19. Dashboard tài xế (xe, trạng thái, lịch sử)
  20. Xem lịch sử bảo trì xe mình

Phase 5: Thông báo + Nhắc nhở
  21. Notification system (in-app)
  22. Cron job kiểm tra đăng kiểm/bảo hiểm hết hạn → email
  23. Cron job kiểm tra km gần ngưỡng bảo trì → notification
  24. Email templates (nhắc đăng kiểm, nhắc bảo trì, sự cố critical)

Phase 6: Báo cáo + Hoàn thiện
  25. Dashboard admin (biểu đồ Xanh/Vàng/Đỏ, chi phí tháng, lịch sắp tới)
  26. Biểu đồ chi phí bảo trì (theo xe, theo tháng, theo loại)
  27. Báo cáo sức khỏe đội xe
  28. Responsive mobile cho trang tài xế
  29. Performance (lazy load, caching thống kê)
  30. Kiểm tra bảo mật
```

---

## Phong cách giao diện

```
Admin + Mechanic:  shadcn/ui (luôn luôn)
  - Dashboard: Card thống kê Xanh/Vàng/Đỏ nổi bật, biểu đồ Recharts
  - Bảng xe: Badge màu cho trạng thái (green/yellow/red variants)
  - Calendar: FullCalendar hoặc shadcn calendar

Trang tài xế:  Minimalism theme (mobile-first)
  - Màu chính: Slate (#1E293B) + White (#FFFFFF) + 1 accent (Blue #2563EB)
  - Font: Inter, medium weight, dễ đọc trên mobile
  - Card: Rounded-xl, shadow nhẹ, padding vừa phải
  - Nút: Lớn, dễ bấm trên điện thoại (min 44px height)
  - Trạng thái xe: Dot + text lớn (🟢 Tốt / 🟡 Sắp bảo trì / 🔴 Cần xử lý)
  - Form nhập km: Input lớn, numpad, nút submit nổi bật
  - Tham khảo: Linear.app mobile, Notion mobile
```
