import { Module } from "@nestjs/common";
import { OrdersModule } from "../modules/orders/orders.module";
import { OrderDeliveryJob } from "./order-delivery.job";
import { PrismaModule } from "../database/prisma.module";

@Module({
  imports: [
    OrdersModule,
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
export class JobsModule { }
