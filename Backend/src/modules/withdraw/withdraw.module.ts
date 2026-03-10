import { Module } from "@nestjs/common";
import { WithdrawService } from "./withdraw.service";
import { WithdrawController } from "./withdraw.controller";
import { WalletModule } from "../wallet/wallet.module";

@Module({
  imports: [WalletModule],
  controllers: [WithdrawController],
  providers: [WithdrawService],
  exports: [WithdrawService],
})
export class WithdrawModule {}
