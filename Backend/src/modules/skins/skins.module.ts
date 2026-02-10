import { Module, forwardRef } from '@nestjs/common';
import { SkinsService } from './skins.service';
import { SkinsController } from './skins.controller';
import { PrismaModule } from '../../database/prisma.module';
import { CommonModule } from '../../common/common.module';
import { WalletModule } from '../wallet/wallet.module';
import { SkinPriceSyncService } from './skin-price-sync.service';

@Module({
    imports: [PrismaModule, CommonModule, forwardRef(() => WalletModule)],
    controllers: [SkinsController],
    providers: [SkinsService, SkinPriceSyncService],
    exports: [SkinsService],
})
export class SkinsModule { }
