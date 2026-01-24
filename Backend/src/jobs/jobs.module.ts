import { Module } from '@nestjs/common';
import { OrdersModule } from '../modules/orders/orders.module';
import { OrderDeliveryJob } from './order-delivery.job';

@Module({
  imports: [OrdersModule],
  providers: [OrderDeliveryJob],
  exports: [OrderDeliveryJob],
})
export class JobsModule {}