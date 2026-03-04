import {
  Controller,
  Get,
  Query,
  UseGuards,
  Post,
  Body,
  Param,
  Inject,
  forwardRef,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { WalletService } from './wallet.service';
import { WalletFilterDto } from './dto/wallet-filter.dto';
import { CreateDepositDto } from './dto/create-deposit.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { PaymentsService } from '../payments/payments.service';

@Controller('wallet')
@UseGuards(JwtAuthGuard)
export class WalletController {
  constructor(
    private readonly walletService: WalletService,
    @Inject(forwardRef(() => PaymentsService))
    private readonly paymentsService: PaymentsService,
  ) { }

  @Get()
  getWallet(@CurrentUser('id') userId: string) {
    return this.walletService.getWalletBalance(userId);
  }

  @Get('transactions')
  getTransactions(
    @CurrentUser('id') userId: string,
    @Query() filters: WalletFilterDto,
  ) {
    return this.walletService.getWalletTransactions(userId, filters);
  }

  @Get('stats')
  getStats(@CurrentUser('id') userId: string) {
    return this.walletService.getWalletStats(userId);
  }

  @Get('pending-deposits')
  getPendingDeposits(@CurrentUser('id') userId: string) {
    return this.walletService.getPendingDeposits(userId);
  }

  @Post('deposit')
  createDeposit(
    @CurrentUser('id') userId: string,
    @Body() dto: CreateDepositDto,
  ) {
    return this.walletService.createDeposit(userId, dto);
  }

  @Post('deposit/confirm-all')
  @Throttle({ default: { ttl: 60000, limit: 6 } }) // Max 6 confirm-all calls per minute
  confirmDeposits(@CurrentUser('id') userId: string) {
    return this.paymentsService.confirmAllPendingDeposits(userId);
  }

  @Post('deposit/:id/cancel')
  @Throttle({ default: { ttl: 60000, limit: 10 } }) // Max 10 cancels per minute
  cancelDeposit(
    @CurrentUser('id') userId: string,
    @Param('id') paymentId: string,
  ) {
    return this.walletService.cancelDeposit(userId, paymentId);
  }
}