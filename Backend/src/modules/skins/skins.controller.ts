import { Controller, Get, Post, Body, Param, Patch, UseGuards, Req, Delete, Query, UseInterceptors, Inject } from '@nestjs/common';
import { CacheInterceptor, CacheTTL, CACHE_MANAGER } from '@nestjs/cache-manager';
import { Cache } from 'cache-manager';
import { SkinsService } from './skins.service';
import { CreateTradeDto } from './dto/create-trade.dto';
import { CreateSkinOrderDto } from './dto/create-skin-order.dto';
import { CreateSkinDto } from './dto/create-skin.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { Public } from '../../common/decorators/public.decorator';
import { UserRole } from '@prisma/client';
import { SkinPriceSyncService } from './skin-price-sync.service';
import { SettingsService } from '../settings/settings.service';

@Controller('skins')
export class SkinsController {
    constructor(
        private readonly skinsService: SkinsService,
        private readonly priceSyncService: SkinPriceSyncService,
        private readonly settingsService: SettingsService,
        @Inject(CACHE_MANAGER) private cacheManager: Cache,
    ) { }

    // =============================================
    // PUBLIC ENDPOINTS (Server-side paginated)
    // =============================================

    /**
     * Data version for client-side cache validation
     * Lightweight — only reads 1 setting + 1 count query
     */
    @Get('version')
    @Public()
    getVersion() {
        return this.skinsService.getVersion();
    }

    /**
     * ALL grouped skins for client-side Dexie cache preload
     * Returns ~500 groups (~250KB), cached 10 min server-side
     */
    @Get('grouped/all')
    @Public()
    @UseInterceptors(CacheInterceptor)
    @CacheTTL(600000) // 10 minutes
    findAllGrouped() {
        return this.skinsService.findAllGrouped();
    }

    /**
     * Grouped skins by weapon + skinType
     * Steam-like marketplace browsing
     * Cached for 5 minutes
     */
    @Get('grouped')
    @Public()
    @UseInterceptors(CacheInterceptor)
    @CacheTTL(300000) // 5 minutes
    findGrouped(
        @Query('weapon') weapon?: string,
        @Query('rarity') rarity?: string,
        @Query('search') search?: string,
        @Query('page') page?: string,
        @Query('limit') limit?: string,
    ) {
        return this.skinsService.findGrouped({
            weapon,
            rarity,
            search,
            page: page ? parseInt(page) : 1,
            limit: limit ? Math.min(parseInt(limit), 48) : 24,
        });
    }

    /**
     * All variants of a specific skin pattern
     * e.g., all AK-47 | Redline exteriors
     * Cached for 10 minutes
     */
    @Get('variants')
    @Public()
    @UseInterceptors(CacheInterceptor)
    @CacheTTL(600000) // 10 minutes
    findVariants(
        @Query('weapon') weapon: string,
        @Query('skinType') skinType: string,
        @Query('exterior') exterior?: string,
        @Query('statTrak') statTrak?: string,
        @Query('page') page?: string,
        @Query('limit') limit?: string,
    ) {
        return this.skinsService.findVariants({
            weapon,
            skinType,
            exterior,
            statTrak: statTrak !== undefined ? statTrak === 'true' : undefined,
            page: page ? parseInt(page) : 1,
            limit: limit ? Math.min(parseInt(limit), 50) : 20,
        });
    }

    /**
     * Search skins with server-side pagination
     * Cached for 2 minutes
     */
    @Get('search')
    @Public()
    @UseInterceptors(CacheInterceptor)
    @CacheTTL(120000) // 2 minutes
    searchSkins(
        @Query('q') q?: string,
        @Query('weapon') weapon?: string,
        @Query('rarity') rarity?: string,
        @Query('exterior') exterior?: string,
        @Query('statTrak') statTrak?: string,
        @Query('minPrice') minPrice?: string,
        @Query('maxPrice') maxPrice?: string,
        @Query('page') page?: string,
        @Query('limit') limit?: string,
    ) {
        return this.skinsService.searchPaginated({
            q,
            weapon,
            rarity,
            exterior,
            statTrak: statTrak !== undefined ? statTrak === 'true' : undefined,
            minPrice: minPrice ? parseFloat(minPrice) : undefined,
            maxPrice: maxPrice ? parseFloat(maxPrice) : undefined,
            page: page ? parseInt(page) : 1,
            limit: limit ? Math.min(parseInt(limit), 48) : 24,
        });
    }

    /**
     * Public filter options (weapons, rarities, exteriors)
     * Cached for 30 minutes
     */
    @Get('filters')
    @Public()
    @UseInterceptors(CacheInterceptor)
    @CacheTTL(1800000) // 30 minutes
    getPublicFilters() {
        return this.skinsService.getFilterOptions();
    }

    /**
     * Order pricing: All exterior + StatTrak combos with market + selling price
     * For the skins.vn-style order page
     */
    @Get('order-pricing')
    @Public()
    @UseInterceptors(CacheInterceptor)
    @CacheTTL(60000) // 1 minute (prices can change)
    getOrderPricing(
        @Query('weapon') weapon: string,
        @Query('skinType') skinType: string,
    ) {
        return this.skinsService.getOrderPricing(weapon, skinType);
    }

    /**
     * Available skins for a specific combo (for "Other Prices" table)
     */
    @Get('order-available')
    @Public()
    @UseInterceptors(CacheInterceptor)
    @CacheTTL(60000) // 1 minute
    getAvailableForCombo(
        @Query('weapon') weapon: string,
        @Query('skinType') skinType: string,
        @Query('exterior') exterior: string,
        @Query('statTrak') statTrak?: string,
        @Query('page') page?: string,
        @Query('limit') limit?: string,
    ) {
        return this.skinsService.getAvailableForCombo({
            weapon,
            skinType,
            exterior,
            statTrak: statTrak === 'true',
            page: page ? parseInt(page) : 1,
            limit: limit ? Math.min(parseInt(limit), 50) : 20,
        });
    }

    /**
     * Create a skin order (skins.vn style)
     * Deducts wallet + creates SkinTradeRequest
     */
    @Post('order')
    @UseGuards(JwtAuthGuard)
    createSkinOrder(@Req() req, @Body() dto: CreateSkinOrderDto) {
        return this.skinsService.createSkinOrder(req.user.id, dto);
    }

    /**
     * LEGACY: Get all available skins (kept for backward compatibility)
     */
    @Get('all')
    @Public()
    findAllAvailable(@Query('categoryId') categoryId?: string) {
        return this.skinsService.findAllAvailable(categoryId);
    }

    @Post()
    @UseGuards(JwtAuthGuard)
    createTradeRequest(@Req() req, @Body() dto: CreateTradeDto) {
        return this.skinsService.createTradeRequest(req.user.id, dto);
    }

    @Get('requests')
    @UseGuards(JwtAuthGuard)
    findMyRequests(@Req() req) {
        return this.skinsService.findAllRequests(req.user.id);
    }

    // =============================================
    // ADMIN ENDPOINTS
    // =============================================

    @Post('inventory')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(UserRole.ADMIN)
    createSkin(@Body() dto: CreateSkinDto) {
        return this.skinsService.createSkin(dto);
    }

    @Patch('inventory/:id/availability')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(UserRole.ADMIN)
    updateAvailability(
        @Param('id') id: string,
        @Body('isAvailable') isAvailable: boolean,
    ) {
        return this.skinsService.updateSkinAvailability(id, isAvailable);
    }

    @Patch('inventory/:id')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(UserRole.ADMIN)
    updateSkin(
        @Param('id') id: string,
        @Body() dto: any,
    ) {
        // If admin manually sets price, mark as overridden
        if (dto.price !== undefined) {
            dto.priceOverridden = true;
        }
        return this.skinsService.updateSkin(id, dto);
    }

    @Delete('inventory/:id')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(UserRole.ADMIN)
    deleteSkin(@Param('id') id: string) {
        return this.skinsService.deleteSkin(id);
    }

    // --- Admin Requests ---

    @Get('admin/requests')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(UserRole.ADMIN, UserRole.STAFF)
    getTradeRequests() {
        return this.skinsService.getTradeRequests();
    }

    @Patch('admin/requests/:id')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(UserRole.ADMIN, UserRole.STAFF)
    updateRequestStatus(
        @Param('id') id: string,
        @Body('status') status: any,
        @Req() req,
    ) {
        return this.skinsService.updateRequestStatus(id, status, req.user.id);
    }

    // --- Admin: Catalog Search ---

    @Get('admin/catalog')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(UserRole.ADMIN, UserRole.STAFF)
    searchCatalog(
        @Query('search') search?: string,
        @Query('weapon') weapon?: string,
        @Query('rarity') rarity?: string,
        @Query('exterior') exterior?: string,
        @Query('isAvailable') isAvailable?: string,
        @Query('page') page?: string,
        @Query('limit') limit?: string,
    ) {
        return this.skinsService.findAllAdmin({
            search,
            weapon,
            rarity,
            exterior,
            isAvailable: isAvailable !== undefined ? isAvailable === 'true' : undefined,
            page: page ? parseInt(page) : 1,
            limit: limit ? Math.min(parseInt(limit), 50) : 20,
        });
    }

    @Get('admin/filters')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(UserRole.ADMIN, UserRole.STAFF)
    getFilterOptions() {
        return this.skinsService.getFilterOptions();
    }

    @Post('admin/sync-prices')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(UserRole.ADMIN)
    syncPrices() {
        return this.priceSyncService.triggerSync();
    }

    /**
     * Admin: Recalculate all skin prices using markup from settings
     * Also invalidates all skins cache
     */
    @Post('admin/recalculate-prices')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(UserRole.ADMIN)
    async recalculatePrices() {
        const markup = await this.settingsService.getValue<number>('skins.markup', 15);
        const result = await this.skinsService.recalculatePrices(markup);

        // Invalidate skins cache
        try {
            const stores = (this.cacheManager as any).stores || (this.cacheManager as any).store;
            if (stores?.reset) await stores.reset();
        } catch { /* Cache reset is best-effort */ }

        return result;
    }

    /**
     * Admin: Assign estimated market prices to skins that don't have one.
     * Equivalent to running: npx tsx scripts/assign-estimated-prices.ts
     */
    @Post('admin/assign-estimated-prices')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(UserRole.ADMIN)
    async assignEstimatedPrices() {
        const result = await this.skinsService.assignEstimatedPrices();

        // Invalidate skins cache
        try {
            const stores = (this.cacheManager as any).stores || (this.cacheManager as any).store;
            if (stores?.reset) await stores.reset();
        } catch { /* Cache reset is best-effort */ }

        return result;
    }
}
