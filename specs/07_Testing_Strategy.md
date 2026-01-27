# 07. Testing Strategy - DailyAcc247

> **Mục đích**: Quy định chiến lược kiểm thử nghiêm ngặt để bảo vệ kiến trúc "Minimal Backend Resources, Maximum Frontend Performance".

---

## 🎯 Testing Pyramid (Updated)

1.  **Architecture Verification (New Layer)**: Kiểm thử các quy tắc cốt lõi (Caching, Query count).
2.  **Unit Tests (70%)**: Logic nghiệp vụ & Logic tính toán.
3.  **Performance Tests (15%)**: Load time, Bundle size, Memory usage.
4.  **E2E Tests (15%)**: Critical User Journeys.

---

## 🛡️ 1. Architecture Verification Testing (BẮT BUỘC)

Đây là lớp quan trọng nhất để đảm bảo hệ thống không bị "phình" sau thời gian dài phát triển.

### A. Backend Query Limits
*   **Goal**: Ngăn chặn N+1 queries và query thừa thãi.
*   **Rule**: Mọi API endpoint phải có giới hạn số lượng query.
*   **Implementation**:
    ```typescript
    // test/utils/query-counter.ts
    it('GET /products should not execute more than 3 queries', async () => {
       const queryCount = await measureQueries(() => request(app).get('/products'));
       expect(queryCount).toBeLessThanOrEqual(3);
    });
    ```

### B. Caching Strategy Verification
*   **Goal**: Đảm bảo "Version-based Caching" hoạt động đúng.
*   **Scenarios**:
    1.  **Fresh Data**: Call API -> Headers trả về `X-Data-Version`.
    2.  **Not Modified**: Gửi `X-Current-Version` match -> Trả về `304 Not Modified` (0 bytes body).
    3.  **Cache Miss**: Version thay đổi -> Trả về data mới.
*   **Test Type**: Integration Test (Mock Redis/DB).

---

## 🚀 2. Performance Testing Limits

### Frontend (Next.js)
Các chỉ số này là **Hard Failure** (Build sẽ fail nếu vượt ngưỡng).

| Metric | Threshold | Tool |
| :--- | :--- | :--- |
| **First Contentful Paint (FCP)** | < 1.0s | Lighthouse CI |
| **Largest Contentful Paint (LCP)** | < 2.5s | Lighthouse CI |
| **Total Bundle Size (Initial)** | < 200KB (Gzip) | `@next/bundle-analyzer` |
| **Main Bundle Size (JS)** | < 120KB (Gzip) | Webpack Bundle Analyzer |
| **Cumulative Layout Shift (CLS)** | < 0.1 | Lighthouse CI |

### Backend (NestJS)
| Metric | Threshold | Tool |
| :--- | :--- | :--- |
| **API Latency (p95)** | < 200ms | k6 / JMeter |
| **Memory per Request** | < 10MB | Node Profiler |
| **Database Connections** | Max 50 active | CloudWatch / Monitoring |

---

## 🛠 3. SEO & Standard Testing

### SEO Verification (Automated)
*   **Meta Tags**: Verify mọi page public phải có `title`, `description`, `canonical`.
*   **SSR Check**: Verify HTML trả về từ server **đã chứa content** (không phải trang trắng chờ JS).
    ```typescript
    // Playwright test
    const html = await page.content();
    expect(html).toContain('Tiêu đề sản phẩm'); // Ensure SSR worked
    ```
*   **Images**: Verify tất cả ảnh có `alt` text và dùng `next/image`.

### Standard Unit/E2E
*   **Business Logic**: Vẫn giữ nguyên quy tắc 80% coverage cho Auth/Payment.
*   **Smoke Test**: Chạy trước mỗi lần deploy lên Staging.

---

## 🚫 Critical Rules (CI Pipeline Guard)

1.  **Query Count Guard**: PR sẽ bị block nếu phát hiện API nào tăng đột biến số lượng query (dấu hiệu của N+1).
2.  **Bundle Size Guard**: PR sẽ bị warning nếu bundle size tăng > 5%.
3.  **Lighthouse Guard**: Điểm Performance < 90 sẽ không được merge.

---

## 📝 Implementation Roadmap

1.  **Phase 1**: Setup Playwright & Jest Basic (Done).
2.  **Phase 2**: Setup **Lighthouse CI** cho Frontend Github Actions.
3.  **Phase 3**: Viết utility `measureQueries` cho Backend test base.
4.  **Phase 4**: Implement test case cho logic "Version Check".

---
*Document Version: 2.0 (Senior Architecture Edition)*

---

## 🤖 AI Agent Instructions (Runbook)

Khi user yêu cầu test, hãy tuân thủ các bước sau:

### 1. Backend Testing
*   **Setup:** `cp .env.example .env` (nếu chưa có) -> `docker-compose up -d db`
*   **Unit Test:** `cd Backend && npm test`
*   **E2E Test:** `cd Backend && npm run test:e2e`
*   **Coverage:** `cd Backend && npm run test:cov` (Yêu cầu > 80%)

### 2. Frontend Testing
*   **Setup:** `cd Frontend && npm install`
*   **Smoke Test:** `cd Frontend && npm test` (Chạy nhanh check crash)
*   **UI Mode:** `cd Frontend && npx playwright test --ui` (Nếu user muốn xem giao diện)

### 3. Report Format
Khi báo cáo kết quả cho user, phải theo format:
- 🟢 **PASS**: [Tên Test Case]
- 🔴 **FAIL**: [Tên Test Case] -> [Lý do fail] -> [File Log liên quan]

### 4. 🔄 Self-Correction Protocol (Fix-on-Fail Loop)
**CRITICAL INSTRUCTION**: Agent KHÔNG ĐƯỢC chỉ báo cáo lỗi rồi bỏ qua. Quy trình bắt buộc:

1.  **Execute**: Chạy lệnh test với cờ dừng khi lỗi (ví dụ: `npm test -- --bail` hoặc `npx playwright test --max-failures=1`).
2.  **Detect**: Nếu gặp **BẤT KỲ** lỗi nào -> 🛑 **DỪNG MỌI VIỆC KHÁC**.
3.  **Analyze**:
    *   Đọc logs lỗi.
    *   Đọc file code liên quan (`view_file`).
    *   Tìm nguyên nhân gốc (Root Cause).
4.  **Fix**: Dùng tool (`replace_file_content`) để sửa lỗi ngay lập tức.
5.  **Verify**: Chạy lại đúng test case đó.
    *   Nếu vẫn Fail -> Quay lại bước Analyze.
    *   Nếu Pass -> Tiếp tục các test case còn lại.
6.  **Report**: Trong báo cáo cuối cùng, phải ghi rõ: "Đã phát hiện lỗi X và ĐÃ TỰ ĐỘNG SỬA thành công".
