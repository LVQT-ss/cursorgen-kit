import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { CryptoService } from '../../common/crypto/crypto.service';
import { CreateProductDto } from './dto/create-product.dto';
import { CreateProductWithPlansDto } from './dto/create-product-with-plans.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { ImportAccountsDto } from './dto/import-accounts.dto';
import { ProductFilterDto } from './dto/product-filter.dto';
import { ProductStatus } from '@prisma/client';

@Injectable()
export class ProductsService {
  constructor(
    private prisma: PrismaService,
    private cryptoService: CryptoService,
  ) { }

  async create(dto: CreateProductDto) {
    // Generate slugs
    const slugVi = this.generateSlug(dto.nameVi);
    const slugEn = this.generateSlug(dto.nameEn);

    // Check if slugs exist
    const existingSlug = await this.prisma.product.findFirst({
      where: {
        OR: [
          { slugVi },
          { slugEn },
        ],
      },
    });

    if (existingSlug) {
      throw new ConflictException('Product slug already exists');
    }

    // Check category exists
    const category = await this.prisma.category.findUnique({
      where: { id: dto.categoryId },
    });

    if (!category) {
      throw new NotFoundException('Category not found');
    }

    // Check parent product exists if provided
    if (dto.parentProductId) {
      const parentProduct = await this.prisma.product.findUnique({
        where: { id: dto.parentProductId },
      });

      if (!parentProduct) {
        throw new NotFoundException('Parent product not found');
      }
    }

    return this.prisma.product.create({
      data: {
        sku: this.generateSku(dto.nameVi),
        slugVi,
        slugEn,
        nameVi: dto.nameVi,
        nameEn: dto.nameEn,
        descriptionVi: dto.descriptionVi,
        descriptionEn: dto.descriptionEn,
        price: dto.price,
        originalPrice: dto.originalPrice,
        currency: dto.currency,
        type: dto.type,
        images: dto.images,
        thumbnail: dto.thumbnail,
        gameInfo: dto.gameInfo,
        stockCount: dto.stockCount,
        metaTitleVi: dto.metaTitleVi,
        metaTitleEn: dto.metaTitleEn,
        metaDescVi: dto.metaDescVi,
        metaDescEn: dto.metaDescEn,
        planType: dto.planType,
        planNameVi: dto.planNameVi,
        planNameEn: dto.planNameEn,
        planPrice: dto.planPrice,
        parent: dto.parentProductId ? { connect: { id: dto.parentProductId } } : undefined,
        status: ProductStatus.DRAFT,
        category: {
          connect: { id: dto.categoryId },
        },
      },
      include: {
        category: true,
      },
    });
  }

  async createProductWithPlans(dto: CreateProductWithPlansDto) {
    return this.prisma.$transaction(async (tx) => {
      // Create parent product
      const parentProduct = await tx.product.create({
        data: {
          sku: dto.sku,
          slugVi: dto.slugVi,
          slugEn: dto.slugEn,
          nameVi: dto.nameVi,
          nameEn: dto.nameEn,
          price: 0,
          category: { connect: { id: dto.categoryId } },
          type: dto.type as any,
          status: ProductStatus.ACTIVE,
        },
      });

      // Create plan variants
      if (dto.plans && dto.plans.length > 0) {
        for (const plan of dto.plans) {
          await tx.product.create({
            data: {
              sku: `${dto.sku}-${plan.type}`,
              slugVi: `${dto.slugVi}-${plan.type}`,
              slugEn: `${dto.slugEn}-${plan.type}`,
              nameVi: `${dto.nameVi} ${plan.nameVi}`,
              nameEn: `${dto.nameEn} ${plan.nameEn}`,
              price: plan.price,
              planType: plan.type,
              planNameVi: plan.nameVi,
              planNameEn: plan.nameEn,
              planPrice: plan.price,
              parent: { connect: { id: parentProduct.id } },
              category: { connect: { id: dto.categoryId } },
              type: dto.type as any,
              status: ProductStatus.ACTIVE,
            },
          });
        }
      }

      return parentProduct;
    });
  }

  async findAll(filters: ProductFilterDto, isAdmin: boolean = false) {
    const where: any = {};

    if (!isAdmin && !filters.status) {
      where.status = ProductStatus.ACTIVE;
    } else if (filters.status) {
      where.status = filters.status;
    }

    // Apply filters
    if (filters.categoryId) {
      where.categoryId = filters.categoryId;
    }

    if (filters.minPrice !== undefined || filters.maxPrice !== undefined) {
      where.price = {};
      if (filters.minPrice !== undefined) {
        where.price.gte = filters.minPrice;
      }
      if (filters.maxPrice !== undefined) {
        where.price.lte = filters.maxPrice;
      }
    }

    if (filters.status) {
      where.status = filters.status;
    }

    if (filters.type) {
      where.type = filters.type;
    }

    if (filters.search) {
      where.OR = [
        { nameVi: { contains: filters.search, mode: 'insensitive' } },
        { nameEn: { contains: filters.search, mode: 'insensitive' } },
        { sku: { contains: filters.search, mode: 'insensitive' } },
      ];
    }

    const [products, total] = await Promise.all([
      this.prisma.product.findMany({
        where,
        include: {
          category: {
            select: {
              id: true,
              slugVi: true,
              slugEn: true,
              nameVi: true,
              nameEn: true,
            },
          },
          _count: {
            select: { accounts: true },
          },
        },
        skip: filters.skip,
        take: filters.take,
        orderBy: {
          [filters.sortBy || 'createdAt']: filters.sortOrder || 'desc',
        },
      }),
      this.prisma.product.count({ where }),
    ]);

    return {
      data: products,
      meta: {
        page: filters.page,
        limit: filters.limit,
        total,
        totalPages: Math.ceil(total / filters.limit!),
      },
    };
  }

  async findOne(id: string) {
    const product = await this.prisma.product.findUnique({
      where: { id },
      include: {
        category: true,
        accounts: {
          where: { status: 'AVAILABLE' },
          select: {
            id: true,
            status: true,
            createdAt: true,
          },
        },
        _count: {
          select: {
            accounts: true,
            orderItems: true,
          },
        },
      },
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    return product;
  }

  async findBySlug(slug: string) {
    const product = await this.prisma.product.findFirst({
      where: {
        OR: [
          { slugVi: slug },
          { slugEn: slug },
        ],
        status: ProductStatus.ACTIVE,
      },
      include: {
        category: true,
        accounts: {
          where: { status: 'AVAILABLE' },
          select: {
            id: true,
            status: true,
            createdAt: true,
          },
        },
        _count: {
          select: {
            accounts: true,
            orderItems: true,
          },
        },
      },
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    // Increment view count
    await this.prisma.product.update({
      where: { id: product.id },
      data: { viewCount: { increment: 1 } },
    });

    return product;
  }

  async getProductPlans(productId: string) {
    const product = await this.prisma.product.findUnique({
      where: { id: productId },
      select: { parentProductId: true },
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    const parentId = product.parentProductId || productId;

    const variants = await this.prisma.product.findMany({
      where: {
        OR: [
          { id: parentId },
          { parentProductId: parentId },
        ],
      },
      select: {
        id: true,
        planType: true,
        planNameVi: true,
        planNameEn: true,
        planPrice: true,
        price: true,
        stockCount: true,
        soldCount: true,
      },
    });

    return variants;
  }

  async update(id: string, dto: UpdateProductDto) {
    const product = await this.findOne(id);

    // Generate new slugs if names changed
    const updateData: any = { ...dto };

    if (dto.nameVi && dto.nameVi !== product.nameVi) {
      updateData.slugVi = this.generateSlug(dto.nameVi);
    }

    if (dto.nameEn && dto.nameEn !== product.nameEn) {
      updateData.slugEn = this.generateSlug(dto.nameEn);
    }

    // Check slug conflicts
    if (updateData.slugVi || updateData.slugEn) {
      const existingSlug = await this.prisma.product.findFirst({
        where: {
          OR: [
            updateData.slugVi ? { slugVi: updateData.slugVi } : {},
            updateData.slugEn ? { slugEn: updateData.slugEn } : {},
          ].filter(Boolean),
          id: { not: id },
        },
      });

      if (existingSlug) {
        throw new ConflictException('Product slug already exists');
      }
    }

    return this.prisma.product.update({
      where: { id },
      data: updateData,
      include: {
        category: true,
      },
    });
  }

  async importAccounts(productId: string, dto: ImportAccountsDto) {
    const product = await this.findOne(productId);

    const encryptedAccounts = dto.accounts.map(account => ({
      productId,
      username: this.cryptoService.encrypt(account.username),
      password: this.cryptoService.encrypt(account.password),
      extraInfo: account.extraInfo ? this.cryptoService.encrypt(account.extraInfo) : null,
      status: 'AVAILABLE' as const,
    }));

    // Import accounts
    await this.prisma.productAccount.createMany({
      data: encryptedAccounts,
    });

    // Update stock count
    await this.prisma.product.update({
      where: { id: productId },
      data: {
        stockCount: { increment: dto.accounts.length },
        status: ProductStatus.ACTIVE,
      },
    });

    // Trigger auto-delivery for pending orders
    // This will be implemented in the order delivery service
    // await this.orderDeliveryService.deliverPendingOrders();

    return {
      imported: dto.accounts.length,
      productId,
      message: 'Accounts imported successfully',
    };
  }

  async remove(id: string) {
    const product = await this.findOne(id);

    // Check if has accounts
    if (product._count.accounts > 0) {
      throw new ConflictException('Cannot delete product with accounts');
    }

    // Check if has order items
    if (product._count.orderItems > 0) {
      throw new ConflictException('Cannot delete product with orders');
    }

    return this.prisma.product.delete({
      where: { id },
    });
  }

  private generateSlug(name: string): string {
    return name
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9\s-]/g, '')
      .trim()
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-');
  }

  private generateSku(name: string): string {
    const prefix = name.substring(0, 3).toUpperCase();
    const timestamp = Date.now().toString().slice(-6);
    return `${prefix}-${timestamp}`;
  }
}