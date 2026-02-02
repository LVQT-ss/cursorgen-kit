# Feature Roadmap - DailyAcc247

## Status: 📋 BACKLOG
**Last Updated**: 2026-02-02

---

## Tính năng có thể làm tiếp

### 🔴 HIGH Priority

| # | Feature | Mô tả | Effort |
|---|---------|-------|--------|
| 1 | Real Activity Logging | Tích hợp log vào các controller (products, orders, users) | 1-2 days |
| 2 | Email Notifications | Gửi email khi có đơn hàng mới, refund | 2-3 days |
| 3 | User Dashboard | Trang lịch sử đơn, ví tiền cho customer | 2-3 days |
| 4 | Chat AI Integration | Tích hợp AI trả lời tự động trong chat | 2-3 days |

### 🟡 MEDIUM Priority

| # | Feature | Mô tả | Effort |
|---|---------|-------|--------|
| 5 | Push Notifications | Real-time alerts cho admin | 2 days |
| 6 | 2FA Authentication | Xác thực 2 bước cho admin | 1-2 days |
| 7 | Backup/Restore | Sao lưu database tự động | 1 day |
| 8 | Audit Report Export | Xuất báo cáo kiểm toán định kỳ | 1 day |
| 9 | Settings Backend | API lưu settings thực sự (đang mock) | 1 day |

### 🟢 LOW Priority

| # | Feature | Mô tả | Effort |
|---|---------|-------|--------|
| 10 | Telegram Bot | Bot thông báo đơn hàng mới | 1-2 days |
| 11 | Multi-language Admin | Admin panel hỗ trợ EN/VI | 2 days |
| 12 | Rate Limit Dashboard | Xem thống kê rate limiting | 1 day |
| 13 | Home page filtering | Category filter trên homepage | 0.5 day |

---

## Chat System Status

### Đã có sẵn:
- ✅ `ChatGateway` (Socket.io WebSocket)
- ✅ `ChatService` (CRUD conversations, messages)
- ✅ `ChatScript` (Auto-reply với keywords)
- ✅ Real-time broadcast qua rooms
- ✅ Database: `ChatConversation`, `ChatMessage`, `ChatScript`

### Cần làm:
- [ ] Frontend chat widget hoàn chỉnh
- [ ] Admin chat management page
- [ ] AI integration cho smart replies
- [ ] File/image upload trong chat

---

## Hardware Specs (for deployment reference)

| Machine | CPU | RAM | Storage | Role |
|---------|-----|-----|---------|------|
| PC | i5-11400 + RTX 3060 12GB | 32GB | 1TB | AI/Dev |
| Laptop 24/7 | i5-8U | 8GB | 1TB | Server |
| Victus | R5-5600 | 20GB | 500GB | Backup |
