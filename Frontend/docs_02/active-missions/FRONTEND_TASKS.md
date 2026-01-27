# Frontend Active Misc Tasks

## 1. Admin Portal UI (Completed)
- [x] `/admin/topup` (List Pending Requests & Credentials) - **Done**
- [x] `/admin/skins` (List Trade Requests & Confirm) - **Done**

## 2. Feature Pages (Completed)
- [x] `/leaderboard`: Integrated `leaderboardApi` - **Done**
- [x] `/support`: Support Chat UI implemented - **Done**

## 3. Blog Fixes (Verified)
- [x] Ensure Blog Editor sends `contentEn` along with `contentVi` to avoid 500 errors (Verified code: `BlogEditorForm.tsx` supports both tabs).
## 4. Admin Product Management (Completed)
- [x] Integrate `productsApi.createProductWithPlans` - **API Ready**
- [x] Integrate `productsApi.importAccounts` - **API Ready**
- [x] Create UI for Bulk Account Import (CSV/Excel Upload) - **Done**
- [x] Create UI for Product Plans Management - **Done**

## 5. Next Steps
- [ ] Customer Flow Verification (Checkout, Deposit, History) - **READY FOR RETEST**
    - [x] Fix `400 Validation Error` (sku property).
    - [x] Fix `productName` missing in payload.
- [x] Security Hardening (RBAC, Rate Limiting) - **COMPLETED**
    - [x] Setup `ThrottlerModule` (Rate Limiting).
    - [x] Verify Rate Limits on Auth endpoints.
    - [x] Audit Controllers for RBAC and IDOR gaps (Products, Topup).

## 6. Admin UI Enhancements (New - In Progress)
- [ ] **See Mission**: [`ADMIN_ENHANCEMENTS.md`](./ADMIN_ENHANCEMENTS.md)
- [ ] **Categories**: Implement CRUD management.
- [ ] **Dashboard**: Connect real API stats.
- [ ] **Visibility**: Improve Plans display & Order-Product linking.
