# 🛒 Hướng dẫn Quản lý Đơn hàng

> **Version**: 1.0  
> **Last Updated**: 2026-02-08

---

## 📍 Truy cập

**Admin Panel → Orders** hoặc URL: `/admin/orders`

---

## 📊 Trạng thái đơn hàng

| Status | Mô tả | Hành động tiếp theo |
|--------|-------|---------------------|
| 🟡 **PENDING** | Chờ thanh toán | User thanh toán hoặc hủy |
| 🟢 **PAID** | Đã thanh toán | Hệ thống auto giao hàng |
| 🔵 **PROCESSING** | Đang xử lý | Admin xử lý manual |
| ✅ **COMPLETED** | Hoàn tất | Kết thúc |
| 🔴 **CANCELLED** | Đã hủy | Kết thúc |
| 🟣 **REFUNDED** | Hoàn tiền | Kết thúc |

---

## 🔄 Flow đơn hàng tự động

```
PENDING → [Thanh toán] → PAID → [Auto Delivery] → COMPLETED
                ↓
           [Timeout]
                ↓
           CANCELLED
```

### Auto Delivery hoạt động thế nào?

1. Đơn hàng chuyển sang **PAID**
2. Hệ thống tự động lấy tài khoản **AVAILABLE** từ inventory
3. Gán tài khoản cho đơn hàng
4. Chuyển status sang **COMPLETED**
5. Gửi email cho khách hàng kèm thông tin tài khoản

---

## 📋 Danh sách đơn hàng

### Bộ lọc có sẵn

| Filter | Options |
|--------|---------|
| Status | All / Pending / Paid / Processing / Completed / Cancelled |
| Ngày | Hôm nay / 7 ngày / 30 ngày / Custom |
| Search | Mã đơn, Email, Tên khách |

### Thông tin hiển thị

- Mã đơn (VD: `DA20260208-0001ABC`)
- Khách hàng
- Sản phẩm
- Tổng tiền
- Phương thức thanh toán
- Trạng thái
- Ngày tạo

---

## 📝 Chi tiết đơn hàng

Click vào đơn hàng để xem chi tiết:

### Tab: Thông tin chung
- Mã đơn hàng
- Thông tin khách hàng
- Danh sách sản phẩm
- Tổng tiền
- Phương thức thanh toán
- Timeline trạng thái

### Tab: Thông tin giao hàng
- Tài khoản đã giao (nếu có)
- Thời gian giao
- Notes

### Tab: Lịch sử
- Log các thay đổi trạng thái
- Ai thực hiện, lúc nào

---

## ⚡ Actions

### 1. Mark as Paid (Đánh dấu đã thanh toán)

Dùng khi: User chuyển khoản thủ công

1. Xác nhận đã nhận tiền
2. Click **"Đánh dấu đã thanh toán"**
3. Hệ thống sẽ auto delivery

### 2. Trigger Delivery (Giao hàng thủ công)

Dùng khi: Auto delivery fail

1. Click **"Giao hàng"**
2. Chọn tài khoản từ inventory
3. Xác nhận

### 3. Cancel Order (Hủy đơn)

1. Click **"Hủy đơn"**
2. Chọn lý do hủy
3. Xác nhận

**Lưu ý**: Nếu đã thanh toán, cần hoàn tiền trước

### 4. Refund (Hoàn tiền)

1. Click **"Hoàn tiền"**
2. Chọn phương thức: Wallet / Bank Transfer
3. Nhập số tiền hoàn
4. Xác nhận

---

## 🔔 Thông báo

Hệ thống tự động gửi email:
- Khi đơn hàng được tạo
- Khi thanh toán thành công
- Khi giao hàng hoàn tất (kèm thông tin tài khoản)
- Khi hoàn tiền

---

## ⚠️ Xử lý sự cố

### Đơn PAID nhưng không giao được

1. Kiểm tra inventory còn hàng không
2. Nếu có → Click **"Trigger Delivery"**
3. Nếu hết → Liên hệ khách, hoàn tiền hoặc chờ nhập hàng

### Khách báo tài khoản lỗi

1. Xem thông tin tài khoản đã giao
2. Verify bằng cách đăng nhập test
3. Nếu lỗi: Đổi tài khoản khác + gửi email mới

---

## 📈 Báo cáo

Xem thống kê tại Dashboard:
- Tổng đơn hàng theo ngày/tuần/tháng
- Doanh thu
- Sản phẩm bán chạy
- Tỷ lệ hoàn thành

---

*Xem thêm: [PRODUCT_MANAGEMENT_GUIDE.md](./PRODUCT_MANAGEMENT_GUIDE.md)*
