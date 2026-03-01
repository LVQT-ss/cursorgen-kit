# 👥 Hướng dẫn Quản lý Người dùng

> **Version**: 1.1  
> **Last Updated**: 2026-02-27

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

## 🔐 Phân quyền Staff/Admin

**Chỉ SUPER_ADMIN mới có quyền này**

### Truy cập
**Admin Panel → Access Control** hoặc `/admin/access-control`

### Permission Format (View/Edit)

Mỗi permission hỗ trợ 2 mức độ:

| Mức độ | Format | Mô tả |
|--------|--------|-------|
| **View** 🔵 | `key:view` | Chỉ xem, không sửa |
| **Edit** 🟠 | `key:edit` | Xem + Thêm/Sửa/Xóa |

> **Lưu ý:** Tick Edit sẽ tự động tick View. Bỏ tick View sẽ tự động bỏ Edit.

### Các nhóm quyền

#### 📊 Dashboard & Analytics
| Permission | Mô tả |
|------------|-------|
| `dashboard` | Xem tổng quan, thống kê doanh thu, đơn hàng |
| `logs` | Xem log hoạt động của admin/staff |

#### 🛍️ Products & Catalog
| Permission | Mô tả |
|------------|-------|
| `products` | Quản lý sản phẩm |
| `inventory` | Quản lý kho & import accounts |
| `domain_types` | Quản lý domain types |
| `categories` | Quản lý danh mục |
| `skins` | Quản lý CS2 skins |
| `import` | Import game accounts |

#### 💰 Orders & Finance
| Permission | Mô tả |
|------------|-------|
| `orders` | Quản lý đơn hàng |
| `topup_orders` | Quản lý đơn nạp game |
| `withdrawals` | Quản lý rút tiền |
| `deposit_promotions` | Quản lý khuyến mãi nạp tiền |

#### 👥 Users & Content
| Permission | Mô tả |
|------------|-------|
| `users` | Quản lý user |
| `blog` | Quản lý blog/news |
| `comments` | Quản lý đánh giá |

#### 🌐 WEBAPP Services
| Permission | Mô tả |
|------------|-------|
| `service_projects` | Quản lý đơn dịch vụ WEBAPP (Fix Code, Web Dev, Mobile App) |

#### ⚙️ System
| Permission | Mô tả |
|------------|-------|
| `settings` | Cài đặt hệ thống |

#### 💬 Chat Support
| Permission | Mô tả |
|------------|-------|
| `chat:general` | Chat chung |
| `chat:order` | Chat đơn hàng |
| `chat:service:*` | Chat theo dịch vụ (động) |
| `chat:domain:*` | Chat theo domain type (động) |

### Tạo Staff mới
1. Tạo user với role **STAFF** hoặc **ADMIN**
2. Vào **Access Control** (`/admin/access-control`)
3. Tìm user trong danh sách
4. Tick **View** và/hoặc **Edit** cho từng quyền cần cấp
5. Hoặc nhấn **Grant Group** để cấp tất cả quyền trong nhóm
6. Quyền được lưu tự động

### Quick Actions
- **Grant All**: Cấp tất cả quyền (view + edit) cho user
- **Revoke All**: Thu hồi tất cả quyền
- **Grant Group**: Cấp tất cả quyền trong 1 nhóm

### Dashboard Access
- Nếu ADMIN/STAFF không có quyền `dashboard`, họ sẽ được tự động chuyển đến trang đầu tiên họ có quyền
- Nếu không có quyền nào, họ sẽ được chuyển về trang chủ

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

## Service Projects Permission

Permission key: `service_projects`

| Permission | Cho phép |
|-----------|---------|
| `service_projects:view` | Xem danh sách projects, xem chi tiết, xem chat |
| `service_projects:edit` | Gửi quote, cập nhật status, progress, delivery, cancel |

Trang Admin: `/admin/service-projects`

---

*Xem thêm: [SETTINGS_GUIDE.md](./SETTINGS_GUIDE.md) | [SERVICE_PROJECTS_GUIDE.md](./SERVICE_PROJECTS_GUIDE.md)*
