# My Agent Kit — Bộ skill 3 lớp cho AI Coding Agent

## Kit này có gì?

```
my-agent-kit/
│
├── global/                              LỚP 1: Dùng cho MỌI project
│   ├── skills/ (13 files)
│   │   ├── safe-commit.md               Commit an toàn + checklist
│   │   ├── pre-commit-check.md          Cổng chất lượng bắt buộc trước commit
│   │   ├── auto-fix.md                  Tự sửa lỗi lint/type (tối đa 3 lần)
│   │   ├── lint-typecheck.md            Chạy lint + typecheck
│   │   ├── progress-log.md              Ghi PROGRESS.md sau mỗi bước
│   │   ├── decision-log.md              Phân tích pros/cons → ghi DECISIONS.md
│   │   ├── write-tests.md              Viết test + tìm edge cases + tự fix
│   │   ├── error-handling.md            Xử lý lỗi Backend + Frontend
│   │   ├── security-checklist.md        Kiểm tra bảo mật trước commit
│   │   ├── self-review.md              Agent tự review code trước commit
│   │   ├── git-strategy.md              Quy tắc đặt tên branch + commit
│   │   ├── refactoring.md              Khi nào và cách refactor
│   │   └── performance.md              N+1 queries, phân trang, caching
│   ├── rules/
│   │   └── never-do.md                  16 điều KHÔNG BAO GIỜ được làm
│   └── templates/
│       ├── PROGRESS.md.template         Mẫu theo dõi tiến độ
│       └── DECISIONS.md.template        Mẫu ghi quyết định kỹ thuật
│
├── stacks/nestjs-nextjs/                LỚP 2: Stack cố định (NestJS + Next.js)
│   ├── skills/ (11 files)
│   │   ├── start-dev.md                 Khởi động Docker + Backend + Frontend
│   │   ├── add-api-endpoint.md          Tạo NestJS module + controller + service + DTO
│   │   ├── add-page.md                  Tạo trang Next.js (admin hoặc customer)
│   │   ├── database-migration.md        Prisma migrate + generate + seed
│   │   ├── connect-api.md              Kết nối Frontend ↔ Backend (React Query)
│   │   ├── docker-setup.md              Tạo Dockerfile + docker-compose + kiểm tra
│   │   ├── run-tests.md                 Chạy Jest + build + smoke test
│   │   ├── seed-data.md                 Tạo/cập nhật dữ liệu mẫu cho test
│   │   ├── deploy.md                    Deploy production + kiểm tra + rollback
│   │   ├── admin-ui.md                  Mẫu shadcn (DataTable, Dialog, Form)
│   │   └── theme-switching.md           Cách đổi "áo" giữ nguyên "ruột"
│   ├── ui-themes/ (6 files — chọn 1 cho mỗi project)
│   │   ├── minimalism.md               Sạch sẽ, nhiều khoảng trắng (Apple, Linear)
│   │   ├── glassmorphism.md             Kính mờ, trong suốt, blur (kiểu iOS)
│   │   ├── skeuomorphism.md             Nút 3D, chất liệu thật (iOS cũ)
│   │   ├── neo-brutalism.md             Viền đậm, màu neon, thô (Gumroad)
│   │   ├── claymorphism.md              Mềm mại, phồng, màu pastel (kiểu đất sét)
│   │   └── 3d-immersive.md              Phối cảnh, parallax, nghiêng (Stripe)
│   └── templates/ (4 files)
│       ├── AGENTS.md.template           Mẫu AGENTS.md cho project mới
│       ├── docker-compose.yml.template  PostgreSQL + Redis cho dev
│       ├── Dockerfile.template          Multi-stage build cho Backend
│       └── .env.example.template        Tất cả biến môi trường cần thiết
│
└── projects/                            LỚP 3: Riêng từng project (bạn tự viết)
```

---

## Cách dùng — Bước 1: Tạo project mới

### 1.1 Tạo repo và copy skills vào

```bash
mkdir MyProject && cd MyProject
git init
mkdir -p .cursor/skills/global .cursor/skills/stack .cursor/skills/rules specs

# Copy skills (không sửa)
cp my-agent-kit/global/skills/*                    .cursor/skills/global/
cp my-agent-kit/global/rules/*                     .cursor/skills/rules/
cp my-agent-kit/stacks/nestjs-nextjs/skills/*      .cursor/skills/stack/

# Chọn 1 giao diện (ví dụ: neo-brutalism)
cp my-agent-kit/stacks/nestjs-nextjs/ui-themes/neo-brutalism.md  .cursor/skills/ui-theme.md

# Copy mẫu
cp my-agent-kit/global/templates/PROGRESS.md.template     PROGRESS.md
cp my-agent-kit/global/templates/DECISIONS.md.template     DECISIONS.md
cp my-agent-kit/stacks/nestjs-nextjs/templates/AGENTS.md.template  AGENTS.md
```

### 1.2 Sửa AGENTS.md

Mở `AGENTS.md`, thay các chỗ trống:

- `{PROJECT_NAME}` → tên project (ví dụ: BANHNGON)
- `{DESCRIPTION}` → mô tả 1 dòng (ví dụ: Hệ thống quản lý đặt hàng B2B xưởng bánh)
- `{ROLES}` → danh sách vai trò (ví dụ: OWNER, FACTORY_STAFF, SHOP_OWNER, SHOP_STAFF)

### 1.3 Viết MASTER_PROMPT.md (file quan trọng nhất)

Đây là file mô tả toàn bộ sản phẩm. Gồm:

```markdown
# {Tên Project} — Master Prompt

## Tổng quan sản phẩm
Mô tả project làm gì, ai dùng, giải quyết vấn đề gì.

## RBAC — Vai trò và quyền
Bảng chi tiết: vai trò nào được làm gì.

## Database Schema — Prisma
Toàn bộ models + enums + quan hệ.

## Tất cả trang cần build
Danh sách từng trang, đường dẫn URL, mô tả.

## Logic nghiệp vụ
Các luồng xử lý quan trọng (đặt hàng, thanh toán, v.v.)

## API Endpoints
Tất cả endpoints, nhóm theo module.

## Dữ liệu mẫu (Seed)
Dữ liệu để test (mỗi vai trò 1 tài khoản, mỗi trạng thái 1 bản ghi).

## Thứ tự build
Phase 1 → Phase 2 → ... (agent làm theo thứ tự này)

## Phong cách giao diện
Màu sắc, font chữ, kiểu component (hoặc trỏ đến ui-theme.md)
```

Xem mẫu tham khảo: `BANHNGON-Kit/MASTER_PROMPT.md`

### 1.4 Viết specs/

Tạo 2 file trong `specs/`:

**specs/rbac-permissions.md** — Bảng quyền chi tiết:
```
| Hành động / Tài nguyên | VAI_TRÒ_1 | VAI_TRÒ_2 | VAI_TRÒ_3 |
|---|---|---|---|
| Xem sản phẩm           | ✅         | ✅         | ❌         |
| Tạo sản phẩm           | ✅         | ❌         | ❌         |
```

**specs/business-flows.md** — Luồng nghiệp vụ:
```
Luồng 1: Đặt hàng
  Bước 1 → Bước 2 → Kiểm tra X → Nếu OK → Bước 3 → ...
  Trường hợp đặc biệt: Nếu Y xảy ra → xử lý Z
```

Xem mẫu tham khảo đầy đủ: `projects/webtemplate-store/MASTER_PROMPT.md` (website bán template)

---

## File mẫu tham khảo

Trong `projects/webtemplate-store/` có 2 file mẫu hoàn chỉnh cho project bán template website:

| File | Nội dung |
|------|----------|
| `projects/webtemplate-store/AGENTS.md` | Mẫu AGENTS.md với 3 vai trò (ADMIN, STAFF, CUSTOMER) |
| `projects/webtemplate-store/MASTER_PROMPT.md` | Mẫu đầy đủ: schema 14 models, 26 trang, 40+ API endpoints, 8 luồng nghiệp vụ, seed data, 6 phase build |

Khi tạo project mới, mở 2 file này ra tham khảo cấu trúc và cách viết.

---

## Cách dùng — Bước 2: Bắt đầu build

Mở Cursor (hoặc Codex, Claude, Gemini), dán nội dung `MASTER_PROMPT.md` và nói:

> "Build Phase 1 theo MASTER_PROMPT. Đọc AGENTS.md và skills trước khi bắt đầu."

Agent sẽ:
1. Đọc AGENTS.md → biết quy tắc + danh sách skills
2. Đọc MASTER_PROMPT.md → biết cần build gì
3. Đọc specs/ → biết phân quyền + luồng nghiệp vụ
4. Bắt đầu build theo thứ tự Phase 1 → 2 → 3...

---

## Cách dùng — Bước 3: Trong lúc phát triển

Agent tự động đọc skills phù hợp với từng việc:

```
Viết code mới     → đọc stack/add-api-endpoint.md     (theo đúng pattern)
Viết xong         → đọc global/self-review.md          (tự review code)
Review xong       → đọc global/write-tests.md           (viết test + edge cases)
Test pass         → đọc global/pre-commit-check.md      (chạy cổng chất lượng)
Qua cổng          → đọc global/safe-commit.md            (commit an toàn)
Commit xong       → đọc global/progress-log.md           (cập nhật PROGRESS.md)
Gặp quyết định    → đọc global/decision-log.md           (phân tích → ghi DECISIONS.md)
Lỗi lint/type     → đọc global/auto-fix.md               (tự sửa, tối đa 3 lần)
Liên quan bảo mật → đọc global/security-checklist.md
Cần refactor      → đọc global/refactoring.md
```

---

## Cách dùng — Bước 4: Khi agent bị ngắt giữa chừng

Agent mới vào → đọc `PROGRESS.md` → biết ngay:
- ✅ Đã hoàn thành những gì (kèm mã commit)
- 🔄 Đang làm dở việc gì
- 📋 Tiếp theo làm gì
- ⚠️ Lỗi đã biết cần tránh

→ Tiếp tục từ chỗ dang dở, KHÔNG làm lại từ đầu.

---

## Cách dùng — Bước 5: Khi bắt đầu project MỚI khác

```
1. Tạo repo mới
2. Copy lại global/ + stack/ + chọn giao diện    ← GIỐNG HỆT, không sửa
3. Viết AGENTS.md mới                              ← Sửa tên + vai trò
4. Viết MASTER_PROMPT.md mới                       ← Viết mới hoàn toàn
5. Viết specs/ mới                                 ← Viết mới hoàn toàn
6. Dán prompt → build
```

Chỉ mất 2-3 giờ chuẩn bị thay vì 1 ngày.

---

## Cấu trúc project SAU KHI setup xong

```
MyProject/
├── AGENTS.md                    ← Sửa từ mẫu
├── MASTER_PROMPT.md             ← Viết mới
├── PROGRESS.md                  ← Agent tự cập nhật
├── DECISIONS.md                 ← Agent tự cập nhật
├── specs/
│   ├── rbac-permissions.md      ← Viết mới
│   └── business-flows.md       ← Viết mới
├── .cursor/
│   └── skills/
│       ├── global/  (13 files)  ← Copy từ kit, KHÔNG sửa
│       ├── stack/   (11 files)  ← Copy từ kit, KHÔNG sửa
│       ├── rules/   (1 file)    ← Copy từ kit, KHÔNG sửa
│       └── ui-theme.md          ← Copy 1 trong 6 giao diện
├── Backend/                     ← Agent tạo khi build
│   ├── docker-compose.yml
│   ├── Dockerfile
│   ├── .env.example
│   ├── prisma/
│   └── src/modules/
└── Frontend/                    ← Agent tạo khi build
    └── src/
        ├── app/
        │   ├── (admin)/         ← Luôn dùng shadcn/ui
        │   └── (customer)/      ← Theo giao diện đã chọn
        └── components/
```

---

## Tóm tắt

| Bạn làm gì | Agent làm gì |
|-----------|-------------|
| Copy skills từ kit vào project | Đọc skills và làm theo |
| Viết MASTER_PROMPT.md | Build theo prompt |
| Viết specs/ (phân quyền + luồng) | Implement đúng phân quyền + luồng |
| Chọn giao diện | Áp dụng giao diện cho trang khách hàng |
| | Tự ghi tiến độ vào PROGRESS.md |
| | Tự ghi quyết định vào DECISIONS.md |
| | Tự viết tests |
| | Tự review code |
| | Tự sửa lỗi lint/type |
| | Tự commit an toàn |

**Bạn viết 4 files. Agent làm phần còn lại.**
