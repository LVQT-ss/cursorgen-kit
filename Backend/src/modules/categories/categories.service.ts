import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';

@Injectable()
export class CategoriesService {
  constructor(private prisma: PrismaService) { }

  async create(dto: CreateCategoryDto) {
    // Generate slugs
    const slugVi = this.generateSlug(dto.nameVi);
    const slugEn = this.generateSlug(dto.nameEn);

    // Check if slugs exist
    const existingSlug = await this.prisma.category.findFirst({
      where: {
        OR: [
          { slugVi },
          { slugEn },
        ],
      },
    });

    if (existingSlug) {
      throw new ConflictException('Category slug already exists');
    }

    // Check parent exists if provided
    if (dto.parentId) {
      const parent = await this.prisma.category.findUnique({
        where: { id: dto.parentId },
      });
      if (!parent) {
        throw new NotFoundException('Parent category not found');
      }
    }

    return this.prisma.category.create({
      data: {
        slugVi,
        slugEn,
        nameVi: dto.nameVi,
        nameEn: dto.nameEn,
        descriptionVi: dto.descriptionVi,
        descriptionEn: dto.descriptionEn,
        image: dto.image,
        parentId: dto.parentId,
        domainTypeId: dto.domainTypeId,
        sortOrder: dto.sortOrder ?? 0,
        isActive: dto.isActive ?? true,
      },
      include: {
        domainType: true,
      },
    });
  }

  async findAll(domainTypeId?: string, domainTypeCode?: string) {
    const where: any = { isActive: true };

    if (domainTypeId) {
      where.domainTypeId = domainTypeId;
    } else if (domainTypeCode) {
      where.domainType = { code: domainTypeCode };
    }

    return this.prisma.category.findMany({
      where,
      orderBy: [
        { sortOrder: 'asc' },
        { createdAt: 'desc' },
      ],
      include: {
        domainType: true,
        _count: {
          select: { products: true, services: true, skins: true },
        },
      },
    });
  }

  async findTree(domainTypeId?: string, includeInactive = false) {
    const categories = await this.prisma.category.findMany({
      where: {
        ...(includeInactive ? {} : { isActive: true }),
        ...(domainTypeId && { domainTypeId }),
      },
      orderBy: [
        { sortOrder: 'asc' },
        { createdAt: 'desc' },
      ],
      include: {
        domainType: true,
        _count: {
          select: { products: true, services: true, skins: true },
        },
      },
    });

    return this.buildTree(categories);
  }

  async findOne(id: string) {
    const category = await this.prisma.category.findUnique({
      where: { id },
      include: {
        _count: {
          select: { products: true },
        },
      },
    });

    if (!category) {
      throw new NotFoundException('Category not found');
    }

    return category;
  }

  async findBySlug(slug: string) {
    const category = await this.prisma.category.findFirst({
      where: {
        OR: [
          { slugVi: slug },
          { slugEn: slug },
        ],
        isActive: true,
      },
      include: {
        domainType: true,
        parent: true,
        children: {
          where: { isActive: true },
          orderBy: { sortOrder: 'asc' },
          include: {
            _count: {
              select: { products: true },
            },
          },
        },
        _count: {
          select: { products: true, services: true, skins: true },
        },
      },
    });

    if (!category) {
      throw new NotFoundException('Category not found');
    }

    return category;
  }

  async update(id: string, dto: UpdateCategoryDto) {
    const category = await this.findOne(id);

    // Generate new slugs if names changed
    const updateData: any = { ...dto };

    if (dto.nameVi && dto.nameVi !== category.nameVi) {
      updateData.slugVi = this.generateSlug(dto.nameVi);
    }

    if (dto.nameEn && dto.nameEn !== category.nameEn) {
      updateData.slugEn = this.generateSlug(dto.nameEn);
    }

    // Check slug conflicts
    if (updateData.slugVi || updateData.slugEn) {
      const existingSlug = await this.prisma.category.findFirst({
        where: {
          OR: [
            updateData.slugVi ? { slugVi: updateData.slugVi } : {},
            updateData.slugEn ? { slugEn: updateData.slugEn } : {},
          ].filter(Boolean),
          id: { not: id },
        },
      });

      if (existingSlug) {
        throw new ConflictException('Category slug already exists');
      }
    }

    // Check parent exists if provided
    if (dto.parentId) {
      const parent = await this.prisma.category.findUnique({
        where: { id: dto.parentId },
      });
      if (!parent) {
        throw new NotFoundException('Parent category not found');
      }

      // Prevent circular reference
      if (dto.parentId === id) {
        throw new ConflictException('Category cannot be its own parent');
      }
    }

    return this.prisma.category.update({
      where: { id },
      data: updateData,
    });
  }

  async reorder(items: { id: string; sortOrder: number }[]) {
    return this.prisma.$transaction(
      items.map((item) =>
        this.prisma.category.update({
          where: { id: item.id },
          data: { sortOrder: item.sortOrder },
        }),
      ),
    );
  }

  async remove(id: string) {
    const category = await this.findOne(id);

    // Check if has children
    const childrenCount = await this.prisma.category.count({
      where: { parentId: id },
    });

    if (childrenCount > 0) {
      throw new ConflictException('Cannot delete category with children');
    }

    // Check if has products
    const productsCount = await this.prisma.product.count({
      where: { categoryId: id },
    });

    if (productsCount > 0) {
      throw new ConflictException('Cannot delete category with products');
    }

    return this.prisma.category.delete({
      where: { id },
    });
  }

  private generateSlug(name: string): string {
    return name
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '') // Remove accents
      .replace(/[^a-z0-9\s-]/g, '') // Remove special chars
      .trim()
      .replace(/\s+/g, '-') // Replace spaces with hyphens
      .replace(/-+/g, '-'); // Replace multiple hyphens with single
  }

  private buildTree(categories: any[]): any[] {
    const categoryMap = new Map();
    const roots: any[] = [];

    // Create category map for quick lookup
    categories.forEach(cat => {
      categoryMap.set(cat.id, { ...cat, children: [] });
    });

    // Build tree
    categories.forEach(cat => {
      if (cat.parentId) {
        const parent = categoryMap.get(cat.parentId);
        if (parent) {
          parent.children.push(categoryMap.get(cat.id));
        }
      } else {
        roots.push(categoryMap.get(cat.id));
      }
    });

    return roots;
  }
}