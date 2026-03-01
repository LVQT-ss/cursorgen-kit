# Service Projects Guide - Hướng Dẫn Quản Lý Đơn Dịch Vụ WEBAPP

**Version:** 2.0  
**Last updated:** 2026-02-27

---

## Tổng Quan

Service Projects (Đơn Dịch Vụ WEBAPP) là module quản lý dịch vụ giá trị cao, **hoàn toàn tách biệt** với hệ thống Topup/GameTopupService. Dữ liệu lưu trực tiếp `serviceType` (String) trong model `ServiceProject`.

3 loại dịch vụ:
- **CODE_FIX** (Fix Code / AI): Sửa lỗi, tối ưu code, thêm tính năng
- **WEB_DEV** (Web Development): Làm website từ A-Z
- **MOBILE_APP** (Mobile App): Làm ứng dụng iOS/Android

---

## 1. Cách Khách Đặt Hàng

### 1.1 Điểm Truy Cập

Khách có thể đặt hàng qua 2 cách:

**Cách 1 - Trang Domain WEBAPP:**
1. Vào trang domain WEBAPP (ví dụ: `/lam-web`)
2. Cuộn xuống mục **"Đặt dịch vụ ngay"** sẽ thấy 3 nút:
   - **Đặt làm Website** → `/service-projects/new?type=WEB_DEV`
   - **Đặt sửa Code / AI** → `/service-projects/new?type=CODE_FIX`
   - **Đặt làm App** → `/service-projects/new?type=MOBILE_APP`

**Cách 2 - Dashboard:**
1. Đăng nhập → Dashboard → Sidebar **"Đơn dịch vụ WEBAPP"**
2. Click **"Đặt dịch vụ mới"** (nút góc phải)

### 1.2 Form Đặt Dịch Vụ (4 Bước)

**URL:** `/service-projects/new` (hoặc `/service-projects/new?type=WEB_DEV`)

#### Bước 1: Chọn Dịch Vụ
- 3 card lớn: Fix Code, Làm Website, Làm App Mobile
- Mỗi card hiện icon, mô tả, giá tham khảo
- Nếu URL có `?type=` → tự chọn và nhảy bước 2

#### Bước 2: Điền Yêu Cầu (tùy loại)

**Fix Code (CODE_FIX):**
| Field | Bắt buộc | Mô tả |
|-------|----------|-------|
| Repository URL | ❌ | Link GitHub/GitLab |
| Branch | ❌ | Branch cần sửa |
| Mô tả vấn đề | ✅ | Chi tiết lỗi cần fix |
| Kết quả mong muốn | ✅ | Output mong đợi |
| Tech Stack | ❌ | Multi-select: React, Next.js, Python, v.v. |
| Ưu tiên | ❌ | Bình thường / Gấp |
| Thời hạn | ❌ | Date picker |

**Làm Website (WEB_DEV):**
| Field | Bắt buộc | Mô tả |
|-------|----------|-------|
| Mục đích website | ✅ | Dropdown: E-commerce, Portfolio, Landing Page, Blog, SaaS, Mạng xã hội |
| Số lượng trang | ✅ | Số trang ước tính |
| Tính năng | ❌ | Multi-select badges: Authentication, Payment Gateway, Admin Panel, SEO, Blog, v.v. |
| Website tham khảo | ❌ | URL tham khảo thiết kế |
| Đã có nội dung sẵn | ❌ | Có/Không |
| Domain / Hosting | ⚠️ | Dropdown: Đã có sẵn / Cần mua / Cần tư vấn (cần chọn để tiếp tục) |
| Tech Stack | ❌ | Multi-select badges |
| Thời hạn | ❌ | Date picker |

**Làm App Mobile (MOBILE_APP):**
| Field | Bắt buộc | Mô tả |
|-------|----------|-------|
| Nền tảng | ✅ | iOS / Android / Cả hai / Cross-platform |
| Loại ứng dụng | ✅ | Native / Hybrid / PWA |
| Tính năng cốt lõi | ✅ | Textarea mô tả |
| Design Reference | ❌ | URL tham khảo |
| Cần Backend | ❌ | Có/Không |
| Push Notifications | ❌ | Có/Không |
| Thời hạn | ❌ | Date picker |

#### Bước 3: Xem Lại
- Hiển thị tóm tắt tất cả thông tin đã điền
- Labels tiếng Việt (ví dụ: "Mục đích website: E-commerce / Bán hàng")
- Tech Stack + Features hiện dạng badges
- Có nút **"Quay lại"** để sửa

#### Bước 4: Xác Nhận & Gửi
- Hiển thị **Điều khoản dịch vụ** (6 điều):
  1. Admin xem xét và gửi báo giá trong 24h
  2. Thanh toán theo tier: Basic/Standard/Premium
  3. 3 lần chỉnh sửa miễn phí
  4. Chỉnh sửa nhỏ miễn phí, thay đổi lớn cần báo giá mới
  5. 14 ngày không phản hồi → hủy, không hoàn cọc
  6. Trao đổi qua chat trong hệ thống
- Check box **"Tôi đã đọc và đồng ý..."**
- Click **"Gửi yêu cầu"** → Redirect về danh sách đơn

---

## 2. Trang Danh Sách Đơn (Khách Hàng)

**URL:** `/service-projects`  
**Sidebar:** Đơn dịch vụ WEBAPP

### Giao Diện
- Header: **"Đơn dịch vụ WEBAPP"** + nút **"Đặt dịch vụ mới"**
- Nếu chưa có đơn → Empty state với CTA
- Danh sách card với:
  - **Mã đơn** (font mono, ví dụ: WP-20260227-711)
  - **Badge status** (màu tương ứng trạng thái)
  - **Loại dịch vụ** + thời gian tạo
  - **Giá báo giá** (nếu đã có)
  - **Cảnh báo hành động** (⚠ với status QUOTED, REVIEW, FINAL_PAYMENT)
  - **Progress bar** mini + phần trăm
  - Arrow icon → click để xem chi tiết

### Các Trạng Thái Hiển Thị

| Status | Label | Màu | Hành động cần làm |
|--------|-------|-----|-------------------|
| PENDING | Pending Review | 🟠 Orange | Chờ admin báo giá |
| QUOTED | Quote Ready | 🔵 Blue | ⚠ Xem báo giá + cọc tiền |
| DEPOSIT_PAID | Deposit Paid | 🔷 Cyan | Chờ admin bắt đầu |
| IN_PROGRESS | In Progress | 💜 Indigo | Chờ admin hoàn thành |
| MILESTONE_REVIEW | Milestone Review | 💟 Violet | ⚠ Duyệt milestone |
| REVIEW | Ready for Review | 🟡 Amber | ⚠ Duyệt delivery + approve |
| REVISION | Revision In Progress | 🔴 Rose | Admin đang sửa |
| FINAL_PAYMENT | Pay Remaining | 🟢 Emerald | ⚠ Thanh toán phần còn lại |
| COMPLETED | Completed | ✅ Green | Hoàn thành |
| CANCELLED | Cancelled | ⚪ Gray | Đã hủy |

---

## 3. Trang Chi Tiết Đơn (Khách Hàng)

**URL:** `/service-projects/[id]`

### Layout
- **Header:** Mã đơn + loại dịch vụ + ngày tạo
- **Timeline stepper:** Submitted → Quoted → Deposit Paid → In Progress → Review → Final Payment → Completed

### Thông Tin Hiển Thị
- **Giá báo giá** (Quoted Price)
- **Tiến độ** (Progress bar + %)
- **Ngày giao dự kiến** (Est. Delivery)

### Chat (Messages)
- System messages: In nghiêng, nền xám
- Tin nhắn admin: Nền xanh, bên phải
- Tin nhắn khách: Nền xám, bên trái
- Input gửi tin nhắn + nút send

### Hành Động Theo Trạng Thái

| Status | Hành động khách |
|--------|----------------|
| QUOTED | Nút **"Thanh toán cọc"** (Pay Deposit) - trừ từ ví |
| REVIEW | Nút **"Approve Delivery"** hoặc **"Request Revision"** |
| MILESTONE_REVIEW | Nút **"Approve Milestone"** |
| FINAL_PAYMENT | Nút **"Thanh toán phần còn lại"** (Pay Final) - trừ từ ví |
| COMPLETED | Form đánh giá ⭐ (1-5 sao) + nhận xét |

---

## 4. Hướng Dẫn Admin

### 4.1 Trang Quản Lý Admin

**URL:** `/admin/service-projects`  
**Sidebar:** Service Projects

#### Dashboard Stats (4 Card)
| Card | Mô tả |
|------|-------|
| Pending Review | Số đơn đang chờ admin xử lý |
| In Progress | Số đơn đang làm |
| Awaiting Payment | Số đơn chờ khách thanh toán |
| Revenue | Tổng doanh thu |

#### Bộ Lọc
- **Tìm kiếm:** Theo mã đơn, tên/email khách
- **Status:** Dropdown chọn trạng thái
- **Loại dịch vụ:** CODE_FIX / WEB_DEV / MOBILE_APP
- **Ngày tạo:** Date range picker

#### 2 Chế Độ Xem
- **Table** (mặc định): Bảng với cột mã đơn, khách, loại, status, giá, ngày
- **Kanban:** Thẻ xếp theo cột status (Pending → Quoted → Deposit Paid → ...)

### 4.2 Trang Chi Tiết Admin

**URL:** `/admin/service-projects/[id]`

#### Layout 2 Cột

**Cột trái (2/3):** Project Chat
- Chat real-time với khách
- System messages tự tạo khi status thay đổi
- Input + nút Send

**Cột phải (1/3):** Panel thông tin gồm các card:

##### Card 1: Customer
- Avatar + Tên + Email + Phone

##### Card 2: Requirements
- Hiển thị tất cả yêu cầu với label tiếng Việt
- Ví dụ: "Mục đích website: E-commerce / Bán hàng"
- "Domain / Hosting: Cần mua"
- "Số lượng trang: 10"
- Tech Stack + Features hiện dạng badges

##### Card 3: Pricing & Payment
- Quoted Price: Giá báo giá
- Deposit (%): Số tiền cọc + tick xanh nếu đã trả
- Milestone (40%): Chỉ hiện với tier Premium
- Final: Số tiền còn lại + tick/clock icon
- Tier badge: Basic / Standard / Premium

##### Card 4: Progress (chỉ hiện khi IN_PROGRESS+)
- Input số (0-100) + slider + hiển thị %
- Textarea ghi chú tiến độ
- Nút **"Save Progress"**

##### Card 5: Delivery (chỉ hiện khi IN_PROGRESS+)
- Input **Preview/Demo URL**
- Textarea **Delivery Note** (hướng dẫn cho khách)
- Nút **"Save Delivery Info"**

##### Card 6: Customer Feedback (chỉ hiện khi COMPLETED)
- Rating ⭐ (1-5 sao)
- Review text

##### Card 7: Actions (tùy status)

| Status | Nút Admin |
|--------|-----------|
| PENDING | **Send Quote** → Mở dialog nhập giá, ngày, ghi chú |
| DEPOSIT_PAID | **Start Work** → Chuyển IN_PROGRESS |
| IN_PROGRESS | **Send for Review** → Chuyển REVIEW |
| IN_PROGRESS | **Send Milestone** (nếu Premium + chưa milestone) |
| REVISION | **Resubmit Delivery** → Quay lại REVIEW |
| FINAL_PAYMENT | Hiện "Waiting for final payment" |
| QUOTED / MILESTONE_REVIEW / REVIEW | Hiện "Waiting for customer" |

##### Nút Hủy (góc trên phải)
- Mọi trạng thái (trừ COMPLETED/CANCELLED) đều có nút **Cancel**
- Dialog: Nhập lý do + số tiền hoàn (nếu đã cọc)

### 4.3 Dialog Gửi Báo Giá (Send Quote)

Hiện khi click "Send Quote" ở status PENDING:

| Field | Mô tả |
|-------|-------|
| Quoted Price (VND) | Nhập giá - hiện preview tier/deposit bên dưới |
| Estimated Days | Số ngày dự kiến hoàn thành |
| Note for customer | Ghi chú thêm cho khách |

**Preview tier tự động:**
- < 5,000,000: "Basic tier: 100% upfront (5.000.000 VND)"
- 5-30 triệu: "Standard tier: 30% deposit (3.000.000 VND)"
- > 30 triệu: "Premium tier: 20% deposit (10.000.000 VND)"

---

## 5. Mô Hình Thanh Toán

### Phân Tier Tự Động

| Giá trị đơn | Tier | Cọc | Milestone | Còn lại |
|-------------|------|-----|-----------|---------|
| < 5 triệu | Basic | 100% | - | 0% |
| 5-30 triệu | Standard | 30% | - | 70% |
| > 30 triệu | Premium | 20% | 40% | 40% |

**Ví dụ cụ thể:**
- 3,000,000 VND → Basic → Cọc 3,000,000 (trả hết) → Hoàn thành
- 10,000,000 VND → Standard → Cọc 3,000,000 → Còn lại 7,000,000
- 50,000,000 VND → Premium → Cọc 10,000,000 → Milestone 20,000,000 → Còn lại 20,000,000

### Thanh Toán Từ Ví
Tất cả thanh toán đều trừ từ ví khách (wallet). Khách cần nạp đủ tiền trước khi thanh toán. Nếu ví không đủ → hiện thông báo lỗi.

---

## 6. Flow Trạng Thái Tổng Thể

```
PENDING ──[Admin Send Quote]──► QUOTED
  │                               │
  │                          [Khách Pay Deposit]
  │                               │
  │                               ▼
  │                          DEPOSIT_PAID
  │                               │
  │                          [Admin Start Work]
  │                               │
  │                               ▼
  │                          IN_PROGRESS
  │                          ┌────┴────┐
  │                     [Review]    [Milestone]
  │                          │         │
  │                          ▼         ▼
  │                       REVIEW   MILESTONE_REVIEW
  │                          │         │
  │                     ┌────┴──┐  [Khách Approve]
  │                     │       │      │
  │                [Approve] [Revision] │
  │                     │       │      │
  │                     │       ▼      │
  │                     │   REVISION ──┘
  │                     │       │
  │                     │  [Admin Resubmit]──► REVIEW
  │                     │
  │                     ▼
  │               FINAL_PAYMENT
  │                     │
  │              [Khách Pay Final]
  │                     │
  │                     ▼
  │                COMPLETED
  │
  └──[Cancel ở bất kỳ bước nào]──► CANCELLED
```

---

## 7. Chat Trong Dự Án

- Mỗi dự án có chat riêng giữa admin và khách
- **System Messages** tự tạo khi:
  - Khách submit đơn: "Project submitted by customer"
  - Admin gửi quote: "Admin sent quotation: X VND (Deposit: 30% = Y VND), estimated Z days"
  - Khách cọc tiền: "Deposit of X VND paid successfully"
  - Status thay đổi: "Status updated to IN_PROGRESS"
  - Khách approve: "Customer approved delivery"
  - Khách revision: "Customer requested revision (reason: ...)"
- Style: Admin = xanh dương, Khách = xám, System = in nghiêng xám nhạt
- Tất cả chat được lưu lại làm bằng chứng

---

## 8. Chính Sách Revision

1. **3 lần miễn phí** cho tất cả dự án
2. Chỉ áp dụng cho thay đổi NHỎ:
   - Đổi màu sắc, sửa text, thêm ảnh
   - Căn chỉnh layout, sửa link
3. Thay đổi LỚN cần báo giá mới:
   - Thêm tính năng mới
   - Đổi concept thiết kế
   - Thêm trang mới
4. Admin có 48h xử lý mỗi revision
5. Từ lần 4 trở đi có thể tính thêm phí
6. Revision count hiện trong panel Actions: "2 / 3 free"

---

## 9. Kiến Trúc Dữ Liệu

### Model ServiceProject (Prisma)
```
id, userId, projectNumber, serviceType, status
requirements (JSON), adminNote
quotedPrice, depositPercent, depositAmount, milestoneAmount, finalAmount
tier, tierLabel
depositPaidAt, milestonePaidAt, finalPaidAt
progressPercent, progressNote
deliveryUrl, deliveryNote
estimatedDeliveryDate
revisionCount, maxFreeRevisions
cancelReason, refundAmount
customerRating, customerReview
createdAt, updatedAt
```

### Model ServiceProjectMessage
```
id, projectId, senderType (ADMIN/CUSTOMER/SYSTEM)
senderId, content, createdAt
```

### Quan trọng
- **KHÔNG** dùng `serviceId` hay relation tới `GameTopupService`
- Hệ thống Topup và WEBAPP Service hoàn toàn độc lập
- Frontend hiện tên dịch vụ qua `SERVICE_TYPE_LABELS` mapping
- Requirements lưu dạng JSON, labels qua `FIELD_LABELS` + `VALUE_LABELS`

---

## 10. API Endpoints

### Customer Endpoints
| Method | URL | Mô tả |
|--------|-----|-------|
| POST | `/service-projects` | Tạo đơn mới |
| GET | `/service-projects` | Lấy danh sách đơn của tôi |
| GET | `/service-projects/:id` | Chi tiết 1 đơn |
| POST | `/service-projects/:id/pay-deposit` | Thanh toán cọc |
| POST | `/service-projects/:id/pay-final` | Thanh toán còn lại |
| POST | `/service-projects/:id/approve` | Duyệt delivery |
| POST | `/service-projects/:id/revision` | Yêu cầu sửa |
| POST | `/service-projects/:id/messages` | Gửi tin nhắn |

### Admin Endpoints
| Method | URL | Mô tả |
|--------|-----|-------|
| GET | `/admin/service-projects` | Danh sách tất cả đơn |
| GET | `/admin/service-projects/stats` | Thống kê |
| GET | `/admin/service-projects/:id` | Chi tiết 1 đơn |
| POST | `/admin/service-projects/:id/quote` | Gửi báo giá |
| PUT | `/admin/service-projects/:id/status` | Cập nhật trạng thái |
| PUT | `/admin/service-projects/:id/progress` | Cập nhật tiến độ |
| PUT | `/admin/service-projects/:id/delivery` | Cập nhật delivery |
| POST | `/admin/service-projects/:id/cancel` | Hủy dự án |
| POST | `/admin/service-projects/:id/messages` | Gửi tin nhắn |

---

## 11. Các Trang Liên Quan

| Trang | URL | Mô tả |
|-------|-----|-------|
| Domain WEBAPP | `/lam-web` | Trang dịch vụ chính, CTA đặt hàng |
| Đặt dịch vụ | `/service-projects/new` | Form 4 bước |
| Đơn của tôi | `/service-projects` | Danh sách đơn dịch vụ của khách |
| Chi tiết đơn | `/service-projects/[id]` | Chat + actions + timeline |
| Admin list | `/admin/service-projects` | Quản lý tất cả đơn |
| Admin detail | `/admin/service-projects/[id]` | Chi tiết + chat + quote + progress |

---

## 12. Tips Quản Lý Với 1 Admin

1. **Giới hạn 3-5 dự án đồng thời** để đảm bảo chất lượng
2. **Ưu tiên theo giá trị**: Premium > Standard > Basic
3. **Phản hồi trong 24h** cho tất cả tin nhắn
4. **Sử dụng template/script sẵn** để rút ngắn thời gian
5. **Batch processing**: Gom các dự án cùng loại để làm cùng đợt
6. **Cập nhật progress thường xuyên** (ít nhất 2 lần/tuần) để khách yên tâm

---

*Xem thêm: [USER_MANAGEMENT_GUIDE.md](./USER_MANAGEMENT_GUIDE.md) | [ORDER_MANAGEMENT_GUIDE.md](./ORDER_MANAGEMENT_GUIDE.md)*
