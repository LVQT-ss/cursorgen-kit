# Admin Capabilities Audit

**Status**: ⚠️ **Incomplete** - Critical Management Flows Missing

## 1. Product Management (✅ Ready)
-   **Backend**: `Create`, `Update`, `Delete` endpoints exist.
-   **Frontend**: `products.api.ts` has the methods. UI exists in `(admin)/products`.

## 2. Order Management (⚠️ Partial)
-   **View**: ✅ Admins can list all orders.
-   **Action**: ❌ No API method to `updateStatus` (e.g., mark as "Completed" or "Refunded").
    -   *Risk*: Orders will get stuck in "Processing" forever.

## 3. Topup Requests (❌ Missing)
-   **View**: ❌ No Admin UI to view pending topups.
-   **Action**: ❌ No API to Approve/Reject topups.
    -   *Risk*: Users pay money but never get their game credits.

## 4. Withdrawal Management (❌ Missing)
-   **View**: ❌ No Admin UI.
-   **Action**: ❌ No API to Process withdrawals.
    -   *Risk*: Users cannot cash out their money.

## 5. Blog & Content (❌ Missing)
-   **Manage**: ❌ Blog posts are currently "Read-Only" (Seeded from DB). No Admin UI to write new posts.

---

## 🛑 Critical Action Items
We must implement these **Admin Flows** immediately before going live, or you will not be able to operate the business:
1.  **Topup Approval Interface**: Build a table to see requests -> Click "Approve".
2.  **Order Status Update**: Allow Admins to manually complete/cancel orders.
3.  **Withdrawal Processing**: View lists of bank transfers to make.
