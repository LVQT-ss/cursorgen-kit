# Security Hardening Report

**Status**: COMPLETED
**Date**: 2026-01-27

## 1. Rate Limiting (Anti-Abuse)
We implemented global rate limiting to prevent brute-force attacks and abuse.

- **Configuration**:
  - **Module**: `@nestjs/throttler` (v5)
  - **Storage**: Redis (via `RedisThrottlerStorageService`)
  - **Limit**: 100 requests per minute (Configurable via `.env`).
  - **Fix Applied**: Corrected the TTL calculation in `app.module.ts`. The environment variable `RATE_LIMIT_TTL` (60) was being interpreted as milliseconds by default. We multiplied it by 1000 to correctly set the window to 60 seconds.
- **Verification**:
  - Verified response headers `X-RateLimit-Limit`, `X-RateLimit-Remaining`, and `X-RateLimit-Reset` using `test/verify_rate_limit.ts`.

## 2. Role-Based Access Control (RBAC)
We audited controllers to ensure sensitive Admin endpoints are protected.

- **Fix Applied**: `ProductsController`
  - **Endpoint**: `GET /products/admin/all`
  - **Issue**: Missing security guards allowed public access to admin product lists.
  - **Resolution**: Added `@UseGuards(JwtAuthGuard, RolesGuard)` and `@Roles(UserRole.ADMIN, ...)`.
- **Verification**:
  - Script `test/verify_rbac.ts` confirms that Customers receive `403 Forbidden` and Admins receive `200 OK`.

## 3. IDOR Protection (Insecure Direct Object Reference)
We audited endpoints that access resources by ID to prevent unauthorized access.

- **Fix Applied**: `TopupController` & `TopupService`
  - **Endpoint**: `GET /topup/:id`
  - **Issue**: Users could view any top-up request by guessing the ID.
  - **Resolution**:
    - Updated `TopupController` to pass `req.user.id` (unless Admin).
    - Updated `TopupService.findOne` to enforcing `userId` check in the database query.
- **Result**: Users can now only view their own requests.
