# 🚀 Engineering Roadmap: Path to Senior Level

As a Senior Engineer reviewing this project, here is my analysis of the gap between "Functional" and "World-Class", and actionable steps to bridge it.

## 1. Reliability & Observability (The "Blind Spot")
Currently, if the app crashes in production or a user encounters a bug, we won't know until they complain.

-   **[x] Implement Error Tracking**: Integrate **Sentry** (Frontend & Backend).
    -   *Why*: Catch runtime errors (e.g., "undefined is not a function") with stack traces and user sessions.
-   **[x] Structured Logging**: Replace `console.log` with a structured logger (e.g., `pino` or `winston`) capable of sending logs to a specialized service (Datadog/Elastic).
    -   *Why*: "Request failed" is useless. "Request failed at PaymentService.process: timeout after 5000ms" is actionable.
-   **[x] Health Checks**: Implement `/health` endpoints for K8s/Docker swarms.

## 2. Testing Strategy (The "Sleep Well at Night" Factor)
You have no automated tests. Deployment is currently "fingers crossed".

-   **[x] E2E Testing (Playwright)**:
    -   *Critical Path*: Create a test that helps a bot: Visit Home -> Add Product -> Checkout -> Success.
    -   *Why*: Ensure the money-making flow **never** breaks.
-   **[x] Unit Tests (Jest/Vitest)**:
    -   *Target*: `calculateTotal`, `currencyFormatter`, and Backend `Services`.
    -   *Why*: Refactoring code without tests is dangerous.

## 3. Performance & Architecture
Your Caching (ISR + Dexie) is excellent, but we can go further.

-   **[ ] Image Optimization (CDN)**:
    -   Currently using placeholders or local files.
    -   *Action*: Integrate **Cloudinary** or **Cloudflare R2**. Serve images in WebP/AVIF via a global CDN.
-   **[ ] Optimistic UI**:
    -   *Scenario*: When clicking "Add to Cart", the UI should update *instantly*. If the request fails, roll back and show a toast.
    -   *Why*: Makes the app feel "native" and fast (0ms latency perception).
-   **[x] Rate Limiting (Backend)**:
    -   *Risk*: A script could hit your `/topup` endpoint 1000 times/second and drain your resources.
    -   *Action*: Implement `Checkpoints` or `Throttler` (NestJS).

## 4. Security Hardening
-   **[ ] Idempotency Keys**:
    -   *Scenario*: User clicks "Pay" twice on slow internet. Do they get charged twice?
    -   *Solution*: Require a unique header `X-Idempotency-Key` for all payment transactions.
-   **[ ] Content Security Policy (CSP)**:
    -   *Action*: Configure strict headers to prevent XSS attacks (malicious scripts stealing tokens).

## 5. Business Logic & Scalability
-   **[ ] Background Jobs (Queue System)**:
    -   *Current*: Sending emails/Discord notifications inside the HTTP request?
    -   *Problem*: If email fails, the Order request hangs or fails.
    -   *Solution*: Use **BullMQ** (Redis). "Order Created" -> Add to Queue -> Worker processes email/logging/sync.
-   **[ ] Search Engine**:
    -   *Current*: Database `LIKE` query. Slow and dumb.
    -   *Upgrade*: Implement **PostgreSQL Full Text Search** or **MeiliSearch** for typo-tolerance (e.g., searching "valorant" finds "valorant").

## 6. Development Experience (DX)
-   **[ ] Storybook**: Document your UI components (Cards, Buttons, Inputs) in isolation.
    -   *Why*: Helps designers and new devs understand the design system without running the full app.
-   **[ ] CI/CD Pipeline**: 
    -   Automate `npm run lint`, `npm run build`, and `npm run test` on every GitHub Commit.

---

## 📅 Progress Update (2026-01-25)

### ✅ Completed: Phase 1 (Reliability)
We have successfully transformed the backend from a "Black Box" to an Observable System.
-   **Structured Logging**: Replaced `console.log` with `nestjs-pino`. Logs are now JSON-formatted, containing Request IDs, Timestamps, and Context.
-   **Health Checks**: Implemented `/api/v1/health` using `@nestjs/terminus`. It checks:
    -   HTTP Ping (Network)
    -   Heap Memory (Resource usage)
    -   Prisma Database Connection (Connectivity)
-   **Error Tracking**: Sentry SDKs installed for Node.js and Next.js.

### ✅ Completed: Phase 2 (Testing)
We established a "Safety Net" to prevent regression bugs.
-   **Frontend E2E**: Created `tests/e2e/smoke.spec.ts` using **Playwright**.
    -   *What it does*: Launches a headless Chrome browser, visits the site, checks navigation to critical pages (Skins, Topup, Blog) to ensure the site is "alive" and renderable.
-   **Backend Unit Tests**: Created `products.service.spec.ts` using **Jest**.
    -   *What it does*: Mocks the Database and Crypto service to verify that `ProductService.create()` and `findAll()` business logic works correctly in isolation.

### ✅ Completed: Phase 3 (Security/Performance)
-   **Rate Limiting**: Enabled Global `ThrottlerGuard` using `@nestjs/throttler`.

### ✅ Completed: Phase 4 (Data Optimization - Sync Everything)
-   **Global Sync Endpoint**: Implemented `/api/v1/sync/full-dump` to deliver Categories, Products, Skins, Topup Services, and Blog Posts in a single request.
-   **SyncManager (Frontend)**: Implemented logic to fetch and hydrate **IndexedDB** on app launch.
-   **Offline-First Architecture**: Refactored Topup, Skins, and Blog pages to read directly from local DB provided by Dexie.js. Zero API calls for browsing.

### ✅ Completed: Phase 6 (Admin Operations)
-   **Topup Management**: built `/admin/topup` with pending requests table and approval workflow (decrypted credentials view).
-   **Withdraw Management**: built `/admin/withdraw` to payout requests with Approve/Reject/Complete actions.
-   **Blog Editor**: built `/admin/blog` with bilingual (Vi/En) editor, SEO fields, and publishing controls.
