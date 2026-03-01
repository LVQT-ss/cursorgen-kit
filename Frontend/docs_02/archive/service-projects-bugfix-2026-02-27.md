# Service Projects Frontend - Bugfix & Improvements (2026-02-27)

## Tong quan
Fix tat ca bug va cai thien UX cho module Service Projects (Don dich vu WEBAPP) sau dot testing full flow.

---

## Bug da fix

### BUG 1: Sai URL khi click project card (CRITICAL)
**File:** `service-projects/page.tsx` line 108
- **Truoc:** `router.push('/dashboard/service-projects/${project.id}')` → 404
- **Sau:** `router.push('/${locale}/service-projects/${project.id}')`

### BUG 2: Hien raw key thay vi label tieng Viet (Review page)
**File:** `service-projects/new/page.tsx`
- **Truoc:** Hien "purpose: ecommerce", "domainHosting: needToBuy"
- **Sau:** Hien "Muc dich website: E-commerce / Ban hang", "Domain / Hosting: Can mua"
- Them `FIELD_LABELS` va `VALUE_LABELS` mapping (40+ entries)

### BUG 3: Hien raw key trong Admin Requirements panel
**File:** `admin/service-projects/[id]/page.tsx`
- Tuong tu BUG 2, them cung `FIELD_LABELS` + `VALUE_LABELS` cho admin

### BUG 4: Sai URL nut "Quay lai" (Customer detail)
**File:** `service-projects/[id]/page.tsx` line 136
- **Truoc:** `router.push('/dashboard/service-projects')` → 404
- **Sau:** `router.push('/${locale}/service-projects')`

### BUG 5: Thieu locale trong admin router links
**File:** `admin/service-projects/page.tsx` line 237, 324
- **Truoc:** `router.push('/admin/service-projects/${id}')` — khong co locale
- **Sau:** `router.push('/${locale}/admin/service-projects/${id}')`

### BUG 6: Thieu locale nut Back admin detail
**File:** `admin/service-projects/[id]/page.tsx` line 171
- **Truoc:** `router.push('/admin/service-projects')` — khong co locale
- **Sau:** `router.push('/${locale}/admin/service-projects')`

### BUG 7: `canProceed()` thieu check domainHosting
**File:** `service-projects/new/page.tsx` line 169
- **Truoc:** Chi check `purpose && numberOfPages` cho WEB_DEV
- **Sau:** Check `purpose && numberOfPages && domainHosting`

### BUG 8: Rating dialog khai bao nhung chua implement
**File:** `service-projects/[id]/page.tsx`
- **Truoc:** Co state `ratingDialogOpen` nhung khong co dialog
- **Sau:** Implement day du rating dialog, trigger button, va mutation

---

## Cai thien UX

### 1. Them Confirm Dialog cho thanh toan
**File:** `service-projects/[id]/page.tsx`
- Pay Deposit: Dialog "Xac nhan thanh toan coc — X VND tu vi?"
- Pay Final: Dialog "Xac nhan thanh toan con lai — X VND? Du an se hoan thanh."

### 2. Viet hoa toan bo UI
**Files:** Tat ca 4 file frontend
- Timeline labels: "Da gui → Bao gia → Da coc → Dang lam → Xem xet → Thanh toan → Hoan thanh"
- Chat: "Tin nhan", "Nhap tin nhan..."
- Admin: "Du an Dich vu", "Gui bao gia", "Bat dau lam", "Luu tien do", "Luu thong tin ban giao"
- Dialog: "Gui bao gia", "Huy du an", "Ly do huy", "So tien hoan"
- Buttons: "Quay lai", "Huy", "Xac nhan", "De sau"

### 3. Rating Feature (NEW)
**File:** `service-projects/[id]/page.tsx`
- Khi COMPLETED + chua rate: Banner xanh "Du an da hoan thanh! Hay danh gia..."  + nut "Danh gia ngay"
- Dialog: Chon 1-5 sao + textarea nhan xet → "Gui danh gia"
- Sau khi rate: Hien sao + review text (khong hien nut nua)

### 4. Them status REVIEW vao "Waiting for customer"
**File:** `admin/service-projects/[id]/page.tsx`
- Admin thay "Dang cho khach hang" khi status la QUOTED, MILESTONE_REVIEW, hoac REVIEW

---

## Files da sua

| File | Thay doi chinh |
|------|----------------|
| `service-projects/page.tsx` | Fix router URL |
| `service-projects/new/page.tsx` | Fix labels, canProceed() |
| `service-projects/[id]/page.tsx` | Fix back URL, them confirm dialog, rating feature, Viet hoa |
| `admin/service-projects/page.tsx` | Fix router links, Viet hoa header |
| `admin/service-projects/[id]/page.tsx` | Fix back URL, Viet hoa toan bo, them REVIEW status |
| `lib/api/service-projects.api.ts` | Them `rateProject()` method |

---

## Nhung gi con can lam (Known Limitations)

1. **Form data mat khi reload** — chua persist localStorage
2. **Kanban chi hien project trong page hien tai** — can refactor backend
3. **Chat khong real-time** — dung polling qua react-query
4. **Khong validate URL** — deliveryUrl co the nhap text bat ky
5. **Khong co email notification** — chi dua vao system messages
6. **Page title/meta cho SEO** — chua set
