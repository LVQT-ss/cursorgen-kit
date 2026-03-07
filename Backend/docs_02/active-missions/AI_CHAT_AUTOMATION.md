# 🤖 AI Chat Automation + Auto-Chốt Đơn

> **Status**: ✅ Phase 1-2 DONE | ⏳ Phase 3-5 TODO
> **Priority**: 🔴 HIGH
> **Task ID**: T22
> **Created**: 2026-03-07

---

## 📋 Mục tiêu

1. **AI Auto-Reply**: Khi user chat → AI tự động trả lời ✅
2. **Auto-Chốt Đơn**: AI nhận diện intent mua hàng → gợi ý sản phẩm ✅ (tạo đơn tự động: ⏳)
3. **Ổn định 24/7**: Fallback keyword scripts khi AI lỗi ✅

---

## 🏗️ Kiến trúc hiện tại

```
User Chat Message
       ↓
  ChatService.sendMessage()
       ↓
  handleAutoReply()
       ↓
  ┌─ AI available? ──────────────────────────┐
  │ YES:                                      │
  │  1. Build context (product search DB)     │
  │  2. Gọi Gemini 3.1 Flash-Lite            │
  │  3. Parse JSON response                   │
  │  4. Xử lý action (SUGGEST/ORDER/ESCALATE)│
  │  5. Gửi reply via WebSocket              │
  ├─ NO / AI FAILED: ─────────────────────────┤
  │  Fallback → keyword matching (ChatScript) │
  └───────────────────────────────────────────┘
```

---

## 📦 Module: `src/modules/ai/`

```
├── ai.module.ts           ✅
├── ai.service.ts           ✅ Core: rate limit, product search, history, JSON parse
└── providers/
    └── gemini.provider.ts  ✅ Gemini 3.1 Flash-Lite API
└── prompts/
    └── system-prompt.ts    ✅ System prompt + product catalog builder + FAQ
```

---

## ⚙️ Config

```env
# .env
GEMINI_API_KEY=your-key        # Lấy tại https://aistudio.google.com/apikey
```

**Model**: `gemini-3.1-flash-lite` (released 3/3/2026)
**Free tier**: 250 req/ngày, 10 req/phút (~25-50 users chat/ngày)
**Vượt free**: $0.25/1M input tokens, $1.50/1M output tokens

---

## ✅ Đã hoàn thành

### Phase 1: AI Module + Gemini
- [x] `ai.module.ts`, `ai.service.ts`
- [x] `gemini.provider.ts` — Gemini 3.1 Flash-Lite
- [x] System prompt + product catalog builder + FAQ
- [x] Product search theo keyword từ user message
- [x] Cache product catalog 5 phút

### Phase 2: Chat Integration
- [x] Upgrade `handleAutoReply()` — AI trước, keyword fallback
- [x] Conversation history (6 messages gần nhất)
- [x] Rate limiting (10 req/phút/user)
- [x] Fallback khi AI error → keyword scripts
- [x] Logging `[AI]` trong terminal để debug
- [x] Env config: `GEMINI_API_KEY` (optional)

---

## ⏳ TODO — Cải tiến sau

### Phase 3: Auto-Chốt Đơn nâng cao
- [ ] AI tự động gọi `OrderService.createOrder()` khi user xác nhận mua
- [ ] Gửi link thanh toán (PayOS/PayPal) trong chat
- [ ] AI hỏi xác nhận quantity, variant trước khi tạo đơn

### Phase 4: Admin quản lý AI
- [ ] **Admin tiếp quản**: Khi conversation có `assignedToId` → AI tự tắt, chỉ admin trả lời
- [ ] **Toggle AI per conversation**: Admin có thể bật/tắt AI cho từng conversation
- [ ] **Toggle AI toàn hệ thống**: Setting `ai.enabled` trong admin panel
- [ ] **AI Log viewer**: Admin xem lịch sử AI đã reply gì (filter `senderId = 'AI'`)
- [ ] **Typing indicator**: Khi AI đang xử lý → hiện "Bot đang nhập..." trên frontend

### Phase 5: Trải nghiệm nâng cao
- [ ] **AI avatar/badge**: Phân biệt tin nhắn AI vs SYSTEM vs ADMIN trên frontend
- [ ] **AI feedback**: Khách đánh giá reply AI (👍/👎) → improve prompt
- [ ] **Multi-language**: AI tự detect ngôn ngữ (VI/EN) và reply tương ứng
- [ ] **Rich messages**: AI gửi kèm ảnh sản phẩm, button "Mua ngay"
- [ ] **Analytics**: Thống kê AI xử lý bao nhiêu chat, escalate bao nhiêu, satisfaction

---

## 🛡️ Ổn định (Never Crash)

| Vấn đề | Giải pháp hiện tại |
|--------|---------------------|
| AI API down | ✅ Fallback → keyword scripts |
| AI response chậm | ✅ Timeout (SDK default) |
| AI trả lời sai | ✅ confidence < 0.4 → ESCALATE |
| Spam AI calls | ✅ Rate limit 10 req/phút/user |
| AI lỗi parse | ✅ Fallback text reply |
| AI + Admin reply cùng lúc | ⏳ TODO: check `assignedToId` |

