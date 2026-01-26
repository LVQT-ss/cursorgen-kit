# 🧪 Frontend Testing Strategy

## 1. Pyramid of Testing (Mô hình Kim tự tháp)

Chúng ta áp dụng mô hình thực dụng (Pragmatic Testing), ưu tiên E2E cho các luồng kiếm tiền (Critical Flows).

### Layer 1: E2E Testing (Playwright) - **High Priority**
*   **Mục tiêu**: Đảm bảo luồng "User kiếm tiền" không bao giờ chết.
*   **Công cụ**: Playwright.
*   **Critical Flows**:
    1.  **Auth**: Register -> Login -> Logout.
    2.  **Shopping**: Home -> Add to Cart -> Checkout.
    3.  **Money**: Topup -> Payment Method -> Success.

### Layer 2: Integration/Component Tests (Vitest/RTL) - **Medium Priority**
*   **Mục tiêu**: Kiểm tra logic phức tạp của Component/Hook.
*   **Target**:
    *   `utils/format.ts` (Currency, Date).
    *   `hooks/useCart.ts` (Thêm, Xóa, Tính tổng tiền).
    *   `components/features/checkout/CheckoutForm.tsx` (Validation form).

### Layer 3: Static Analysis - **Always On**
*   TypeScript Strict Mode.
*   ESLint + Prettier.
*   Husky (Git Hooks) - Chặn commit lỗi.

---

## 2. Test Execution Workflow

### Local Development
1.  Chạy **Static Analysis** trước mỗi commit:
    ```bash
    npm run lint
    npm run type-check
    ```
2.  Chạy **Unit/Integration Tests** khi sửa logic core:
    ```bash
    npm run test
    ```

### Pre-Deployment (Manual/CI)
1.  Chạy **Smoke Test E2E**:
    ```bash
    npm run test:e2e
    ```
    *Dùng `test:e2e:ui` để debug trực quan.*

---

## 3. Best Practices

*   **Test ID's**: Sử dụng `data-testid="submit-btn"` để select element trong test, tránh dùng CSS Class (vì Class có thể đổi).
*   **Mock API**: Trong Unit Test, mock API calls bằng MSW (Mock Service Worker) hoặc Jest mocks. **E2E Test nên chạy với Local Backend thật (nếu có thể) hoặc Mock network request của Playwright.**
*   **Snapshot Testing**: Hạn chế dùng Snapshot cho toàn bộ Component lớn (dễ gãy). Chỉ snapshot các component nhỏ logic ít (Button, Icon).

---
*Extracted from Engineering Roadmap - 2026-01-26*
