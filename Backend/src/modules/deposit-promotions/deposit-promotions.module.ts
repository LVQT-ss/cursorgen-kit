import { Module } from '@nestjs/common';
import { DepositPromotionsService } from './deposit-promotions.service';
import { DepositPromotionsController } from './deposit-promotions.controller';
import { PrismaModule } from '../../database/prisma.module';

@Module({
    imports: [PrismaModule],
    controllers: [DepositPromotionsController],
    providers: [DepositPromotionsService],
    exports: [DepositPromotionsService],
})
export class DepositPromotionsModule { }
