import { Module } from '@nestjs/common';
import { OrdersService } from './orders.service';
import { OrderDeliveryService } from './order-delivery.service';
import { OrdersController } from './orders.controller';

@Module({
  controllers: [OrdersController],
  providers: [OrdersService, OrderDeliveryService],
  exports: [OrdersService, OrderDeliveryService],
})
export class OrdersModule {}