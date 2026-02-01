# Admin UI Enhancements Mission

> **Objective**: Upgrade the Admin Portal from "Mock/Basic" to "Production-Ready" by adding missing management features and connecting real data.

## 1. Category Management (New Feature)
**Problem**: Currently, there is no UI to manage Categories. They are likely seeded or hardcoded.
**Solution**: Build a full CRUD page for Categories.
- **Page**: `/admin/categories`
- **Features**:
    - [ ] List all categories (Tree view if possible, or Flat list with Parent ID).
    - [ ] **Create/Edit Modal**:
        - Name (VI/EN)
        - Slug (VI/EN - Auto-generate but editable)
        - Image (Upload)
        - Parent Category (Select)
    - [ ] Delete/Deactivate Category.

## 2. Dashboard - Real Data Integration
**Problem**: The Dashboard (`/admin`) shows hardcoded numbers (Total Users, Revenue, etc.).
**Solution**: Connect to Backend Stats API.
- **Tasks**:
    - [ ] Create `dashboard.api.ts` (fetchStats).
    - [ ] Backend: Ensure `GET /admin/stats` exists and returns real counts from DB (Orders, Users, Revenue).
    - [ ] Wire up `DashboardStats` component to use `useQuery`.

## 3. Product & Plans Visibility
**Problem**: 
1. "I only saw the product not yet product plan": Plans (Variants) are hidden inside a modal/menu.
2. "Product name is not show up": Likely in Order List or Product List, the name is missing or undefined.
**Solution**:
- **Product List**:
    - [ ] Add a column or visual indicator showing "Number of Plans" or "Has Variants".
    - [ ] Consider an optional "Expand Row" to see Plans inline.
- **Order List**:
    - [ ] Fix `productName` display. Ensure strictly that if `productName` is null in DB (old data), it falls back gracefully or shows "Unknown Product".
    - [ ] Verify `Order` entity mapping in `orders.api.ts`.
- **Active Orders Visibility**:
    - [ ] "Did not know which product is having the order": Add a "Pending Orders" count to the Product List row? Or highlight Products that have "Reserved" accounts?

## 4. UI/UX Polish
- [ ] **Product Name Issues**: Audit all Admin tables (Orders, Products) to ensure `nameVi` / `nameEn` are correctly resolved to the current locale.

## 5. Service Expansion Support (New Priority)
**Objective**: Support new service types (Social, Boosting, AI) in Admin Portal.
**Tasks**:
- [x] **Topup Request Admin**:
    - [x] Update `TopupAdminTable` to show `facebookLink`, `userNote`, `targetUid`.
    - [x] Add "Service Type" column/badge (e.g., Social, Boosting).
    - [x] Enhance Action Dialog to show full details for `CREDENTIALS` (User/Pass).
- [x] **Service Management** (Completed):
    - [x] Create `/admin/services` for managing `GameTopupService`.
    - [x] Support editing `inputType` and `pricingOptions` (JSON) via UI.
    - [x] Implemented Create/Update/Delete endpoints in Backend.
    - [x] Added admin API client.
