# 🚀 Active Mission: Service Expansion (AI, Social, Boosting)

> **Mục tiêu**: Mở rộng hệ thống để hỗ trợ 3 loại dịch vụ mới:
> 1.  **AI Accounts**: Mua acc có sẵn & Nâng cấp acc chính chủ.
> 2.  **Facebook Services**: Tăng Like/Follow (Nhập Link).
> 3.  **Boosting Services**: Cày thuê (Nhập Acc/Pass + Rank).

---

## 📅 Progress Tracker

### Phase 1: Backend Schema & Core Logic
- [ ] **Database Schema Update**
    - [ ] Thêm `inputType` vào `GameTopupService`.
    - [ ] Thêm fields `facebookLink`, `userNote` vào `TopupRequest`.
    - [ ] Migration database.
- [ ] **Seed Data Update**
    - [ ] Thêm Category "Dịch vụ mạng xã hội".
    - [ ] Thêm Service "Facebook Follow", "ChatGPT Upgrade", "LoL Boosting".
- [ ] **API Logic Update**
    - [ ] Update `TopupService` để xử lý validation linh động theo `inputType`.

### Phase 2: Frontend Implementation
- [ ] **Forms Logic**
    - [ ] Update `TopupServiceDetail` component để render form động:
        - [ ] Case `CREDENTIALS`: User/Pass (Giữ nguyên).
        - [ ] Case `LINK_ONLY`: Link/Note (Mới).
        - [ ] Case `UID_ONLY`: UID (Mới - optional).
- [ ] **UI Updates**
    - [ ] Hiển thị thông tin dịch vụ mới đúng chuẩn.

### Phase 3: Verification (Checklist)
Sau khi deploy, tick vào ô bên dưới nếu test thành công:
- [ ] **AI Account**
    - [ ] Mua thử 1 acc ChatGPT (Auto delivery).
    - [ ] Request nâng cấp ChatGPT (Nhập tk/mk).
- [ ] **Facebook Service**
    - [ ] Request tăng Follow (Nhập Link Profile).
    - [ ] Admin thấy được Link user gửi.
- [ ] **Boosting**
    - [ ] Request cày thuê (Nhập tk/mk + Ghi chú rank).
    - [ ] Admin thấy được các thông tin này.

---

## 🛠 Testing Logs
*(Ghi lại kết quả test tại đây)*

*   _Chưa có dữ liệu test_
