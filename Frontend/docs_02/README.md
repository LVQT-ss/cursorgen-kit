# Frontend Documentation v2 (Standards)

Kho tài liệu chuẩn hóa cho Frontend Development (Next.js 14).

> **AI Agent Navigation:**
> 1.  Đọc `workflow/AGENT_PROTOCOL.md` trước tiên để hiểu Style & Mindset.
> 2.  Tra cứu `standards/TECH_RULES.md` khi code.
> 3.  Tham khảo `specs/ARCHITECTURE.md` để biết đặt component vào đâu.

---

## 📂 Directory Map

### 1. `standards/` (LUẬT LỆ)
*   [`TECH_RULES.md`](./standards/TECH_RULES.md): Stack, Coding Convention, Performance Budgets.

### 2. `specs/` (TECHNICAL SPECS)
*   [`ARCHITECTURE.md`](./specs/ARCHITECTURE.md): Cấu trúc Folder, Component Layers, State Management.
*   [`API_INTEGRATION.md`](./specs/API_INTEGRATION.md): Hướng dẫn kết nối Backend, Auth Flow.
*   [`FEATURES.md`](./specs/FEATURES.md): Chi tiết chức năng (Checkout, Profile, Admin).
*   [`I18N.md`](./specs/I18N.md): Đa ngôn ngữ.
*   [`PWA.md`](./specs/PWA.md): Offline & Installable Web App.

### 3. `workflow/` (QUY TRÌNH)
*   [`AGENT_PROTOCOL.md`](./workflow/AGENT_PROTOCOL.md): **(Core)** Hướng dẫn tư duy Frontend-First.
*   [`TESTING_STRATEGY.md`](./workflow/TESTING_STRATEGY.md): Chiến lược test (Playwright/Vitest).

### 4. `active-missions/` (CURRENT WORK)
*   [`TASK_LIST.md`](./active-missions/TASK_LIST.md): TODO List dài hạn & Technical Debt.
*   [`feature-roadmap.md`](./active-missions/feature-roadmap.md): Feature roadmap & priorities.

### 5. `archive/` (LỊCH SỬ)
*   Lưu trữ các audit log, plan cũ và report kết quả (`RESULT.md`).

---

## 🚀 Quick Check Rules
*   **Icons**: Dùng `lucide-react`.
*   **Colors**: Không hardcode hex/rgb. Dùng `text-primary`, `bg-muted` (Tailwind).
*   **Components**: Ưu tiên `shadcn/ui` custom lại, đừng viết từ đầu.
*   **Images**: Luôn dùng `next/image`.

*Last updated: 2026-01-26*
