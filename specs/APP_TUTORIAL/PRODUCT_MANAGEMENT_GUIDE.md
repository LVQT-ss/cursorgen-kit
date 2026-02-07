# 📦 Hướng dẫn Quản lý Sản phẩm

> **Version**: 1.0  
> **Last Updated**: 2026-02-08

---

## 🎯 Tổng quan

Hệ thống sản phẩm DailyAcc247 hỗ trợ 3 loại:

| Loại | Mô tả | Ví dụ |
|------|-------|-------|
| **GAME_ACCOUNT** | Tài khoản game/dịch vụ | ChatGPT Plus, Netflix |
| **GAME_TOPUP** | Nạp tiền game | Genshin Impact, PUBG |
| **CS2_SKIN** | Skin CS2 (trade qua Steam) | AWP Dragon Lore |

---

## 📍 Truy cập

**Admin Panel → Products** hoặc URL: `/admin/products`

---

## 🆕 Tạo sản phẩm mới

### Bước 1: Click "Thêm sản phẩm"

### Bước 2: Điền thông tin cơ bản

| Trường | Bắt buộc | Mô tả |
|--------|----------|-------|
| Tên (VI) | ✅ | Tên tiếng Việt |
| Tên (EN) | ✅ | Tên tiếng Anh |
| Slug (VI) | Auto | URL-friendly từ tên VI |
| Slug (EN) | Auto | URL-friendly từ tên EN |
| Loại | ✅ | GAME_ACCOUNT / GAME_TOPUP / CS2_SKIN |
| Danh mục | ✅ | Chọn category |
| Giá gốc | ✅ | Giá không giảm |
| Giá bán | ❌ | Để trống nếu không giảm giá |

### Bước 3: Thêm mô tả

- **Mô tả ngắn (VI/EN)**: Hiển thị ở danh sách sản phẩm
- **Mô tả chi tiết (VI/EN)**: Hiển thị ở trang chi tiết

### Bước 4: Thêm hình ảnh

- **Ảnh đại diện**: Upload 1 ảnh chính
- **Gallery**: Upload thêm ảnh (tối đa 5)
- **Hỗ trợ**: JPG, PNG, WebP (tối đa 5MB/ảnh)

### Bước 5: Cấu hình thêm

| Trường | Mô tả |
|--------|-------|
| **Highlights** | Điểm nổi bật (JSON array) |
| **Account Info Template** | Template thông tin tài khoản |

### Bước 6: Lưu

- Click **"Lưu nháp"** để lưu draft
- Click **"Xuất bản"** để active ngay

---

## 📋 Quản lý Plans (Gói sản phẩm)

Dùng cho sản phẩm có nhiều gói (VD: ChatGPT Plus 1 tháng/3 tháng/1 năm)

### Tạo Plan
1. Vào trang chi tiết sản phẩm
2. Tab **"Plans"**
3. Click **"Thêm gói"**
4. Điền: Tên, Giá, Mô tả
5. Lưu

### Lưu ý
- Plan là **sản phẩm con** của sản phẩm chính
- Khi mua, user chọn Plan thay vì sản phẩm gốc
- Mỗi Plan có inventory riêng

---

## 📊 Quản lý Inventory

### Với GAME_ACCOUNT

1. Vào sản phẩm → Tab **"Inventory"**
2. Click **"Thêm tài khoản"**
3. Nhập thông tin:
   - Email
   - Password
   - Recovery Email (optional)
   - Notes

**Hoặc import hàng loạt:**
1. Click **"Import"**
2. Upload file CSV format:
```csv
email,password,recoveryEmail,notes
acc1@gmail.com,pass123,recovery@gmail.com,"Note 1"
acc2@gmail.com,pass456,,"No recovery"
```

### Trạng thái tài khoản

| Status | Ý nghĩa |
|--------|---------|
| 🟢 AVAILABLE | Sẵn sàng bán |
| 🟡 RESERVED | Đang giữ (đơn pending) |
| 🔴 SOLD | Đã bán |

---

## 🔄 Cập nhật sản phẩm

1. Vào danh sách sản phẩm
2. Click **icon Edit** hoặc tên sản phẩm
3. Sửa thông tin
4. **Lưu**

---

## 🗑️ Xóa sản phẩm

⚠️ **Cảnh báo**: Không thể xóa sản phẩm đã có đơn hàng!

1. Click icon **Trash**
2. Xác nhận xóa

**Thay thế**: Đổi status sang **DISCONTINUED** thay vì xóa

---

## 📈 Status sản phẩm

| Status | Hiển thị | Mua được |
|--------|----------|----------|
| **DRAFT** | ❌ | ❌ |
| **ACTIVE** | ✅ | ✅ |
| **OUT_OF_STOCK** | ✅ | ❌ |
| **DISCONTINUED** | ❌ | ❌ |

---

## 💡 Tips

1. **SEO**: Luôn điền đủ slug, meta title, meta description
2. **Hình ảnh**: Dùng ảnh chất lượng cao, tỉ lệ 16:9 hoặc 1:1
3. **Giá**: Nên đặt giá gốc cao hơn giá bán để hiện "giảm giá"
4. **Inventory**: Check inventory thường xuyên để tránh hết hàng

---

*Xem thêm: [ORDER_MANAGEMENT_GUIDE.md](./ORDER_MANAGEMENT_GUIDE.md)*
