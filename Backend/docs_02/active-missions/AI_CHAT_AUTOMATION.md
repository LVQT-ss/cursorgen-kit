# 🤖 AI Chat Automation + Auto-Chốt Đơn

> **Status**: ✅ Phase 1-4a DONE | ⏳ Phase 4b-5 TODO
> **Priority**: 🔴 HIGH
> **Task ID**: T22
> **Created**: 2026-03-07

---

## 📋 Mục tiêu

1. **AI Auto-Reply**: Khi user chat → AI tự động trả lời ✅
2. **Auto-Chốt Đơn**: AI nhận diện → hỏi xác nhận → tạo đơn + trừ ví ✅
3. **Ổn định 24/7**: Fallback keyword scripts khi AI lỗi ✅

---

## 🏗️ Kiến trúc hiện tại

```
User Chat Message
       ↓
  handleAutoReply()
       ↓
  ┌─ Có pending order? ──────────────────────┐
  │ YES + "có/xác nhận" → tạo đơn ngay      │
  │ YES + "không/hủy"  → hủy pending order   │
  │ NO  → tiếp tục AI/keyword flow           │
  └──────────────────────────────────────────┘
       ↓
  ┌─ AI available? ──────────────────────────┐
  │ YES:                                      │
  │  1. Build context (product catalog)       │
  │  2. Gọi Gemini 2.5 Flash-Lite            │
  │  3. Parse JSON response                   │
  │  4. Xử lý action:                        │
  │     - SUGGEST_PRODUCT → gợi ý + giá      │
  │     - CREATE_ORDER → lưu pending order    │
  │       + hỏi xác nhận                     │
  │     - ESCALATE → chuyển admin            │
  │  5. Gửi reply via WebSocket              │
  ├─ NO / AI FAILED: ─────────────────────────┤
  │  Fallback → keyword matching (ChatScript) │
  └───────────────────────────────────────────┘
```

### Auto-Chốt Đơn Flow
```
Khách: "mua Genshin AR50"
  → AI: action=CREATE_ORDER, productId=xxx
  → Lưu pendingOrder vào contextData
  → AI reply: "🛒 Xác nhận: Genshin x1 = 150.000đ. Trả lời 'có' để đặt"

Khách: "có" / "xác nhận" / "ok"
  → Check pendingOrder trong contextData (timeout 5 phút)
  → Validate product tồn tại + ví đủ tiền
  → OrdersService.createOrder(WALLET) via ModuleRef
  → "✅ Đã tạo đơn #ORD-xxx! Đã trừ ví."

Khách: "không" / "hủy"
  → Clear pendingOrder → "❌ Đã hủy."
```

---

## 📦 Module: `src/modules/ai/`

```
├── ai.module.ts           ✅
├── ai.service.ts           ✅ Rate limit, product search, history, JSON parse
└── providers/
    └── gemini.provider.ts  ✅ Gemini 2.5 Flash-Lite API
└── prompts/
    └── system-prompt.ts    ✅ Prompt + catalog (không gửi stockCount cho AI)
```

---

## ⚙️ Config

```env
GEMINI_API_KEY=your-key        # https://aistudio.google.com/apikey
```

**Model**: `gemini-2.5-flash-lite`
**Free tier**: 250 req/ngày, 10 req/phút

---

## ✅ Đã hoàn thành

### Phase 1: AI Module + Gemini
- [x] `ai.module.ts`, `ai.service.ts`, `gemini.provider.ts`
- [x] System prompt + product catalog builder + FAQ
- [x] Product search theo keyword, cache 5 phút

### Phase 2: Chat Integration
- [x] `handleAutoReply()` — AI trước, keyword fallback
- [x] Conversation history (6 messages gần nhất)
- [x] Rate limiting (5 req/phút/user)
- [x] Fallback khi AI error → keyword scripts
- [x] Logging `[AI]` trong terminal để debug

### Phase 3: Auto-Chốt Đơn
- [x] AI trả về `CREATE_ORDER` → lưu pending order vào `contextData`
- [x] Hỏi xác nhận: "Trả lời **có** để đặt, **không** để hủy"
- [x] User xác nhận → `OrdersService.createOrder(WALLET)` via `ModuleRef`
- [x] User hủy → clear pending order
- [x] Pending order timeout 5 phút
- [x] Validate product tồn tại + ví đủ tiền trước khi tạo đơn
- [x] Không check stockCount (giống checkout page — delivery xử lý sau)
- [x] System prompt: AI không bao giờ từ chối vì "hết hàng"

### Bug fixes
- [x] `OrdersModule` thiếu `CommonModule` (CryptoService) + `MailModule`
- [x] `OrdersService` thiếu `forwardRef` cho `OrderDeliveryService`
- [x] Bỏ `stockCount` khỏi product catalog gửi cho AI

---

## ⏳ TODO — Cải tiến sau

### Phase 4: Admin quản lý AI
- [x] **Admin tiếp quản**: Khi conversation có `assignedToId` → AI tự tắt
- [ ] **Toggle AI per conversation**: Bật/tắt AI cho từng conversation
- [ ] **Toggle AI toàn hệ thống**: Setting `ai.enabled` trong admin panel
- [x] **AI Log viewer**: Phân biệt AI Bot vs System trong admin chat (màu indigo vs amber)
- [ ] **Typing indicator**: "Bot đang nhập..." trên frontend

### Bug fixes (2026-03-11)
- [x] Admin chat không hiển thị tin nhắn: `loadMessages` dùng `Array.isArray()` thay vì `.messages`
- [x] Admin chat không render ACTION_BUTTONS: Thêm render buttons (read-only) cho admin

### Phase 5: Trải nghiệm nâng cao
- [ ] **AI avatar/badge**: Phân biệt tin nhắn AI vs SYSTEM vs ADMIN
- [ ] **AI feedback**: Khách đánh giá reply AI (👍/👎)
- [ ] **Multi-language**: AI tự detect VI/EN
- [ ] **Rich messages**: Ảnh sản phẩm, button "Mua ngay"
- [ ] **Analytics**: Thống kê AI chat, escalate, satisfaction

---

## 🛡️ Ổn định (Never Crash)

| Vấn đề | Giải pháp |
|--------|-----------|
| AI API down | ✅ Fallback → keyword scripts |
| AI response chậm | ✅ Timeout (SDK default) |
| AI trả lời sai | ✅ confidence < 0.4 → ESCALATE |
| Spam AI calls | ✅ Rate limit 5 req/phút/user |
| AI lỗi parse | ✅ Fallback text reply |
| AI + Admin cùng lúc | ⏳ TODO: check `assignedToId` |

 1 lượt chat tốn: system prompt (500) + product context (1000) + chat history (500) + user message (100) + AI reply (300) ≈ ~2,400 tokens/lượt 