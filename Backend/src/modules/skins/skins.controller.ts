import { Controller, Get, Post, Body, Param, Patch, UseGuards, Req, Delete, Query } from '@nestjs/common';
import { SkinsService } from './skins.service';
import { CreateTradeDto } from './dto/create-trade.dto';
import { CreateSkinDto } from './dto/create-skin.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { Public } from '../../common/decorators/public.decorator';
import { UserRole } from '@prisma/client';
import { SkinPriceSyncService } from './skin-price-sync.service';

@Controller('skins')
export class SkinsController {
    constructor(
        private readonly skinsService: SkinsService,
        private readonly priceSyncService: SkinPriceSyncService,
    ) { }

    @Get()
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

    // --- Admin ---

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
        @Body() dto: any, // Basic Update DTO
    ) {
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
        @Body('status') status: any, // Typed as SkinTradeStatus in service
        @Req() req,
    ) {
        return this.skinsService.updateRequestStatus(id, status, req.user.id);
    }

    // --- Admin: Catalog Search (server-side pagination for 33k skins) ---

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
}
