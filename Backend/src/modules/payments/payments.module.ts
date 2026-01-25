import { Module, forwardRef } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { PaymentsService } from './payments.service';
import { PayOSService } from './services/payos.service';
import { PayPalService } from './services/paypal.service';
import { PaymentsController } from './payments.controller';

import { WalletModule } from '../wallet/wallet.module';

@Module({
  imports: [
    HttpModule,
    forwardRef(() => WalletModule),
  ],
  controllers: [PaymentsController],
  providers: [PaymentsService, PayOSService, PayPalService],
  exports: [PaymentsService],
})
export class PaymentsModule { }