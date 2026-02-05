import { Module, forwardRef } from '@nestjs/common';
import { OrdersService } from './orders.service';
import { OrderDeliveryService } from './order-delivery.service';
import { OrdersController } from './orders.controller';
import { WalletModule } from '../wallet/wallet.module';
import { PaymentsModule } from '../payments/payments.module';
import { NotificationModule } from '../notification/notification.module';

import { JobsModule } from '../../jobs/jobs.module';

@Module({
  imports: [
    forwardRef(() => WalletModule),
    forwardRef(() => PaymentsModule),
    forwardRef(() => JobsModule),
    forwardRef(() => NotificationModule),
  ],
  controllers: [OrdersController],
  providers: [OrdersService, OrderDeliveryService],
  exports: [OrdersService, OrderDeliveryService],
})
export class OrdersModule { }
