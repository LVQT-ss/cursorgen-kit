import { Module, forwardRef } from "@nestjs/common";
import { OrdersService } from "./orders.service";
import { OrderDeliveryService } from "./order-delivery.service";
import { OrderDeliveryListener } from "./order-delivery.listener";
import { OrdersController } from "./orders.controller";
import { WalletModule } from "../wallet/wallet.module";
import { PaymentsModule } from "../payments/payments.module";
import { CommonModule } from "../../common/common.module";
import { MailModule } from "../mail/mail.module";

@Module({
  imports: [
    CommonModule,
    MailModule,
    forwardRef(() => WalletModule),
    forwardRef(() => PaymentsModule),
  ],
  controllers: [OrdersController],
  providers: [OrdersService, OrderDeliveryService, OrderDeliveryListener],
  exports: [OrdersService, OrderDeliveryService],
})
export class OrdersModule { }

