# RBAC Implementation (Role-Based Access Control)

## Status: ✅ COMPLETED
**Date**: 2026-02-03

## Summary
Implemented a granular Role-Based Access Control system to differentiate between `SuperAdmin` (Full Access) and `Admin` (Permission-based Access).

---

## Database Changes

### User Model
- Added `permissions` field (`String[]`) to store specific access rights for Admins.
- `SuperAdmin` role implicitly has all permissions.

```prisma
model User {
  // ... existing fields
  role        UserRole  @default(Customer) // SUPER_ADMIN, ADMIN, USER
  permissions String[]  // e.g. ["orders", "products"]
}
```

## APIs Implemented

### User Management Endpoints

| Method | Endpoint | Description | Guard |
|--------|----------|-------------|-------|
| PATCH | `/api/v1/users/admin/:id/permissions` | Update an admin's permissions | `Roles(SUPER_ADMIN)` |
| PATCH | `/api/v1/users/admin/:id/status` | Update user status (Active/Ban) | `Roles(SUPER_ADMIN)` |

---

## Core Components

### PermissionsGuard
- Located at: `src/common/guards/permissions.guard.ts`
- Logic:
  - If user is `SUPER_ADMIN` -> Allow.
  - If user is `ADMIN` -> Check if `user.permissions` includes the required permission key.
  - If user is `CUSTOMER` -> Deny (unless public).

### Database Seeding (`prisma/seed.ts`)
- **Super Admin**: `admin@dailyacc247.com` (Role: SUPER_ADMIN)
- **Regular Admin**: `mod@dailyacc247.com` (Role: ADMIN, Permissions: [])
- Added reference alias (`const admin = superAdmin`) to resolve legacy variable naming issues.

---

## Files Added/Modified

### Modified Files
- `prisma/schema.prisma`: Added `permissions` field.
- `prisma/seed.ts`: Updated seed logic for new roles.
- `src/modules/users/users.controller.ts`: Added permission update endpoint.
- `src/modules/users/users.service.ts`: Added `updatePermissions` logic.

### New Files
- `src/common/guards/permissions.guard.ts`: The main guard logic.
