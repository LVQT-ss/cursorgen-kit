import { Module, forwardRef } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { PaymentsService } from './payments.service';
import { PayOSService } from './services/payos.service';
import { PayPalService } from './services/paypal.service';
import { PaymentsController } from './payments.controller';

import { WalletModule } from '../wallet/wallet.module';
import { DepositPromotionsModule } from '../deposit-promotions/deposit-promotions.module';
import { SettingsModule } from '../settings/settings.module';

@Module({
  imports: [
    HttpModule,
    forwardRef(() => WalletModule),
    DepositPromotionsModule,
    SettingsModule,
  ],
  controllers: [PaymentsController],
  providers: [PaymentsService, PayOSService, PayPalService],
  exports: [PaymentsService, PayOSService],
})
export class PaymentsModule { }