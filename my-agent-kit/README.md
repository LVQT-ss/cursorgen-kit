# My Agent Kit — Bo skill 3 lop cho AI Coding Agent

## Kit nay co gi?

```
my-agent-kit/
│
├── global/                              LOP 1: Dung cho MOI project
│   ├── skills/ (13 files)
│   │   ├── safe-commit.md               Commit an toan + checklist
│   │   ├── pre-commit-check.md          Quality gate bat buoc truoc commit
│   │   ├── auto-fix.md                  Tu sua lint/type errors (max 3 lan)
│   │   ├── lint-typecheck.md            Chay lint + typecheck
│   │   ├── progress-log.md              Ghi PROGRESS.md sau moi buoc
│   │   ├── decision-log.md              Phan tich pros/cons ghi DECISIONS.md
│   │   ├── write-tests.md              Viet test + tim edge cases + tu fix
│   │   ├── error-handling.md            Xu ly loi Backend + Frontend
│   │   ├── security-checklist.md        Kiem tra bao mat truoc commit
│   │   ├── self-review.md              Agent tu review code truoc commit
│   │   ├── git-strategy.md              Branch naming + commit conventions
│   │   ├── refactoring.md              Khi nao va cach refactor
│   │   └── performance.md              N+1 queries, pagination, caching
│   ├── rules/
│   │   └── never-do.md                  16 dieu KHONG BAO GIO lam
│   └── templates/
│       ├── PROGRESS.md.template         Template tracking tien do
│       └── DECISIONS.md.template        Template ghi quyet dinh ky thuat
│
├── stacks/nestjs-nextjs/                LOP 2: Stack co dinh (NestJS + Next.js)
│   ├── skills/ (11 files)
│   │   ├── start-dev.md                 Khoi dong Docker + Backend + Frontend
│   │   ├── add-api-endpoint.md          Tao NestJS module + controller + service + DTO
│   │   ├── add-page.md                  Tao Next.js page (admin hoac customer)
│   │   ├── database-migration.md        Prisma migrate + generate + seed
│   │   ├── connect-api.md              Ket noi Frontend <-> Backend (React Query)
│   │   ├── docker-setup.md              Tao Dockerfile + docker-compose + verify
│   │   ├── run-tests.md                 Chay Jest + build + smoke test
│   │   ├── seed-data.md                 Tao/cap nhat seed data cho test
│   │   ├── deploy.md                    Deploy production + health check + rollback
│   │   ├── admin-ui.md                  shadcn patterns (DataTable, Dialog, Form)
│   │   └── theme-switching.md           Cach doi "ao" giu "ruot"
│   ├── ui-themes/ (6 files — chon 1 cho moi project)
│   │   ├── minimalism.md               Clean, white space, thin borders (Apple, Linear)
│   │   ├── glassmorphism.md             Frosted glass, blur, transparent (iOS style)
│   │   ├── skeuomorphism.md             3D buttons, textures, realistic (old iOS)
│   │   ├── neo-brutalism.md             Bold borders, neon colors, raw (Gumroad)
│   │   ├── claymorphism.md              Soft, puffy, pastel, rounded (clay style)
│   │   └── 3d-immersive.md              Perspective, parallax, tilt (Stripe)
│   └── templates/ (4 files)
│       ├── AGENTS.md.template           Template AGENTS.md cho project moi
│       ├── docker-compose.yml.template  PostgreSQL + Redis dev setup
│       ├── Dockerfile.template          Multi-stage build cho Backend
│       └── .env.example.template        Tat ca env vars can thiet
│
└── projects/                            LOP 3: Rieng tung project (ban tu viet)
```

---

## Cach dung — Buoc 1: Setup project moi

### 1.1 Tao repo + copy skills vao

```bash
mkdir MyProject && cd MyProject
git init
mkdir -p .cursor/skills/global .cursor/skills/stack .cursor/skills/rules specs

# Copy skills (khong sua)
cp my-agent-kit/global/skills/*                    .cursor/skills/global/
cp my-agent-kit/global/rules/*                     .cursor/skills/rules/
cp my-agent-kit/stacks/nestjs-nextjs/skills/*      .cursor/skills/stack/

# Chon 1 UI theme (vi du: neo-brutalism)
cp my-agent-kit/stacks/nestjs-nextjs/ui-themes/neo-brutalism.md  .cursor/skills/ui-theme.md

# Copy templates
cp my-agent-kit/global/templates/PROGRESS.md.template     PROGRESS.md
cp my-agent-kit/global/templates/DECISIONS.md.template     DECISIONS.md
cp my-agent-kit/stacks/nestjs-nextjs/templates/AGENTS.md.template  AGENTS.md
```

### 1.2 Sua AGENTS.md

Mo `AGENTS.md`, thay cac placeholder:

```
{PROJECT_NAME}  → ten project (vi du: BANHNGON)
{DESCRIPTION}   → mo ta 1 dong (vi du: He thong quan ly dat hang B2B xuong banh)
{ROLES}         → danh sach roles (vi du: OWNER, FACTORY_STAFF, SHOP_OWNER, SHOP_STAFF)
```

### 1.3 Viet MASTER_PROMPT.md (FILE QUAN TRONG NHAT)

Tao file `MASTER_PROMPT.md` gom:

```markdown
# {TEN PROJECT} — Master Prompt

## Tong quan san pham
Mo ta project lam gi, ai dung, giai quyet van de gi.

## Tech Stack
(Giu nguyen: NestJS + Next.js + PostgreSQL + Redis + Tailwind + shadcn admin)

## RBAC — Roles va quyen
Bang chi tiet: Role nao duoc lam gi.

## Database Schema — Prisma
Toan bo models + enums + relations.

## Tat ca trang can build
Danh sach tung trang, prefix URL, mo ta.

## Business Logic
Cac luong nghiep vu quan trong (dat hang, thanh toan, v.v.)

## API Endpoints
Tat ca endpoints, grouped theo module.

## Seed Data
Du lieu mau de test (moi role 1 user, moi trang thai 1 record).

## Thu tu build
Phase 1 → Phase 2 → ... (agent lam theo thu tu nay)

## UI Style
Mau sac, font, component style (hoac tro den ui-theme.md)
```

Xem mau: `BANHNGON-Kit/MASTER_PROMPT.md`

### 1.4 Viet specs/

Tao 2 file trong `specs/`:

**specs/rbac-permissions.md** — Bang quyen chi tiet:
```
| Resource / Action | ROLE_1 | ROLE_2 | ROLE_3 |
|---|---|---|---|
| Xem san pham      | ✅     | ✅     | ❌     |
| Tao san pham      | ✅     | ❌     | ❌     |
```

**specs/business-flows.md** — Luong nghiep vu:
```
Flow 1: Dat hang
  Buoc 1 → Buoc 2 → Kiem tra X → Neu OK → Buoc 3 → ...
  Edge case: Neu Y xay ra → xu ly Z
```

Xem mau: `BANHNGON-Kit/specs/`

---

## Cach dung — Buoc 2: Bat dau build

### Paste MASTER_PROMPT.md vao AI agent

Mo Cursor (hoac Codex, Claude, Gemini), paste noi dung `MASTER_PROMPT.md` va noi:

> "Build Phase 1 theo MASTER_PROMPT. Doc AGENTS.md va skills truoc khi bat dau."

Agent se:
1. Doc AGENTS.md → biet rules + skills
2. Doc MASTER_PROMPT.md → biet can build gi
3. Doc specs/ → biet RBAC + flows
4. Bat dau build theo thu tu Phase 1 → 2 → 3...

---

## Cach dung — Buoc 3: Trong luc phat trien

Agent tu dong lam theo skills:

```
Viet code    → doc stack/add-api-endpoint.md
Viet xong    → doc global/self-review.md         (tu review)
Review xong  → doc global/write-tests.md          (viet test)
Test pass    → doc global/pre-commit-check.md     (quality gate)
Gate pass    → doc global/safe-commit.md           (commit)
Commit xong  → doc global/progress-log.md          (cap nhat PROGRESS.md)
Gap quyet dinh kho → doc global/decision-log.md   (phan tich → ghi DECISIONS.md)
Loi lint/type      → doc global/auto-fix.md        (tu sua)
Loi security       → doc global/security-checklist.md
Can refactor       → doc global/refactoring.md
```

---

## Cach dung — Buoc 4: Khi agent bi ngat giua chung

Agent moi vao → doc `PROGRESS.md` → biet:
- Da lam toi dau (✅ Completed)
- Dang lam gi (🔄 In Progress)
- Tiep theo lam gi (📋 Next Up)
- Loi da biet (⚠️ Known Issues)

→ Tiep tuc tu cho dang do, KHONG lam lai tu dau.

---

## Cach dung — Buoc 5: Khi bat dau project MOI khac

```
1. Tao repo moi
2. Copy lai global/ + stack/ + chon UI theme    ← GIONG HET, khong sua
3. Viet AGENTS.md moi                            ← Sua ten + roles
4. Viet MASTER_PROMPT.md moi                     ← Viet moi hoan toan
5. Viet specs/ moi                               ← Viet moi hoan toan
6. Paste prompt → build
```

Chi mat 2-3 gio setup thay vi 1 ngay.

---

## Cau truc project SAU KHI setup xong

```
MyProject/
├── AGENTS.md                    ← Sua tu template
├── MASTER_PROMPT.md             ← Viet moi
├── PROGRESS.md                  ← Agent tu cap nhat
├── DECISIONS.md                 ← Agent tu cap nhat
├── specs/
│   ├── rbac-permissions.md      ← Viet moi
│   └── business-flows.md       ← Viet moi
├── .cursor/
│   └── skills/
│       ├── global/  (13 files)  ← Copy tu kit, KHONG sua
│       ├── stack/   (11 files)  ← Copy tu kit, KHONG sua
│       ├── rules/   (1 file)    ← Copy tu kit, KHONG sua
│       └── ui-theme.md          ← Copy 1 trong 6 themes
├── Backend/                     ← Agent tao khi build
│   ├── docker-compose.yml       ← Copy tu template, sua ten DB
│   ├── Dockerfile               ← Copy tu template
│   ├── .env.example             ← Copy tu template, sua ten DB
│   ├── prisma/
│   └── src/modules/
└── Frontend/                    ← Agent tao khi build
    └── src/
        ├── app/
        │   ├── (admin)/         ← Luon shadcn/ui
        │   └── (customer)/      ← Theo UI theme da chon
        └── components/
```

---

## Tom tat

| Ban lam gi | Agent lam gi |
|-----------|-------------|
| Copy skills tu kit vao project | Doc skills va follow |
| Viet MASTER_PROMPT.md | Build theo prompt |
| Viet specs/ (RBAC + flows) | Implement dung RBAC + flows |
| Chon UI theme | Apply theme cho customer pages |
| | Tu ghi PROGRESS.md |
| | Tu ghi DECISIONS.md |
| | Tu viet tests |
| | Tu review code |
| | Tu fix lint/type errors |
| | Tu commit an toan |

**Ban viet 4 files. Agent lam phaan con lai.**
