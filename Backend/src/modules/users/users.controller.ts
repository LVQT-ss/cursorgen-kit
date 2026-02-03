import { Controller, Get, Body, Patch, UseGuards, Query, Param } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { UserRole } from '@prisma/client';
import { UpdateProfileDto } from './dto/update-profile.dto';

@ApiTags('users')
@Controller('users')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth('JWT-auth')
export class UsersController {
    constructor(private readonly usersService: UsersService) { }

    @Patch('profile')
    @ApiOperation({ summary: 'Update user profile' })
    @ApiResponse({ status: 200, description: 'Profile updated successfully' })
    async updateProfile(
        @CurrentUser('id') userId: string,
        @Body() dto: UpdateProfileDto,
    ) {
        return this.usersService.updateProfile(userId, dto);
    }

    // --- Admin Endpoints ---

    @Get('admin/list')
    @UseGuards(RolesGuard)
    @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
    @ApiOperation({ summary: 'List all users (Admin)' })
    async findAll(@Query() query) {
        return this.usersService.getAllUsers(query);
    }

    @Patch('admin/:id/status')
    @UseGuards(RolesGuard)
    @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
    @ApiOperation({ summary: 'Update user status (Ban/Unban)' })
    async updateStatus(
        @Param('id') userId: string,
        @Body('status') status: 'ACTIVE' | 'BANNED' | 'INACTIVE',
    ) {
    }

    @Patch('admin/:id/permissions')
    @UseGuards(RolesGuard)
    @Roles(UserRole.SUPER_ADMIN)
    @ApiOperation({ summary: 'Update user permissions (SuperAdmin)' })
    async updatePermissions(
        @Param('id') userId: string,
        @Body('permissions') permissions: string[],
    ) {
        return this.usersService.updatePermissions(userId, permissions);
    }
}
