# Admin Functional Testing Plan

## Overview
This plan checks all administrative functions of DailyAcc247, excluding payment gateway interactions embedded in user purchase flows.

## Test Scenarios

### 1. Product Management (Game Accounts)
- [ ] **Create Product**: Add a new game account product (e.g., "LOL Diamond 1").
- [ ] **View List**: Verify the new product appears in the admin product list.
- [ ] **Update**: Edit the price and description of the product.
- [ ] **Delete/Archive**: Change status to `DISCONTINUED` or delete if allowed.
- [ ] **Inventory**: Add a `ProductAccount` (username/password) to the product.

### 2. User Management
- [ ] **List Users**: View all registered users.
- [ ] **User Detail**: Click on a user to see profile and transaction history.
- [ ] **Ban User**: Change user status to `BANNED`.
- [ ] **Unban User**: Change user status back to `ACTIVE`.

### 3. Order Management
- [ ] **List Orders**: View all orders (filter by Pending, Completed).
- [ ] **Order Detail**: View specific order details (items, payment status).
- [ ] **Manual Completion**: Manually mark a PENDING order as COMPLETED (if applicable for testing).
- [ ] **Refund**: Process a refund for a failed/cancelled order.

### 4. Blog Management
- [ ] **Create Post**: Write and publish a new blog post.
- [ ] **Edit Post**: Update content of an existing post.
- [ ] **Delete Post**: Remove a post.

### 5. Withdraw Requests (Admin)
- [ ] **View Requests**: See pending withdraw requests.
- [ ] **Approve Request**: Approve a request -> Check if user wallet is deducted (or status updated).
- [ ] **Reject Request**: Reject a request -> Check if funds return to user wallet.

### 6. Topup Requests (Manual)
- [ ] **View Requests**: See pending manual topup requests.
- [ ] **Approve**: Confirm transfer received -> Add money/items to user.
- [ ] **Reject**: Deny the request.

### 7. Settings
- [ ] **Update Banner**: Change the home banner URL in system settings.
- [ ] **Bank Info**: Update admin bank information.

### 8. Skins Management
- [ ] **Add Skin**: Add a new CS2 skin to inventory.
- [ ] **Update Price**: Change price of a skin.
- [ ] **Remove**: Remove skin from market.

### 9. Category Management (New)
- [ ] **Create Category**: Create a new root category (e.g., "Software License").
- [ ] **Create Sub-Category**: Create a child category (e.g., "Windows" inside "Software License").
- [ ] **Update Category**: Change name (Vi/En) and image.
- [ ] **Delete Category**: Remove an empty category. Note: Verify behavior if category is not empty.

### 10. Service Management (New)
- [x] **List Services**: View all active topup/boosting services (Verified).
- [x] **Create Service**: Add a new service with `inputType`.
    -   *Case 1*: Type `CREDENTIALS` (e.g., Game Topup).
    -   *Case 2*: Type `LINK_ONLY` (e.g., Facebook Follow).
    -   *Case 3*: Type `UID_ONLY` (e.g., ID Game).
- [x] **Pricing Options**: Verify adding JSON pricing options (Verified).
- [x] **Update Service**: Edit price list or input type (Verified).

### 11. Expanded Topup Requests (Social & Boosting)
- [ ] **View Social Request**: Verify Admin sees `facebookLink` for "Link Only" services.
- [ ] **View Boosting Request**: Verify Admin sees `userNote` (Rank info) and `gameUsername`/`gamePassword`.
- [ ] **View ID Request**: Verify Admin sees `targetUid` for UID-based services.
- [ ] **Process Request**: Update status to `PROCESSING` then `COMPLETED` for these new types.
