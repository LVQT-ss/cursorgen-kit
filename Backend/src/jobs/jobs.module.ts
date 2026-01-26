import { Module, forwardRef } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { OrdersModule } from '../modules/orders/orders.module';
import { OrderDeliveryJob } from './order-delivery.job';
import { OrderQueueService } from './queues/order.queue';
import { OrderProcessor } from './processors/order.processor';
import { PrismaModule } from '../database/prisma.module';

@Module({
  imports: [
    forwardRef(() => OrdersModule),
    PrismaModule,
    BullModule.registerQueue({
      name: 'orders',
    }),
  ],
  providers: [
    OrderDeliveryJob,
    OrderQueueService,
    OrderProcessor,
  ],
  exports: [
    OrderDeliveryJob,
    OrderQueueService,
  ],
})
export class JobsModule { }