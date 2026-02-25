import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { CreateDomainTypeDto, UpdateDomainTypeDto } from './dto';

@Injectable()
export class DomainTypesService {
    constructor(private prisma: PrismaService) { }

    async create(dto: CreateDomainTypeDto) {
        // Check if code already exists
        const existing = await this.prisma.domainType.findUnique({
            where: { code: dto.code },
        });

        if (existing) {
            throw new ConflictException(`DomainType with code "${dto.code}" already exists`);
        }

        return this.prisma.domainType.create({
            data: {
                code: dto.code,
                slugVi: dto.slugVi,
                slugEn: dto.slugEn,
                nameVi: dto.nameVi,
                nameEn: dto.nameEn,
                description: dto.description,
                icon: dto.icon,
                sortOrder: dto.sortOrder ?? 0,
                isActive: dto.isActive ?? true,
            },
            include: {
                categories: {
                    select: { id: true, nameVi: true, nameEn: true },
                },
            },
        });
    }

    async findAll(includeInactive = false) {
        return this.prisma.domainType.findMany({
            where: includeInactive ? {} : { isActive: true },
            orderBy: { sortOrder: 'asc' },
            include: {
                categories: {
                    where: { parentId: null }, // Only root categories
                    select: {
                        id: true,
                        nameVi: true,
                        nameEn: true,
                        slugVi: true,
                        slugEn: true,
                    },
                },
                _count: {
                    select: { categories: true },
                },
            },
        });
    }

    async findOne(id: string) {
        const domainType = await this.prisma.domainType.findUnique({
            where: { id },
            include: {
                categories: {
                    orderBy: { sortOrder: 'asc' },
                    include: {
                        children: {
                            orderBy: { sortOrder: 'asc' },
                        },
                    },
                },
            },
        });

        if (!domainType) {
            throw new NotFoundException(`DomainType with ID "${id}" not found`);
        }

        return domainType;
    }

    async findByCode(code: string) {
        const domainType = await this.prisma.domainType.findUnique({
            where: { code },
            include: {
                categories: {
                    where: { isActive: true },
                    orderBy: { sortOrder: 'asc' },
                },
            },
        });

        if (!domainType) {
            throw new NotFoundException(`DomainType with code "${code}" not found`);
        }

        return domainType;
    }

    async findBySlug(slug: string) {
        const domainType = await this.prisma.domainType.findFirst({
            where: {
                OR: [
                    { slugVi: slug },
                    { slugEn: slug },
                ],
                isActive: true,
            },
            include: {
                categories: {
                    where: { isActive: true, parentId: null },
                    orderBy: { sortOrder: 'asc' },
                    include: {
                        children: {
                            where: { isActive: true },
                            orderBy: { sortOrder: 'asc' },
                            include: {
                                _count: {
                                    select: { products: true, services: true, skins: true },
                                },
                            },
                        },
                        _count: {
                            select: { products: true, services: true, skins: true },
                        },
                    },
                },
            },
        });

        if (!domainType) {
            throw new NotFoundException(`DomainType with slug "${slug}" not found`);
        }

        return domainType;
    }

    async update(id: string, dto: UpdateDomainTypeDto) {
        // Check exists
        await this.findOne(id);

        // Check code uniqueness if changing
        if (dto.code) {
            const existing = await this.prisma.domainType.findFirst({
                where: {
                    code: dto.code,
                    id: { not: id },
                },
            });

            if (existing) {
                throw new ConflictException(`DomainType with code "${dto.code}" already exists`);
            }
        }

        return this.prisma.domainType.update({
            where: { id },
            data: dto,
            include: {
                categories: {
                    select: { id: true, nameVi: true, nameEn: true },
                },
            },
        });
    }

    async remove(id: string) {
        await this.findOne(id);

        // Check if any categories are linked
        const categoriesCount = await this.prisma.category.count({
            where: { domainTypeId: id },
        });

        if (categoriesCount > 0) {
            throw new ConflictException(
                `Cannot delete DomainType: ${categoriesCount} categories are linked to it`,
            );
        }

        return this.prisma.domainType.delete({
            where: { id },
        });
    }
}
