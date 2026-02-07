# 📚 DailyAcc247 Admin Tutorial - Tổng quan

> **Version**: 1.0  
> **Last Updated**: 2026-02-08

---

## 🎯 Giới thiệu

Đây là bộ tài liệu hướng dẫn Admin quản lý hệ thống DailyAcc247 - nền tảng bán tài khoản và dịch vụ game.

---

## 📂 Danh sách tài liệu

| File | Nội dung |
|------|----------|
| [README.md](./README.md) | Tổng quan (file này) |
| [DEPLOY_UBUNTU_GUIDE.md](./DEPLOY_UBUNTU_GUIDE.md) | Deploy lên Ubuntu Server |
| [CHAT_SYSTEM_GUIDE.md](./CHAT_SYSTEM_GUIDE.md) | Quản lý Chat Support |
| [PRODUCT_MANAGEMENT_GUIDE.md](./PRODUCT_MANAGEMENT_GUIDE.md) | Quản lý sản phẩm |
| [ORDER_MANAGEMENT_GUIDE.md](./ORDER_MANAGEMENT_GUIDE.md) | Quản lý đơn hàng |
| [USER_MANAGEMENT_GUIDE.md](./USER_MANAGEMENT_GUIDE.md) | Quản lý người dùng |
| [SETTINGS_GUIDE.md](./SETTINGS_GUIDE.md) | Cấu hình hệ thống |

---

## 🏗️ Kiến trúc hệ thống

```
┌─────────────────────────────────────────────────────────────┐
│                     FRONTEND (Next.js)                       │
│                   https://dailyacc247.com                    │
└─────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────┐
│                     BACKEND (NestJS)                         │
│                   https://api.dailyacc247.com                │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────┐  │
│  │   REST API  │  │  WebSocket  │  │    Background Jobs   │  │
│  └─────────────┘  └─────────────┘  └─────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────┐
│                       DATABASES                              │
│  ┌─────────────────────┐  ┌─────────────────────┐           │
│  │     PostgreSQL      │  │       Redis         │           │
│  │   (Main Database)   │  │  (Cache & Sessions) │           │
│  └─────────────────────┘  └─────────────────────┘           │
└─────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────┐
│                    EXTERNAL SERVICES                         │
│  ┌────────┐ ┌────────┐ ┌────────────┐ ┌─────────────────┐   │
│  │ PayOS  │ │ PayPal │ │ Cloudflare │ │ Gmail (Email)   │   │
│  └────────┘ └────────┘ └────────────┘ └─────────────────┘   │
└─────────────────────────────────────────────────────────────┘
```

---

## 👥 Vai trò người dùng

| Role | Quyền hạn |
|------|-----------|
| **SUPER_ADMIN** | Toàn quyền + Phân quyền staff |
| **ADMIN** | Quản lý sản phẩm, đơn hàng, user |
| **STAFF** | Quyền được phân bởi Admin |
| **CUSTOMER** | Mua hàng, xem đơn hàng |

---

## 🔗 Quick Links

- **Admin Panel**: `/admin`
- **API Docs**: `https://api.dailyacc247.com/api/docs`
- **Prisma Studio**: `npx prisma studio` (localhost only)

---

## 📞 Hỗ trợ kỹ thuật

Nếu gặp vấn đề:
- Email: dev@dailyacc247.com
- Telegram: @dailyacc247_dev
