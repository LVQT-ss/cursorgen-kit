import { Injectable, Logger } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { NotificationService } from './notification.service';
import {
      AppEvents,
      OrderCreatedEvent,
      OrderPaidEvent,
      OrderCompletedEvent,
      OrderCancelledEvent,
      ChatNewMessageEvent,
} from '../../events/event-types';
import { PrismaService } from '../../database/prisma.service';

/**
 * Listens for app events and creates notifications / notifies admins.
 * Replaces direct forwardRef injections from Orders, Chat, etc.
 */
@Injectable()
export class NotificationListener {
      private readonly logger = new Logger(NotificationListener.name);

      constructor(
            private readonly notificationService: NotificationService,
            private readonly prisma: PrismaService,
      ) { }

      @OnEvent(AppEvents.ORDER_CREATED)
      async handleOrderCreated(event: OrderCreatedEvent) {
            try {
                  await this.notificationService.create(event.userId, {
                        titleVi: 'Đơn hàng mới',
                        titleEn: 'New Order',
                        messageVi: `Đơn hàng ${event.orderNumber} đã được tạo thành công.`,
                        messageEn: `Order ${event.orderNumber} has been created successfully.`,
                        type: 'ORDER_CREATED',
                        data: { orderNumber: event.orderNumber },
                  });

                  // Notify admins
                  await this.notifyAdmins(event.orderNumber, event.total);
            } catch (err) {
                  this.logger.error(`Failed to handle order.created: ${err.message}`);
            }
      }

      @OnEvent(AppEvents.ORDER_PAID)
      async handleOrderPaid(event: OrderPaidEvent) {
            try {
                  await this.notificationService.create(event.userId, {
                        titleVi: 'Thanh toán thành công',
                        titleEn: 'Payment Successful',
                        messageVi: `Đơn hàng ${event.orderNumber} đã được thanh toán thành công.`,
                        messageEn: `Order ${event.orderNumber} has been paid successfully.`,
                        type: 'PAYMENT_SUCCESS',
                        data: { orderNumber: event.orderNumber },
                  });
            } catch (err) {
                  this.logger.error(`Failed to handle order.paid: ${err.message}`);
            }
      }

      @OnEvent(AppEvents.ORDER_COMPLETED)
      async handleOrderCompleted(event: OrderCompletedEvent) {
            try {
                  await this.notificationService.create(event.userId, {
                        titleVi: 'Đơn hàng đã được giao!',
                        titleEn: 'Order Delivered!',
                        messageVi: `Đơn hàng #${event.orderNumber} đã được hoàn thành. Vui lòng kiểm tra tài khoản trong mục "Đơn hàng của tôi".`,
                        messageEn: `Order #${event.orderNumber} has been completed. Please check your accounts in "My Orders".`,
                        type: 'ORDER_COMPLETED',
                        data: { orderNumber: event.orderNumber },
                  });
            } catch (err) {
                  this.logger.error(`Failed to handle order.completed: ${err.message}`);
            }
      }

      @OnEvent(AppEvents.ORDER_CANCELLED)
      async handleOrderCancelled(event: OrderCancelledEvent) {
            try {
                  await this.notificationService.create(event.userId, {
                        titleVi: 'Đơn hàng đã hủy',
                        titleEn: 'Order Cancelled',
                        messageVi: `Đơn hàng ${event.orderNumber} đã bị hủy.`,
                        messageEn: `Order ${event.orderNumber} has been cancelled.`,
                        type: 'ORDER_CANCELLED',
                        data: { orderNumber: event.orderNumber },
                  });
            } catch (err) {
                  this.logger.error(`Failed to handle order.cancelled: ${err.message}`);
            }
      }

      @OnEvent(AppEvents.CHAT_NEW_MESSAGE)
      async handleChatNewMessage(event: ChatNewMessageEvent) {
            try {
                  // Get sender info
                  const sender = await this.prisma.user.findUnique({
                        where: { id: event.userId },
                        select: { fullName: true, email: true },
                  });
                  const senderName = sender?.fullName || sender?.email || 'Unknown';

                  // Get all admins
                  const admins = await this.prisma.user.findMany({
                        where: {
                              role: { in: ['ADMIN', 'SUPER_ADMIN', 'STAFF'] },
                              status: 'ACTIVE',
                        },
                        select: { id: true },
                  });

                  const preview = event.content.substring(0, 50);
                  for (const admin of admins) {
                        await this.notificationService.create(admin.id, {
                              titleVi: `💬 Tin nhắn mới từ ${senderName}`,
                              titleEn: `💬 New message from ${senderName}`,
                              messageVi: preview,
                              messageEn: preview,
                              type: 'ADMIN_CHAT',
                              data: { conversationId: event.conversationId },
                        });
                  }
            } catch (err) {
                  this.logger.error(`Failed to handle chat.new_message: ${err.message}`);
            }
      }

      private async notifyAdmins(orderNumber: string, total: number) {
            const admins = await this.prisma.user.findMany({
                  where: {
                        role: { in: ['ADMIN', 'SUPER_ADMIN'] },
                        status: 'ACTIVE',
                  },
                  select: { id: true },
            });

            for (const admin of admins) {
                  await this.notificationService.create(admin.id, {
                        titleVi: '🛒 Đơn hàng mới',
                        titleEn: '🛒 New Order',
                        messageVi: `Có đơn hàng mới ${orderNumber} - ${total}đ`,
                        messageEn: `New order ${orderNumber} - ${total}đ`,
                        type: 'ADMIN_NEW_ORDER',
                        data: { orderNumber, total: total.toString() },
                  });
            }
      }
}
