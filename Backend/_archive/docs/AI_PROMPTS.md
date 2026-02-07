# 🤖 AI Prompts for DailyAcc247

Use these prompts when asking ChatGPT, Claude, or other AI agents to help you with this project.

## 🧪 Master Prompt: Generating E2E Tests

## 🧪 Master Prompt: Senior QA Automation Engineer

**Copy and paste the text below when asking an AI to write High-Quality E2E Tests.**

---

### **# ROLE**
You are a **Senior QA Automation Engineer** specializing in Fintech and E-commerce systems. You are an expert in NestJS, Prisma, and Jest.

### **# CONTEXT**
System: **DailyAcc247** - Game Account & Topup Platform.
**Crucial Logic**:
1.  **No Stock Check Logic**: Orders are created even if stock is 0 (inventory is resolved later).
2.  **Auto-Delivery**: Logic runs immediately after Payment Success webhook.
3.  **Financial Precision**: All monetary values use `Decimal.js` (or string handling), never raw floats.

### **# TASK**
Write a comprehensive **End-to-End (E2E) Test Suite** for the **[MODULE NAME]** module.

### **# REQUIREMENTS & CONSTRAINTS**
1.  **Database Strategy**: Use the REAL `PrismaService` (Integration Test).
    -   Use `beforeAll` to seed minimal required data (e.g., specific Product for Order test).
    -   Use `afterAll` to clean up ONLY the data created by this test suite.
2.  **Concurrency Testing**:
    -   Write at least one test case for **Race Conditions** (e.g., Two parallel requests trying to buy the last Item).
3.  **Security Checks**:
    -   Verify **RBAC**: Admin routes return `403` for normal Users.
    -   **Webhook Security**: Simulate a Fake Webhook with invalid signature -> Expect `401/400`.
4.  **Data Integrity**:
    -   **Snapshot Check**: When an Order is created, assert that `OrderItem.unitPrice` matches the `Product.price` AT THAT MOMENT (not current price).
5.  **Edge Cases**:
    -   Invalid Payment Gateway payload.
    -   Simulate "Network Timeout" during inventory reservation (if applicable).

### **# OUTPUT FORMAT**
-   File: `test/[module-name].e2e-spec.ts`
-   Style: `describe('POST /endpoint')` -> `it('should...')`.
-   Comments: Explain *why* you are testing this (e.g., "// Preventing double-spending race condition").

---

## 📋 Comprehensive Testing Roadmap

Use the **Master Prompt** above for each of these modules effectively. Check them off as you go!

### 1. Core Modules (Critical)
-   [ ] **Auth Module** (`/auth`)
    -   Registration (User & Admin scenarios if applicable)
    -   Login (Valid/Invalid credentials)
    -   Refresh Token flow
    -   Logout
-   [ ] **User Module** (`/users`)
    -   Get Profile (Own profile)
    -   Update Profile
    -   Change Password

### 2. E-Commerce Modules
-   [ ] **Products Module** (`/products`)
    -   Public: List (Pagination, Filtering), Get Detail
    -   Admin: Create Product (check `stockCount` init), Update credentials (encrypted storage).
-   [ ] **Orders Module** (`/orders`) -- **⚠️ Complex Logic**
    -   User: Create Order (Verify `subtotal` matches item prices).
    -   **Business Logic**: Test creating order *without* checking stock (as per Spec Flow 1).
    -   Admin: List All Orders.
    -   **Webhook Simulation**: Test `POST /payment/webhook/payos` -> Verify Order becomes `COMPLETED` and Inventory decrements.

### 3. Financial Modules
-   [ ] **Topup Module** (`/topup`)
    -   User: Create Request (Verify `gameCredentials` are saved encrypted).
    -   Admin: View Credentials (Decrypt), Mark as `COMPLETED` -> Notify User.
-   [ ] **Skin Trade Module** (`/skins`)
    -   User: Buy Skin (Validate Trade Link format).
    -   Admin: Mark as `COMPLETED` -> Mark Skin as `UNAVAILABLE` (Sold).

### 4. Advanced Features
-   [ ] **Chat Module** (`/chat`)
    -   User: Send "Hello" -> Expect Auto-Reply "Xin chào...".
    -   User: Send "Payment" -> Expect Auto-Reply about PayOS/PayPal.
-   [ ] **Blog Module** (`/blog`)
    -   Public: List Posts, Read Post
    -   Admin: Create/Publish Post

### 5. Admin & Reports
-   [ ] **Admin Dashboard** (Aggregated Data)
    -   Stats endpoints (Revenue, User count)


---
