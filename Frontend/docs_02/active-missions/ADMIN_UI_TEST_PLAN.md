# Admin UI Testing Plan

## 1. Authentication & Access
- [ ] **Login Flow**:
  - Visit `/vi/login`
  - Enter Admin credentials (`admin@dailyacc247.com` / `Admin@123`)
  - Verify redirect to `/vi/admin`
- [ ] **Access Control**:
  - Verify Dashboard loads specific Admin components (Sidebar, Stats).

## 2. Dashboard (`/admin`)
- [ ] **Overview Widgets**: Verify "Total Users", "Total Orders", "Revenue" cards display numbers.
- [ ] **Recent Activity**: Check if recent actions/orders are listed.
- [ ] **Sidebar Navigation**: Click all sidebar links (Products, Users, Orders, etc.) to verify routing.

## 3. Product Management (`/admin/products`)
- [ ] **Product List**:
  - Check table rendering (Image, Name, Price, Status).
  - Test Filter/Search input.
- [ ] **Create Create**:
  - Click "Create New" button.
  - Fill minimal form (Name En/Vi, Price, Category).
  - Click Submit -> Verify Success Toast.
  - Verify redirection or list update.
- [ ] **Edit Product**:
  - Click "Edit" icon on a product.
  - Modify Price -> Save -> Verify update.

## 3.1. Advanced Product Features (New)
- [x] **Import Accounts**:
  - Open Product Menu (3 dots) -> Select "Import Accounts".
  - Verify Modal opens with CSV upload instruction.
  - Upload `public/templates/accounts_import_template.csv`.
  - Verify preview table shows data (Username, Password concealed, Extra Info).
  - Click "Start Import".
  - Verify Success Toast & Modal closes.
  - Verify Product Stock increases.
- [x] **Product Plans (Variants)**:
  - Open Product Menu (3 dots) -> Select "Manage Plans (Variants)".
  - Verify Modal opens & lists existing plans (if any).
  - **Add Plan**:
    - Enter Type (e.g., `1_MONTH`), Price (`50000`), Name Vi (`1 Tháng`), Name En (`1 Month`).
    - Click "Create Plan".
    - Verify new plan appears in the list immediately.
  - **Delete Plan**:
    - Click "Trash" icon on a plan.
    - Confirm deletion -> Verify plan removed from list.

## 4. User Management (`/admin/users`)
- [x] **User List**:
  - Check user table columns (Email, Role, Status, Balance).
- [ ] **User Actions**:
  - Click "Ban" button on a test user -> Verify status changes to BANNED.
  - Click "Unban" button -> Verify status changes to ACTIVE.

## 5. Blog Management (`/admin/blog`)
- [x] **Post List**: View list of blog posts.
- [x] **Create Post**:
  - Verify Editor loads (Title, Slug, Content).
  - Enter dummy content -> Publish.
  - Verify post appears in list.

## 6. Order Management (`/admin/orders`)
- [x] **Order List**: View list of orders.
- [x] **Order Detail**: Click an order to view details (Items, Payment Info).

## 7. Settings (`/admin/settings`)
- [x] **Update Config**: Try changing a setting (e.g., Banner URL) and saving.

## 8. Verifications with Seed Data (New)
- [x] **Topup Requests**: Verified `TR-001` appears in list.
- [x] **Withdraw Requests**: Verified `WR-001` appears in list.

---
**Note**: Any UI issues found (e.g., 404s, broken style, API errors shown in Toast) will be logged and fixed immediately.
