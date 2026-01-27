# DailyAcc247 Backend Documentation v2

Chào mừng đến với kho tài liệu chuẩn hóa 2.0. Cấu trúc này được thiết kế để tối ưu hóa context cho AI Agents và cả con người.

> **Quy tắc vàng:**
> *   Dành cho **Agent**: Bắt đầu bằng việc đọc `workflow/AGENT_PROTOCOL.md`.
> *   Dành cho **Dev**: Tìm docs theo đúng folder chức năng.

---

## 📂 Directory Structure

### 1. `standards/` (LUẬT BẤT BIẾN)
> **Agent Mode: RO (Read-Only)** | *Không bao giờ tự ý sửa.*
Chứa các quy chuẩn kỹ thuật bắt buộc phải tuân thủ.
*   [`00_TECH_RULES.md`](./standards/00_TECH_RULES.md): Coding conventions, Database rules, Security checklist.
*   [`ENV_CONFIG.md`](./standards/ENV_CONFIG.md): Hướng dẫn biến môi trường.

### 2. `specs/` (THIẾT KẾ HỆ THỐNG)
> **Agent Mode: RW (Read-Write)** | *Cập nhật khi Business thay đổi.*
Chứa các đặc tả chi tiết về hệ thống.
*   [`BUSINESS_FLOWS.md`](./specs/BUSINESS_FLOWS.md): Logic nghiệp vụ (Order, Payment, Refund...).
*   [`MODULES.md`](./specs/MODULES.md): Chi tiết technical từng module.
*   [`DATABASE.md`](./specs/DATABASE.md): Schema, relationships.
*   [`API_ENDPOINTS.md`](./specs/API_ENDPOINTS.md): Danh sách API.

### 3. `workflow/` (QUY TRÌNH & CÔNG CỤ)
> **Agent Mode: RO (Read-Only)** | *Hướng dẫn cách làm việc.*
*   [`AGENT_PROTOCOL.md`](./workflow/AGENT_PROTOCOL.md): **(QUAN TRỌNG)** Mindset "Senior Engineer", Process ODDA.
*   [`TESTING_STRATEGY.md`](./workflow/TESTING_STRATEGY.md): Chiến lược viết E2E test chuẩn.
*   [`AI_PROMPTS.md`](./workflow/AI_PROMPTS.md): Các prompt mẫu hữu ích.

### 4. `active-missions/` (NHIỆM VỤ ĐANG CHẠY)
> **Agent Mode: RW (Frequency: High)** | *Scratchpad hàng ngày.*
*   Nơi tạo `task.md`, `implementation_plan.md` cho các mission hiện tại.
*   Khi xong mission -> Move vào `archive`.

### 5. `archive/` (LỊCH SỬ)
> **Agent Mode: Ignore** | *Chỉ đọc khi cần tra cứu.*
*   Chứa các tài liệu cũ, log mission đã hoàn thành (`qa-mission-2024-01`, etc).

### 6. `active-missions/` (NHIỆM VỤ ĐÃ HOÀN THÀNH - Highlights)
*   **System Optimization (Jan 2026)**: Implemented Redis Caching (1300% speedup), Atomic Wallet Tx.
*   **Security Audit (Jan 2026)**: Fixed Race Conditions, Added `.env.example`.

---

## 🚀 Quick Start for AI Agents

1.  **Luôn bắt đầu** bằng việc đọc `standards/00_TECH_RULES.md` để nạp context về Technical Constraints.
2.  **Khi nhận task**, xác định loại task:
    *   *Viết code mới:* Đọc `specs/MODULES.md` và `specs/BUSINESS_FLOWS.md`.
    *   *Viết test:* Đọc `workflow/TESTING_STRATEGY.md`.
3.  **Trước khi dừng**, cập nhật trạng thái vào `active-missions/task.md`.

*Last updated: 2026-01-27*
