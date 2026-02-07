# 👥 Hướng dẫn Quản lý Người dùng

> **Version**: 1.0  
> **Last Updated**: 2026-02-08

---

## 📍 Truy cập

**Admin Panel → Users** hoặc URL: `/admin/users`

---

## 👤 Vai trò (Roles)

| Role | Mô tả | Quyền |
|------|-------|-------|
| **CUSTOMER** | Khách hàng | Mua hàng, xem đơn hàng |
| **STAFF** | Nhân viên | Quyền được phân bởi Admin |
| **ADMIN** | Quản trị viên | Quản lý hầu hết chức năng |
| **SUPER_ADMIN** | Super Admin | Toàn quyền + Phân quyền |

---

## 📋 Danh sách người dùng

### Thông tin hiển thị
- Avatar
- Họ tên
- Email
- Vai trò
- Số dư ví
- Trạng thái (Active/Banned)
- Ngày đăng ký

### Bộ lọc
| Filter | Options |
|--------|---------|
| Role | All / Customer / Staff / Admin |
| Status | All / Active / Banned |
| Search | Email, Họ tên, SĐT |

---

## ⚡ Actions

### Xem chi tiết
Click vào user để xem:
- Thông tin cá nhân
- Lịch sử đơn hàng
- Giao dịch ví
- Hoạt động gần đây

### Sửa thông tin
1. Click **Edit**
2. Sửa: Họ tên, Email, SĐT, Avatar
3. **Lưu**

### Đổi mật khẩu
1. Click **"Đổi mật khẩu"**
2. Nhập mật khẩu mới (tối thiểu 8 ký tự)
3. Xác nhận

### Ban/Unban
1. Click **"Ban user"**
2. Nhập lý do
3. Xác nhận

⚠️ User bị ban không thể đăng nhập

### Nạp tiền vào ví
1. Click **"Nạp tiền"**
2. Nhập số tiền
3. Nhập ghi chú (lý do)
4. Xác nhận

### Trừ tiền ví
1. Click **"Trừ tiền"**
2. Nhập số tiền
3. Nhập lý do
4. Xác nhận

---

## 🔐 Phân quyền Staff

**Chỉ SUPER_ADMIN mới có quyền này**

### Truy cập
**Admin Panel → Access Control** hoặc `/admin/access-control`

### Các quyền có sẵn

| Permission | Mô tả |
|------------|-------|
| `orders` | Xem/sửa đơn hàng |
| `products` | Quản lý sản phẩm |
| `inventory` | Quản lý kho |
| `users` | Quản lý user |
| `chat` | Chat support |
| `settings` | Cài đặt hệ thống |
| `blog` | Quản lý blog |
| `services:game_topup` | Dịch vụ nạp game |
| `services:social_media` | Dịch vụ social |
| `services:boosting` | Dịch vụ boosting |

### Tạo Staff mới
1. Tạo user với role **STAFF**
2. Vào **Access Control**
3. Chọn user
4. Tick các quyền cần cấp
5. **Lưu**

---

## 📊 Thống kê User

Dashboard hiển thị:
- Tổng user
- User mới trong tuần
- User active trong 24h
- Top spenders

---

## ⚠️ Lưu ý bảo mật

1. **Không share tài khoản Admin**
2. **Đổi mật khẩu định kỳ** (khuyến nghị mỗi tháng)
3. **Review quyền Staff** thường xuyên
4. **Kiểm tra log hoạt động** nếu có nghi ngờ

---

*Xem thêm: [SETTINGS_GUIDE.md](./SETTINGS_GUIDE.md)*
