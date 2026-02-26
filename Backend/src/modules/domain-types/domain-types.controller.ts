import {
    Controller,
    Get,
    Post,
    Body,
    Patch,
    Param,
    Delete,
    Query,
    UseGuards,
} from '@nestjs/common';
import { DomainTypesService } from './domain-types.service';
import { CreateDomainTypeDto, UpdateDomainTypeDto } from './dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { Public } from '../../common/decorators/public.decorator';
import { UserRole } from '@prisma/client';

@Controller('domain-types')
export class DomainTypesController {
    constructor(private readonly domainTypesService: DomainTypesService) { }

    // Admin only - create new domain type
    @Post()
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
    create(@Body() createDomainTypeDto: CreateDomainTypeDto) {
        return this.domainTypesService.create(createDomainTypeDto);
    }

    // Public - get all active domain types
    @Get()
    @Public()
    findAll(@Query('includeInactive') includeInactive?: string) {
        return this.domainTypesService.findAll(includeInactive === 'true');
    }

    // Public - get by code (e.g., /domain-types/code/ACCOUNT)
    @Get('code/:code')
    @Public()
    findByCode(@Param('code') code: string) {
        return this.domainTypesService.findByCode(code);
    }

    // Public - get by slug (e.g., /domain-types/slug/tai-khoan or /domain-types/slug/accounts)
    @Get('slug/:slug')
    @Public()
    findBySlug(@Param('slug') slug: string) {
        return this.domainTypesService.findBySlug(slug);
    }

    // Public - get by ID
    @Get(':id')
    @Public()
    findOne(@Param('id') id: string) {
        return this.domainTypesService.findOne(id);
    }

    // Admin only - update
    @Patch(':id')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
    update(@Param('id') id: string, @Body() updateDomainTypeDto: UpdateDomainTypeDto) {
        return this.domainTypesService.update(id, updateDomainTypeDto);
    }

    // Admin only - delete
    @Delete(':id')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
    remove(@Param('id') id: string) {
        return this.domainTypesService.remove(id);
    }
}
