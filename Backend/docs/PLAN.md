# PLAN IMPLEMENTATION BACKEND - DAILYACC247

**Tổng quan:**
- **Tổng thời gian:** ~15-20 ngày (full-time)
- **Công nghệ chính:** NestJS + Prisma + PostgreSQL + Redis
- **Ưu tiên:** Critical → High → Medium → Low

---

## 📅 PHASE 1: FOUNDATION (3-4 ngày)

### Ngày 1-2: Project Setup & Core Infrastructure
- [x] **1. Project Structure** ⏱️ 30min
    - NestJS CLI setup
    - Folder structure theo docs
    - package.json, tsconfig, docker setup
- [x] **2. Configuration & Environment** ⏱️ 1h
    - Zod validation cho env vars
    - Config module với all services (PayOS, PayPal, Redis, etc.)
    - .env.example setup
- [x] **3. Database Schema** ⏱️ 2h
    - Prisma setup với PostgreSQL
    - Full schema.prisma (25+ models)
    - Generate client & migrations

### Ngày 3-4: Common Utilities & Auth
- [x] **4. Common Module** ⏱️ 3h
    - AES-256 crypto service
    - JWT guards & strategies
    - Response interceptors & pipes
    - Base DTOs & decorators
- [x] **5. Authentication Module** ⏱️ 4h
    - Register/Login/Logout
    - JWT access + refresh tokens
    - Password hashing (bcrypt)
    - User roles (Customer, Staff, Admin)

---

## 📅 PHASE 2: CORE BUSINESS (5-7 ngày)

### Ngày 5-6: Data Management
- [x] **6. Categories Module** ⏱️ 2h
    - CRUD operations
    - Tree structure (parent/children)
    - Hierarchical queries
- [x] **7. Products Module** ⏱️ 5h
    - Product CRUD với variants/plans
    - Account inventory management
    - Bulk import accounts (encrypted)
    - Stock count updates

### Ngày 7-9: Order & Payment System
- [x] **8. Orders Module** ⏱️ 4h
    - Create order (không check stock)
    - Order items & history
    - Order status management
- [x] **9. Payments Module** ⏱️ 6h
    - PayOS integration (signature, webhooks)
    - PayPal integration (anti-dispute)
    - Payment status tracking
    - Webhook security
- [x] **10. Auto-Delivery System** ⏱️ 4h
    - Cron jobs (BullMQ)
    - FIFO delivery logic
    - 7-day timeout + wallet refund
    - Delivery notifications

---

## 📅 PHASE 3: SPECIALIZED SERVICES (4-5 ngày)

### Ngày 10-11: User Finance
- [x] **11. Wallet System** ⏱️ 3h
    - Balance tracking
    - Transaction history
    - Deposit/Purchase/Refund types
- [x] **12. Withdrawal System** ⏱️ 3h
    - 50% balance limit
    - Bank info validation
    - Admin approval workflow

### Ngày 12-14: Gaming Services
- [x] **13. Game Topup** ⏱️ 5h
    - [x] Backend: Create Request & Status Management
    - [ ] Admin Portal: List Pending Requests & Process
    - [ ] Admin Portal: View Decrypted Credentials (Secured)
- [x] **14. CS2 Skins** ⏱️ 3h
    - [x] Backend: Steam Trade Link Validation
    - [x] Backend: Inventory & Trade Request Logic
    - [ ] Admin Portal: Confirm Trade Completion

---

## 📅 PHASE 4: SUPPORTING FEATURES (3-4 ngày)

### Ngày 15-16: User Experience
- [ ] **15. Chat System** ⏱️ 4h
    - WebSocket integration
    - Auto-reply scripts
    - Conversation management
- [ ] **16. Notifications** ⏱️ 3h
    - Email service (Resend/SMTP)
    - Push notifications
    - In-app notifications

### Ngày 17-18: Content & Admin
- [ ] **17. Blog System** ⏱️ 4h
    - Blog posts & categories
    - SEO optimization
    - Content management
- [ ] **18. Admin Dashboard** ⏱️ 6h
    - Statistics & analytics
    - User/Order management
    - Bulk operations

---

## 📅 PHASE 5: TESTING & DEPLOYMENT (2-3 ngày)

### Ngày 19-20: Quality Assurance
- [ ] **19. Testing Setup** ⏱️ 4h
    - Unit tests cho services
    - E2E tests cho critical flows
    - Test database setup
- [ ] **20. Deployment** ⏱️ 4h
    - Docker configuration
    - CI/CD pipeline
    - Production environment

---

## 📅 PHASE 6: INFRASTRUCTURE & AI UPGRADE (Post-Launch)

### 🚀 High-Performance Infrastructure (Redis)
- [ ] **21. Job Queues (BullMQ)**
    - Replace Cron Jobs with Event-driven Queues
    - Real-time Order Processing (< 1s latency)
    - Robust Email Delivery with Retries
- [ ] **22. Distributed System**
    - Redis-based Rate Limiting (DDoS Protection)
    - Socket.io Redis Adapter (Scale to multiple instances)

### 🧠 AI Inventory Agent (Vector Database)
- [ ] **23. Vector Search Foundation**
    - Install Redis Stack (JSON + Search + Graph)
    - Implement `VectorSyncService`: Sync Products -> Vectors
- [ ] **24. AI Brain**
    - Semantic Search API (RAG): "Tìm acc giá rẻ bắn ngon"
    - Chat Context Memory (Redis Stream)
    - Semantic Caching (Save costs)
