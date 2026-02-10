import { Controller, Get, Post, Body, Param, Patch, Delete, UseGuards, Req, Query } from '@nestjs/common';
import { TopupService } from './topup.service';
import { CreateTopupDto } from './dto/create-topup.dto';
import { CreateServiceDto } from './dto/create-service.dto';
import { UpdateServiceDto } from './dto/update-service.dto';
import { UpdateTopupStatusDto } from './dto/update-topup-status.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { Public } from '../../common/decorators/public.decorator';
import { UserRole } from '@prisma/client';

@Controller('topup')
@UseGuards(JwtAuthGuard, RolesGuard)
export class TopupController {
    constructor(private readonly topupService: TopupService) { }

    // ============================================
    // SERVICE MANAGEMENT ENDPOINTS (Admin)
    // MUST BE BEFORE :id routes to avoid conflicts
    // ============================================

    @Get('services/all')
    @Roles(UserRole.ADMIN)
    async getAllServicesAdmin(@Query('categoryId') categoryId?: string) {
        return this.topupService.findAllServicesAdmin(categoryId);
    }

    @Get('services')
    @Public()
    findAllServices(@Query('categoryId') categoryId?: string) {
        return this.topupService.findAllServices(categoryId);
    }

    @Get('services/slug/:slug')
    @Public()
    findServiceBySlug(@Param('slug') slug: string) {
        return this.topupService.findServiceBySlug(slug);
    }

    @Post('services')
    @Roles(UserRole.ADMIN)
    async createService(@Body() dto: CreateServiceDto) {
        return this.topupService.createService(dto);
    }

    @Patch('services/:id')
    @Roles(UserRole.ADMIN)
    async updateService(@Param('id') id: string, @Body() dto: UpdateServiceDto) {
        return this.topupService.updateService(id, dto);
    }

    @Delete('services/:id')
    @Roles(UserRole.ADMIN)
    async deleteService(@Param('id') id: string) {
        return this.topupService.deleteService(id);
    }

    // ============================================
    // ADMIN PENDING REQUESTS
    // ============================================

    @Get('admin/pending')
    @Roles(UserRole.ADMIN, UserRole.STAFF)
    async getPendingRequests() {
        return this.topupService.getPendingRequests();
    }

    @Get('admin/:id/credentials')
    @Roles(UserRole.ADMIN, UserRole.STAFF)
    async getCredentials(@Param('id') id: string) {
        return this.topupService.getRequestCredentials(id);
    }

    // ============================================
    // TOPUP REQUESTS (User)
    // ============================================

    @Post()
    create(@Req() req, @Body() dto: CreateTopupDto) {
        return this.topupService.create(req.user.id, dto);
    }

    @Get()
    findAll(@Req() req) {
        const userId = req.user.role === UserRole.ADMIN ? undefined : req.user.id;
        return this.topupService.findAll(userId);
    }

    @Get(':id')
    findOne(@Param('id') id: string, @Req() req) {
        const userId = req.user.role === UserRole.ADMIN ? undefined : req.user.id;
        return this.topupService.findOne(id, userId);
    }

    @Patch(':id/status')
    @Roles(UserRole.ADMIN, UserRole.STAFF)
    updateStatus(
        @Param('id') id: string,
        @Body() dto: UpdateTopupStatusDto,
        @Req() req,
    ) {
        return this.topupService.updateStatus(id, dto, req.user.id);
    }
}
