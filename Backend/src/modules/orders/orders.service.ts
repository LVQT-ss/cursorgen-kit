import {
  Injectable,
  NotFoundException,
  BadRequestException,
  Inject,
  forwardRef,
} from "@nestjs/common";
import { OrderDeliveryService } from "./order-delivery.service";
// import { OrderQueueService } from '../../jobs/queues/order.queue'; // DISABLED - using direct delivery
import { PrismaService } from "../../database/prisma.service";
import { CreateOrderDto } from "./dto/create-order.dto";
import { OrderFilterDto } from "./dto/order-filter.dto";
import { OrderStatus, PaymentMethod } from "@prisma/client";
import { WalletService } from "../wallet/wallet.service";
import { PaymentsService } from "../payments/payments.service";
import { NotificationService } from "../notification/notification.service";
import { MailService } from "../mail/mail.service";

@Injectable()
export class OrdersService {
  constructor(
    private prisma: PrismaService,
    @Inject(forwardRef(() => WalletService))
    private walletService: WalletService,
    @Inject(forwardRef(() => PaymentsService))
    private paymentsService: PaymentsService,
    @Inject(forwardRef(() => OrderDeliveryService))
    private orderDeliveryService: OrderDeliveryService,
    // private orderQueueService: OrderQueueService, // DISABLED - using direct delivery
    @Inject(forwardRef(() => NotificationService))
    private notificationService: NotificationService,
    private mailService: MailService,
  ) {}

  async createOrder(userId: string, dto: CreateOrderDto) {
    // =============================================
    // STEP 1: Validate products & collect REAL prices from DB
    // (Reuses existing queries - 0 extra DB calls)
    // =============================================
    const productPrices = new Map<string, { price: number; nameVi: string }>();

    for (const item of dto.items) {
      const product = await this.prisma.product.findUnique({
        where: { id: item.productId },
      });

      if (!product)
        throw new NotFoundException(`Product ${item.productId} not found`);
      if (product.status !== "ACTIVE")
        throw new BadRequestException(
          `Product ${product.nameVi} is not available`,
        );

      // Collect real price from DB for server-side calculation
      productPrices.set(product.id, {
        price: Number(product.price),
        nameVi: product.nameVi,
      });
    }

    // =============================================
    // STEP 2: SERVER-SIDE PRICE CALCULATION
    // Ignore client prices entirely - prevent price manipulation
    // =============================================
    const verifiedItems = dto.items.map((item) => {
      const dbProduct = productPrices.get(item.productId)!;
      const unitPrice = dbProduct.price;
      const totalPrice = unitPrice * item.quantity;
      return { ...item, unitPrice, totalPrice };
    });

    const subtotal = verifiedItems.reduce(
      (sum, item) => sum + item.totalPrice,
      0,
    );
    const discount = 0; // Server controls discount - no coupon system yet
    const total = subtotal - discount;

    // Log price mismatch for monitoring (detect attack attempts)
    if (Number(dto.total) !== total) {
      console.warn(
        `[PRICE MISMATCH] userId=${userId} clientTotal=${dto.total} serverTotal=${total}`,
      );
    }

    console.log("Creating Order:", {
      userId,
      paymentMethod: dto.paymentMethod,
      serverTotal: total,
    });

    // =============================================
    // STEP 3: Wallet check with SERVER-CALCULATED total
    // =============================================
    if (dto.paymentMethod === PaymentMethod.WALLET) {
      const userWallet = await this.walletService.getWalletBalance(userId);
      console.log("Wallet Check:", {
        balance: userWallet.balance,
        required: total,
      });

      if (userWallet.balance < total) {
        console.error("Insufficient wallet balance");
        throw new BadRequestException("Insufficient wallet balance");
      }
    }

    let retries = 3;
    let orderResult: any;

    while (retries > 0) {
      try {
        const orderNumber = await this.generateOrderNumber();

        orderResult = await this.prisma.$transaction(async (tx) => {
          const existing = await tx.order.findUnique({
            where: { orderNumber },
          });
          if (existing) throw new Error("Retry");

          const order = await tx.order.create({
            data: {
              orderNumber,
              userId,
              status: OrderStatus.PENDING,
              subtotal: subtotal,
              discount: discount,
              total: total,
              customerEmail: "",
              note: dto.note,
              items: {
                create: verifiedItems.map((item) => ({
                  productId: item.productId,
                  productName: item.productName,
                  productSku: item.productSku,
                  quantity: item.quantity,
                  unitPrice: item.unitPrice,
                  totalPrice: item.totalPrice,
                })),
              },
            },
            include: { items: true },
          });

          // Handle Wallet Payment Immediately
          if (dto.paymentMethod === PaymentMethod.WALLET) {
            // Create Payment Success
            const payment = await tx.payment.create({
              data: {
                orderId: order.id,
                userId,
                method: PaymentMethod.WALLET,
                amount: order.total,
                status: "SUCCESS",
                paidAt: new Date(),
              },
            });

            // Deduct Balance ATOMICALLY to prevent Race Condition
            const deductResult = await tx.user.updateMany({
              where: {
                id: userId,
                walletBalance: { gte: order.total }, // Condition: Balance must be >= Total
              },
              data: { walletBalance: { decrement: order.total } },
            });

            if (deductResult.count === 0) {
              throw new BadRequestException(
                "Insufficient wallet balance (Transaction failed)",
              );
            }

            // Record Transaction
            await tx.walletTransaction.create({
              data: {
                userId,
                type: "PURCHASE",
                amount: order.total.toNumber() * -1,
                balanceBefore: 0, // Note: Tracking precise before/after in concurrent env is hard without lock.
                // For audit, we accept 0 or fetch fresh. Ideally we fetch fresh if needed but optional here.
                balanceAfter: 0,
                orderId: order.id,
                paymentId: payment.id,
                note: `Order ${order.orderNumber}`,
              },
            });

            // Update Order
            await tx.order.update({
              where: { id: order.id },
              data: { status: "PAID", paidAt: new Date() },
            });

            return {
              order,
              payment: { ...payment, checkoutUrl: null }, // No redirect needed
              orderNumber: order.orderNumber,
              amount: order.total,
            };
          }

          // For external payments, we return only the order
          // The payment record will be created by the Payment Service
          return {
            order,
            payment: null, // Will be filled later
            orderNumber: order.orderNumber,
            amount: order.total,
          };
        });

        break; // Success
      } catch (error) {
        console.error("Order creation error:", error.message, error.code);
        if (error.code === "P2002" || error.message === "Retry") {
          retries--;
          console.log(`Retry remaining: ${retries}`);
          await new Promise((res) => setTimeout(res, 50));
          continue;
        }
        throw error;
      }
    }

    if (!orderResult) {
      console.error("Order creation failed after all retries");
      throw new BadRequestException("System busy, please try again.");
    }

    // Get user email for email notifications
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { email: true },
    });

    // Send notification to customer about order creation
    this.sendOrderNotification(
      userId,
      orderResult.order.orderNumber,
      "ORDER_CREATED",
    ).catch(console.error);

    // Send notification to admins about new order
    this.notifyAdminsNewOrder(
      orderResult.order.orderNumber,
      orderResult.order.total,
    ).catch(console.error);

    // Send email: Order Created
    if (user?.email) {
      this.mailService
        .sendOrderCreatedEmail(user.email, {
          orderNumber: orderResult.order.orderNumber,
          total: `${orderResult.order.total.toLocaleString()}đ`,
          itemCount: orderResult.order.items.length,
        })
        .catch(console.error);
    }

    // If Wallet, return immediately
    if (dto.paymentMethod === PaymentMethod.WALLET) {
      // Trigger delivery DIRECTLY (không cần Redis/Queue)
      // Async để không block response nhưng vẫn giao hàng ngay
      this.triggerDelivery(orderResult.order).catch((err) => {
        console.error(
          `[OrdersService] Delivery failed for order ${orderResult.order.orderNumber}:`,
          err,
        );
      });

      // Notify: Payment success (wallet)
      this.sendOrderNotification(
        userId,
        orderResult.order.orderNumber,
        "PAYMENT_SUCCESS",
      ).catch(console.error);

      // Send email: Payment Success
      if (user?.email) {
        this.mailService
          .sendPaymentSuccessEmail(user.email, {
            orderNumber: orderResult.order.orderNumber,
            total: `${orderResult.order.total.toLocaleString()}đ`,
            paymentMethod: "Wallet",
          })
          .catch(console.error);
      }

      return orderResult;
    }

    // Call Payment Service
    if (dto.paymentMethod === "PAYOS") {
      const paymentResult = await this.paymentsService.createPayOSPayment(
        orderResult.order.id,
        userId,
      );
      return { ...orderResult, payment: paymentResult };
    } else if (dto.paymentMethod === "PAYPAL") {
      const paymentResult = await this.paymentsService.createPayPalPayment(
        orderResult.order.id,
        userId,
      );
      return { ...orderResult, payment: paymentResult };
    }

    return orderResult;
  }

  async findUserOrders(userId: string, filters: OrderFilterDto) {
    const where: any = {
      userId,
    };

    // Apply filters
    if (filters.status) {
      where.status = filters.status;
    }

    if (filters.startDate || filters.endDate) {
      where.createdAt = {};
      if (filters.startDate) {
        where.createdAt.gte = new Date(filters.startDate);
      }
      if (filters.endDate) {
        where.createdAt.lte = new Date(filters.endDate);
      }
    }

    const [orders, total] = await Promise.all([
      this.prisma.order.findMany({
        where,
        include: {
          items: {
            include: {
              product: {
                select: {
                  id: true,
                  nameVi: true,
                  nameEn: true,
                  thumbnail: true,
                },
              },
            },
          },
          payments: {
            select: {
              id: true,
              method: true,
              status: true,
              amount: true,
              paidAt: true,
            },
          },
          refundReports: {
            select: {
              id: true,
              status: true,
            },
          },
          _count: {
            select: {
              items: true,
            },
          },
        },
        skip: filters.skip,
        take: filters.take,
        orderBy: {
          [filters.sortBy || "createdAt"]: filters.sortOrder || "desc",
        },
      }),
      this.prisma.order.count({ where }),
    ]);

    return {
      data: orders,
      meta: {
        page: filters.page,
        limit: filters.limit,
        total,
        totalPages: Math.ceil(total / filters.limit!),
      },
    };
  }

  async findOrderByNumber(orderNumber: string, userId?: string) {
    const where: any = {
      orderNumber,
    };

    // If userId provided, ensure user can only see their own orders
    if (userId) {
      where.userId = userId;
    }

    const order = await this.prisma.order.findUnique({
      where,
      include: {
        items: {
          include: {
            product: {
              select: {
                id: true,
                nameVi: true,
                nameEn: true,
                thumbnail: true,
                images: true,
              },
            },
          },
        },
        payments: {
          select: {
            id: true,
            method: true,
            status: true,
            amount: true,
            paidAt: true,
            gatewayTransId: true,
          },
        },
        user: {
          select: {
            id: true,
            email: true,
            fullName: true,
          },
        },
        refundReports: {
          select: {
            id: true,
            reportNumber: true,
            status: true,
            reason: true,
            description: true,
            createdAt: true,
          },
        },
      },
    });

    if (!order) {
      throw new NotFoundException("Order not found");
    }

    return order;
  }

  async findAllOrders(filters: OrderFilterDto) {
    const where: any = {};

    // Apply filters
    if (filters.userId) {
      where.userId = filters.userId;
    }

    if (filters.status) {
      where.status = filters.status;
    }

    if (filters.startDate || filters.endDate) {
      where.createdAt = {};
      if (filters.startDate) {
        where.createdAt.gte = new Date(filters.startDate);
      }
      if (filters.endDate) {
        where.createdAt.lte = new Date(filters.endDate);
      }
    }

    const [orders, total] = await Promise.all([
      this.prisma.order.findMany({
        where,
        include: {
          user: {
            select: {
              id: true,
              email: true,
              fullName: true,
            },
          },
          items: {
            select: {
              id: true,
              productName: true,
              productSku: true,
              quantity: true,
              unitPrice: true,
              totalPrice: true,
              deliveredData: true,
              productId: true,
              product: {
                select: {
                  id: true,
                  nameVi: true,
                  nameEn: true,
                },
              },
            },
          },
          payments: {
            select: {
              id: true,
              method: true,
              status: true,
              amount: true,
              paidAt: true,
            },
          },
        },
        skip: filters.skip,
        take: filters.take,
        orderBy: {
          [filters.sortBy || "createdAt"]: filters.sortOrder || "desc",
        },
      }),
      this.prisma.order.count({ where }),
    ]);

    return {
      data: orders,
      meta: {
        page: filters.page,
        limit: filters.limit,
        total,
        totalPages: Math.ceil(total / filters.limit!),
      },
    };
  }

  async updateOrderStatus(
    orderId: string,
    status: OrderStatus,
    adminNote?: string,
  ) {
    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
    });

    if (!order) {
      throw new NotFoundException("Order not found");
    }

    const updatedOrder = await this.prisma.order.update({
      where: { id: orderId },
      data: {
        status,
        adminNote,
        ...(status === OrderStatus.CANCELLED && { cancelledAt: new Date() }),
        ...(status === OrderStatus.COMPLETED && { completedAt: new Date() }),
      },
    });

    // Send notification to customer on status change
    if (status === OrderStatus.COMPLETED) {
      this.sendOrderNotification(
        order.userId,
        order.orderNumber,
        "ORDER_COMPLETED",
      ).catch(console.error);
    } else if (status === OrderStatus.CANCELLED) {
      this.sendOrderNotification(
        order.userId,
        order.orderNumber,
        "ORDER_CANCELLED",
      ).catch(console.error);
    }

    return updatedOrder;
  }

  private async generateOrderNumber(): Promise<string> {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    // Find the last order number for today
    const today = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    const lastOrder = await this.prisma.order.findFirst({
      where: {
        createdAt: {
          gte: today,
        },
      },
      orderBy: {
        createdAt: "desc",
      },
      select: {
        orderNumber: true,
      },
    });

    let sequence = 1;
    if (lastOrder) {
      // Extract sequence number, handle potential parse errors
      const parts = lastOrder.orderNumber.split("-");
      if (parts.length >= 2) {
        const lastSequence = parseInt(parts[1].substring(0, 4)) || 0;
        sequence = lastSequence + 1;
      }
    }

    // Add random suffix to prevent collision in high-concurrency scenarios
    const randomSuffix = Math.random()
      .toString(36)
      .substring(2, 5)
      .toUpperCase();
    return `DA${year}${month}${day}-${String(sequence).padStart(4, "0")}${randomSuffix}`;
  }

  // =============================================
  // DELIVERY TRIGGER
  // =============================================

  /**
   * Trigger delivery for an order directly (without queue)
   * This is a fallback when Redis/BullMQ is not available
   */
  private async triggerDelivery(order: any): Promise<void> {
    console.log(
      `[OrdersService] Triggering delivery for order ${order.orderNumber}...`,
    );

    try {
      // Fetch fresh order with items
      const freshOrder = await this.prisma.order.findUnique({
        where: { id: order.id },
        include: { items: true },
      });

      if (!freshOrder) {
        console.error(
          `[OrdersService] Order ${order.id} not found for delivery`,
        );
        return;
      }

      if (freshOrder.status !== "PAID") {
        console.warn(
          `[OrdersService] Order ${order.orderNumber} status is ${freshOrder.status}, skipping delivery`,
        );
        return;
      }

      // Execute delivery
      await this.orderDeliveryService.deliverOrder(freshOrder);
      console.log(
        `[OrdersService] Order ${order.orderNumber} delivered successfully!`,
      );
    } catch (err: any) {
      console.error(
        `[OrdersService] Failed to deliver order ${order.orderNumber}:`,
        err.message,
      );
      throw err;
    }
  }

  // =============================================
  // NOTIFICATION HELPERS
  // =============================================

  private async sendOrderNotification(
    userId: string,
    orderNumber: string,
    type:
      | "ORDER_CREATED"
      | "PAYMENT_SUCCESS"
      | "ORDER_COMPLETED"
      | "ORDER_CANCELLED",
  ) {
    const notifications: Record<
      string,
      { titleVi: string; titleEn: string; messageVi: string; messageEn: string }
    > = {
      ORDER_CREATED: {
        titleVi: "Đơn hàng mới",
        titleEn: "New Order",
        messageVi: `Đơn hàng ${orderNumber} đã được tạo thành công.`,
        messageEn: `Order ${orderNumber} has been created successfully.`,
      },
      PAYMENT_SUCCESS: {
        titleVi: "Thanh toán thành công",
        titleEn: "Payment Successful",
        messageVi: `Đơn hàng ${orderNumber} đã được thanh toán thành công.`,
        messageEn: `Order ${orderNumber} has been paid successfully.`,
      },
      ORDER_COMPLETED: {
        titleVi: "Đơn hàng hoàn thành",
        titleEn: "Order Completed",
        messageVi: `Đơn hàng ${orderNumber} đã được hoàn thành. Cảm ơn bạn!`,
        messageEn: `Order ${orderNumber} has been completed. Thank you!`,
      },
      ORDER_CANCELLED: {
        titleVi: "Đơn hàng đã hủy",
        titleEn: "Order Cancelled",
        messageVi: `Đơn hàng ${orderNumber} đã bị hủy.`,
        messageEn: `Order ${orderNumber} has been cancelled.`,
      },
    };

    const content = notifications[type];
    if (!content) return;

    await this.notificationService.create(userId, {
      ...content,
      type,
      data: { orderNumber },
    });
  }

  private async notifyAdminsNewOrder(orderNumber: string, total: any) {
    // Get all admin users
    const admins = await this.prisma.user.findMany({
      where: {
        role: { in: ["ADMIN", "SUPER_ADMIN"] },
        status: "ACTIVE",
      },
      select: { id: true },
    });

    // Send notification to each admin
    for (const admin of admins) {
      await this.notificationService.create(admin.id, {
        titleVi: "🛒 Đơn hàng mới",
        titleEn: "🛒 New Order",
        messageVi: `Có đơn hàng mới ${orderNumber} - ${total}đ`,
        messageEn: `New order ${orderNumber} - ${total}đ`,
        type: "ADMIN_NEW_ORDER",
        data: { orderNumber, total: total.toString() },
      });
    }
  }
}
