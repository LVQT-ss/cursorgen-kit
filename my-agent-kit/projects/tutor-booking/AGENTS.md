# TUTOR BOOKING

Sàn tìm kiếm & booking gia sư "Không lừa đảo". Kết nối trực tiếp phụ huynh với sinh viên/gia sư đã xác thực — bỏ qua trung tâm trung gian, minh bạch, an toàn.

## Vai trò
- ADMIN — Quản lý toàn bộ: xác thực hồ sơ gia sư, quản lý tài chính, xử lý tranh chấp, cài đặt hệ thống
- TUTOR — Sinh viên/gia sư: tạo hồ sơ, xác thực bằng cấp, nhận lớp, dạy, nhận thanh toán hàng tuần
- PARENT — Phụ huynh: tìm gia sư, nạp tiền, book lớp, học thử, đánh giá

## Quy tắc
- Đọc skill phù hợp TRƯỚC khi làm bất kỳ task nào
- Chạy `pre-commit-check` trước MỌI commit
- KHÔNG BAO GIỜ commit khi test hoặc lint fail
- KHÔNG dùng `any` type, KHÔNG dùng `@ts-ignore`
- KHÔNG commit `.env`, secrets, hoặc `console.log`
- Hỏi trước khi xóa dữ liệu hoặc sửa schema
- Cập nhật PROGRESS.md sau mỗi bước hoàn thành
- Ghi DECISIONS.md khi gặp quyết định kỹ thuật (>1 cách làm)

## Skills — Chung
- `global/safe-commit` — Quy trình commit an toàn
- `global/pre-commit-check` — Cổng chất lượng trước commit
- `global/auto-fix` — Tự sửa lỗi lint/type (tối đa 3 lần)
- `global/progress-log` — Ghi tiến độ vào PROGRESS.md
- `global/decision-log` — Phân tích pros/cons → ghi DECISIONS.md
- `global/write-tests` — Viết test + edge cases
- `global/self-review` — Tự review code trước commit
- `global/error-handling` — Xử lý lỗi Backend + Frontend
- `global/security-checklist` — Kiểm tra bảo mật
- `global/performance` — Tối ưu hiệu năng
- `global/refactoring` — Khi nào và cách refactor
- `global/git-strategy` — Quy tắc branch + commit
- `rules/never-do` — 16 điều KHÔNG BAO GIỜ làm

## Skills — Stack
- `stack/start-dev` — Khởi động Docker + Backend + Frontend
- `stack/add-api-endpoint` — Tạo endpoint NestJS
- `stack/add-page` — Tạo trang Next.js
- `stack/database-migration` — Prisma migrate
- `stack/connect-api` — Tầng API với React Query
- `stack/docker-setup` — Docker compose
- `stack/run-tests` — Chạy tests
- `stack/seed-data` — Dữ liệu mẫu
- `stack/deploy` — Deploy + rollback
- `stack/admin-ui` — Admin dùng shadcn/ui
- `stack/theme-switching` — Đổi giao diện
- `ui-theme` — Giao diện minimalism cho trang phụ huynh/gia sư

## Specs
Xem `MASTER_PROMPT.md` — toàn bộ: RBAC, schema, trang, API, luồng, dữ liệu mẫu.

## KHÔNG BAO GIỜ
- Deploy mà chưa chạy test
- Sửa file migration đã tạo
- Dùng `db push` trên production
- Trộn component shadcn vào trang phụ huynh/gia sư
- Commit mật khẩu hoặc dữ liệu thật
- Dùng `git push --force`
- Bỏ qua bước cập nhật PROGRESS.md
- Giải ngân tiền cho gia sư trước khi buổi học thử được xác nhận OK
- Cho phép gia sư chưa xác thực xuất hiện trên kết quả tìm kiếm
- Hiển thị số điện thoại/thông tin liên lạc trước khi booking được tạo
