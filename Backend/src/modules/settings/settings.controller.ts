import { Controller, Get, Post, Patch, Delete, Body, Param, Query, Req, UseGuards } from '@nestjs/common';
import { SettingsService } from './settings.service';
import { CreateSettingDto, UpdateSettingDto, BulkUpdateSettingsDto } from './dto/settings.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { UserRole } from '@prisma/client';
import { Public } from '../../common/decorators/public.decorator';

@Controller('settings')
@UseGuards(JwtAuthGuard, RolesGuard)
export class SettingsController {
    constructor(private readonly settingsService: SettingsService) { }

    // PUBLIC: Get public settings (no auth required)
    @Public()
    @Get('public')
    getPublicSettings() {
        return this.settingsService.findPublic();
    }

    // ADMIN: Get all settings
    @Get()
    @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
    getAllSettings(@Query('category') category?: string) {
        return this.settingsService.findAll(category);
    }

    // ADMIN: Get setting by key
    @Get(':key')
    @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
    getSettingByKey(@Param('key') key: string) {
        return this.settingsService.findByKey(key);
    }

    // ADMIN: Create new setting
    @Post()
    @Roles(UserRole.SUPER_ADMIN)
    createSetting(@Body() dto: CreateSettingDto, @Req() req: any) {
        return this.settingsService.create(dto, req.user.id);
    }

    // ADMIN: Update setting
    @Patch(':key')
    @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
    updateSetting(
        @Param('key') key: string,
        @Body() dto: UpdateSettingDto,
        @Req() req: any
    ) {
        return this.settingsService.update(key, dto, req.user.id);
    }

    // ADMIN: Bulk update settings
    @Post('bulk')
    @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
    bulkUpdateSettings(@Body() dto: BulkUpdateSettingsDto, @Req() req: any) {
        return this.settingsService.bulkUpdate(dto.settings, req.user.id);
    }

    // SUPER_ADMIN: Delete setting
    @Delete(':key')
    @Roles(UserRole.SUPER_ADMIN)
    deleteSetting(@Param('key') key: string) {
        return this.settingsService.delete(key);
    }

    // SUPER_ADMIN: Seed default settings
    @Post('seed')
    @Roles(UserRole.SUPER_ADMIN)
    seedDefaults() {
        return this.settingsService.seedDefaults();
    }
}
