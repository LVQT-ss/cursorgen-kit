# 🔔 Support E2E Testing Plan (Chat & Notification)

## 🎯 Goal
Verify the communication channels: Real-time Chat persistence and Notification persistence.

## 🧪 Test Scenarios

### 1. 💬 Chat Module
-   **Conversation**: User starts conversation -> ID created.
-   **Messaging**: User sends "Hello" -> Saved to DB.
-   **History**: User retrieves messages -> "Hello" is present.
-   **Admin**: Verify Admin can see the conversation.

### 2. 🔔 Notification Module
-   **Seeding**: Manually invoke `NotificationService.create` to simulating an event (e.g. "Order Completed").
-   **Access**: User gets list -> details match seed.
-   **Unread Count**: Verify count > 0.
-   **Mark Read**: User marks all read -> Unread Count becomes 0.

## 📝 Proposed Changes
#### [NEW] [test/support.e2e-spec.ts](file:///c:/Users/dailyacc247/Desktop/DailyAcc247/DailyAcc247/Backend/test/support.e2e-spec.ts)
-   **Mock**: `ChatGateway` to prevent WebSocket binding issues.
-   **Setup**: Admin, Customer.
-   **Flow**:
    1.  `POST /chat/conversations` (Customer)
    2.  `POST /chat/messages`
    3.  `GET /chat/conversations/:id/messages`
    4.  `GET /chat/admin/conversations` (Admin)
    5.  `service.create()` -> `GET /notifications` -> `GET /unread-count` -> `PATCH /read-all`.

## ✅ Verification Plan
-   Run `npm run test:e2e test/support.e2e-spec.ts`
