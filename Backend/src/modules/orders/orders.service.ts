import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { OrderFilterDto } from './dto/order-filter.dto';
import { OrderStatus } from '@prisma/client';

@Injectable()
export class OrdersService {
  constructor(private prisma: PrismaService) { }

  async createOrder(userId: string, dto: CreateOrderDto) {
    // Validate order items exist and prices are correct
    for (const item of dto.items) {
      const product = await this.prisma.product.findUnique({
        where: { id: item.productId },
        select: {
          id: true,
          price: true,
          status: true,
          nameVi: true,
          nameEn: true,
        },
      });

      if (!product) {
        throw new NotFoundException(`Product ${item.productId} not found`);
      }

      if (product.status !== 'ACTIVE') {
        throw new BadRequestException(`Product ${product.nameVi} is not available`);
      }

      // Price validation will be done in payment service with Redis cache
      // For now, we trust the frontend price
    }

    let retries = 3;
    while (retries > 0) {
      try {
        // Generate order number
        const orderNumber = await this.generateOrderNumber();

        return await this.prisma.$transaction(async (tx) => {
          // Check if order number already exists in this transaction scope (safety double check)
          const existing = await tx.order.findUnique({ where: { orderNumber } });
          if (existing) throw new Error('Retry'); // Trigger retry

          // Create order (PENDING status)
          const order = await tx.order.create({
            data: {
              orderNumber,
              userId,
              status: OrderStatus.PENDING,
              subtotal: dto.subtotal,
              discount: dto.discount || 0,
              total: dto.total,
              customerEmail: '', // Will be filled from user data
              note: dto.note,
              items: {
                create: dto.items.map(item => ({
                  productId: item.productId,
                  productName: item.productName,
                  productSku: item.productSku,
                  quantity: item.quantity,
                  unitPrice: item.unitPrice,
                  totalPrice: item.totalPrice,
                })),
              },
            },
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
            },
          });

          // Create payment record
          const payment = await tx.payment.create({
            data: {
              orderId: order.id,
              userId,
              method: dto.paymentMethod as any,
              amount: order.total,
              status: 'PENDING',
            },
          });

          return {
            order,
            payment,
            orderNumber: order.orderNumber,
            amount: order.total,
          };
        });
      } catch (error) {
        if (error.code === 'P2002' || error.message === 'Retry') {
          retries--;
          await new Promise(res => setTimeout(res, 50)); // Small delay to desync
          continue;
        }
        throw error;
      }
    }
    throw new BadRequestException('System busy, please try again.');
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
          _count: {
            select: {
              items: true,
            },
          },
        },
        skip: filters.skip,
        take: filters.take,
        orderBy: {
          [filters.sortBy || 'createdAt']: filters.sortOrder || 'desc',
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
      throw new NotFoundException('Order not found');
    }

    // Decrypt delivered data if order is completed
    if (order.status === OrderStatus.COMPLETED) {
      // This will be handled by delivery service
      // For now, return as is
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
            include: {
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
          [filters.sortBy || 'createdAt']: filters.sortOrder || 'desc',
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

  async updateOrderStatus(orderId: string, status: OrderStatus, adminNote?: string) {
    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
    });

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    return this.prisma.order.update({
      where: { id: orderId },
      data: {
        status,
        adminNote,
        ...(status === OrderStatus.CANCELLED && { cancelledAt: new Date() }),
        ...(status === OrderStatus.COMPLETED && { completedAt: new Date() }),
      },
    });
  }

  private async generateOrderNumber(): Promise<string> {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    // Find the last order number for today
    const today = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    const lastOrder = await this.prisma.order.findFirst({
      where: {
        createdAt: {
          gte: today,
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
      select: {
        orderNumber: true,
      },
    });

    let sequence = 1;
    if (lastOrder) {
      const lastSequence = parseInt(lastOrder.orderNumber.split('-')[1]);
      sequence = lastSequence + 1;
    }

    return `DA${year}${month}${day}-${String(sequence).padStart(4, '0')}`;
  }
}