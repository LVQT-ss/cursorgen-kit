import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiResponse } from '@nestjs/swagger';
import { DepositPromotionsService } from './deposit-promotions.service';
import { CreateDepositPromotionDto } from './dto/create-deposit-promotion.dto';
import { UpdateDepositPromotionDto } from './dto/update-deposit-promotion.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { UserRole } from '@prisma/client';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Public } from '../../common/decorators/public.decorator';

@ApiTags('Deposit Promotions')
@Controller('deposit-promotions')
export class DepositPromotionsController {
    constructor(private readonly depositPromotionsService: DepositPromotionsService) { }

    @Post()
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(UserRole.SUPER_ADMIN)
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Create deposit promotion (SUPER_ADMIN only)' })
    @ApiResponse({ status: 201, description: 'Promotion created successfully' })
    create(
        @Body() createDepositPromotionDto: CreateDepositPromotionDto,
        @CurrentUser() user: any,
    ) {
        return this.depositPromotionsService.create(createDepositPromotionDto, user.id);
    }

    @Get()
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN)
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Get all promotions (ADMIN only)' })
    @ApiResponse({ status: 200, description: 'List of all promotions' })
    findAll() {
        return this.depositPromotionsService.findAll();
    }

    @Get('active')
    @Public()
    @ApiOperation({ summary: 'Get active promotion (PUBLIC)' })
    @ApiResponse({ status: 200, description: 'Active promotion or null' })
    findActive() {
        return this.depositPromotionsService.findActive();
    }

    @Get(':id')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(UserRole.SUPER_ADMIN, UserRole.ADMIN)
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Get promotion by ID (ADMIN only)' })
    @ApiResponse({ status: 200, description: 'Promotion details' })
    findOne(@Param('id') id: string) {
        return this.depositPromotionsService.findOne(id);
    }

    @Patch(':id')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(UserRole.SUPER_ADMIN)
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Update promotion (SUPER_ADMIN only)' })
    @ApiResponse({ status: 200, description: 'Promotion updated successfully' })
    update(@Param('id') id: string, @Body() updateDepositPromotionDto: UpdateDepositPromotionDto) {
        return this.depositPromotionsService.update(id, updateDepositPromotionDto);
    }

    @Delete(':id')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(UserRole.SUPER_ADMIN)
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Deactivate promotion (SUPER_ADMIN only)' })
    @ApiResponse({ status: 200, description: 'Promotion deactivated successfully' })
    remove(@Param('id') id: string) {
        return this.depositPromotionsService.deactivate(id);
    }
}
