import { Module } from '@nestjs/common';
import { TopupService } from './topup.service';
import { TopupController } from './topup.controller';
import { PrismaModule } from '../../database/prisma.module';
import { CommonModule } from '../../common/common.module';

@Module({
    imports: [PrismaModule, CommonModule],
    controllers: [TopupController],
    providers: [TopupService],
    exports: [TopupService],
})
export class TopupModule { }
