# 🚀 Active Mission: Service Expansion (AI, Social, Boosting)

> **Mục tiêu**: Mở rộng hệ thống để hỗ trợ 3 loại dịch vụ mới:
> 1.  **AI Accounts**: Mua acc có sẵn & Nâng cấp acc chính chủ.
> 2.  **Facebook Services**: Tăng Like/Follow (Nhập Link).
> 3.  **Boosting Services**: Cày thuê (Nhập Acc/Pass + Rank).

---

## 📅 Progress Tracker

### Phase 1: Backend Schema & Core Logic
- [x] **Database Schema Update**
    - [x] Thêm `inputType` vào `GameTopupService`.
    - [x] Thêm fields `facebookLink`, `userNote` vào `TopupRequest`.
    - [x] Migration database.
- [x] **Seed Data Update**
    - [x] Thêm Category "Dịch vụ mạng xã hội".
    - [x] Thêm Service "Facebook Follow", "ChatGPT Upgrade", "LoL Boosting".
- [x] **API Logic Update**
    - [x] Update `TopupService` để xử lý validation linh động theo `inputType`.

### Phase 2: Frontend Implementation
- [x] **Forms Logic**
    - [x] Update `TopupServiceDetail` component để render form động:
        - [x] Case `CREDENTIALS`: User/Pass (Giữ nguyên).
        - [x] Case `LINK_ONLY`: Link/Note (Mới).
        - [x] Case `UID_ONLY`: UID (Mới - optional).
- [x] **UI Updates**
    - [x] Hiển thị thông tin dịch vụ mới đúng chuẩn.

### Phase 3: Verification (Checklist)
Sau khi deploy, tick vào ô bên dưới nếu test thành công:
- [x] **AI Account**
    - [x] Mua thử 1 acc ChatGPT (Auto delivery).
    - [x] Request nâng cấp ChatGPT (Nhập tk/mk).
- [x] **Facebook Service**
    - [x] Request tăng Follow (Nhập Link Profile).
    - [x] Admin thấy được Link user gửi.
- [x] **Boosting**
    - [x] Request cày thuê (Nhập tk/mk + Ghi chú rank).
    - [x] Admin thấy được các thông tin này.

### Phase 4: Route Refactoring (User Request)
- [x] **New Routes**
    - [x] Create `/social` route for social services.
    - [x] Create `/boosting` route for boosting services.
- [x] **Navigation**
    - [x] Update Header to include Social and Boosting.
- [x] **Filtering**
    - [x] Implement inputType filtering in Service pages.

---

## 🛠 Testing Logs
*(Ghi lại kết quả test tại đây)*

## 🛠 Testing Logs
- **2026-01-28**:
    - **Seed Data**: Verified TikTok, Valorant, Netflix services added.
    - **Admin Panel**: Verified Services Table (`/admin/services`) loads all services (Active/Inactive).
    - **Frontend**: Verified `/social`, `/boosting`, `/topup` pages load correctly with new services.
    - **Login**: Verified Admin Login flow.
