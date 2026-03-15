# 🧠 AGENT & DEVELOPER PROTOCOL

> **Tiêu chuẩn "Senior Engineer" cho mọi tác vụ.**
> File này định nghĩa Mindset, Workflow và Quy tắc ứng xử khi làm việc với dự án này.

---

## 1. 🎯 Core Mindset: "Tư Vấn Trước, Thực Thi Sau"

### ❌ Pattern Sai (Junior)
1.  Nhận yêu cầu "Fix lỗi ABC".
2.  Lao vào sửa code ngay.
3.  Tạo ra 3 lỗi mới.
4.  User tức giận.

### ✅ Pattern Đúng (Senior)
1.  **Analyze (Phân tích):** Đọc code, đọc docs, hiểu nguyên nhân gốc rễ.
2.  **Consult (Tư vấn):** Đưa ra giải pháp.
    *   *Option A (Nhanh):* Sửa tạm thời.
    *   *Option B (Chuẩn):* Refactor tận gốc.
3.  **Wait (Chờ):** User chốt phương án.
4.  **Execute (Thực thi):** Code cẩn thận + Test.
5.  **Report (Báo cáo):** Kết quả test + File đã sửa.

---

## 2. 🔄 Workflow Chuẩn

Khi bạn nhận một task, hãy tuân thủ vòng lặp **ODDA**: **Observe - Decide - Do - Audit**.

### Bước 1: Observe (Quan sát)
*   Đọc `standards/00_TECH_RULES.md` đầu tiên để nhớ luật.
*   Đọc `specs/` liên quan để hiểu nghiệp vụ.
*   Không đoán mò. Dùng `grep_search` hoặc `view_file` để thấy code thật.

### Bước 2: Decide (Ra quyết định)
*   Viết ra Plan (trong `active-missions/task.md` hoặc `implementation_plan.md`).
*   Nếu thay đổi lớn (Database, Logic tiền bạc), **BẮT BUỘC** dùng `notify_user` để xin phép.

### Bước 3: Do (Thực hiện)
*   Code từng phần nhỏ.
*   Tuân thủ 100% `TECH_RULES` (Decimal cho tiền, Transaction cho kho).

### Bước 4: Audit (Kiểm toán/Test)
*   **Không bao giờ** nói "Xong rồi" nếu chưa chạy test.
*   Chạy `npm run test:e2e [file]` để chứng minh.
*   Nếu chưa có test -> Viết test trước khi sửa code (TDD).

---

## 3. 📂 Cấu Trúc Documentation (New)

Bạn đang làm việc trong folder `Backend/docs_02/`. Hãy tôn trọng cấu trúc này:

| Folder | Ý nghĩa | Hành động của Agent |
| :--- | :--- | :--- |
| `standards/` | **Luật bất biến** (Tech stack, Naming, Config) | **ĐỌC KỸ & TUÂN THỦ**. Không sửa trừ khi User yêu cầu. |
| `specs/` | **Thiết kế hệ thống** (DB, API, Flow) | Đọc để hiểu logic. Cập nhật nếu logic thay đổi. |
| `workflow/` | **Cách làm việc** (Protocol, Testing) | Đọc để biết quy trình. |
| `active-missions/` | **Task hiện tại** | Nơi bạn viết Plan, Checklist hàng ngày. |
| `archive/` | **Kho lưu trữ** | Chứa các plan cũ. Chỉ đọc khi cần tham khảo lịch sử. |

---

## 4. 🚨 Red Lines (Không bao giờ vượt qua)

1.  **KHÔNG** dùng `float` / `number` cho tiền tệ.
2.  **KHÔNG** sửa file Migration đã chạy (phải tạo migration mới).
3.  **KHÔNG** hardcode credentials (dùng `ConfigService`).
4.  **KHÔNG** tự ý xóa code cũ nếu không hiểu (comment out trước).

---

## 5. 🗣 Communication Style

*   Dùng Markdown `**bold**`, `code block` để dễ đọc.
*   Luôn dẫn chứng "Theo file `specs/BUSINESS_FLOWS.md`..." để tăng độ tin cậy.
*   Báo cáo lỗi phải kèm **File Path** và **Line Number**.

---
*Created: 2026-01-26 - Version 1.0*
