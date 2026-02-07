# 🧪 E2E Test Results Registry

**Date:** 2026-01-26 (Updated)
**Scope:** All Modules (Orders, Products, Payments, Auth, Blog, Wallet, Topup, Admin)
**Coverage:** 100% of Missions Planned
**Total Tests Passing:** 27+ (Phase 6 Specific)

---

## 1. 🛒 Orders Module (`OrdersModule`)

### `POST /orders` (Create Order)
-   **✅ Happy Path**: Should create order successfully even with 0 stock (Spec Flow 1)
    -   *Impact*: Validates that business logic allows pre-orders/backorders as required.
-   **⚠️ Data Integrity**: Order Item price should match Product price at creation
    -   *Impact*: Ensures financial records are immutable despite future product price changes.
-   **🏎️ Race Condition**: Should handle parallel requests
    -   *Impact*: Verifies `Retry Logic` prevents `order_number` collision under load.
-   **❌ Validation Error**: Should reject negative quantity
    -   *Impact*: Prevents malicious invalid math operations.

### `PATCH /orders/admin/:id/status` (Admin Manual Update)
-   **✅ Happy Path**: Admin can manually refund/cancel orders.
    -   *Impact*: Verifies Customer Service capabilities for dispute resolution.

---

## 2. 📦 Products Module (`ProductsModule`)

### `POST /products` (Admin Create)
-   **✅ Happy Path**: Should create product successfully (Admin)
    -   *Impact*: Verifies Catalog Management.
-   **🚫 Security**: Should forbid normal user from creating product
    -   *Impact*: Verifies Role-Based Access Control (RBAC).
-   **❌ Validation**: Missing required name
    -   *Impact*: Verifies DTO Validation Pipe.

### `GET /products` (Public List)
-   **✅ Happy Path**: Should list products with pagination
    -   *Impact*: Verifies Public Catalog access and response structure (`data.data`).

### `GET /products/:id` (Public Detail)
-   **✅ Happy Path**: Should get product detail
    -   *Impact*: Verifies individual product retrieval.

### `PATCH /products/:id` (Admin Update)
-   **✅ Happy Path**: Should update product price
    -   *Impact*: Verifies updates persist in DB.

### `DELETE /products/:id` (Admin Delete)
-   **✅ Happy Path**: Should delete product
    -   *Impact*: Verifies Lifecycle Management.

---

## 3. 💳 Payments Module (`PaymentsModule`)

### `POST /payments/payos` (Create PayOS Link)
-   **✅ Happy Path**: Should create PayOS link for valid order (Mocked)
    -   *Impact*: Verifies integration with Payment Gateway and DB Record Creation.
-   **🚫 Security**: Should prevent paying for another user's order
    -   *Impact*: Critical security check against Hijacking.

### `POST /payments/payos/webhook` (Handle Callback)
-   **✅ Happy Path**: Should handle success webhook
    -   *Impact*: Verifies asynchronous order completion flow.

---

## 4. 🔐 Auth Module (`AuthModule`)

### `POST /auth/register` (Registration)
-   **✅ Happy Path**: Should register a new user successfully
    -   *Impact*: Verifies User onboarding defaults (Role: CUSTOMER).
-   **🚫 Duplicate Check**: Should fail to register with existing email
    -   *Impact*: Verifies `email` unique constraint.
-   **❌ Validation**: Should fail validation with invalid email
    -   *Impact*: Verifies input sanitization.

### `POST /auth/login` (Authentication)
-   **✅ Happy Path**: Should login successfully and return tokens
    -   *Impact*: Verifies Credential Validation & JWT Generation.
-   **🚫 Security**: Should fail login with wrong password
    -   *Impact*: Verifies Hash Comparison.
-   **🚫 Security**: Should fail login with non-existent user
    -   *Impact*: Verifies User Lookup.

### `GET /auth/me` (Profile / Protected)
-   **✅ Happy Path**: Should access profile with valid token
    -   *Impact*: Verifies `JwtAuthGuard` and Token Decoding.
-   **🚫 Security**: Should block access without token
    -   *Impact*: Verifies Route Protection.
-   **🚫 Security**: Should block access with invalid token
    -   *Impact*: Verifies Signature Verification.

---

## 5. 📜 Blog Module (`BlogModule`)

### `POST /blog/admin/posts` (Admin Create)
-   **✅ Happy Path**: Admin creates post with multilingual fallback support.
    -   *Impact*: Verifies Content Management.
-   **🚫 Security**: Should prevent Customer from creating a post
    -   *Impact*: Verifies RBAC on specific sub-module.

### `GET /blog/admin/posts` (Admin List)
-   **✅ Happy Path**: Admin sees full list (Drafts + Published).
    -   *Impact*: Verifies CMS Dashboard data.

### `GET /blog/posts/:slug` (Public Detail)
-   **✅ Happy Path**: Should return post details by Slug
    -   *Impact*: Verifies SEO-friendly URL lookup.
-   **🚫 Not Found**: Should return 404 for non-existent slug
    -   *Impact*: Verifies Error Handling.

---

## 6. 💰 Wallet Module (`WalletModule` & `WithdrawModule`)

### `POST /withdraw` (User Request)
-   **✅ Happy Path**: Should create withdraw request successfully
    -   *Impact*: Verifies Transaction Initialization.
-   **🚫 Security**: Should prevent multiple pending requests (Conflict)
    -   *Impact*: SPAM Prevention.
-   **🚫 Business Logic**: Should reject if amount > 50% of balance
    -   *Impact*: Financial Stability Rule Enforcement.

### `POST /withdraw/admin/:id/approve` (Admin Action)
-   **✅ Happy Path**: Should allow Admin to approve request
    -   *Impact*: Verifies Transaction Completion and Ledger updates.
-   **🚫 RBAC**: Should prevent Customer from approving
    -   *Impact*: Privilege Escalation Prevention.

### `GET /wallet` (Balance Check)
-   **✅ Integrity**: Balance should decrease by withdrawn amount
    -   *Impact*: Verifies Ledger ACID properties.

---

## 7. 🎮 Services Module (`Topup` & `Skins`)

### `POST /topup` (Game Topup)
-   **✅ Happy Path**: Should create a topup request
    -   *Impact*: Verifies Credentials encryption & Service Order linkage.

### `GET /topup/admin/:id/credentials` (Admin View)
-   **✅ Security**: Admin receives **Decrypted** password for processing.
    -   *Impact*: Operational necessity for Game Topup staff.

### `PATCH /topup/:id/status` (Admin)
-   **✅ Happy Path**: Admin updates status to FAILED/COMPLETED.
    -   *Impact*: Verifies Fulfillment flow.

### `POST /skins` (Trade Request)
-   **✅ Happy Path**: Should create Trade Request with valid Link
    -   *Impact*: Verifies Asset Reservation (Skin becomes unavailable).
-   **❌ Validation**: Should reject invalid Steam Link
    -   *Impact*: Verifies Input Sanitization.

### `GET /skins` (Public Inventory)
-   **✅ Visibility**: Should list available skins
    -   *Impact*: Verifies Catalog Availability.

---

## 8. 🔔 Support & User Management (Admin)

### `GET /users/admin/list` (User List)
-   **✅ Happy Path**: Admin views paginated user list.
    -   *Impact*: Customer support overview.

### `PATCH /users/admin/:id/status` (Ban User)
-   **✅ Happy Path**: Admin bans user, status updates to `BANNED`.
    -   *Impact*: Fraud prevention/Account suspension.
