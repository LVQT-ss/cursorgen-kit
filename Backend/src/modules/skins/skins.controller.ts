import { Controller, Get, Post, Body, Param, Patch, UseGuards, Req, Delete, Query } from '@nestjs/common';
import { SkinsService } from './skins.service';
import { CreateTradeDto } from './dto/create-trade.dto';
import { CreateSkinDto } from './dto/create-skin.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { Public } from '../../common/decorators/public.decorator';
import { UserRole } from '@prisma/client';

@Controller('skins')
export class SkinsController {
    constructor(private readonly skinsService: SkinsService) { }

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
}
