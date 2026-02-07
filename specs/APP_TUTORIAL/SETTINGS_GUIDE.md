# ⚙️ Hướng dẫn Cài đặt Hệ thống

> **Version**: 1.0  
> **Last Updated**: 2026-02-08

---

## 📍 Truy cập

**Admin Panel → Settings** hoặc URL: `/admin/settings`

---

## 🏠 Cài đặt chung

| Setting | Mô tả | Ví dụ |
|---------|-------|-------|
| Site Name | Tên website | DailyAcc247 |
| Site Description | Mô tả ngắn | Mua bán tài khoản game |
| Contact Email | Email liên hệ | support@dailyacc247.com |
| Contact Phone | SĐT liên hệ | 0123456789 |
| Logo | Logo website | Upload file |
| Favicon | Icon tab browser | Upload file |

---

## 💳 Cài đặt thanh toán

### PayOS (Chuyển khoản VN)

| Field | Mô tả |
|-------|-------|
| Client ID | Từ PayOS Dashboard |
| API Key | Từ PayOS Dashboard |
| Checksum Key | Từ PayOS Dashboard |
| Enabled | Bật/Tắt |

### PayPal

| Field | Mô tả |
|-------|-------|
| Client ID | Từ PayPal Developer |
| Client Secret | Từ PayPal Developer |
| Mode | Sandbox / Live |
| Enabled | Bật/Tắt |

### Wallet

- **Enabled**: Bật thanh toán bằng ví nội bộ
- **Auto topup**: Tự động nạp khi chuyển khoản

---

## 📧 Cài đặt Email

### SMTP Server

| Field | Mô tả | Ví dụ Gmail |
|-------|-------|-------------|
| Host | SMTP server | smtp.gmail.com |
| Port | Port SMTP | 587 |
| User | Tài khoản email | your@gmail.com |
| Password | App Password | xxxx xxxx xxxx xxxx |
| From Name | Tên hiển thị | DailyAcc247 |

### Tạo App Password (Gmail)
1. Vào Google Account → Security
2. 2-Step Verification → Bật
3. App Passwords → Tạo mới
4. Copy password 16 ký tự

### Templates Email
- Order Confirmation
- Order Completed (kèm thông tin tài khoản)
- Order Cancelled
- Password Reset

---

## 🔒 Bảo mật

| Setting | Mô tả | Khuyến nghị |
|---------|-------|-------------|
| JWT Expiration | Thời hạn token | 7d |
| Rate Limiting | Giới hạn request | 100/phút |
| Password Min Length | Độ dài tối thiểu | 8 |
| Enable 2FA | Xác thực 2 yếu tố | ✅ Nên bật |

---

## 🌐 SEO & Social

| Setting | Mô tả |
|---------|-------|
| Meta Title | Title mặc định |
| Meta Description | Description mặc định |
| OG Image | Ảnh khi share Facebook |
| Google Analytics ID | GA tracking |
| Facebook Pixel | FB Pixel ID |

---

## 🎨 Giao diện

| Setting | Mô tả |
|---------|-------|
| Theme | Light / Dark / Auto |
| Primary Color | Màu chủ đạo |
| Accent Color | Màu phụ |
| Currency Symbol | Ký hiệu tiền | đ |
| Currency Position | Before / After |

---

## 📦 Khuyến mãi nạp tiền

Truy cập: `/admin/deposit-promotions`

### Tạo khuyến mãi
1. Click **"Thêm mới"**
2. Điền thông tin:
   - Tên khuyến mãi
   - % bonus hoặc số tiền bonus
   - Mức nạp tối thiểu
   - Thời gian áp dụng
3. **Lưu**

### Ví dụ
```
Nạp tối thiểu: 500.000đ
Bonus: +10%
→ Nạp 500.000đ, nhận 550.000đ
```

---

## 📝 Maintenance Mode

Bật chế độ bảo trì:
1. Settings → Maintenance
2. **Enable Maintenance Mode**
3. Nhập thông báo bảo trì
4. (Optional) Thêm IP được phép truy cập

User thường sẽ thấy trang bảo trì. Admin vẫn truy cập được.

---

## 💾 Backup & Restore

### Tự động backup
- Database backup hàng ngày lên Cloudflare R2
- Giữ lại 7 ngày gần nhất

### Manual backup
```bash
docker compose -f docker-compose.prod.yml exec postgres pg_dump -U postgres dailyacc247 > backup.sql
```

### Restore
```bash
docker compose -f docker-compose.prod.yml exec -T postgres psql -U postgres dailyacc247 < backup.sql
```

---

## 📊 System Info

Xem thông tin hệ thống:
- Version backend
- Database size
- Redis memory
- Uptime
- Last deploy

---

*Quay lại: [README.md](./README.md)*
