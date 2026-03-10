import { Module, forwardRef } from "@nestjs/common";
// import { BullModule } from '@nestjs/bullmq'; // DISABLED - using direct delivery
import { OrdersModule } from "../modules/orders/orders.module";
import { OrderDeliveryJob } from "./order-delivery.job";
// import { OrderQueueService } from './queues/order.queue'; // DISABLED
// import { OrderProcessor } from './processors/order.processor'; // DISABLED
import { PrismaModule } from "../database/prisma.module";

@Module({
  imports: [
    forwardRef(() => OrdersModule),
    PrismaModule,
    // DISABLED - Queue not needed, using direct delivery
    // BullModule.registerQueue({
    //   name: 'orders',
    // }),
  ],
  providers: [
    OrderDeliveryJob, // Keep cron job for fallback delivery
    // OrderQueueService, // DISABLED
    // OrderProcessor, // DISABLED
  ],
  exports: [
    OrderDeliveryJob, // Keep cron job export
    // OrderQueueService, // DISABLED
  ],
})
export class JobsModule {}
