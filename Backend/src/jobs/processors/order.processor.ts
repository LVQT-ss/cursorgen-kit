import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { Logger } from '@nestjs/common';
import { OrderDeliveryService } from '../../modules/orders/order-delivery.service';
import { PrismaService } from '../../database/prisma.service';

@Processor('orders')
export class OrderProcessor extends WorkerHost {
    private readonly logger = new Logger(OrderProcessor.name);

    constructor(
        private readonly orderDeliveryService: OrderDeliveryService,
        private readonly prisma: PrismaService,
    ) {
        super();
    }

    async process(job: Job<{ orderId: string }, any, string>): Promise<any> {
        const { orderId } = job.data;
        this.logger.log(`[OrderProcessor] Processing delivery for order ${orderId}...`);

        try {
            // 1. Fetch Order
            const order = await this.prisma.order.findUnique({
                where: { id: orderId },
                include: { items: true },
            });

            if (!order) {
                throw new Error(`Order ${orderId} not found`);
            }

            if (order.status !== 'PAID' && order.status !== 'PENDING') {
                this.logger.warn(`Order ${orderId} status is ${order.status}, skipping delivery.`);
                return;
            }

            // 2. Deliver
            // Note: deliverOrder typically updates the status to COMPLETED
            await this.orderDeliveryService.deliverOrder(order);

            this.logger.log(`[OrderProcessor] Order ${orderId} delivered successfully`);
            return { success: true, orderId };

        } catch (error) {
            this.logger.error(`[OrderProcessor] Failed to deliver order ${orderId}:`, error);
            throw error; // Triggers BullMQ retry
        }
    }
}
