# ELDERLY CARE COORDINATION — Master Prompt

Bạn là senior fullstack developer. Build cho tôi **ELDERLY CARE COORDINATION** — cổng thông tin điều phối chăm sóc người cao tuổi. Giúp con cái đi làm xa quản lý lịch uống thuốc, lịch khám bệnh, theo dõi chỉ số sức khỏe hàng ngày (huyết áp, đường huyết, nhịp tim, v.v.), thuê điều dưỡng cho bố mẹ ở nhà — cảnh báo SMS khẩn cấp khi chỉ số vượt mức an toàn.

---

## Tổng quan sản phẩm

### Vấn đề
- Con cái đi làm xa, không thể trực tiếp chăm sóc bố mẹ già
- Bố mẹ quên uống thuốc, bỏ lịch khám bệnh
- Không ai theo dõi chỉ số sức khỏe hàng ngày (huyết áp, đường huyết)
- Khi có vấn đề sức khỏe bất thường → không ai biết kịp thời
- Thuê điều dưỡng nhưng khó giám sát từ xa
- Nhiều thành viên gia đình cùng cần biết tình trạng → giao tiếp rời rạc qua Zalo

### Giải pháp ELDERLY CARE COORDINATION
- Hồ sơ sức khỏe tập trung cho người cao tuổi (bệnh nền, thuốc, bác sĩ)
- Lịch dùng thuốc với nhắc nhở đúng giờ (app + SMS)
- Form ghi nhận chỉ số sức khỏe hàng ngày (huyết áp, đường huyết, nhịp tim, cân nặng, nhiệt độ)
- Cảnh báo SMS khẩn cấp nếu chỉ số vượt ngưỡng an toàn → gửi cho TẤT CẢ thành viên gia đình
- Lịch khám bệnh + nhắc trước 1 ngày
- Thuê/quản lý điều dưỡng — xem nhật ký chăm sóc, check-in/check-out
- Quyền truy cập cho NHIỀU thành viên gia đình (anh/chị/em cùng xem, phân quyền)
- Biểu đồ theo dõi xu hướng sức khỏe theo thời gian

---

## Tech Stack — BẮT BUỘC

```
Backend:   NestJS 10 + Prisma + PostgreSQL 16 + Redis 7
Frontend:  Next.js (latest) + React + Tailwind 4
Admin UI:  shadcn/ui (luôn luôn)
Trang gia đình/điều dưỡng: Claymorphism theme (ấm áp, mềm mại, dễ đọc cho người lớn tuổi)
Auth:      JWT httpOnly cookies + refresh token
SMS:       Twilio hoặc SpeedSMS (cảnh báo khẩn cấp + nhắc thuốc)
Email:     Resend hoặc SMTP (tóm tắt hàng ngày, nhắc khám bệnh)
Cron:      @nestjs/schedule (nhắc thuốc, kiểm tra chỉ số, nhắc khám)
Upload:    Cloudflare R2 hoặc S3 (ảnh đơn thuốc, kết quả xét nghiệm)
```

---

## RBAC — 3 Vai trò + Phân quyền trong gia đình

```
ADMIN (Quản trị viên hệ thống)
  ✅ Quản lý tất cả tài khoản, hồ sơ người cao tuổi
  ✅ Quản lý danh sách điều dưỡng
  ✅ Xem thống kê hệ thống
  ✅ Cấu hình ngưỡng cảnh báo mặc định
  ✅ Cài đặt SMS/email gateway

CAREGIVER (Điều dưỡng / Người chăm sóc)
  ✅ Xem hồ sơ người cao tuổi ĐƯỢC GIAO
  ✅ Ghi nhận chỉ số sức khỏe (huyết áp, đường huyết, v.v.)
  ✅ Xác nhận đã cho uống thuốc
  ✅ Viết nhật ký chăm sóc hàng ngày
  ✅ Check-in/check-out ca làm
  ✅ Báo cáo tình trạng bất thường
  ❌ KHÔNG sửa thông tin thuốc, KHÔNG sửa lịch khám
  ❌ KHÔNG xem thông tin tài chính

FAMILY (Thành viên gia đình)
  ✅ Xem/quản lý hồ sơ người cao tuổi TRONG GIA ĐÌNH mình
  ✅ Thêm/sửa thuốc, lịch khám bệnh
  ✅ Xem chỉ số sức khỏe, biểu đồ xu hướng
  ✅ Nhận cảnh báo SMS/email khi chỉ số bất thường
  ✅ Mời thành viên gia đình khác
  ✅ Quản lý điều dưỡng (thuê, đánh giá)
  ✅ Phân quyền trong gia đình:
    - OWNER: Toàn quyền (thêm/xóa thành viên, quản lý tất cả)
    - EDITOR: Sửa thuốc, lịch khám, ghi chỉ số
    - VIEWER: Chỉ xem (không sửa)
  ❌ KHÔNG truy cập hồ sơ gia đình khác
```

---

## Database Schema — Prisma

```prisma
enum UserRole {
  ADMIN
  CAREGIVER
  FAMILY
}

enum UserStatus {
  ACTIVE
  INACTIVE
  BANNED
}

enum Gender {
  MALE
  FEMALE
}

enum FamilyRole {
  OWNER
  EDITOR
  VIEWER
}

enum MedicationFrequency {
  ONCE_DAILY
  TWICE_DAILY
  THREE_DAILY
  FOUR_DAILY
  EVERY_OTHER_DAY
  WEEKLY
  AS_NEEDED
  CUSTOM
}

enum MedicationTime {
  BEFORE_BREAKFAST
  AFTER_BREAKFAST
  BEFORE_LUNCH
  AFTER_LUNCH
  BEFORE_DINNER
  AFTER_DINNER
  BEFORE_BED
  CUSTOM
}

enum MedicationLogStatus {
  PENDING
  TAKEN
  SKIPPED
  LATE
}

enum VitalType {
  BLOOD_PRESSURE_SYSTOLIC
  BLOOD_PRESSURE_DIASTOLIC
  HEART_RATE
  BLOOD_SUGAR_FASTING
  BLOOD_SUGAR_POST_MEAL
  TEMPERATURE
  WEIGHT
  OXYGEN_SATURATION
  RESPIRATORY_RATE
}

enum AlertSeverity {
  INFO
  WARNING
  CRITICAL
  EMERGENCY
}

enum AlertStatus {
  ACTIVE
  ACKNOWLEDGED
  RESOLVED
  FALSE_ALARM
}

enum AlertChannel {
  SMS
  EMAIL
  IN_APP
  ALL
}

enum AppointmentStatus {
  SCHEDULED
  REMINDED
  COMPLETED
  CANCELLED
  MISSED
}

enum CaregiverAssignmentStatus {
  ACTIVE
  PAUSED
  ENDED
}

enum CaregiverShiftStatus {
  SCHEDULED
  CHECKED_IN
  CHECKED_OUT
  MISSED
  CANCELLED
}

enum CareLogCategory {
  DAILY_ROUTINE
  MEAL
  EXERCISE
  MOOD
  SLEEP
  INCIDENT
  OBSERVATION
  OTHER
}

model User {
  id           String     @id @default(cuid())
  email        String     @unique
  passwordHash String?    @map("password_hash")
  fullName     String     @map("full_name")
  phone        String?
  avatar       String?
  role         UserRole   @default(FAMILY)
  status       UserStatus @default(ACTIVE)

  createdAt DateTime @default(now()) @map("created_at")
  updatedAt DateTime @updatedAt @map("updated_at")

  familyMemberships FamilyMember[]
  caregiverProfile  CaregiverProfile?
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

model FamilyGroup {
  id   String @id @default(cuid())
  name String

  createdAt DateTime @default(now()) @map("created_at")
  updatedAt DateTime @updatedAt @map("updated_at")

  members  FamilyMember[]
  elders   Elder[]

  @@map("family_groups")
}

model FamilyMember {
  id            String @id @default(cuid())
  userId        String @map("user_id")
  familyGroupId String @map("family_group_id")

  familyRole    FamilyRole @default(VIEWER) @map("family_role")
  relationship  String?

  joinedAt DateTime @default(now()) @map("joined_at")

  user        User        @relation(fields: [userId], references: [id])
  familyGroup FamilyGroup @relation(fields: [familyGroupId], references: [id], onDelete: Cascade)

  @@unique([userId, familyGroupId])
  @@index([familyGroupId])
  @@map("family_members")
}

model Elder {
  id            String @id @default(cuid())
  familyGroupId String @map("family_group_id")

  fullName      String    @map("full_name")
  dateOfBirth   DateTime  @map("date_of_birth")
  gender        Gender
  phone         String?
  avatar        String?
  address       String?

  // Y tế
  bloodType     String?   @map("blood_type")
  allergies     String[]
  conditions    String[]
  notes         String?   @db.Text

  // Liên hệ khẩn cấp
  emergencyContact     String? @map("emergency_contact")
  emergencyPhone       String? @map("emergency_phone")
  emergencyRelation    String? @map("emergency_relation")

  // Bảo hiểm y tế
  insuranceNumber String? @map("insurance_number")
  insuranceExpiry DateTime? @map("insurance_expiry")

  isActive Boolean @default(true) @map("is_active")

  createdAt DateTime @default(now()) @map("created_at")
  updatedAt DateTime @updatedAt @map("updated_at")

  familyGroup         FamilyGroup          @relation(fields: [familyGroupId], references: [id])
  medications         Medication[]
  medicationLogs      MedicationLog[]
  vitalRecords        VitalRecord[]
  vitalThresholds     VitalThreshold[]
  appointments        Appointment[]
  caregiverAssignments CaregiverAssignment[]
  careLogs            CareLog[]
  alerts              Alert[]
  documents           HealthDocument[]

  @@index([familyGroupId])
  @@map("elders")
}

model Medication {
  id      String @id @default(cuid())
  elderId String @map("elder_id")

  name          String
  genericName   String?  @map("generic_name")
  dosage        String
  unit          String
  frequency     MedicationFrequency
  times         MedicationTime[]
  customTimes   String[]  @map("custom_times")

  instructions  String?   @db.Text
  prescribedBy  String?   @map("prescribed_by")
  prescribedDate DateTime? @map("prescribed_date")
  startDate     DateTime  @map("start_date")
  endDate       DateTime? @map("end_date")

  // Nhắc nhở
  reminderEnabled Boolean @default(true) @map("reminder_enabled")
  reminderMinutesBefore Int @default(15) @map("reminder_minutes_before")

  // Ảnh đơn thuốc
  prescriptionImage String? @map("prescription_image")

  sideEffects   String[] @map("side_effects")
  notes         String?  @db.Text

  isActive Boolean @default(true) @map("is_active")

  createdAt DateTime @default(now()) @map("created_at")
  updatedAt DateTime @updatedAt @map("updated_at")

  elder Elder           @relation(fields: [elderId], references: [id])
  logs  MedicationLog[]

  @@index([elderId])
  @@index([isActive])
  @@map("medications")
}

model MedicationLog {
  id           String @id @default(cuid())
  elderId      String @map("elder_id")
  medicationId String @map("medication_id")

  scheduledAt  DateTime          @map("scheduled_at")
  status       MedicationLogStatus @default(PENDING)
  takenAt      DateTime?         @map("taken_at")
  skippedReason String?          @map("skipped_reason")

  recordedById String?  @map("recorded_by_id")
  note         String?

  createdAt DateTime @default(now()) @map("created_at")
  updatedAt DateTime @updatedAt @map("updated_at")

  elder      Elder      @relation(fields: [elderId], references: [id])
  medication Medication @relation(fields: [medicationId], references: [id])

  @@index([elderId])
  @@index([medicationId])
  @@index([scheduledAt])
  @@index([status])
  @@map("medication_logs")
}

model VitalRecord {
  id      String @id @default(cuid())
  elderId String @map("elder_id")

  type     VitalType
  value    Decimal   @db.Decimal(10, 2)
  unit     String

  measuredAt   DateTime  @map("measured_at")
  recordedById String?   @map("recorded_by_id")
  note         String?
  isAbnormal   Boolean   @default(false) @map("is_abnormal")

  createdAt DateTime @default(now()) @map("created_at")

  elder Elder @relation(fields: [elderId], references: [id])

  @@index([elderId])
  @@index([type])
  @@index([measuredAt])
  @@map("vital_records")
}

model VitalThreshold {
  id      String @id @default(cuid())
  elderId String @map("elder_id")

  type      VitalType
  minSafe   Decimal?   @map("min_safe") @db.Decimal(10, 2)
  maxSafe   Decimal?   @map("max_safe") @db.Decimal(10, 2)
  minWarning Decimal?  @map("min_warning") @db.Decimal(10, 2)
  maxWarning Decimal?  @map("max_warning") @db.Decimal(10, 2)
  minCritical Decimal? @map("min_critical") @db.Decimal(10, 2)
  maxCritical Decimal? @map("max_critical") @db.Decimal(10, 2)

  alertChannel AlertChannel @default(ALL) @map("alert_channel")
  isActive     Boolean      @default(true) @map("is_active")

  updatedAt DateTime @updatedAt @map("updated_at")

  elder Elder @relation(fields: [elderId], references: [id])

  @@unique([elderId, type])
  @@map("vital_thresholds")
}

model Alert {
  id      String @id @default(cuid())
  elderId String @map("elder_id")

  severity AlertSeverity
  status   AlertStatus   @default(ACTIVE)
  channel  AlertChannel

  title    String
  message  String  @db.Text
  data     Json?

  // Liên kết nguồn cảnh báo
  vitalRecordId   String? @map("vital_record_id")
  medicationLogId String? @map("medication_log_id")

  // Gửi SMS
  smsSentTo     String[] @map("sms_sent_to")
  smsSentAt     DateTime? @map("sms_sent_at")
  emailSentTo   String[] @map("email_sent_to")

  acknowledgedById String?   @map("acknowledged_by_id")
  acknowledgedAt   DateTime? @map("acknowledged_at")
  resolvedAt       DateTime? @map("resolved_at")
  resolveNote      String?   @map("resolve_note") @db.Text

  createdAt DateTime @default(now()) @map("created_at")

  elder Elder @relation(fields: [elderId], references: [id])

  @@index([elderId])
  @@index([severity])
  @@index([status])
  @@map("alerts")
}

model Appointment {
  id      String @id @default(cuid())
  elderId String @map("elder_id")

  title        String
  doctorName   String?   @map("doctor_name")
  hospitalName String?   @map("hospital_name")
  department   String?
  address      String?
  phone        String?

  scheduledAt  DateTime  @map("scheduled_at")
  duration     Int       @default(60)
  status       AppointmentStatus @default(SCHEDULED)

  // Nhắc nhở
  reminderDaysBefore Int @default(1) @map("reminder_days_before")
  reminderSent       Boolean @default(false) @map("reminder_sent")

  // Kết quả
  resultNote    String?  @map("result_note") @db.Text
  resultImages  String[] @map("result_images")
  nextAppointment DateTime? @map("next_appointment")

  notes String? @db.Text

  createdById String? @map("created_by_id")

  createdAt DateTime @default(now()) @map("created_at")
  updatedAt DateTime @updatedAt @map("updated_at")

  elder Elder @relation(fields: [elderId], references: [id])

  @@index([elderId])
  @@index([scheduledAt])
  @@index([status])
  @@map("appointments")
}

model CaregiverProfile {
  id     String @id @default(cuid())
  userId String @unique @map("user_id")

  specialization String?
  experience     Int?
  certifications String[]
  bio            String?   @db.Text

  hourlyRate  Decimal?  @map("hourly_rate") @db.Decimal(15, 2)
  dailyRate   Decimal?  @map("daily_rate") @db.Decimal(15, 2)
  currency    String    @default("VND")

  idCardImage    String? @map("id_card_image")
  certImages     String[] @map("cert_images")
  isVerified     Boolean @default(false) @map("is_verified")

  avgRating      Decimal @default(0) @map("avg_rating") @db.Decimal(3, 2)
  totalAssignments Int   @default(0) @map("total_assignments")

  createdAt DateTime @default(now()) @map("created_at")
  updatedAt DateTime @updatedAt @map("updated_at")

  user        User                  @relation(fields: [userId], references: [id])
  assignments CaregiverAssignment[]
  shifts      CaregiverShift[]
  reviews     CaregiverReview[]

  @@map("caregiver_profiles")
}

model CaregiverAssignment {
  id              String @id @default(cuid())
  caregiverProfileId String @map("caregiver_profile_id")
  elderId         String @map("elder_id")

  status      CaregiverAssignmentStatus @default(ACTIVE)
  startDate   DateTime @map("start_date")
  endDate     DateTime? @map("end_date")

  // Ca làm việc
  shiftSchedule Json? @map("shift_schedule")
  notes         String? @db.Text

  assignedById String? @map("assigned_by_id")

  createdAt DateTime @default(now()) @map("created_at")
  updatedAt DateTime @updatedAt @map("updated_at")

  caregiverProfile CaregiverProfile @relation(fields: [caregiverProfileId], references: [id])
  elder            Elder             @relation(fields: [elderId], references: [id])

  @@index([caregiverProfileId])
  @@index([elderId])
  @@index([status])
  @@map("caregiver_assignments")
}

model CaregiverShift {
  id                 String @id @default(cuid())
  caregiverProfileId String @map("caregiver_profile_id")
  elderId            String @map("elder_id")

  date           DateTime @db.Date
  startTime      String   @map("start_time")
  endTime        String   @map("end_time")
  status         CaregiverShiftStatus @default(SCHEDULED)

  checkedInAt    DateTime? @map("checked_in_at")
  checkedOutAt   DateTime? @map("checked_out_at")
  checkedInLocation  Json? @map("checked_in_location")
  checkedOutLocation Json? @map("checked_out_location")

  note String? @db.Text

  createdAt DateTime @default(now()) @map("created_at")
  updatedAt DateTime @updatedAt @map("updated_at")

  caregiverProfile CaregiverProfile @relation(fields: [caregiverProfileId], references: [id])

  @@index([caregiverProfileId])
  @@index([date])
  @@index([status])
  @@map("caregiver_shifts")
}

model CareLog {
  id      String @id @default(cuid())
  elderId String @map("elder_id")

  category    CareLogCategory
  title       String
  content     String @db.Text
  images      String[]

  recordedById String @map("recorded_by_id")
  recordedAt   DateTime @default(now()) @map("recorded_at")

  createdAt DateTime @default(now()) @map("created_at")

  elder Elder @relation(fields: [elderId], references: [id])

  @@index([elderId])
  @@index([category])
  @@index([recordedAt])
  @@map("care_logs")
}

model CaregiverReview {
  id                 String @id @default(cuid())
  caregiverProfileId String @map("caregiver_profile_id")
  reviewerId         String @map("reviewer_id")

  rating     Int
  content    String @db.Text

  professionalism Int?
  punctuality     Int?
  communication   Int?
  kindness        Int?

  createdAt DateTime @default(now()) @map("created_at")
  updatedAt DateTime @updatedAt @map("updated_at")

  caregiverProfile CaregiverProfile @relation(fields: [caregiverProfileId], references: [id])

  @@index([caregiverProfileId])
  @@map("caregiver_reviews")
}

model HealthDocument {
  id      String @id @default(cuid())
  elderId String @map("elder_id")

  title       String
  type        String
  description String? @db.Text
  fileUrl     String  @map("file_url")
  fileSize    Int     @map("file_size")

  documentDate DateTime? @map("document_date")

  uploadedById String @map("uploaded_by_id")

  createdAt DateTime @default(now()) @map("created_at")

  elder Elder @relation(fields: [elderId], references: [id])

  @@index([elderId])
  @@map("health_documents")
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

## Thuật toán kiểm tra chỉ số sức khỏe + Cảnh báo SMS

### Ngưỡng mặc định (có thể tùy chỉnh theo từng người cao tuổi)

```typescript
const DEFAULT_THRESHOLDS = {
  BLOOD_PRESSURE_SYSTOLIC: {
    // Huyết áp tâm thu (mmHg)
    minWarning: 90,   maxWarning: 140,
    minCritical: 80,  maxCritical: 180,
  },
  BLOOD_PRESSURE_DIASTOLIC: {
    // Huyết áp tâm trương (mmHg)
    minWarning: 60,   maxWarning: 90,
    minCritical: 50,  maxCritical: 120,
  },
  HEART_RATE: {
    // Nhịp tim (bpm)
    minWarning: 55,   maxWarning: 100,
    minCritical: 45,  maxCritical: 130,
  },
  BLOOD_SUGAR_FASTING: {
    // Đường huyết lúc đói (mg/dL)
    minWarning: 70,   maxWarning: 130,
    minCritical: 55,  maxCritical: 250,
  },
  BLOOD_SUGAR_POST_MEAL: {
    // Đường huyết sau ăn (mg/dL)
    minWarning: 80,   maxWarning: 180,
    minCritical: 60,  maxCritical: 300,
  },
  TEMPERATURE: {
    // Nhiệt độ cơ thể (°C)
    minWarning: 35.5, maxWarning: 37.5,
    minCritical: 35.0, maxCritical: 39.0,
  },
  OXYGEN_SATURATION: {
    // SpO2 (%)
    minWarning: 93,   maxWarning: 100,
    minCritical: 90,  maxCritical: 100,
  },
};
```

### Luồng kiểm tra khi ghi nhận chỉ số

```typescript
async function checkVitalAndAlert(elderId: string, type: VitalType, value: number) {
  // 1. Lấy ngưỡng riêng của elder (nếu có) hoặc dùng mặc định
  const threshold = await getThreshold(elderId, type);

  // 2. Phân loại mức độ
  let severity: AlertSeverity | null = null;

  if (value <= threshold.minCritical || value >= threshold.maxCritical) {
    severity = 'EMERGENCY';    // 🔴 KHẨN CẤP — gửi SMS ngay lập tức
  } else if (value <= threshold.minWarning || value >= threshold.maxWarning) {
    severity = 'WARNING';      // 🟡 CẢNH BÁO — gửi notification + email
  }

  if (!severity) return; // Chỉ số bình thường

  // 3. Tạo Alert
  const alert = await createAlert(elderId, severity, type, value);

  // 4. Lấy danh sách thành viên gia đình
  const familyMembers = await getFamilyMembers(elderId);
  const phoneNumbers = familyMembers.map(m => m.phone).filter(Boolean);
  const emails = familyMembers.map(m => m.email);

  // 5. EMERGENCY → Gửi SMS khẩn cấp cho TẤT CẢ thành viên
  if (severity === 'EMERGENCY') {
    const smsMessage = `🚨 KHẨN CẤP: ${elder.fullName} - ${getVitalLabel(type)}: ${value} ${unit} ` +
      `(bình thường: ${threshold.minSafe}-${threshold.maxSafe}). ` +
      `Vui lòng kiểm tra ngay! Chi tiết: ${appUrl}/elder/${elderId}/vitals`;

    await smsService.sendBulk(phoneNumbers, smsMessage);
    await alert.update({ smsSentTo: phoneNumbers, smsSentAt: new Date() });

    // Gửi email khẩn cấp
    await emailService.sendEmergencyAlert(emails, { elder, type, value, threshold });
  }

  // 6. WARNING → Gửi notification in-app + email
  if (severity === 'WARNING') {
    await notificationService.sendToFamily(familyMembers, {
      type: 'VITAL_WARNING',
      title: `⚠️ Chỉ số bất thường: ${elder.fullName}`,
      message: `${getVitalLabel(type)}: ${value} ${unit} (ngưỡng: ${threshold.minWarning}-${threshold.maxWarning})`,
    });
    await emailService.sendVitalWarning(emails, { elder, type, value, threshold });
  }

  // 7. Gửi notification cho Caregiver đang trực (nếu có)
  const activeCaregiver = await getActiveCaregiver(elderId);
  if (activeCaregiver) {
    await notificationService.send(activeCaregiver.userId, {
      type: severity === 'EMERGENCY' ? 'EMERGENCY_VITAL' : 'VITAL_WARNING',
      title: `Chỉ số bất thường: ${elder.fullName}`,
      message: `${getVitalLabel(type)}: ${value} ${unit}. Vui lòng kiểm tra.`,
    });
  }
}
```

### Cron jobs

```typescript
// 1. Nhắc uống thuốc — chạy mỗi phút
@Cron('* * * * *')
async function remindMedication() {
  // Tìm MedicationLog PENDING + scheduledAt trong 15 phút tới
  // Gửi notification in-app + SMS (nếu bật) cho elder + caregiver
}

// 2. Phát hiện quên thuốc — chạy mỗi 30 phút
@Cron('*/30 * * * *')
async function detectMissedMedication() {
  // Tìm MedicationLog PENDING + scheduledAt đã qua > 1 giờ
  // Đổi status → SKIPPED
  // Gửi cảnh báo cho gia đình: "Ba/Mẹ chưa uống thuốc [tên] lúc [giờ]"
}

// 3. Nhắc lịch khám — chạy 8:00 AM mỗi ngày
@Cron('0 8 * * *')
async function remindAppointment() {
  // Tìm Appointment SCHEDULED + scheduledAt trong 1-2 ngày tới
  // Gửi notification + SMS cho gia đình + caregiver
}

// 4. Tóm tắt sức khỏe hàng ngày — chạy 21:00 mỗi tối
@Cron('0 21 * * *')
async function dailyHealthSummary() {
  // Tổng hợp: thuốc đã uống/bỏ, chỉ số ghi nhận, cảnh báo trong ngày
  // Gửi email tóm tắt cho OWNER/EDITOR trong gia đình
}

// 5. Kiểm tra bảo hiểm hết hạn — chạy 8:00 AM thứ 2
@Cron('0 8 * * 1')
async function checkInsuranceExpiry() {
  // Tìm elder có insuranceExpiry trong 30 ngày → nhắc gia đình
}
```

---

## Tất cả trang cần build

### Admin Panel — prefix `/admin`

```
/admin                              Dashboard (tổng người dùng, elders, caregivers, cảnh báo hôm nay)
/admin/users                        Quản lý tất cả tài khoản
/admin/users/[id]                   Chi tiết tài khoản
/admin/elders                       Danh sách người cao tuổi (tất cả gia đình)
/admin/elders/[id]                  Chi tiết elder (chỉ số, thuốc, cảnh báo)
/admin/caregivers                   Danh sách điều dưỡng
/admin/caregivers/[id]              Chi tiết điều dưỡng (xác thực, đánh giá)
/admin/caregivers/[id]/verify       Xác thực hồ sơ điều dưỡng
/admin/alerts                       Tất cả cảnh báo (filter mức độ, trạng thái)
/admin/reports                      Thống kê hệ thống
/admin/settings                     Cài đặt (ngưỡng mặc định, SMS gateway, email)
```

### Trang Gia đình — prefix `/family` — giao diện Claymorphism

```
/family                             Dashboard (elder sức khỏe hôm nay, thuốc cần uống, lịch khám sắp tới)
/family/elders                      Danh sách người cao tuổi trong gia đình
/family/elders/new                  Thêm hồ sơ người cao tuổi mới
/family/elders/[id]                 Tổng quan sức khỏe elder (chỉ số, thuốc, lịch, biểu đồ)
/family/elders/[id]/edit            Sửa thông tin elder
/family/elders/[id]/vitals          Chỉ số sức khỏe (bảng + biểu đồ xu hướng)
/family/elders/[id]/vitals/record   Ghi nhận chỉ số mới (form)
/family/elders/[id]/medications     Danh sách thuốc
/family/elders/[id]/medications/new Thêm thuốc mới
/family/elders/[id]/medications/[medId] Chi tiết thuốc + lịch sử uống
/family/elders/[id]/medications/[medId]/edit Sửa thuốc
/family/elders/[id]/med-calendar    Lịch dùng thuốc (calendar view)
/family/elders/[id]/appointments    Lịch khám bệnh
/family/elders/[id]/appointments/new Thêm lịch khám
/family/elders/[id]/appointments/[aptId] Chi tiết lịch khám + kết quả
/family/elders/[id]/care-logs       Nhật ký chăm sóc (từ điều dưỡng)
/family/elders/[id]/documents       Tài liệu y tế (đơn thuốc, kết quả xét nghiệm)
/family/elders/[id]/thresholds      Cấu hình ngưỡng cảnh báo cho elder này
/family/elders/[id]/caregiver       Quản lý điều dưỡng (gán, lịch ca, đánh giá)
/family/members                     Thành viên gia đình (mời, phân quyền)
/family/members/invite              Mời thành viên mới
/family/alerts                      Cảnh báo (lịch sử, xác nhận)
/family/notifications               Thông báo
/family/profile                     Hồ sơ cá nhân
```

### Trang Điều dưỡng — prefix `/caregiver` — giao diện Claymorphism

```
/caregiver                          Dashboard (elder đang chăm sóc, ca hôm nay, thuốc cần cho uống)
/caregiver/elders                   Danh sách elder được giao
/caregiver/elders/[id]              Tổng quan elder (chỉ số, thuốc hôm nay, ghi chú)
/caregiver/elders/[id]/vitals       Ghi nhận chỉ số sức khỏe (form đơn giản, nhanh)
/caregiver/elders/[id]/medications  Thuốc cần cho uống hôm nay (checklist)
/caregiver/elders/[id]/care-log     Viết nhật ký chăm sóc
/caregiver/shifts                   Lịch ca làm việc
/caregiver/shifts/check-in          Check-in ca (kèm vị trí GPS)
/caregiver/shifts/check-out         Check-out ca
/caregiver/profile                  Hồ sơ + chứng chỉ
/caregiver/reviews                  Đánh giá từ gia đình
/caregiver/notifications            Thông báo
```

### Trang chung

```
/login                              Đăng nhập
/register                           Đăng ký (Tôi là Gia đình / Tôi là Điều dưỡng)
/forgot-password                    Quên mật khẩu
/invite/[token]                     Chấp nhận lời mời gia đình
```

---

## Logic nghiệp vụ

### Luồng 1: Tạo hồ sơ gia đình + Elder
```
Thành viên gia đình đăng ký → Tạo User (role: FAMILY)
  → Tạo FamilyGroup
  → Tự động thêm FamilyMember (familyRole: OWNER)
  → Vào /family/elders/new → Thêm hồ sơ ba/mẹ:
    - Thông tin cá nhân (tên, ngày sinh, giới tính)
    - Bệnh nền (tiểu đường, huyết áp, tim mạch, v.v.)
    - Dị ứng thuốc
    - Bảo hiểm y tế
    - Liên hệ khẩn cấp
  → Tự động tạo VitalThreshold mặc định cho elder
  → Mời anh/chị/em → /family/members/invite
    - Nhập email → Gửi email mời kèm token
    - Người được mời bấm link → Đăng ký/Đăng nhập → Join FamilyGroup
    - OWNER chọn quyền: EDITOR hoặc VIEWER
```

### Luồng 2: Quản lý thuốc + Nhắc uống thuốc
```
OWNER/EDITOR vào /family/elders/[id]/medications/new
  → Nhập: tên thuốc, liều lượng, tần suất (ngày 2 lần, ngày 3 lần, v.v.)
  → Chọn giờ uống: Trước sáng, Sau trưa, Trước ngủ, hoặc custom (09:00, 14:00, 21:00)
  → Upload ảnh đơn thuốc (nếu có)
  → Hệ thống tự động tạo MedicationLog cho mỗi lần uống, mỗi ngày
  → Cron kiểm tra:
    - 15 phút trước giờ uống → Notification + SMS cho elder (nếu có điện thoại)
    - Notification cho caregiver đang trực
    - 1 giờ sau giờ uống mà status vẫn PENDING → Alert WARNING cho gia đình
      "Ba/Mẹ chưa uống thuốc [tên] lúc [giờ]"
  → Caregiver/Family bấm "Đã uống" → status: TAKEN, takenAt = now()
  → Hoặc bấm "Bỏ qua" → status: SKIPPED + lý do
```

### Luồng 3: Ghi nhận chỉ số sức khỏe + Cảnh báo
```
Caregiver/Family vào form ghi nhận → Chọn loại chỉ số:
  → Huyết áp: nhập systolic + diastolic (2 giá trị)
  → Đường huyết: nhập giá trị + chọn lúc đói/sau ăn
  → Nhịp tim, nhiệt độ, cân nặng, SpO2: nhập 1 giá trị
  → Bấm "Lưu" → Backend:
    1. Tạo VitalRecord
    2. Gọi checkVitalAndAlert(elderId, type, value)
    3. Nếu EMERGENCY → SMS khẩn cấp TẤT CẢ gia đình + caregiver
    4. Nếu WARNING → Notification + email gia đình
    5. Cập nhật isAbnormal = true trên VitalRecord
  → Biểu đồ xu hướng:
    - Line chart 7 ngày / 30 ngày / 90 ngày
    - Vùng xanh = bình thường, vàng = cảnh báo, đỏ = nguy hiểm
    - Hiển thị ngưỡng an toàn trên biểu đồ
```

### Luồng 4: Lịch khám bệnh
```
OWNER/EDITOR vào /family/elders/[id]/appointments/new
  → Nhập: tên bác sĩ, bệnh viện, khoa, ngày giờ, ghi chú
  → Cron 8:00 AM kiểm tra → Nếu có lịch khám trong 1-2 ngày:
    - Gửi SMS cho gia đình: "Nhắc lịch khám: [Tên] - [Bác sĩ] - [BV] - [Ngày giờ]"
    - Gửi notification cho caregiver
  → Sau khám → OWNER/EDITOR cập nhật:
    - Ghi kết quả khám
    - Upload ảnh kết quả xét nghiệm
    - Đặt lịch tái khám (nếu có)
    - status: COMPLETED
```

### Luồng 5: Quản lý điều dưỡng
```
Điều dưỡng đăng ký → Tạo User (role: CAREGIVER) + CaregiverProfile
  → Upload chứng chỉ, CCCD → Admin xác thực

Gia đình muốn thuê điều dưỡng:
  → OWNER vào /family/elders/[id]/caregiver → "Gán điều dưỡng"
  → Tạo CaregiverAssignment (startDate, shiftSchedule)
  → Tạo CaregiverShift cho mỗi ca

Điều dưỡng đến ca:
  → Check-in (kèm GPS location) → checkedInAt = now()
  → Trong ca: ghi nhận chỉ số, cho uống thuốc, viết nhật ký chăm sóc
  → Hết ca: Check-out → checkedOutAt = now()
  → Nếu caregiver không check-in → status: MISSED → Alert cho gia đình

Gia đình đánh giá:
  → Sau mỗi tuần: gửi form đánh giá (rating, chi tiết)
  → avgRating cập nhật trên CaregiverProfile
```

### Luồng 6: Mời thành viên gia đình + Phân quyền
```
OWNER vào /family/members/invite → Nhập email + chọn quyền (EDITOR/VIEWER)
  → Gửi email mời kèm token (hết hạn 7 ngày)
  → Người được mời bấm link /invite/[token]
    → Nếu chưa có tài khoản → Đăng ký → Tự join FamilyGroup
    → Nếu đã có tài khoản → Đăng nhập → Tự join FamilyGroup
  → OWNER có thể:
    - Thay đổi quyền (EDITOR ↔ VIEWER)
    - Xóa thành viên khỏi gia đình
  → EDITOR: sửa thuốc, lịch khám, ghi chỉ số, quản lý caregiver
  → VIEWER: chỉ xem tất cả, nhận cảnh báo, KHÔNG sửa
```

---

## API Endpoints

### Auth
```
POST   /auth/register                  (đăng ký — chọn FAMILY hoặc CAREGIVER)
POST   /auth/login
POST   /auth/refresh
POST   /auth/logout
GET    /auth/me
POST   /auth/forgot-password
POST   /auth/reset-password
```

### Family Group
```
GET    /family                         (FAMILY: thông tin gia đình)
PATCH  /family                         (OWNER: sửa tên gia đình)
POST   /family/invite                  (OWNER: mời thành viên)
GET    /family/members                 (FAMILY: danh sách thành viên)
PATCH  /family/members/:id/role        (OWNER: đổi quyền)
DELETE /family/members/:id             (OWNER: xóa thành viên)
POST   /family/invite/accept           (chấp nhận lời mời bằng token)
```

### Elders
```
GET    /elders                         (FAMILY: elders trong gia đình / CAREGIVER: elders được giao)
GET    /elders/:id                     (chi tiết)
POST   /elders                         (FAMILY OWNER/EDITOR: tạo)
PATCH  /elders/:id                     (FAMILY OWNER/EDITOR: sửa)
DELETE /elders/:id                     (FAMILY OWNER: xóa — soft delete)
GET    /elders/:id/dashboard           (tổng quan sức khỏe hôm nay)
```

### Medications
```
GET    /elders/:id/medications         (danh sách thuốc)
GET    /medications/:id                (chi tiết thuốc)
POST   /elders/:id/medications         (FAMILY OWNER/EDITOR: thêm thuốc)
PATCH  /medications/:id                (FAMILY OWNER/EDITOR: sửa)
DELETE /medications/:id                (FAMILY OWNER/EDITOR: ngưng thuốc)
GET    /elders/:id/medication-calendar (lịch dùng thuốc)
POST   /medications/:id/upload-prescription (upload ảnh đơn thuốc)
```

### Medication Logs
```
GET    /elders/:id/medication-logs     (lịch sử uống thuốc, filter ngày)
GET    /elders/:id/medication-logs/today (thuốc cần uống hôm nay)
PATCH  /medication-logs/:id/take       (FAMILY/CAREGIVER: đánh dấu đã uống)
PATCH  /medication-logs/:id/skip       (FAMILY/CAREGIVER: bỏ qua + lý do)
```

### Vitals
```
GET    /elders/:id/vitals              (chỉ số sức khỏe, filter type + khoảng ngày)
POST   /elders/:id/vitals              (FAMILY/CAREGIVER: ghi nhận chỉ số mới)
GET    /elders/:id/vitals/chart        (dữ liệu biểu đồ xu hướng)
GET    /elders/:id/vitals/latest       (chỉ số mới nhất từng loại)
```

### Vital Thresholds
```
GET    /elders/:id/thresholds          (ngưỡng cảnh báo)
PATCH  /elders/:id/thresholds/:type    (FAMILY OWNER/EDITOR: sửa ngưỡng)
POST   /elders/:id/thresholds/reset    (FAMILY OWNER: reset về mặc định)
```

### Alerts
```
GET    /elders/:id/alerts              (cảnh báo, filter mức độ/trạng thái)
GET    /alerts                         (FAMILY: tất cả cảnh báo / ADMIN: system-wide)
PATCH  /alerts/:id/acknowledge         (FAMILY: xác nhận đã biết)
PATCH  /alerts/:id/resolve             (FAMILY: đánh dấu đã xử lý + ghi chú)
PATCH  /alerts/:id/false-alarm         (FAMILY: đánh dấu báo nhầm)
```

### Appointments
```
GET    /elders/:id/appointments        (lịch khám)
GET    /appointments/:id               (chi tiết)
POST   /elders/:id/appointments        (FAMILY OWNER/EDITOR: tạo lịch khám)
PATCH  /appointments/:id               (FAMILY OWNER/EDITOR: sửa)
PATCH  /appointments/:id/complete      (FAMILY: cập nhật kết quả khám)
PATCH  /appointments/:id/cancel        (FAMILY: hủy)
POST   /appointments/:id/upload-results (upload kết quả xét nghiệm)
```

### Care Logs
```
GET    /elders/:id/care-logs           (nhật ký chăm sóc, filter category + ngày)
POST   /elders/:id/care-logs           (CAREGIVER: viết nhật ký)
GET    /care-logs/:id                  (chi tiết)
```

### Caregivers
```
GET    /caregivers                     (ADMIN: tất cả / FAMILY: tìm điều dưỡng)
GET    /caregivers/:id                 (chi tiết + đánh giá)
PATCH  /caregivers/me                  (CAREGIVER: cập nhật hồ sơ)
POST   /caregivers/me/upload-certs     (CAREGIVER: upload chứng chỉ)
```

### Caregiver Assignments
```
GET    /elders/:id/caregiver           (FAMILY: điều dưỡng đang gán)
POST   /elders/:id/caregiver           (FAMILY OWNER: gán điều dưỡng)
PATCH  /assignments/:id                (FAMILY OWNER: sửa lịch ca)
PATCH  /assignments/:id/end            (FAMILY OWNER: kết thúc hợp đồng)
```

### Caregiver Shifts
```
GET    /caregiver/shifts               (CAREGIVER: lịch ca của mình)
GET    /elders/:id/shifts              (FAMILY: ca làm của điều dưỡng)
POST   /shifts/:id/check-in            (CAREGIVER: check-in + GPS)
POST   /shifts/:id/check-out           (CAREGIVER: check-out)
```

### Caregiver Reviews
```
GET    /caregivers/:id/reviews         (đánh giá)
POST   /caregivers/:id/reviews         (FAMILY: đánh giá điều dưỡng)
```

### Health Documents
```
GET    /elders/:id/documents           (tài liệu y tế)
POST   /elders/:id/documents           (FAMILY/CAREGIVER: upload)
DELETE /documents/:id                  (FAMILY OWNER/EDITOR: xóa)
```

### Notifications
```
GET    /notifications                  (của user)
PATCH  /notifications/:id/read         (đánh dấu đã đọc)
PATCH  /notifications/read-all         (đọc tất cả)
GET    /notifications/unread-count     (số chưa đọc)
```

### Admin
```
GET    /admin/users                    (tất cả users)
GET    /admin/elders                   (tất cả elders)
GET    /admin/caregivers               (tất cả caregivers)
PATCH  /admin/caregivers/:id/verify    (xác thực)
GET    /admin/alerts                   (tất cả cảnh báo)
GET    /admin/reports/overview         (thống kê tổng quan)
GET    /settings
PATCH  /settings
```

---

## Dữ liệu mẫu (Seed)

```typescript
// Tài khoản
{ email: "admin@eldercare.vn", fullName: "Admin Hệ Thống", role: "ADMIN", password: "Admin@123" }

// Gia đình Nguyễn
{ email: "nguyenthimai@gmail.com", fullName: "Nguyễn Thị Mai", role: "FAMILY", phone: "0901234567", password: "Family@123" }
  // → FamilyGroup: "Gia đình Nguyễn", role: OWNER, relationship: "Con gái"
{ email: "nguyenvanhung@gmail.com", fullName: "Nguyễn Văn Hùng", role: "FAMILY", phone: "0912345678", password: "Family@123" }
  // → FamilyMember: role: EDITOR, relationship: "Con trai"
{ email: "nguyenthilan@gmail.com", fullName: "Nguyễn Thị Lan", role: "FAMILY", phone: "0923456789", password: "Family@123" }
  // → FamilyMember: role: VIEWER, relationship: "Con dâu"

// Người cao tuổi
{ fullName: "Nguyễn Văn Tám", dateOfBirth: "1948-05-15", gender: "MALE", phone: "0934567890",
  bloodType: "A+", conditions: ["Tiểu đường type 2", "Tăng huyết áp", "Viêm khớp"],
  allergies: ["Penicillin"], insuranceNumber: "BH-4801234567", insuranceExpiry: "2026-12-31",
  emergencyContact: "Nguyễn Thị Mai", emergencyPhone: "0901234567", emergencyRelation: "Con gái" }

{ fullName: "Trần Thị Hoa", dateOfBirth: "1952-11-20", gender: "FEMALE", phone: "0945678901",
  bloodType: "O+", conditions: ["Loãng xương", "Thiếu máu nhẹ"],
  allergies: [], insuranceNumber: "BH-5201234568", insuranceExpiry: "2027-06-30",
  emergencyContact: "Nguyễn Văn Hùng", emergencyPhone: "0912345678", emergencyRelation: "Con trai" }

// Thuốc của ông Tám
{ name: "Metformin 500mg", genericName: "Metformin", dosage: "500", unit: "mg",
  frequency: "TWICE_DAILY", times: ["AFTER_BREAKFAST", "AFTER_DINNER"],
  prescribedBy: "BS. Trần Văn Đức", instructions: "Uống sau ăn 30 phút",
  startDate: "2024-01-15", reminderEnabled: true }

{ name: "Amlodipine 5mg", genericName: "Amlodipine", dosage: "5", unit: "mg",
  frequency: "ONCE_DAILY", times: ["AFTER_BREAKFAST"],
  prescribedBy: "BS. Trần Văn Đức", instructions: "Uống mỗi sáng",
  startDate: "2023-06-01", reminderEnabled: true }

{ name: "Glucosamine 1500mg", genericName: "Glucosamine", dosage: "1500", unit: "mg",
  frequency: "ONCE_DAILY", times: ["AFTER_LUNCH"],
  prescribedBy: "BS. Nguyễn Minh Phú", instructions: "Uống sau ăn trưa",
  startDate: "2025-03-01", reminderEnabled: true }

// Thuốc của bà Hoa
{ name: "Calcium-D 600mg", genericName: "Calcium + Vitamin D3", dosage: "600", unit: "mg",
  frequency: "TWICE_DAILY", times: ["AFTER_BREAKFAST", "AFTER_DINNER"],
  prescribedBy: "BS. Lê Thị Hương", instructions: "Uống sau ăn",
  startDate: "2025-01-10", reminderEnabled: true }

{ name: "Folic Acid 5mg", genericName: "Folic Acid", dosage: "5", unit: "mg",
  frequency: "ONCE_DAILY", times: ["BEFORE_BREAKFAST"],
  prescribedBy: "BS. Lê Thị Hương",
  startDate: "2025-02-01", reminderEnabled: true }

// Chỉ số sức khỏe mẫu (7 ngày gần nhất cho ông Tám)
{ elder: "Nguyễn Văn Tám", type: "BLOOD_PRESSURE_SYSTOLIC", value: 135, unit: "mmHg", measuredAt: "2026-03-15 08:00" }
{ elder: "Nguyễn Văn Tám", type: "BLOOD_PRESSURE_DIASTOLIC", value: 85, unit: "mmHg", measuredAt: "2026-03-15 08:00" }
{ elder: "Nguyễn Văn Tám", type: "HEART_RATE", value: 72, unit: "bpm", measuredAt: "2026-03-15 08:00" }
{ elder: "Nguyễn Văn Tám", type: "BLOOD_SUGAR_FASTING", value: 125, unit: "mg/dL", measuredAt: "2026-03-15 07:00" }
{ elder: "Nguyễn Văn Tám", type: "BLOOD_PRESSURE_SYSTOLIC", value: 142, unit: "mmHg", measuredAt: "2026-03-14 08:00", isAbnormal: true }
{ elder: "Nguyễn Văn Tám", type: "BLOOD_PRESSURE_DIASTOLIC", value: 92, unit: "mmHg", measuredAt: "2026-03-14 08:00", isAbnormal: true }
{ elder: "Nguyễn Văn Tám", type: "BLOOD_SUGAR_FASTING", value: 145, unit: "mg/dL", measuredAt: "2026-03-13 07:00", isAbnormal: true }
{ elder: "Nguyễn Văn Tám", type: "WEIGHT", value: 65.5, unit: "kg", measuredAt: "2026-03-15 07:30" }
{ elder: "Nguyễn Văn Tám", type: "TEMPERATURE", value: 36.5, unit: "°C", measuredAt: "2026-03-15 08:00" }

// Ngưỡng cảnh báo riêng cho ông Tám (tiểu đường → ngưỡng đường huyết chặt hơn)
{ elder: "Nguyễn Văn Tám", type: "BLOOD_SUGAR_FASTING",
  minWarning: 70, maxWarning: 130, minCritical: 55, maxCritical: 200 }

// Lịch khám
{ elder: "Nguyễn Văn Tám", title: "Tái khám tiểu đường + huyết áp",
  doctorName: "BS. Trần Văn Đức", hospitalName: "BV Đại Học Y Dược", department: "Nội tiết",
  scheduledAt: "2026-03-20 09:00", status: "SCHEDULED" }

{ elder: "Trần Thị Hoa", title: "Kiểm tra mật độ xương",
  doctorName: "BS. Lê Thị Hương", hospitalName: "BV Chợ Rẫy", department: "Cơ Xương Khớp",
  scheduledAt: "2026-03-25 14:00", status: "SCHEDULED" }

// Điều dưỡng
{ email: "dieuduong1@gmail.com", fullName: "Lê Thị Thanh", role: "CAREGIVER", phone: "0956789012", password: "Caregiver@123",
  profile: { specialization: "Chăm sóc người cao tuổi", experience: 5,
    certifications: ["Chứng chỉ Điều dưỡng", "Sơ cấp cứu"],
    hourlyRate: 80000, dailyRate: 500000, isVerified: true, avgRating: 4.8 }}

{ email: "dieuduong2@gmail.com", fullName: "Phạm Văn Minh", role: "CAREGIVER", phone: "0967890123", password: "Caregiver@123",
  profile: { specialization: "Vật lý trị liệu", experience: 3,
    certifications: ["Chứng chỉ Điều dưỡng", "Vật lý trị liệu"],
    hourlyRate: 100000, dailyRate: 600000, isVerified: true, avgRating: 4.5 }}

// Gán điều dưỡng
{ caregiver: "dieuduong1@gmail.com", elder: "Nguyễn Văn Tám", status: "ACTIVE",
  startDate: "2026-02-01",
  shiftSchedule: { "Thứ 2": "07:00-15:00", "Thứ 4": "07:00-15:00", "Thứ 6": "07:00-15:00" }}

// Ca làm việc mẫu
{ caregiver: "dieuduong1@gmail.com", elder: "Nguyễn Văn Tám",
  date: "2026-03-14", startTime: "07:00", endTime: "15:00", status: "CHECKED_OUT",
  checkedInAt: "2026-03-14T07:05", checkedOutAt: "2026-03-14T15:10" }

{ caregiver: "dieuduong1@gmail.com", elder: "Nguyễn Văn Tám",
  date: "2026-03-16", startTime: "07:00", endTime: "15:00", status: "CHECKED_IN",
  checkedInAt: "2026-03-16T06:58" }

// Nhật ký chăm sóc mẫu
{ elder: "Nguyễn Văn Tám", category: "DAILY_ROUTINE", title: "Buổi sáng bình thường",
  content: "Ông dậy lúc 6:30, ăn sáng cháo + 1 quả chuối. Uống thuốc đúng giờ. Đi bộ nhẹ 15 phút trong sân.",
  recordedBy: "dieuduong1@gmail.com", recordedAt: "2026-03-14 08:30" }

{ elder: "Nguyễn Văn Tám", category: "OBSERVATION", title: "Huyết áp hơi cao",
  content: "Đo huyết áp sáng 142/92, cao hơn bình thường. Ông nói tối qua khó ngủ. Đã báo gia đình.",
  recordedBy: "dieuduong1@gmail.com", recordedAt: "2026-03-14 08:15" }

// Cảnh báo mẫu
{ elder: "Nguyễn Văn Tám", severity: "WARNING", status: "ACKNOWLEDGED",
  title: "Huyết áp vượt ngưỡng cảnh báo",
  message: "Huyết áp tâm thu: 142 mmHg (ngưỡng cảnh báo: 90-140). Vui lòng theo dõi.",
  channel: "ALL", smsSentTo: ["0901234567", "0912345678"],
  acknowledgedById: "nguyenthimai@gmail.com" }

// Đánh giá điều dưỡng
{ caregiver: "dieuduong1@gmail.com", reviewer: "nguyenthimai@gmail.com",
  rating: 5, content: "Chị Thanh rất tận tâm, chăm sóc ba tôi chu đáo. Luôn check-in đúng giờ.",
  professionalism: 5, punctuality: 5, communication: 5, kindness: 5 }
```

---

## Thứ tự build

```
Phase 1: Nền tảng
  1. Init Backend (NestJS + Prisma + PostgreSQL)
  2. Init Frontend (Next.js + Tailwind + shadcn cho admin)
  3. Database schema + migrations + seed
  4. Auth (đăng ký Family/Caregiver, đăng nhập, JWT, RBAC guards)
  5. Layout: Admin (shadcn) + Family (Claymorphism) + Caregiver (Claymorphism)

Phase 2: Gia đình + Elder
  6. FamilyGroup + FamilyMember (tạo, mời, phân quyền)
  7. Elder CRUD (hồ sơ người cao tuổi)
  8. Mời thành viên gia đình (email + token + accept)
  9. Phân quyền OWNER/EDITOR/VIEWER trong gia đình

Phase 3: Thuốc + Lịch khám
  10. Medication CRUD
  11. MedicationLog tự động tạo hàng ngày
  12. Lịch dùng thuốc (calendar view)
  13. Xác nhận đã uống / bỏ qua
  14. Cron nhắc uống thuốc (notification + SMS)
  15. Cron phát hiện quên thuốc → cảnh báo gia đình
  16. Appointment CRUD + nhắc lịch khám

Phase 4: Chỉ số sức khỏe + Cảnh báo
  17. Form ghi nhận chỉ số (huyết áp, đường huyết, nhịp tim, v.v.)
  18. VitalThreshold (ngưỡng an toàn, tùy chỉnh per elder)
  19. Thuật toán kiểm tra → cảnh báo (WARNING/EMERGENCY)
  20. Gửi SMS khẩn cấp (Twilio/SpeedSMS)
  21. Gửi email cảnh báo
  22. Biểu đồ xu hướng sức khỏe (line chart, vùng màu)
  23. Alert management (acknowledge, resolve, false alarm)

Phase 5: Điều dưỡng
  24. CaregiverProfile + xác thực
  25. CaregiverAssignment (gán điều dưỡng cho elder)
  26. CaregiverShift + check-in/check-out (GPS)
  27. CareLog (nhật ký chăm sóc)
  28. Đánh giá điều dưỡng

Phase 6: Dashboard + Tóm tắt
  29. Family dashboard (tổng quan elder hôm nay)
  30. Caregiver dashboard (ca hôm nay, thuốc cần cho uống)
  31. Admin dashboard (thống kê hệ thống)
  32. Email tóm tắt sức khỏe hàng ngày (cron 21:00)
  33. Health documents (upload đơn thuốc, xét nghiệm)
  34. Notification system (in-app)

Phase 7: Hoàn thiện
  35. Trang chung (login, register, invite accept)
  36. Mobile responsive (quan trọng — gia đình xem trên điện thoại)
  37. Accessibility (font lớn, contrast cao cho người lớn tuổi nếu tự dùng)
  38. Performance (lazy load, caching chỉ số)
  39. Kiểm tra bảo mật (mã hóa thông tin y tế, phân quyền chặt)
```

---

## Phong cách giao diện

```
Admin:  shadcn/ui (luôn luôn)

Trang gia đình + Điều dưỡng:  Claymorphism theme
  - Mục tiêu: ẤM ÁP, DỄ ĐỌC, THÂN THIỆN — phù hợp ngữ cảnh chăm sóc
  - Background: Gradient pastel nhẹ (bg-gradient-to-br from-rose-50 via-orange-50 to-amber-50)
  - Card: bg-white, rounded-3xl, shadow-[8px_8px_16px_#d1d5db,-8px_-8px_16px_#ffffff]
  - Inner card: bg-gray-50, rounded-2xl, shadow-inner
  - Nút: rounded-2xl, shadow clay, hover nổi lên nhẹ
  - Font: Inter hoặc Nunito, medium/semibold, CỠ CHỮ LỚN (16-18px body)
  - Màu:
    - Chính: Hồng ấm (#E11D48 rose-600) cho accent
    - Xanh lá: (#10B981 emerald-500) cho "bình thường / OK"
    - Vàng: (#F59E0B amber-500) cho "cảnh báo"
    - Đỏ: (#EF4444 red-500) cho "nguy hiểm / khẩn cấp"
    - Text: Đen đậm (#111827) cho dễ đọc
  - Biểu đồ: Recharts, line chart mềm mại (curved), vùng màu pastel
  - Chỉ số sức khỏe: Card lớn, số to, icon rõ ràng (❤️ 72 bpm, 🩸 125 mg/dL)
  - Lịch thuốc: Checklist dễ nhìn, nút lớn "✓ Đã uống", "✗ Bỏ qua"
  - Tham khảo: Health apps (Apple Health), CareZone, Medisafe
```
