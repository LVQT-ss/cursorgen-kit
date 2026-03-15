# Tech Stack & Coding Rules - Backend

## 1. Core Stack
- **Runtime:** Node.js 20.x LTS
- **Framework:** NestJS 10.x
- **Language:** TypeScript (Strict Mode)
- **ORM:** Prisma 5.x
- **Database:** PostgreSQL 16.x
- **Cache:** Redis 7.x
- **Queue:** BullMQ 5.x
- **Real-time:** Socket.io 4.x
- **Validation:** class-validator + class-transformer
- **API Docs:** Swagger/OpenAPI 3.x
- **Logging:** nestjs-pino (structured JSON logging)
- **Auth:** passport, @nestjs/passport, google-auth-library (Google OAuth)

## 2. Coding Conventions (BẮT BUỘC)
- **Dependency Injection:** Luôn inject qua Constructor.
- **Controller:** Chỉ xử lý HTTP request/response. KHÔNG chứa business logic.
- **Service:** Chứa toàn bộ business logic.
- **DTO:** Phải dùng Class và Decorator của `class-validator` (VD: `@IsString()`, `@IsOptional()`).
- **Config:** Không dùng `process.env` trực tiếp trong code logic. Phải dùng `ConfigService`.
- **Naming:** - Interface: `IUserService` (hoặc không prefix I tùy bạn chọn).
  - Variable: `camelCase`.
  - Constant: `UPPER_SNAKE_CASE`.
2.1.  **Financial Accuracy:**
    - Tuyệt đối KHÔNG dùng toán tử `+ - * /` của Javascript cho tiền tệ.
    - BẮT BUỘC dùng `Prisma.Decimal` hoặc thư viện `decimal.js`. Ví dụ: `balance.add(amount)`, `price.mul(quantity)`.
2.2.  **Concurrency (Race Conditions):**
    - Khi trừ kho (`stockCount`) hoặc trừ tiền ví, BẮT BUỘC dùng **Interactive Transactions** (`prisma.$transaction`).
    - Sử dụng kỹ thuật khóa: Kiểm tra lại tồn kho bên trong transaction ngay trước khi trừ.
2.3.  **Refund Logic:**
    - Nếu thanh toán gốc qua Gateway (PayPal/PayOS) -> Ưu tiên Refund qua Gateway API.
    - Chỉ Refund về Wallet nếu thanh toán gốc bằng Wallet hoặc Gateway lỗi.
2.4.  **Admin Audit:**
    - Mọi hành động `WRITE` của Admin (Sửa giá, xóa user) hoặc `READ` thông tin nhạy cảm (xem password account) phải được log vào bảng `AdminActivityLog`.
2.5.  **Env Config:**
    - Xử lý ký tự xuống dòng cho Private Key: `privateKey.replace(/\\n/g, '\n')`.

## 3. Error Handling
- Sử dụng Global Exception Filter.
- Luôn throw `HttpException` (VD: `NotFoundException`, `BadRequestException`) từ Service, không trả về null cho lỗi.

## 4. Response Interceptor
- Bọc tất cả response thành format chuẩn: `{ success: true, data: ... }` thông qua Global Interceptor.

## 5. Security Checklist
- Mọi endpoint public phải có decorator `@Public()`.
- Mọi endpoint nhạy cảm (Admin) phải có `@Roles('ADMIN')`.
- STAFF role chỉ được duyệt refund reports: `@Roles('STAFF', 'ADMIN', 'SUPER_ADMIN')`.

## 6. Performance Rules
- Luôn pagination cho list endpoints (default: 20 items)
- Index các field thường query (email, status, createdAt)
- Dùng Redis cache cho data ít thay đổi (products, categories)

