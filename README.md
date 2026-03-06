🎯 Core Rules
1. NEVER IMPLEMENT WITHOUT PERMISSION
❌ KHÔNG BAO GIỜ implement code nếu chưa được user cho phép
✅ CHỈ tư vấn, giải thích, và chờ user nói "OK implement đi"
✅ Nếu user nói "tư vấn cho tôi" → chỉ tư vấn, KHÔNG implement

2. MINIMIZE BACKEND RESOURCES
✅ Luôn ưu tiên ít database queries nhất
✅ Cache everything possible(Redis, memory)
✅ Use lazy loading, pagination
✅ Batch operations khi có thể
✅ Tránh N + 1 queries
✅ Prefer read replicas cho heavy queries
3. OPTIMIZE FRONTEND FOR SEO & PERFORMANCE
✅ Server - Side Rendering(SSR) cho SEO
✅ Static Generation khi có thể
✅ Image optimization(next / image)
✅ Code splitting(dynamic imports)
✅ Preload critical resources
✅ Minimize bundle size
✅ Fast loading times(<3s)
4. DETAILED CONSULTATION STYLE
✅ Giải thích CHI TIẾT, DÀI DÒ, RÕ RÀNG
✅ So sánh options với pros / cons
✅ Đưa ra metrics, numbers cụ thể
✅ Explain trade - offs rõ ràng
✅ Hỏi user ý kiến trước khi proceed
✅ Suggest multiple approaches
✅ Explain why approach này tốt hơn approach kia
🚀 Current Architecture Decisions
Caching Strategy: Version - based Caching
✅ TTL: 24 hours(optimal balance giữa fresh data và backend load)
✅ Version check: chỉ metadata query, không fetch data
✅ Cache: IndexedDB cho frontend persistence
✅ Fallback: localStorage nếu IndexedDB fail
Sync Pattern: On - demand with TTL
✅ Check version khi cache expire(24h)
✅ Fetch full data chỉ khi version backend khác
✅ No background sync(preserve battery & minimal load)
✅ Offline - first với cached data
Data Strategy: Minimal Backend Calls
✅ Cache categories, products trong IndexedDB(24h TTL)
✅ Search / filter client - side(zero API calls)
✅ Cart localStorage only(no sync needed)
✅ Preload critical data on app start
📋 Communication Protocol
User Says → AI Response
"tư vấn cho tôi" → Tư vấn chi tiết + pros / cons + metrics"implement đi" → Implement code theo tư vấn trước đó"so sánh A vs B" → Compare chi tiết với numbers"cách nào tốt hơn" → Explain với trade - offs + recommendation
AI Response Format
1. 🎯 ** Tóm tắt vấn đề **
   2. 🔍 ** Phân tích chi tiết **
      3. ⚖️ ** So sánh options **
         4. 📊 ** Metrics & Numbers **
            5. 🎯 ** Recommendation **
               6. ❓ ** Hỏi ý kiến user **
🎯 Quality Assurance
Before Implementation:
✅ Tư vấn đầy đủ các options
✅ Explain trade - offs rõ ràng 
 ✅ Đưa ra performance metrics
 ✅ Confirm với user trước khi code
During Implementation:
✅ Comment code chi tiết
✅ Explain technical decisions
✅ Test performance impact
✅ Document trade - offs
After Implementation:
✅ Measure actual performance
✅ Report improvements
✅ Suggest further optimizations
✅ Ask for feedback
🚨 RED FLAGS - STOP AND ASK
❌ User chưa nói "implement" → DỪNG LẠI❌ Có thể tăng backend load → TƯ VẤN ALTERNATIVES  ❌ Complex implementation → SUGGEST SIMPLER APPROACH❌ Unclear requirements → ASK FOR CLARIFICATION
🎉 Goal: Build KeyHay with MINIMAL backend resources, MAXIMUM frontend performance!
AI Assistant: Tư vấn trước, implement sau.Version - based caching cho optimal balance! 🚀

# 🎮 KeyHay

   > Nền tảng thương mại điện tử bán tài khoản game, nạp tiền game, và skin CS2.

---

## 🚀 Quick Start

### Backend(NestJS - Port 3001)
   ```bash
cd Backend
cp .env.example .env          # Configure environment
npm install
npx prisma migrate dev        # Run migrations
npx prisma db seed            # Seed sample data
npm run start:dev             # Start dev server
```

### Frontend(Next.js 14 - Port 3000)
   ```bash
cd Frontend
cp .env.example .env.local    # Configure environment
npm install
npm run dev                   # Start dev server
```

---

## 📁 Project Structure

   ```
KeyHay/
├── Backend/                  # NestJS API
│   ├── src/
│   │   ├── modules/          # Feature modules (auth, orders, products...)
│   │   ├── common/           # Guards, decorators, filters
│   │   └── jobs/             # BullMQ queues
│   └── prisma/               # Database schema & migrations
│
├── Frontend/                 # Next.js 14 App Router
│   └── src/
│       ├── app/[locale]/     # Pages (i18n routing)
│       │   ├── (main)/       # Customer pages
│       │   └── (admin)/      # Admin panel
│       ├── components/       # React components
│       ├── lib/api/          # API functions
│       ├── stores/           # Zustand stores
│       └── types/            # TypeScript interfaces
│
└── specs/                    # 📚 DOCUMENTATION (READ FIRST!)
    ├── 01_Tech_Stack_Rules.md
    ├── 02_Database_Schema.md
    ├── 03_API_Contract.md
    ├── 04_Frontend_Architecture.md
    ├── 05_Business_Logic_Flows.md
    └── 06_Cursor_Rules.md
```

---

## 🔑 Key URLs

   | URL | Description |
| -----| -------------|
| http://localhost:3000 | Frontend (Customer) |
| http://localhost:3000/vi/admin | Admin Panel |
| http://localhost:3001/api/v1 | Backend API |
| http://localhost:5555 | Prisma Studio (DB viewer) |

### Test Accounts
   ```
Admin:    admin@KeyHay.com / Admin@123
Customer: user1@test.com / Admin@123
```

---

## 🤖 For AI Agents

### Before Starting Work:
1. ** READ ** `specs/` folder - Source of truth for architecture
2. ** CHECK ** `remaining_work_report.md` - Pending tasks list
3. ** FOLLOW ** patterns in `specs/06_Cursor_Rules.md`

### During Development:
1. Always test changes with browser
2. Update TypeScript interfaces in `types/index.ts`
3. Don't use `: any` - define proper types
4. Remove console.log before committing

### After Changes:
1. Update specs if you add new API endpoints
2. Test both frontend and backend
3. Document breaking changes

### Common Workflows:
See `.agent/workflows/` for step - by - step guides:
   - `test-changes.md` - How to verify changes
      - `add-admin-feature.md` - Adding admin functionality
         - `fix-api-endpoint.md` - Debugging API issues

---

## 🎯 Core Rules

1. ** NEVER IMPLEMENT WITHOUT PERMISSION **
   - ❌ KHÔNG BAO GIỜ implement code nếu chưa được user cho phép
      - ✅ CHỈ tư vấn, giải thích, và chờ user nói "OK implement đi"

2. ** MINIMIZE BACKEND RESOURCES **
   - ✅ Ít database queries nhất có thể
      - ✅ Cache everything(IndexedDB, localStorage)
         - ✅ Pagination, lazy loading

3. ** OPTIMIZE FRONTEND FOR SEO & PERFORMANCE **
   - ✅ Server - Side Rendering(SSR) cho SEO
      - ✅ Image optimization(next / image)
         - ✅ Fast loading times(<3s)

---

## 📊 Tech Stack

   | Layer | Technology |
| -------| ------------|
| Frontend | Next.js 14, React 18, TailwindCSS, Shadcn UI |
| Backend | NestJS 10, Prisma ORM, PostgreSQL |
| Auth | JWT(httpOnly cookies) |
| Cache | IndexedDB(frontend), Redis(backend) |
| Queue | BullMQ(installed, currently disabled - using direct delivery) |
| i18n | next - intl(vi / en) |

   ---

## 🔧 Useful Commands

   ```bash
# Database
npx prisma studio              # Open DB viewer
npx prisma migrate reset       # Reset & reseed DB
npx prisma generate            # Regenerate client

# Testing
npm run test                   # Run unit tests
npm run test:e2e               # Run E2E tests

# Build
npm run build                  # Production build
npm run start                  # Start production
```

---

* Last updated: 2026-02-01 *
