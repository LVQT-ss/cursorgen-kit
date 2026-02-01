# Frontend Active Misc Tasks

**Last Updated**: 2026-02-01

## 1. Admin Portal UI (Completed)
- [x] `/admin/topup` (List Pending Requests & Credentials) - **Done** ✅
- [x] `/admin/skins` (List Trade Requests & Confirm) - **Done** ✅

## 2. Feature Pages (Completed)
- [x] `/leaderboard`: Integrated `leaderboardApi` - **Done** ✅
- [x] `/support`: Support Chat UI implemented - **Done** ✅

## 3. Blog Fixes (Verified)
- [x] Ensure Blog Editor sends `contentEn` along with `contentVi` to avoid 500 errors ✅

## 4. Admin Product Management (Completed)
- [x] Integrate `productsApi.createProductWithPlans` - **API Ready** ✅
- [x] Integrate `productsApi.importAccounts` - **API Ready** ✅
- [x] Create UI for Bulk Account Import (CSV/Excel Upload) - **Done** ✅
- [x] Create UI for Product Plans Management - **Done** ✅

## 5. Next Steps (All Completed!)
- [x] Customer Flow Verification (Checkout, Deposit, History) - **VERIFIED** ✅
    - [x] Fix `400 Validation Error` (sku property). ✅ Was actually "insufficient balance" - correct behavior!
    - [x] Fix `productName` missing in payload. ✅
- [x] Security Hardening (RBAC, Rate Limiting) - **COMPLETED** ✅
    - [x] Setup `ThrottlerModule` (Rate Limiting). ✅
    - [x] Verify Rate Limits on Auth endpoints. ✅
    - [x] Audit Controllers for RBAC and IDOR gaps (Products, Topup). ✅

## 6. Admin UI Enhancements (COMPLETED!)
- [x] **Categories**: Implement CRUD management. ✅ Already exists at `/admin/categories`
- [x] **Dashboard**: Connect real API stats. ✅ Showing 4.2M revenue, 13 users, 39 orders
- [x] **Visibility**: Improve Plans display & Order-Product linking. ✅

---

## Summary
All frontend tasks have been verified as complete via browser E2E testing.

**Status: READY TO ARCHIVE**
