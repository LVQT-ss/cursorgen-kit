// Event name constants and payload types
// Used by emitters and listeners for type safety

export const AppEvents = {
      // Order lifecycle
      ORDER_CREATED: 'order.created',
      ORDER_PAID: 'order.paid',
      ORDER_COMPLETED: 'order.completed',
      ORDER_CANCELLED: 'order.cancelled',

      // Payments
      DEPOSIT_SUCCESS: 'deposit.success',

      // Products
      ACCOUNTS_IMPORTED: 'accounts.imported',

      // Chat
      CHAT_NEW_MESSAGE: 'chat.new_message',
} as const;

// ─── Payload Interfaces ────────────────────────────────
export interface OrderCreatedEvent {
      userId: string;
      orderId: string;
      orderNumber: string;
      total: number;
      itemCount: number;
      userEmail?: string;
}

export interface OrderPaidEvent {
      userId: string;
      orderId: string;
      orderNumber: string;
      total: number;
      paymentMethod: string;
      userEmail?: string;
}

export interface OrderCompletedEvent {
      userId: string;
      orderId: string;
      orderNumber: string;
}

export interface OrderCancelledEvent {
      userId: string;
      orderId: string;
      orderNumber: string;
}

export interface DepositSuccessEvent {
      userId: string;
      amount: number;
      paymentId: string;
      description: string;
}

export interface AccountsImportedEvent {
      productId: string;
      count: number;
}

export interface ChatNewMessageEvent {
      userId: string;
      conversationId: string;
      content: string;
}
