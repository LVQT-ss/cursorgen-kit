import { Module } from '@nestjs/common';
import { SkinsService } from './skins.service';
import { SkinsController } from './skins.controller';
import { PrismaModule } from '../../database/prisma.module';
import { CommonModule } from '../../common/common.module';

@Module({
    imports: [PrismaModule, CommonModule],
    controllers: [SkinsController],
    providers: [SkinsService],
    exports: [SkinsService],
})
export class SkinsModule { }
