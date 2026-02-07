# 📱 Hướng dẫn sử dụng Chat System

> **Version**: 1.0  
> **Last Updated**: 2026-02-05  
> **Author**: AI Assistant

---

## 📋 Mục lục

1. [Tổng quan](#tổng-quan)
2. [Chat Widget (User)](#chat-widget-user)
3. [Admin Chat Management](#admin-chat-management)
4. [Quick Reply Templates](#quick-reply-templates)
5. [API Reference](#api-reference)
6. [Database Schema](#database-schema)

---

## 🎯 Tổng quan

Hệ thống Chat của DailyAcc247 bao gồm 2 phần chính:

| Component | Mô tả | Người dùng |
|-----------|-------|------------|
| **Chat Widget** | Widget chat nổi ở góc phải màn hình | Customer |
| **Admin Chat** | Trang quản lý chat tại `/admin/chat` | Admin/Staff |

### Tính năng chính:
- ✅ Real-time messaging qua WebSocket
- ✅ Context-aware chat (liên kết với đơn hàng, sản phẩm)
- ✅ Typing indicator
- ✅ Message status (sent/delivered/read)
- ✅ Quick reply templates
- ✅ Assign conversation cho staff
- ✅ Resolve/Reopen conversation
- ✅ Auto-reply với ChatScript

---

## 💬 Chat Widget (User)

### Vị trí
Widget chat xuất hiện ở **góc dưới bên phải** của trang web.

### Cách sử dụng

#### 1. Mở Chat Widget
- Click vào nút chat tròn (icon tin nhắn) ở góc dưới phải
- Nếu có tin nhắn chưa đọc, badge đỏ sẽ hiển thị số lượng

#### 2. Chọn chủ đề hỗ trợ
Khi mở widget, user sẽ thấy 2 loại:

**a) Hỗ trợ đơn hàng:**
- Hiển thị 3 đơn hàng gần nhất
- Click vào đơn hàng để bắt đầu chat về đơn đó
- Staff sẽ thấy context của đơn hàng

**b) Tư vấn chung:**
- "Hỏi về sản phẩm & dịch vụ"
- "Thanh toán & Hoàn tiền"
- "Vấn đề khác"

#### 3. Gửi tin nhắn
- Nhập tin nhắn vào ô input (tối đa 500 ký tự)
- Nhấn Enter hoặc click nút Send
- Tin nhắn sẽ hiển thị ngay với trạng thái "Đang gửi"

### Các tín hiệu UI

| UI Element | Ý nghĩa |
|------------|---------|
| 🟢 Wifi xanh | Đã kết nối WebSocket |
| 🟡 Wifi vàng | Mất kết nối, đang reconnect |
| ⋯ (dots nhảy) | Staff đang gõ tin nhắn |
| ✓ | Tin nhắn đã gửi |
| ✓✓ | Tin nhắn đã nhận |
| ✓✓ (xanh) | Tin nhắn đã đọc |
| ↓ (nút) | Scroll xuống cuối (khi có tin mới) |

---

## 👨‍💼 Admin Chat Management

### Truy cập
Vào trang: `/admin/chat`

**Yêu cầu quyền**: `ADMIN`, `STAFF`, hoặc `SUPER_ADMIN`

### Giao diện

```
┌─────────────────────────────────────────────────────────────┐
│ 🎯 Chat hỗ trợ                        [Status] [Type] [🔄]  │
├──────────────────┬──────────────────────────────────────────┤
│ Danh sách        │  Header: Tên user | Status | Actions    │
│ conversations    │  ──────────────────────────────────────  │
│                  │                                          │
│ • User A (2)     │  💬 Tin nhắn                              │
│ • User B         │  ...                                      │
│ • User C ✅      │                                          │
│                  │  ──────────────────────────────────────  │
│                  │  [⚡] [Input...                  ] [📤]  │
└──────────────────┴──────────────────────────────────────────┘
```

### Các bộ lọc

**Lọc theo Status:**
| Giá trị | Ý nghĩa |
|---------|---------|
| Tất cả | Hiển thị mọi conversation |
| 🟢 Đang mở | Chỉ hiện OPEN |
| ✅ Đã giải quyết | Chỉ hiện RESOLVED |
| ⚪ Đã đóng | Chỉ hiện CLOSED |

**Lọc theo Type:**
| Giá trị | Ý nghĩa |
|---------|---------|
| Tất cả | Hiển thị mọi loại |
| 📩 Chưa đọc | Có unreadCount > 0 |
| 📦 Đơn hàng | Chat liên quan đến order |
| 💬 Tư vấn | Chat general |

### Actions với Conversation

#### 1. Trả lời tin nhắn
- Chọn conversation từ danh sách bên trái
- Nhập tin nhắn vào ô input
- Nhấn Enter hoặc click Send

#### 2. Dùng Quick Reply
- Click nút ⚡ (Zap icon) bên cạnh ô input
- Panel quick replies sẽ hiện ra
- Click vào template để điền vào ô input
- Có thể chỉnh sửa trước khi gửi

#### 3. Giao cho Staff khác
- Click nút 👤+ (UserPlus icon)
- Dropdown hiển thị danh sách staff
- Chọn staff để giao
- System message sẽ thông báo việc assign

#### 4. Đánh dấu đã giải quyết
- Click nút "✅ Đánh dấu xong"
- Status chuyển thành RESOLVED
- User sẽ nhận system message thông báo

#### 5. Mở lại conversation
- Với conversation đã RESOLVED/CLOSED
- Click nút "🔄 Mở lại"
- Status chuyển về OPEN

#### 6. Đóng conversation
- Click nút ⋮ (More)
- Chọn "Đóng cuộc hội thoại"

---

## ⚡ Quick Reply Templates

### Tạo Quick Reply (Backend/DB)

```typescript
// API: POST /chat/admin/quick-replies
{
  "title": "Chào mừng",
  "content": "Xin chào! Cảm ơn bạn đã liên hệ DailyAcc247. Tôi có thể giúp gì cho bạn?",
  "category": "GREETING"
}
```

### Các category có sẵn

| Category | Mô tả | Ví dụ |
|----------|-------|-------|
| `GREETING` | Lời chào | "Xin chào! Tôi có thể giúp gì?" |
| `PAYMENT` | Thanh toán | "Vui lòng cung cấp mã giao dịch..." |
| `ORDER` | Đơn hàng | "Đơn hàng của bạn đang được xử lý..." |
| `CLOSING` | Kết thúc | "Cảm ơn bạn. Chúc bạn một ngày tốt lành!" |
| `GENERAL` | Chung | Các mẫu khác |

### Seed data mẫu (SQL)

```sql
INSERT INTO chat_quick_replies (id, title, content, category, is_active, sort_order)
VALUES 
  (gen_random_uuid(), 'Chào mừng', 'Xin chào! Cảm ơn bạn đã liên hệ DailyAcc247. Tôi có thể giúp gì cho bạn?', 'GREETING', true, 1),
  (gen_random_uuid(), 'Đang kiểm tra', 'Vui lòng chờ trong giây lát, tôi đang kiểm tra thông tin cho bạn.', 'GENERAL', true, 2),
  (gen_random_uuid(), 'Yêu cầu mã GD', 'Bạn vui lòng cung cấp mã giao dịch để tôi kiểm tra nhé!', 'PAYMENT', true, 3),
  (gen_random_uuid(), 'Đang xử lý đơn', 'Đơn hàng của bạn đang được xử lý. Tôi sẽ cập nhật ngay khi có thông tin mới.', 'ORDER', true, 4),
  (gen_random_uuid(), 'Cảm ơn', 'Cảm ơn bạn đã liên hệ. Nếu cần hỗ trợ thêm, đừng ngại nhắn lại nhé! 😊', 'CLOSING', true, 5);
```

---

## 📡 API Reference

### Customer APIs

| Method | Endpoint | Mô tả |
|--------|----------|-------|
| POST | `/chat/conversations` | Tạo conversation mới |
| GET | `/chat/conversations` | Lấy conversations của mình |
| GET | `/chat/conversations/:id/messages` | Lấy tin nhắn |
| POST | `/chat/messages` | Gửi tin nhắn |
| PATCH | `/chat/conversations/:id/read` | Đánh dấu đã đọc |

### Admin APIs

| Method | Endpoint | Mô tả |
|--------|----------|-------|
| GET | `/chat/admin/conversations` | Lấy tất cả conversations |
| POST | `/chat/admin/reply` | Admin trả lời |
| PATCH | `/chat/admin/conversations/:id/assign` | Giao cho staff |
| PATCH | `/chat/admin/conversations/:id/resolve` | Đánh dấu xong |
| PATCH | `/chat/admin/conversations/:id/reopen` | Mở lại |
| PATCH | `/chat/conversations/:id/close` | Đóng conversation |
| GET | `/chat/admin/quick-replies` | Lấy templates |
| POST | `/chat/admin/quick-replies` | Tạo template |
| GET | `/chat/admin/staff` | Lấy danh sách staff |

### Request/Response Examples

#### Assign Conversation
```bash
PATCH /chat/admin/conversations/{id}/assign
Content-Type: application/json
Authorization: Bearer {token}

{
  "staffId": "clxyz123..."
}
```

Response:
```json
{
  "success": true,
  "data": {
    "id": "conv_123",
    "status": "OPEN",
    "assignedToId": "clxyz123...",
    "assignedTo": {
      "id": "clxyz123",
      "fullName": "Nguyễn Văn A",
      "email": "staff@example.com"
    }
  }
}
```

#### Resolve Conversation
```bash
PATCH /chat/admin/conversations/{id}/resolve
Authorization: Bearer {token}
```

Response:
```json
{
  "success": true,
  "data": {
    "id": "conv_123",
    "status": "RESOLVED",
    "resolvedAt": "2026-02-05T04:30:00.000Z",
    "resolvedById": "admin_123"
  }
}
```

---

## 🗄️ Database Schema

### ChatConversation

```prisma
model ChatConversation {
  id            String    @id @default(cuid())
  userId        String    @map("user_id")
  subject       String?
  status        String    @default("OPEN") // OPEN, CLOSED, RESOLVED, PENDING
  assignedToId  String?   @map("assigned_to_id")
  unreadCount   Int       @default(0)
  lastMessageAt DateTime?
  
  // Context
  type          String    @default("GENERAL") // GENERAL, ORDER, PRODUCT
  domainTypeId  String?
  categoryId    String?
  productId     String?
  orderId       String?
  contextData   Json?
  
  // Resolution
  resolvedAt    DateTime?
  resolvedById  String?
  
  // Relations
  user          User
  assignedTo    User?     @relation("AssignedChats")
  resolvedBy    User?     @relation("ResolvedChats")
  messages      ChatMessage[]
}
```

### ChatMessage

```prisma
model ChatMessage {
  id              String    @id @default(cuid())
  conversationId  String
  senderId        String
  senderType      String    // USER, ADMIN, SYSTEM
  content         String
  contentType     String    @default("TEXT")
  attachments     Json?
  isRead          Boolean   @default(false)
  readAt          DateTime?
  status          String    @default("SENT") // SENT, DELIVERED, READ
  
  createdAt       DateTime  @default(now())
}
```

### ChatQuickReply

```prisma
model ChatQuickReply {
  id          String    @id @default(cuid())
  title       String
  content     String
  category    String    @default("GENERAL")
  shortcut    String?   // e.g., "/hi", "/thanks"
  isActive    Boolean   @default(true)
  sortOrder   Int       @default(0)
  
  createdAt   DateTime  @default(now())
  updatedAt   DateTime  @updatedAt
}
```

---

## 🔧 Troubleshooting

### Chat không kết nối

1. Kiểm tra WebSocket URL trong `.env`:
   ```env
   NEXT_PUBLIC_API_URL=http://localhost:3001/api/v1
   ```

2. Đảm bảo backend đang chạy và Socket.IO đã khởi động

3. Kiểm tra browser console cho lỗi connection

### Tin nhắn không nhận được realtime

1. Kiểm tra user đã join đúng room chưa
2. Backend cần emit event `chat:message` khi có tin mới
3. Xem log WebSocket ở backend

### Quick replies trống

1. Đảm bảo đã seed data vào bảng `chat_quick_replies`
2. Kiểm tra `isActive = true`
3. API `/chat/admin/quick-replies` phải trả về mảng

---

## 📞 Liên hệ hỗ trợ

Nếu gặp vấn đề kỹ thuật, vui lòng liên hệ:
- Email: dev@dailyacc247.com
- Telegram: @dailyacc247_dev

---

*Tài liệu này được tạo tự động bởi AI Assistant*
