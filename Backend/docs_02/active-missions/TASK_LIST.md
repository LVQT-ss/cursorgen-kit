# 📋 DailyAcc247 Backend - Task List

> **Sync with**: `Frontend/docs_02/active-missions/TASK_LIST.md`
> 
> **Last Updated**: 2026-02-05

---

## 🎯 TASK SELECTION TABLE

| Task ID | Tên Task | Priority | Effort | Status |
|---------|----------|----------|--------|--------|
| T1 | Product Like & Comment System | 🔴 HIGH | 2-3 days | ⏳ TODO |
| T2 | Email Notifications | 🔴 HIGH | 2-3 days | ⏳ TODO |
| T3 | User Dashboard APIs | 🔴 HIGH | 1-2 days | ⏳ TODO |
| T5 | Admin Chat APIs | 🔴 HIGH | 1 day | ⏳ TODO |
| T6 | Real Activity Logging | 🟡 MEDIUM | 1-2 days | ⏳ TODO |
| T7 | Push Notifications (Socket) | 🟡 MEDIUM | 1 day | ⏳ TODO |
| T8 | 2FA Authentication | 🟡 MEDIUM | 1-2 days | ⏳ TODO |
| T9 | Settings API | 🟡 MEDIUM | 1 day | ⏳ TODO |
| T10 | Telegram Bot | 🟢 LOW | 1-2 days | ⏳ TODO |
| T12 | Chat AI Integration | 🟡 MEDIUM | 2 days | ⏳ TODO |

---

## 📝 BACKEND-SPECIFIC DETAILS

### T1: Product Like & Comment - Database Schema

```prisma
model ProductLike {
  id        String   @id @default(cuid())
  userId    String   @map("user_id")
  productId String   @map("product_id")
  
  createdAt DateTime @default(now()) @map("created_at")
  
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  product   Product  @relation(fields: [productId], references: [id], onDelete: Cascade)
  
  @@unique([userId, productId])
  @@index([productId])
  @@map("product_likes")
}

model ProductComment {
  id        String   @id @default(cuid())
  userId    String   @map("user_id")
  productId String   @map("product_id")
  content   String   @db.Text
  rating    Int?     // 1-5 stars (optional)
  
  isApproved Boolean @default(true) @map("is_approved")
  
  createdAt DateTime @default(now()) @map("created_at")
  updatedAt DateTime @updatedAt @map("updated_at")
  
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  product   Product  @relation(fields: [productId], references: [id], onDelete: Cascade)
  
  @@index([productId])
  @@index([userId])
  @@map("product_comments")
}
```

---

### T2: Email - Module Structure

```
backend/src/modules/mail/
├── mail.module.ts
├── mail.service.ts
├── mail.processor.ts      # BullMQ processor
├── templates/
│   ├── order-created.hbs
│   ├── payment-success.hbs
│   └── refund-processed.hbs
└── dto/
    └── send-mail.dto.ts
```

---

### T9: Settings API - Endpoints

```typescript
// GET /api/v1/settings - Get all (admin only)
// GET /api/v1/settings/:key - Get by key
// PATCH /api/v1/settings/:key - Update (admin only)
// POST /api/v1/settings/bulk - Bulk update (admin only)

// Settings keys:
// - site.name
// - site.logo
// - payment.payos.enabled
// - payment.paypal.enabled
// - email.notifications.enabled
// - security.2fa.required
```

---

## ✅ COMPLETED TASKS

| Task ID | Tên Task | Completed Date | Commit/Notes |
|---------|----------|----------------|--------------|
| - | - | - | - |

---

## 📊 WORK LOG

```
[2026-02-05] Created task list
- Identified 12 potential tasks
- Prioritized based on user impact
- Ready for implementation
```

---

*Created: 2026-02-05*
*Project: DailyAcc247 Backend*
