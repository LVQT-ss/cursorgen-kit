import {
  Controller,
  Get,
  Query,
  UseGuards,
  Post,
  Body,
} from '@nestjs/common';
import { WalletService } from './wallet.service';
import { WalletFilterDto } from './dto/wallet-filter.dto';
import { CreateDepositDto } from './dto/create-deposit.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@Controller('wallet')
@UseGuards(JwtAuthGuard)
export class WalletController {
  constructor(private readonly walletService: WalletService) { }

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

  @Post('deposit')
  createDeposit(
    @CurrentUser('id') userId: string,
    @Body() dto: CreateDepositDto,
  ) {
    return this.walletService.createDeposit(userId, dto);
  }
}