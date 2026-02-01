import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { LeaderboardService } from './leaderboard.service';
import { Public } from '../../common/decorators/public.decorator';

@Controller('leaderboard')
export class LeaderboardController {
    constructor(private readonly leaderboardService: LeaderboardService) { }

    @Public()
    @Public()
    @Get('wallet')
    async getWallet() {
        console.log('GET /leaderboard/wallet called');
        try {
            const data = await this.leaderboardService.getTopWallet(100);
            console.log('getTopWallet success, count:', data?.length);
            return data;
        } catch (error) {
            console.error('getTopWallet failed:', error);
            throw error;
        }
    }

    // Note: Other stats are exposed via Sync Dump, but keeping these for API testing/real-time checks.
}
