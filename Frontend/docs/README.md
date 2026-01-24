# Frontend - DailyAcc247

> Next.js 14 Frontend với App Router, i18n, PWA và SEO optimization.

---

## 🚀 Quick Start

### Prerequisites

- Node.js 20.x LTS
- npm hoặc pnpm

### Installation

```bash
# Clone và cd vào Frontend
cd Frontend

# Install dependencies
npm install

# Setup environment
cp .env.example .env.local
# Chỉnh sửa .env.local

# Start development server
npm run dev
```

### Available Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Development với hot-reload (port 3000) |
| `npm run build` | Build production |
| `npm run start` | Start production server |
| `npm run lint` | ESLint check |
| `npm run analyze` | Bundle analyzer |

---

## 📁 Folder Structure

```
Frontend/
├── public/
│   ├── icons/                    # PWA icons (72x72 → 512x512)
│   ├── flags/                    # Language flags (vn.svg, us.svg)
│   ├── images/                   # Static images
│   ├── manifest.json             # PWA manifest
│   └── robots.txt                # SEO robots
│
├── src/
│   ├── app/                      # Next.js App Router
│   │   ├── [locale]/            # i18n dynamic segment (/vi, /en)
│   │   │   ├── layout.tsx       # Root layout với providers
│   │   │   ├── page.tsx         # Homepage
│   │   │   │
│   │   │   ├── (auth)/          # Auth group (login, register)
│   │   │   ├── (main)/          # Main pages (products, blog...)
│   │   │   ├── (user)/          # User protected routes
│   │   │   └── admin/           # Admin dashboard
│   │   │
│   │   ├── api/webhooks/        # Webhook routes only
│   │   ├── sitemap.ts           # Dynamic sitemap
│   │   └── robots.ts            # Dynamic robots.txt
│   │
│   ├── components/
│   │   ├── ui/                  # Base UI (shadcn/ui)
│   │   ├── features/            # Feature components
│   │   ├── layouts/             # Header, Footer, Sidebar
│   │   ├── common/              # Logo, Loading, Empty states
│   │   └── seo/                 # JSON-LD components
│   │
│   ├── hooks/                   # Custom React hooks
│   ├── lib/
│   │   ├── api/                 # API functions
│   │   ├── db/                  # Dexie.js (IndexedDB)
│   │   └── utils/               # Helpers
│   │
│   ├── stores/                  # Zustand stores
│   ├── types/                   # TypeScript types
│   ├── providers/               # Context Providers
│   ├── i18n/                    # i18n config
│   └── middleware.ts            # Auth + i18n middleware
│
├── messages/                    # i18n JSON files
│   ├── vi.json
│   └── en.json
│
├── docs/                        # 📍 BẠN ĐANG Ở ĐÂY
├── next.config.js
├── tailwind.config.ts
└── package.json
```

---

## 🌐 URL Structure (SEO-friendly)

| Locale | Path | Example |
|--------|------|---------|
| VI | `/vi/tai-khoan/{slugVi}` | `/vi/tai-khoan/acc-lmht-kim-cuong` |
| EN | `/en/accounts/{slugEn}` | `/en/accounts/lol-diamond-account` |
| VI | `/vi/bai-viet/{slugVi}` | `/vi/bai-viet/huong-dan-mua-acc` |
| EN | `/en/blog/{slugEn}` | `/en/blog/how-to-buy-account` |
| VI | `/vi/nap-game/{slugVi}` | `/vi/nap-game/nap-rp-lien-minh` |
| EN | `/en/topup/{slugEn}` | `/en/topup/lol-rp-topup` |

---

### AdminPortal
+
+```tsx
+// components/features/admin/AdminPortal.tsx (New)
+// Dashboard for Staff to process pending orders (Topup/Skins)
+```
+
+### TopupRequestList
+
+```tsx
+// components/features/admin/topup/TopupRequestList.tsx
+// Table listing pending topup requests with "Process" button
+```
+
+### TopupActionModal
+
+```tsx
+// components/features/admin/topup/TopupActionModal.tsx
+// Modal showing decrypted game user/pass for staff to copy & perform topup
+```
+
+### SkinTradeList
+
+```tsx
+// components/features/admin/skins/SkinTradeList.tsx
+// Table listing skin trade requests to send Steam offers
+```
+
+---
+
+## 📚 Documentation Files

| File | Nội dung |
|------|----------|
| [ARCHITECTURE.md](./ARCHITECTURE.md) | Components, State, Routing |
| [API_INTEGRATION.md](./API_INTEGRATION.md) | Axios, TanStack Query |
| [FEATURES.md](./FEATURES.md) | Feature components chi tiết |
| [I18N.md](./I18N.md) | Internationalization + SEO |
| [PWA.md](./PWA.md) | PWA setup, offline mode |

---

## 🔗 Related Docs

- Master specs: `specs/` folder
- Backend docs: `Backend/docs/`

---

*Last updated: 2026-01-23*
