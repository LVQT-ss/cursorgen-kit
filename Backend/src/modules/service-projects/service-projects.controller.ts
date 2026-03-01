import { Controller, Get, Post, Patch, Body, Param, Query, Req, UseGuards } from '@nestjs/common';
import { ServiceProjectsService } from './service-projects.service';
import { CreateProjectDto } from './dto/create-project.dto';
import { SendQuoteDto, UpdateProgressDto, UpdateDeliveryDto, UpdateStatusDto, CancelProjectDto, CustomerRevisionDto } from './dto/update-project.dto';
import { ProjectFilterDto } from './dto/project-filter.dto';
import { CreateProjectMessageDto } from './dto/create-message.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { UserRole } from '@prisma/client';

@Controller('service-projects')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ServiceProjectsController {
    constructor(private readonly service: ServiceProjectsService) { }

    // ============================================
    // ADMIN ENDPOINTS (must be before :id routes)
    // ============================================

    @Get('admin/all')
    @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
    async adminGetAll(@Query() filters: ProjectFilterDto) {
        return this.service.adminGetAll(filters);
    }

    @Get('admin/stats')
    @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
    async adminGetStats() {
        return this.service.adminGetStats();
    }

    @Get('admin/:id')
    @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
    async adminGetProject(@Param('id') id: string) {
        return this.service.adminGetProject(id);
    }

    @Patch('admin/:id/quote')
    @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
    async adminSendQuote(@Param('id') id: string, @Body() dto: SendQuoteDto, @Req() req) {
        return this.service.adminSendQuote(id, dto, req.user.id);
    }

    @Patch('admin/:id/status')
    @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
    async adminUpdateStatus(@Param('id') id: string, @Body() dto: UpdateStatusDto, @Req() req) {
        return this.service.adminUpdateStatus(id, dto.status, req.user.id, dto.adminNote);
    }

    @Patch('admin/:id/progress')
    @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
    async adminUpdateProgress(@Param('id') id: string, @Body() dto: UpdateProgressDto) {
        return this.service.adminUpdateProgress(id, dto);
    }

    @Patch('admin/:id/delivery')
    @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
    async adminUpdateDelivery(@Param('id') id: string, @Body() dto: UpdateDeliveryDto) {
        return this.service.adminUpdateDelivery(id, dto);
    }

    @Post('admin/:id/messages')
    @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
    async adminSendMessage(@Param('id') id: string, @Body() dto: CreateProjectMessageDto, @Req() req) {
        return this.service.adminSendMessage(id, req.user.id, dto);
    }

    @Patch('admin/:id/cancel')
    @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
    async adminCancel(@Param('id') id: string, @Body() dto: CancelProjectDto, @Req() req) {
        return this.service.adminCancel(id, req.user.id, dto);
    }

    // ============================================
    // CUSTOMER ENDPOINTS
    // ============================================

    @Post()
    async create(@Req() req, @Body() dto: CreateProjectDto) {
        return this.service.create(req.user.id, dto);
    }

    @Get()
    async findAll(@Req() req) {
        return this.service.findUserProjects(req.user.id);
    }

    @Get(':id')
    async findOne(@Param('id') id: string, @Req() req) {
        return this.service.findUserProject(id, req.user.id);
    }

    @Post(':id/messages')
    async sendMessage(@Param('id') id: string, @Body() dto: CreateProjectMessageDto, @Req() req) {
        return this.service.customerSendMessage(id, req.user.id, dto);
    }

    @Patch(':id/approve')
    async approve(@Param('id') id: string, @Req() req) {
        return this.service.customerApprove(id, req.user.id);
    }

    @Patch(':id/revision')
    async requestRevision(@Param('id') id: string, @Body() dto: CustomerRevisionDto, @Req() req) {
        return this.service.customerRequestRevision(id, req.user.id, dto);
    }

    @Post(':id/pay-deposit')
    async payDeposit(@Param('id') id: string, @Req() req) {
        return this.service.payDeposit(id, req.user.id);
    }

    @Post(':id/pay-final')
    async payFinal(@Param('id') id: string, @Req() req) {
        return this.service.customerPayFinal(id, req.user.id);
    }

    @Patch(':id/rate')
    async rateProject(@Param('id') id: string, @Body() dto: { rating: number; review?: string }, @Req() req) {
        return this.service.customerRate(id, req.user.id, dto);
    }
}
