# Service Projects - Bugfix & Improvements (2026-02-27)

## Tong quan
Sau khi test toan bo flow dat dich vu WEBAPP (tu tao don → bao gia → coc → lam → review → thanh toan → hoan thanh), phat hien va fix mot so bug + cai thien.

---

## Thay doi trong Backend

### 1. Them endpoint Rating (NEW)
**File:** `service-projects.controller.ts`
- Them `PATCH :id/rate` — cho phep khach danh gia du an sau khi COMPLETED
- Validate: du an phai COMPLETED, chua rate, rating 1-5

**File:** `service-projects.service.ts`
- Them method `customerRate(id, userId, dto)`
- Check ownership, status COMPLETED, chua co rating
- Luu `customerRating` (1-5) va `customerReview` (optional text)

### 2. Fix Refund Validation (CRITICAL)
**File:** `service-projects.service.ts` → `adminCancel()`

**Truoc:** Admin co the nhap so tien hoan bat ky, ke ca lon hon tong so tien khach da thanh toan. `walletTransaction` ghi `balanceBefore: 0, balanceAfter: 0`.

**Sau:**
- Validate `refundAmount <= totalPaid` (deposit + milestone neu da tra)
- Neu vuot qua → throw `BadRequestException` voi thong bao cu the
- Ghi dung `balanceBefore` va `balanceAfter` trong `walletTransaction`

### 3. API Endpoints (Final)

#### Customer
| Method | URL | Mo ta |
|--------|-----|-------|
| POST | `/service-projects` | Tao don moi |
| GET | `/service-projects` | Lay danh sach don cua toi |
| GET | `/service-projects/:id` | Chi tiet 1 don |
| POST | `/service-projects/:id/messages` | Gui tin nhan |
| PATCH | `/service-projects/:id/approve` | Duyet delivery |
| PATCH | `/service-projects/:id/revision` | Yeu cau sua |
| PATCH | `/service-projects/:id/rate` | **[NEW]** Danh gia du an |
| POST | `/service-projects/:id/pay-deposit` | Thanh toan coc |
| POST | `/service-projects/:id/pay-final` | Thanh toan cuoi |

#### Admin
| Method | URL | Mo ta |
|--------|-----|-------|
| GET | `/service-projects/admin/all` | Danh sach tat ca |
| GET | `/service-projects/admin/stats` | Thong ke |
| GET | `/service-projects/admin/:id` | Chi tiet |
| PATCH | `/service-projects/admin/:id/quote` | Gui bao gia |
| PATCH | `/service-projects/admin/:id/status` | Cap nhat trang thai |
| PATCH | `/service-projects/admin/:id/progress` | Cap nhat tien do |
| PATCH | `/service-projects/admin/:id/delivery` | Cap nhat delivery |
| POST | `/service-projects/admin/:id/messages` | Gui tin nhan |
| PATCH | `/service-projects/admin/:id/cancel` | Huy du an |

---

## Files da sua

| File | Thay doi |
|------|---------|
| `service-projects.controller.ts` | Them `PATCH :id/rate` endpoint |
| `service-projects.service.ts` | Them `customerRate()`, fix `adminCancel()` refund validation + balance tracking |

---

## Test Results

| Test | Ket qua |
|------|---------|
| 1. Khach tao don WEB_DEV | PASSED |
| 2. Admin gui bao gia 10M (Standard tier) | PASSED |
| 3. Khach coc 3M (30%) | PASSED |
| 4. Admin start work + send review | PASSED |
| 5. Khach approve delivery | PASSED |
| 6. Khach thanh toan 7M (cuoi) → COMPLETED | PASSED |
| 7. Khach danh gia 5 sao | Implemented, chua test browser |
