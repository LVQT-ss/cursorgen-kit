# My Agent Kit — Bộ skill 3 lớp cho AI Coding Agent

## Cấu trúc

```
my-agent-kit/
├── global/          ← Lớp 1: Mọi project (13 skills + 1 rule + 2 templates)
├── stacks/          ← Lớp 2: NestJS + Next.js stack (11 skills + 6 UI themes + 4 templates)
└── projects/        ← Lớp 3: Riêng từng project (AGENTS.md + MASTER_PROMPT + specs)
```

## Cách dùng

### Bắt đầu project mới
1. Copy `global/skills/` → project `.cursor/skills/global/`
2. Copy `stacks/nestjs-nextjs/skills/` → project `.cursor/skills/stack/`
3. Copy UI theme phù hợp → project `.cursor/skills/ui/`
4. Tạo `AGENTS.md` từ template (sửa project name, roles, specs)
5. Viết `MASTER_PROMPT.md` riêng cho project
6. Viết `specs/` riêng cho project (RBAC, flows, schema)
7. Paste MASTER_PROMPT vào AI → bắt đầu build

### Admin UI: Luôn dùng shadcn/ui
### Customer UI: Chọn 1 trong 6 themes → copy vào project

## Stack cố định
- Backend: NestJS 10 + Prisma + PostgreSQL 16 + Redis 7
- Frontend: Next.js + React + Tailwind 4
- Admin UI: shadcn/ui (luôn luôn)
- Customer UI: Tùy project (minimalism, glassmorphism, neo-brutalism, etc.)
