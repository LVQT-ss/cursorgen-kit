import { Injectable, Logger } from "@nestjs/common";
import { EventEmitter2 } from "@nestjs/event-emitter";
import { PrismaService } from "../../database/prisma.service";
import { CryptoService } from "../../common/crypto/crypto.service";
import { OrderStatus } from "@prisma/client";
import { MailService } from "../mail/mail.service";
import { AppEvents } from "../../events/event-types";

@Injectable()
export class OrderDeliveryService {
  private readonly logger = new Logger(OrderDeliveryService.name);

  constructor(
    private prisma: PrismaService,
    private cryptoService: CryptoService,
    private mailService: MailService,
    private eventEmitter: EventEmitter2,
  ) {}

  /**
   * Auto-deliver pending orders (PAID status)
   * Called by cron job every hour and after admin imports accounts
   */
  async deliverPendingOrders(): Promise<{
    delivered: string[];
    failed: string[];
    pending: number;
  }> {
    const delivered: string[] = [];
    const failed: string[] = [];

    // Get PAID orders that haven't been completed, ordered by paidAt (FIFO)
    const pendingOrders = await this.prisma.order.findMany({
      where: {
        status: OrderStatus.PAID,
        completedAt: null,
      },
      include: {
        items: {
          include: {
            product: {
              include: {
                accounts: {
                  where: { status: "AVAILABLE" },
                  orderBy: { createdAt: "asc" }, // FIFO for accounts too
                  take: 100, // Limit to prevent memory issues
                },
              },
            },
          },
        },
      },
      orderBy: { paidAt: "asc" }, // FIFO - oldest orders first
      take: 100, // Process in batches
    });

    for (const order of pendingOrders) {
      const canDeliver = this.canDeliverOrder(order);

      if (canDeliver) {
        try {
          await this.deliverOrder(order);
          delivered.push(order.orderNumber);
          this.logger.log(`Delivered order: ${order.orderNumber}`);
        } catch (error) {
          failed.push(order.orderNumber);
          this.logger.error(
            `Failed to deliver order ${order.orderNumber}:`,
            error.message,
          );
        }
      } else {
        this.logger.debug(
          `Cannot deliver order ${order.orderNumber}: insufficient stock`,
        );
      }
    }

    return {
      delivered,
      failed,
      pending: pendingOrders.length - delivered.length - failed.length,
    };
  }

  /**
   * Deliver a specific order
   */
  async deliverOrder(order: any): Promise<void> {
    await this.prisma.$transaction(async (tx) => {
      for (const item of order.items) {
        // Get available accounts for this product (FIFO)
        const availableAccounts = await tx.productAccount.findMany({
          where: {
            productId: item.productId,
            status: "AVAILABLE",
          },
          orderBy: { createdAt: "asc" },
          take: item.quantity,
        });

        if (availableAccounts.length < item.quantity) {
          throw new Error(
            `Insufficient accounts for product ${item.productId}`,
          );
        }

        // Decrypt account credentials
        const deliveredData = availableAccounts.map((account) => ({
          username: this.cryptoService.decrypt(account.username),
          password: this.cryptoService.decrypt(account.password),
          extraInfo: account.extraInfo
            ? this.cryptoService.decrypt(account.extraInfo)
            : null,
        }));

        // Update order item with delivered data
        await tx.orderItem.update({
          where: { id: item.id },
          data: { deliveredData },
        });

        // Mark accounts as SOLD
        await tx.productAccount.updateMany({
          where: {
            id: { in: availableAccounts.map((acc) => acc.id) },
          },
          data: {
            status: "SOLD",
            soldAt: new Date(),
            orderId: order.id,
          },
        });

        // Update product stock count
        await tx.product.update({
          where: { id: item.productId },
          data: {
            stockCount: { decrement: item.quantity },
            soldCount: { increment: item.quantity },
          },
        });
      }

      // Update order status to COMPLETED
      await tx.order.update({
        where: { id: order.id },
        data: {
          status: OrderStatus.COMPLETED,
          completedAt: new Date(),
        },
      });
    });

    // Emit order.completed event (notification handled by listener)
    this.eventEmitter.emit(AppEvents.ORDER_COMPLETED, {
      userId: order.userId,
      orderId: order.id,
      orderNumber: order.orderNumber,
    });

    // Send email: Chỉ khi đã giao — kèm tài khoản, mật khẩu, ghi chú
    try {
      const [user, deliveredOrder] = await Promise.all([
        this.prisma.user.findUnique({
          where: { id: order.userId },
          select: { email: true },
        }),
        this.prisma.order.findUnique({
          where: { id: order.id },
          include: {
            items: {
              include: { product: { select: { nameVi: true, nameEn: true } } },
            },
          },
        }),
      ]);

      if (user?.email && deliveredOrder) {
        const items = deliveredOrder.items
          .filter(
            (item: any) =>
              item.deliveredData && Array.isArray(item.deliveredData),
          )
          .map((item: any) => {
            const accounts = (item.deliveredData as any[]).map((acc: any) => ({
              username: acc.username || "",
              password: acc.password || "",
              extraInfo: acc.extraInfo || null,
            }));
            const productName =
              (item.product as any)?.nameVi ||
              (item.product as any)?.nameEn ||
              item.productName;
            return {
              productName,
              productSku: item.productSku,
              accounts,
            };
          });

        await this.mailService.sendOrderCompletedEmail(user.email, {
          orderNumber: order.orderNumber,
          items: items.length > 0 ? items : undefined,
        });
      }
    } catch (err) {
      this.logger.error(`Failed to send delivery email: ${err.message}`);
    }
  }

  /**
   * Deliver a single order by ID (Manual trigger by admin)
   */
  async deliverSingleOrder(
    orderId: string,
  ): Promise<{ success: boolean; message: string; orderNumber?: string }> {
    // Get order with items and products
    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
      include: {
        items: {
          include: {
            product: {
              include: {
                accounts: {
                  where: { status: "AVAILABLE" },
                  orderBy: { createdAt: "asc" },
                  take: 100,
                },
              },
            },
          },
        },
      },
    });

    if (!order) {
      return { success: false, message: "Order not found" };
    }

    if (order.status !== OrderStatus.PAID) {
      return {
        success: false,
        message: `Order is not in PAID status (current: ${order.status})`,
      };
    }

    if (order.completedAt) {
      return { success: false, message: "Order has already been delivered" };
    }

    // Check stock availability
    if (!this.canDeliverOrder(order)) {
      const insufficientItems = order.items.filter(
        (item: any) => item.product.accounts.length < item.quantity,
      );
      return {
        success: false,
        message: `Insufficient stock for ${insufficientItems.length} item(s)`,
      };
    }

    try {
      await this.deliverOrder(order);
      return {
        success: true,
        message: "Order delivered successfully",
        orderNumber: order.orderNumber,
      };
    } catch (error) {
      this.logger.error(
        `Failed to deliver order ${order.orderNumber}:`,
        error.message,
      );
      return { success: false, message: error.message };
    }
  }

  /**
   * Check if an order can be delivered (has sufficient stock)
   */
  private canDeliverOrder(order: any): boolean {
    return order.items.every((item: any) => {
      return item.product.accounts.length >= item.quantity;
    });
  }

  /**
   * Cancel expired orders (7 days timeout)
   * Called by cron job
   */
  async cancelExpiredOrders(): Promise<number> {
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

    const expiredOrders = await this.prisma.order.findMany({
      where: {
        status: OrderStatus.PAID,
        paidAt: { lt: sevenDaysAgo },
        completedAt: null,
      },
      include: {
        user: true,
      },
    });

    let cancelledCount = 0;

    for (const order of expiredOrders) {
      await this.prisma.$transaction(async (tx) => {
        // Cancel order
        await tx.order.update({
          where: { id: order.id },
          data: {
            status: OrderStatus.CANCELLED,
            cancelledAt: new Date(),
            adminNote: "Auto-cancelled: Exceeded 7-day delivery timeout",
          },
        });

        // Refund to wallet
        await tx.user.update({
          where: { id: order.userId },
          data: {
            walletBalance: { increment: order.total },
          },
        });

        // Create wallet transaction
        await tx.walletTransaction.create({
          data: {
            userId: order.userId,
            type: "REFUND",
            amount: order.total,
            balanceBefore: order.user.walletBalance,
            balanceAfter: order.user.walletBalance.plus(order.total),
            orderId: order.id,
            note: `Auto-refund for expired order ${order.orderNumber}`,
          },
        });
      });

      cancelledCount++;
      this.logger.log(`Auto-cancelled expired order: ${order.orderNumber}`);
    }

    return cancelledCount;
  }
}
