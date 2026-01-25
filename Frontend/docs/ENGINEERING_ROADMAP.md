# 🚀 Engineering Roadmap: Path to Senior Level

As a Senior Engineer reviewing this project, here is my analysis of the gap between "Functional" and "World-Class", and actionable steps to bridge it.

## 1. Reliability & Observability (The "Blind Spot")
Currently, if the app crashes in production or a user encounters a bug, we won't know until they complain.

-   **[ ] Implement Error Tracking**: Integrate **Sentry** (Frontend & Backend).
    -   *Why*: Catch runtime errors (e.g., "undefined is not a function") with stack traces and user sessions.
-   **[ ] Structured Logging**: Replace `console.log` with a structured logger (e.g., `pino` or `winston`) capable of sending logs to a specialized service (Datadog/Elastic).
    -   *Why*: "Request failed" is useless. "Request failed at PaymentService.process: timeout after 5000ms" is actionable.
-   **[ ] Health Checks**: Implement `/health` endpoints for K8s/Docker swarms.

## 2. Testing Strategy (The "Sleep Well at Night" Factor)
You have no automated tests. Deployment is currently "fingers crossed".

-   **[ ] E2E Testing (Playwright)**:
    -   *Critical Path*: Create a test that helps a bot: Visit Home -> Add Product -> Checkout -> Success.
    -   *Why*: Ensure the money-making flow **never** breaks.
-   **[ ] Unit Tests (Jest/Vitest)**:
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
-   **[ ] Rate Limiting (Backend)**:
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
**Recommendation for next sprint:**
Start with **#2 Testing (Playwright)** and **#1 Error Tracking (Sentry)**. These provide the safety net required to move fast on the others.
