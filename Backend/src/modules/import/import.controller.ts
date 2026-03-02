import { Controller, Post, UseGuards, Body, Get, Query } from '@nestjs/common';
import { ImportService } from './import.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { UserRole } from '@prisma/client';

@Controller('import')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN)
export class ImportController {
    constructor(private readonly importService: ImportService) { }

    // ============================================
    // STEAM GAMES → Products (domain type = ACCOUNT)
    // ============================================

    /**
     * Import all AAA Steam games into Products table
     * Creates/finds Category under ACCOUNT domain type
     * Each game becomes a Product with type GAME_ACCOUNT
     */
    @Post('steam-games')
    async importSteamGames(
        @Body() body?: { limit?: number; offset?: number },
    ) {
        return this.importService.importSteamGames(body?.limit, body?.offset);
    }

    /**
     * Import popular Steam games only (curated list of AAA titles)
     * Faster than full import, focuses on popular titles
     */
    @Post('steam-games/popular')
    async importPopularSteamGames() {
        return this.importService.importPopularSteamGames();
    }

    // ============================================
    // GACHA GAMES → TopupServices (domain type = SERVICE)
    // ============================================

    /**
     * Import all gacha games + pricing options into GameTopupService
     * Creates/finds Category under SERVICE domain type
     * Each game becomes a GameTopupService with pricingOptions
     */
    @Post('gacha-games')
    async importGachaGames() {
        return this.importService.importGachaGames();
    }

    // ============================================
    // FULL IMPORT (Both)
    // ============================================

    /**
     * Import everything: popular Steam games + gacha games
     */
    @Post('all')
    async importAll() {
        const [steamResult, gachaResult] = await Promise.all([
            this.importService.importPopularSteamGames(),
            this.importService.importGachaGames(),
        ]);

        return {
            message: 'Full import completed',
            steam: steamResult,
            gacha: gachaResult,
        };
    }

    // ============================================
    // SYNC (Manual fetch from Steam API)
    // ============================================

    /**
     * Fetch latest prices, images, descriptions from Steam API
     * and update all existing game products in DB
     * (like Skinport sync but manual trigger, no cron)
     */
    @Post('sync-steam-prices')
    async syncSteamPrices() {
        return this.importService.syncSteamPrices();
    }

    /**
     * Re-fetch ALL game info from Steam API including new TIER 2 SEO fields:
     * aboutGame, categories, languages, recommendations, requiredAge
     * Updates ALL existing game products in DB
     */
    @Post('refresh-game-info')
    async refreshGameInfo() {
        return this.importService.refreshAllGameInfo();
    }

    /**
     * Check import status / stats
     */
    @Get('stats')
    async getImportStats() {
        return this.importService.getImportStats();
    }

    // ============================================
    // PLAN GENERATION
    // ============================================

    /**
     * Generate default plans (Standard/Deluxe) for all existing Steam games
     * that don't already have plans. Standard = current price, Deluxe = +20,000đ.
     */
    @Post('generate-default-plans')
    async generateDefaultPlans() {
        return this.importService.generateDefaultPlans();
    }

    // ============================================
    // REROLL ACCOUNTS (từ REROLL_ACCOUNTS trong import.data.ts)
    // ============================================

    /**
     * Import game reroll accounts (parent products only)
     * Data từ REROLL_ACCOUNTS, plans sẽ thêm sau
     */
    @Post('reroll-accounts')
    async importRerollAccounts() {
        return this.importService.importRerollAccounts();
    }
}
