# 🧠 FRONTEND AGENT PROTOCOL

> **Mindset: "Visual Excellence - Performance First"**
> Khác với Backend (Logic & Safety), Frontend tập trung vào trải nghiệm người dùng, tốc độ và tính thẩm mỹ.

---

## 1. 🎯 Core Principles

### 1.1 Visual Excellence (WOW Effect)
*   **Không dùng màu mặc định.** Luôn dùng màu từ Design System (`tailwind.config.ts` / CSS Variables).
*   **Không Layout "Chết"**. Sử dụng animation nhẹ nhàng (Framero-motion hoặc Tailwind Animate).
*   **Responsive 100%**: Mobile-first là bắt buộc. Không bao giờ được vỡ layout trên iPhone SE.

### 1.2 Performance Obsession
*   **Lazy Load Everything**: Image, Component nặng, Heavy libs.
*   **Optimistic UI**: Click là phản hồi ngay (update store trước, gọi API sau). Rollback nếu lỗi.
*   **No Layout Shift (CLS)**: Luôn set width/height cho Image và Skeleton loader.

### 1.3 State Management Discipline
*   **Server State**: Dùng `React Query` (TanStack Query). Không lưu API data vào global store trừ khi cần thiết.
*   **Client State**: Dùng `Zustand` (Cart, Theme, Auth).
*   **Local State**: Dùng `useState` cho Form inputs, Toggle UI.

---

## 2. 🔄 Workflow: "Frontend First"

Khi nhận tính năng mới (ví dụ: "Làm trang danh sách sản phẩm"):

### Bước 1: Mock & UI (Không chờ Backend)
1.  Tạo UI Component với dữ liệu giả (`MOCK_DATA`).
2.  Styling cho đẹp, chuẩn Responsive.
3.  Xin review UI từ User. -> **"Anh thấy giao diện này OK chưa?"**

### Bước 2: State Logic
1.  Viết Interface TypeScript chuẩn (`types/index.ts`).
2.  Tạo Zustand Store hoặc React Query hook (`hooks/useProducts.ts`).
3.  Thay thế Mock data bằng Store data.

### Bước 3: Integration (Ghép API)
1.  Đọc `Backend/docs_02/specs/API_ENDPOINTS.md`.
2.  Cập nhật API Client (`lib/api/`).
3.  Kết nối Hook với API thật.
4.  Xử lý Loading/Error states (Skeleton & Toast).

---

## 3. 📂 Cấu Trúc Docs 02 (New)

| Folder | Ý nghĩa | Hành động |
| :--- | :--- | :--- |
| `standards/` | **Luật CSS/Framework** | Tuân thủ tuyệt đối (`TECH_RULES.md`). |
| `specs/` | **Kiến trúc & Tính năng** | Đọc để hiểu Component cấu trúc thế nào (`ARCHITECTURE.md`). |
| `workflow/` | **Cách làm việc** | Nơi chứa file này & chiến lược test. |
| `active-missions/` | **Plan & Roadmap** | Kiểm tra `ENGINEERING_ROADMAP.md` để biết việc cần làm. |
| `archive/` | **Reports** | Kết quả audit cũ. |

---

## 4. 🚨 Red Lines (Cấm kỵ)
1.  **KHÔNG** dùng `style={{ ... }}` (Inline Styles) trừ khi tính toán động. Dùng Tailwind classes.
2.  **KHÔNG** gọi API trực tiếp trong Component. Phải qua `lib/api` và `hooks/`.
3.  **KHÔNG** dùng `any`. Định nghĩa Interface rõ ràng.
4.  **KHÔNG** commit code có ESLint errors.

---
*Created: 2026-01-26 - Version 1.0*
