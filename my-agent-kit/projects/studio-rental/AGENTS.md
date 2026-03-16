# STUDIO RENTAL HUB

Nền tảng cho thuê studio & thiết bị quay chụp. Giúp thợ ảnh/quay phim tìm studio trống theo thời gian thực, đặt phòng + thuê thiết bị, thanh toán online — chống double-booking, hỗ trợ smart lock tự phục vụ.

## Vai trò
- ADMIN — Quản lý toàn bộ: studio, thiết bị, bookings, tài chính, smart lock, nhân viên, cài đặt
- STAFF — Quản lý lịch studio, check-in/check-out khách, kiểm tra thiết bị, xử lý hỗ trợ
- CUSTOMER — Tìm studio, xem lịch trống, đặt phòng + thiết bị, thanh toán, nhận mã mở cửa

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
- `ui-theme` — Giao diện glassmorphism cho trang khách hàng

## Specs
Xem `MASTER_PROMPT.md` — toàn bộ: RBAC, schema, trang, API, luồng, dữ liệu mẫu.

## KHÔNG BAO GIỜ
- Deploy mà chưa chạy test
- Sửa file migration đã tạo
- Dùng `db push` trên production
- Trộn component shadcn vào trang khách hàng
- Commit mật khẩu hoặc dữ liệu thật
- Dùng `git push --force`
- Bỏ qua bước cập nhật PROGRESS.md
- Cho phép đặt trùng giờ (double-booking) trên cùng studio/thiết bị
- Phát mã smart lock trước khi thanh toán hoàn tất
- Xóa booking đã có thanh toán — chỉ được hủy + hoàn tiền theo chính sách
