import {
  Controller,
  Get,
  Query,
  UseGuards,
} from '@nestjs/common';
import { WalletService } from './wallet.service';
import { WalletFilterDto } from './dto/wallet-filter.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@Controller('wallet')
@UseGuards(JwtAuthGuard)
export class WalletController {
  constructor(private readonly walletService: WalletService) {}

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
}