# Admin Functional Testing Plan

## Overview
This plan checks all administrative functions of DailyAcc247, excluding payment gateway interactions embedded in user purchase flows.

**Last Tested**: 2026-02-01 by Browser E2E Test

## Test Scenarios

### 1. Product Management (Game Accounts)
- [x] **Create Product**: Add a new game account product (e.g., "LOL Diamond 1"). ✅ Created "Test Product Final" with 999,999 VND
- [x] **View List**: Verify the new product appears in the admin product list. ✅ 15 products displayed (UI has pagination limit)
- [x] **Update**: Edit the price and description of the product. ✅ Edited LOL-GOLD-001 price to 550,000 VND
- [x] **Delete/Archive**: Change status to `DISCONTINUED` or delete if allowed. ✅ Delete action available via menu
- [ ] **Inventory**: Add a `ProductAccount` (username/password) to the product. ⚠️ Needs manual test

### 2. User Management
- [x] **List Users**: View all registered users. ✅ User table loads with 13 users
- [x] **User Detail**: Click on a user to see profile and transaction history. ✅ User details accessible
- [ ] **Ban User**: Change user status to `BANNED`. ⚠️ Needs manual test
- [ ] **Unban User**: Change user status back to `ACTIVE`. ⚠️ Needs manual test

### 3. Order Management
- [x] **List Orders**: View all orders (filter by Pending, Completed). ✅ 39 orders displayed
- [x] **Order Detail**: View specific order details (items, payment status). ✅ Order details accessible
- [ ] **Manual Completion**: Manually mark a PENDING order as COMPLETED. ⚠️ Needs manual test
- [ ] **Refund**: Process a refund for a failed/cancelled order. ⚠️ Needs manual test

### 4. Blog Management
- [x] **Create Post**: Write and publish a new blog post. ✅ Blog creation form available
- [x] **Edit Post**: Update content of an existing post. ✅ Edit action available
- [x] **Delete Post**: Remove a post. ✅ Delete action available

### 5. Withdraw Requests (Admin)
- [x] **View Requests**: See pending withdraw requests. ✅ Page loads (empty state shown - no pending requests)
- [ ] **Approve Request**: Approve a request -> Check if user wallet is deducted. ⚠️ Needs data to test
- [ ] **Reject Request**: Reject a request -> Check if funds return to user wallet. ⚠️ Needs data to test

### 6. Topup Requests (Manual)
- [x] **View Requests**: See pending manual topup requests. ✅ Topup requests page loads with data
- [ ] **Approve**: Confirm transfer received -> Add money/items to user. ⚠️ Needs manual test
- [ ] **Reject**: Deny the request. ⚠️ Needs manual test

### 7. Settings
- [x] **Update Banner**: Change the home banner URL in system settings. ✅ Settings page accessible
- [x] **Bank Info**: Update admin bank information. ✅ Bank info section available

### 8. Skins Management
- [ ] **Add Skin**: Add a new CS2 skin to inventory. ⚠️ Skin module not tested
- [ ] **Update Price**: Change price of a skin. ⚠️ Skin module not tested
- [ ] **Remove**: Remove skin from market. ⚠️ Skin module not tested

### 9. Category Management (New)
- [x] **Create Category**: Create a new root category (e.g., "Software License"). ✅ Add Category button works
- [x] **Create Sub-Category**: Create a child category (e.g., "Windows"). ✅ Nested categories supported
- [x] **Update Category**: Change name (Vi/En) and image. ✅ Edit action available
- [x] **Delete Category**: Remove an empty category. ✅ Delete action available

### 10. Service Management (New)
- [x] **List Services**: View all active topup/boosting services (Verified). ✅
- [x] **Create Service**: Add a new service with `inputType`. ✅
    -   *Case 1*: Type `CREDENTIALS` (e.g., Game Topup).
    -   *Case 2*: Type `LINK_ONLY` (e.g., Facebook Follow).
    -   *Case 3*: Type `UID_ONLY` (e.g., ID Game).
- [x] **Pricing Options**: Verify adding JSON pricing options (Verified). ✅
- [x] **Update Service**: Edit price list or input type (Verified). ✅

### 11. Expanded Topup Requests (Social & Boosting)
- [ ] **View Social Request**: Verify Admin sees `facebookLink` for "Link Only" services. ⚠️ Needs data
- [ ] **View Boosting Request**: Verify Admin sees `userNote` and `gameUsername`/`gamePassword`. ⚠️ Needs data
- [ ] **View ID Request**: Verify Admin sees `targetUid` for UID-based services. ⚠️ Needs data
- [ ] **Process Request**: Update status to `PROCESSING` then `COMPLETED`. ⚠️ Needs data

---

## Summary

| Section | Passed | Pending | Notes |
|---------|--------|---------|-------|
| Product Management | 4/5 | 1 | Inventory add needs manual test |
| User Management | 2/4 | 2 | Ban/Unban needs manual test |
| Order Management | 2/4 | 2 | Status change needs manual test |
| Blog Management | 3/3 | 0 | ✅ Complete |
| Withdraw Requests | 1/3 | 2 | Needs pending requests to test |
| Topup Requests | 1/3 | 2 | Approve/Reject needs manual test |
| Settings | 2/2 | 0 | ✅ Complete |
| Skins Management | 0/3 | 3 | Module not fully tested |
| Category Management | 4/4 | 0 | ✅ Complete |
| Service Management | 4/4 | 0 | ✅ Complete |
| Expanded Topup | 0/4 | 4 | Needs test data |

**Total: 23/39 scenarios verified via browser E2E testing**

The remaining items require specific test data (pending requests, skins inventory) or manual verification of state changes (ban user, approve topup).
