import { Module } from '@nestjs/common';
import { RefundReportsController } from './refund-reports.controller';
import { RefundReportsStaffController } from './refund-reports-staff.controller';
import { RefundReportsService } from './refund-reports.service';
import { WalletModule } from '../wallet/wallet.module';
import { NotificationModule } from '../notification/notification.module';

@Module({
  imports: [WalletModule, NotificationModule],
  controllers: [RefundReportsController, RefundReportsStaffController],
  providers: [RefundReportsService],
  exports: [RefundReportsService],
})
export class RefundReportsModule {}
