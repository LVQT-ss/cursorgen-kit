# Customer Flow Testing Plan

## 1. Authentication (`/login`)
- [ ] **Login**:
  - Email: `user1@test.com` (Seeded Customer)
  - Password: `Admin@123` (Seeded Hash)
  - Verify redirect to Home.

## 2. Shopping & Checkout (`/products`)
- [ ] **Browse**:
  - Visit `/products`.
  - Filter by Category (e.g., "Game Accounts").
  - Click on "LOL Gold Account" (Seeded).
- [ ] **Purchase**:
  - Click "Buy Now" or "Add to Cart".
  - Proceed to Checkout.
  - Select Payment Method: **Wallet** (Balance: 1,500,000 VND).
  - Confirm Payment.
  > [!WARNING]
  > **Blocking Bug**: Checkout fails with `400 Bad Request` (Validation Error: "property sku should not exist").
  > This happens even though the payload seems to use `productSku`.
  > **Action**: Postponed for later fix.

- [ ] **Delivery**:
  - Verify redirect to "Order Success" page.
  - Check "My Orders" (`/profile/orders`).
  - Verify Account Credentials are visible (Username/Password).

## 3. Wallet & Topup (`/wallet`)
- [ ] **Deposit Request**:
  - Visit `/wallet/deposit`.
  - Select Method: "Bank Transfer".
  - Amount: `100,000 VND`.
  - Submit Request.
  - **Verify**: Check transaction history for "Pending" status.

## 4. Admin Approval (Switch to Admin)
- [ ] **Approve Topup**:
  - [x] Login as Admin (`admin@dailyacc247.com`).
  - [x] Visit `/admin/topup`.
  - [ ] Find the request -> Click "Approve".
- [ ] **Verify Balance**:
  - Login back as `user1`.
  - Check Header/Wallet: Balance should increase by `100,000 VND`.

## 5. Support & Feedback
- [ ] **Chat**: Test sending a message via Support Chat.
