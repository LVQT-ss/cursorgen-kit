import { Module } from '@nestjs/common';
import { SyncService } from './sync.service';
import { SyncController } from './sync.controller';
import { PrismaModule } from '../../database/prisma.module';
import { LeaderboardModule } from '../leaderboard/leaderboard.module';

@Module({
    imports: [PrismaModule, LeaderboardModule],
    controllers: [SyncController],
    providers: [SyncService],
})
export class SyncModule { }
