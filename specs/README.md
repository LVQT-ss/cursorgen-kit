# 📋 KeyHay - Project Specifications

## 🎯 Tổng quan dự án

**KeyHay** là nền tảng thương mại điện tử chuyên về:

| Dịch vụ | Mô tả | Giao hàng |
|---------|-------|-----------|
| 🎮 **Bán tài khoản game** | Acc LOL, Valorant, PUBG... | Tự động sau thanh toán |
| 💰 **Nạp tiền game** | RP, UC, Kim cương... | Xử lý thủ công + Excel sync |
| 💎 **Bán skin CS2** | Skin AK, AWP, Knife... | Trade Steam + Excel sync |
| 🌐 **Service Projects (WEBAPP)** | Fix code, Web dev, Mobile app | Quản lý dự án với milestones |

### Tính năng bổ sung
- 💬 **Chat support** với AI script tự động
- 🔐 **Google OAuth** đăng nhập nhanh
- 📝 **Blog** đa ngôn ngữ
- 🌐 **i18n** (Tiếng Việt + English) cho SEO
- 💳 **Thanh toán**: PayOS (VN) + PayPal (Quốc tế)

---

## 📁 Danh sách Specification Files

| # | File | Nội dung |
|---|------|----------|
| 1 | [01_Tech_Stack_Rules.md](./01_Tech_Stack_Rules.md) | Công nghệ, coding conventions, cấu trúc thư mục |
| 2 | [02_Database_Schema.md](./02_Database_Schema.md) | Prisma schema, entities, relationships |
| 3 | [03_API_Contract.md](./03_API_Contract.md) | API endpoints, request/response format |
| 4 | [04_Frontend_Architecture.md](./04_Frontend_Architecture.md) | Next.js structure, components, PWA |
| 5 | [05_Business_Logic_Flows.md](./05_Business_Logic_Flows.md) | Chi tiết luồng nghiệp vụ từng tính năng |
| 6 | [06_Cursor_Rules.md](./06_Cursor_Rules.md) | Hướng dẫn AI làm việc với dự án |
| 7 | [07_Testing_Strategy.md](./07_Testing_Strategy.md) | Chiến lược test (unit, integration, e2e) |
| 8 | [08_Deployment_Guide.md](./08_Deployment_Guide.md) | Hướng dẫn deploy (Docker, Cloudflare Tunnel, Vercel) |

---

## 🛠 Tech Stack Summary

### Backend
- **Runtime**: Node.js 20.x
- **Framework**: NestJS 10.x
- **ORM**: Prisma 5.x
- **Database**: PostgreSQL 16.x
- **Cache**: Redis 7.x
- **Queue**: BullMQ 5.x
- **Real-time**: Socket.io 4.x

### Frontend
- **Framework**: Next.js 16.x (App Router)
- **Language**: TypeScript 5.x (Strict)
- **State**: Zustand + TanStack Query
- **Styling**: Tailwind CSS + shadcn/ui
- **i18n**: next-intl 3.x
- **Cache**: Dexie.js (IndexedDB)

---

## 🚀 Quick Start Guide

### Bước 1: Setup Backend
```
Đọc specs/01_Tech_Stack_Rules.md và setup cấu trúc thư mục Backend.
Tạo package.json với các dependencies cần thiết.
```

### Bước 2: Setup Database
```
Đọc specs/02_Database_Schema.md.
Copy Prisma schema và chạy migration.
```

### Bước 3: Implement Auth
```
Đọc specs/03_API_Contract.md (phần Auth APIs).
Đọc specs/05_Business_Logic_Flows.md (Flow 5: Authentication).
Implement Auth module.
```

### Bước 4: Setup Frontend
```
Đọc specs/04_Frontend_Architecture.md.
Setup Next.js 16 với App Router.
```

### Bước 5: Implement Features
Theo thứ tự:
1. Products (Bán tài khoản)
2. Orders & Payments
3. Topup Service
4. CS2 Skins
5. Chat Support
6. Blog
7. Admin Dashboard

---

## 📝 Cách sử dụng Specs với AI

### Khi bắt đầu phiên làm việc
```
Tôi đang làm việc trên dự án KeyHay.
Hãy đọc các file specs trong thư mục /specs để hiểu context.
```

### Khi implement tính năng mới
```
Dựa trên specs/03_API_Contract.md và specs/05_Business_Logic_Flows.md,
hãy implement [TÊN TÍNH NĂNG].
```

### Khi fix bug
```
Đọc lại specs/02_Database_Schema.md và specs/05_Business_Logic_Flows.md.
[MÔ TẢ BUG]
Hãy kiểm tra và fix.
```

### Khi thêm component mới
```
Dựa trên specs/04_Frontend_Architecture.md,
tạo component [TÊN COMPONENT] theo đúng pattern đã định nghĩa.
```

---

## ⚠️ Lưu ý quan trọng

1. **Specs là Source of Truth** - Mọi code phải tuân thủ specs
2. **Đọc kỹ trước khi code** - Tránh implement sai
3. **Giữ Specs updated** - Khi thay đổi requirements, update specs trước
4. **Security first** - Không hard-code secrets, encrypt sensitive data
5. **Multilingual** - Luôn support cả VI và EN

---

*Created: 2026-01-22*
*Project: KeyHay*
