# Các Edge Case cần test - Chức năng Refund

## 1. User - Tạo yêu cầu hoàn tiền

| # | Mô tả | Cách test | Kết quả mong đợi |
|---|-------|-----------|------------------|
| 1 | Đơn COMPLETED, chưa có report PENDING | Mua acc → thanh toán → nhận acc → Vào Orders → Chi tiết đơn → Bấm "Yêu cầu hoàn tiền" | Form mở, submit thành công |
| 2 | Đơn PENDING/PAID | Thử bấm "Yêu cầu hoàn tiền" trên đơn chưa giao | Nút không hiển thị |
| 3 | Đơn đã có report PENDING | Tạo report → refresh → mở lại chi tiết đơn | Nút "Yêu cầu hoàn tiền" không hiển thị |
| 4 | Đơn đã REFUNDED (có report COMPLETED) | Sau khi staff approve → User xem đơn | Nút không hiển thị, status = Refunded |
| 5 | Mô tả để trống | Submit form không điền description | Toast lỗi "Vui lòng mô tả chi tiết vấn đề" |
| 6 | Payment không tồn tại / status khác SUCCESS | Đơn có payment FAILED (edge case DB) | Backend trả lỗi "Payment không thuộc đơn hàng" |
| 7 | User A tạo report cho đơn của User B | Dùng API trực tiếp POST với orderId của user khác | 403 Forbidden |
| 8 | EvidenceUrls > 5 | Thêm > 5 URL vào evidence | Backend validate, trả lỗi "Tối đa 5 ảnh" |

## 2. User - Xem danh sách & chi tiết

| # | Mô tả | Cách test | Kết quả mong đợi |
|---|-------|-----------|------------------|
| 9 | Trang refund-reports trống | User chưa tạo report nào | Empty state, link "Xem đơn hàng" |
| 10 | Filter theo status | Chọn PENDING, COMPLETED, REJECTED | Danh sách lọc đúng |
| 11 | Pagination | Tạo > 20 reports | Nút Trước/Tiếp hoạt động |
| 12 | Xem chi tiết report của user khác | Dùng GET /refund-reports/:id với id report của user khác | 403 Forbidden |

## 3. Staff - Duyệt / Từ chối

| # | Mô tả | Cách test | Kết quả mong đợi |
|---|-------|-----------|------------------|
| 13 | Approve với refundAmount = 0 | Nhập 0 vào ô số tiền | Toast "Số tiền hoàn phải lớn hơn 0" |
| 14 | Approve với refundAmount > order.total | Nhập số lớn hơn tổng đơn | Toast lỗi, không submit |
| 15 | Approve partial (refundAmount < order.total) | Nhập 50% tổng đơn | Thành công, chỉ 50% vào ví |
| 16 | Approve thành công | Nhập đúng số tiền, bấm Duyệt | Report status = COMPLETED, order status = REFUNDED, ví user tăng đúng số tiền |
| 17 | Reject không ghi chú | Bấm Từ chối, để trống adminNote | Thành công, user nhận notification |
| 18 | Reject có ghi chú | Điền lý do từ chối | User thấy adminNote trong chi tiết report |
| 19 | Approve report đã xử lý | Dùng API approve report có status COMPLETED | 400 "Yêu cầu đã được xử lý" |
| 20 | User CUSTOMER truy cập /admin/refund-reports | Đăng nhập customer, vào URL trực tiếp | Redirect, 403 |

## 4. Permission & Role

| # | Mô tả | Cách test | Kết quả mong đợi |
|---|-------|-----------|------------------|
| 21 | Staff không có permission refund_reports | Staff user, permissions = [] | Vẫn thấy "Refund Reports" trong sidebar, vào được trang |
| 22 | Admin/Super Admin | Vào /admin/refund-reports | Vào được, thấy đầy đủ |

## 5. Notification

| # | Mô tả | Cách test | Kết quả mong đợi |
|---|-------|-----------|------------------|
| 23 | User nhận thông báo khi approve | Staff approve report | User thấy notification "Yêu cầu hoàn tiền ... đã được duyệt" |
| 24 | User nhận thông báo khi reject | Staff reject report | User thấy notification "Yêu cầu hoàn tiền ... đã bị từ chối" |

## 6. Wallet & Transaction

| # | Mô tả | Cách test | Kết quả mong đợi |
|---|-------|-----------|------------------|
| 25 | WalletTransaction được tạo | Sau approve, vào Wallet → Lịch sử | Có record type REFUND, amount đúng |
| 26 | Số dư ví tăng đúng | So sánh walletBalance trước/sau approve | balanceAfter = balanceBefore + refundAmount |

## 7. Đa ngôn ngữ (i18n)

| # | Mô tả | Cách test | Kết quả mong đợi |
|---|-------|-----------|------------------|
| 27 | Form RefundRequestDialog | Đổi locale en | Các label hiển thị tiếng Anh |
| 28 | Trang refund-reports user | Đổi locale en | Tiêu đề, nút, empty state tiếng Anh |

## 8. Concurrent / Race

| # | Mô tả | Cách test | Kết quả mong đợi |
|---|-------|-----------|------------------|
| 29 | Hai staff cùng approve 1 report | Mở 2 tab, cùng approve report X | Một thành công, một nhận 400 "Yêu cầu đã được xử lý" |
| 30 | User tạo 2 report cho cùng 1 đơn | Tạo report → (nếu UI cho phép) tạo thêm | Backend trả "Đơn hàng này đã có yêu cầu hoàn tiền đang chờ xử lý" |

---

*Tài liệu tạo: 2026-03-02*
