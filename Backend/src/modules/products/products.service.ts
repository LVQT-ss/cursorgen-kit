import {
  Injectable,
  NotFoundException,
  ConflictException,
  Inject,
  forwardRef,
} from "@nestjs/common";
import { PrismaService } from "../../database/prisma.service";
import { CryptoService } from "../../common/crypto/crypto.service";
import { CreateProductDto } from "./dto/create-product.dto";
import { CreateProductWithPlansDto } from "./dto/create-product-with-plans.dto";
import { UpdateProductDto } from "./dto/update-product.dto";
import { ImportAccountsDto } from "./dto/import-accounts.dto";
import { ProductFilterDto } from "./dto/product-filter.dto";
import { ProductStatus } from "@prisma/client";
import { CACHE_MANAGER } from "@nestjs/cache-manager";
import { Cache } from "cache-manager";
import { OrderDeliveryService } from "../orders/order-delivery.service";

@Injectable()
export class ProductsService {
  constructor(
    private prisma: PrismaService,
    private cryptoService: CryptoService,
    @Inject(CACHE_MANAGER) private cacheManager: Cache,
    @Inject(forwardRef(() => OrderDeliveryService))
    private orderDeliveryService: OrderDeliveryService,
  ) {}

  async create(dto: CreateProductDto) {
    // Generate slugs
    const slugVi = this.generateSlug(dto.nameVi);
    const slugEn = this.generateSlug(dto.nameEn);

    // Check if slugs exist
    const existingSlug = await this.prisma.product.findFirst({
      where: {
        OR: [{ slugVi }, { slugEn }],
      },
    });

    if (existingSlug) {
      throw new ConflictException("Product slug already exists");
    }

    // Check category exists
    const category = await this.prisma.category.findUnique({
      where: { id: dto.categoryId },
    });

    if (!category) {
      throw new NotFoundException("Category not found");
    }

    // Check parent product exists if provided
    if (dto.parentProductId) {
      const parentProduct = await this.prisma.product.findUnique({
        where: { id: dto.parentProductId },
      });

      if (!parentProduct) {
        throw new NotFoundException("Parent product not found");
      }
    }

    // Clear cache for product lists (optional, if we want instant list updates)
    // await this.cacheManager.reset(); // Too heavy

    // Better strategy: Just let lists expire naturally (1 min) or use a specific tag if supported.
    // For now, we accept 1 min delay for new products in lists.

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
        images: dto.images || (dto.image ? [dto.image] : []),
        thumbnail: dto.thumbnail || dto.image || null,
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
        parent: dto.parentProductId
          ? { connect: { id: dto.parentProductId } }
          : undefined,
        status: ProductStatus.ACTIVE,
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
    // ... no changes needed for transaction structure, just side effect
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

    // Only show parent products (not plans/children) - they are shown nested under parent
    where.parentProductId = null;

    if (!isAdmin && !filters.status) {
      where.status = ProductStatus.ACTIVE;
    } else if (filters.status) {
      where.status = filters.status;
    }

    // Apply filters - include products from child categories too
    if (filters.categoryId) {
      const childCategories = await this.prisma.category.findMany({
        where: { parentId: filters.categoryId },
        select: { id: true },
      });
      const categoryIds = [
        filters.categoryId,
        ...childCategories.map((c) => c.id),
      ];
      where.categoryId = { in: categoryIds };
    }

    // Filter by domain type code (via category's domainType relation)
    if (filters.domainTypeCode) {
      where.category = {
        domainType: {
          code: filters.domainTypeCode,
        },
      };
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
        { nameVi: { contains: filters.search, mode: "insensitive" } },
        { nameEn: { contains: filters.search, mode: "insensitive" } },
        { sku: { contains: filters.search, mode: "insensitive" } },
      ];
    }

    const cacheKey = `products:all:v2:${JSON.stringify(filters)}:${isAdmin}`;
    const cachedData = await this.cacheManager.get(cacheKey);
    if (cachedData) {
      return cachedData;
    }

    const [products, total] = await Promise.all([
      this.prisma.product.findMany({
        where,
        include: {
          category: {
            select: {
              id: true,
              // sku: true, // Removed invalid field
              slugVi: true,
              slugEn: true,
              nameVi: true,
              nameEn: true,
              domainType: {
                select: {
                  id: true,
                  code: true,
                  slugVi: true,
                  slugEn: true,
                  nameVi: true,
                  nameEn: true,
                },
              },
            },
          },
          _count: {
            select: {
              accounts: true,
              children: true, // Count variants/plans
              orderItems: true, // Count orders
              comments: { where: { isApproved: true } }, // Count approved comments
            },
          },
          children: {
            select: {
              id: true,
              sku: true,
              nameVi: true,
              nameEn: true,
              price: true,
              planType: true,
              planNameVi: true,
              planNameEn: true,
              status: true,
              _count: {
                select: { orderItems: true },
              },
            },
            orderBy: { price: "asc" },
          },
        },
        skip: filters.skip,
        take: filters.take,
        orderBy: {
          [filters.sortBy || "createdAt"]: filters.sortOrder || "desc",
        },
      }),
      this.prisma.product.count({ where }),
    ]);

    // Batch fetch average ratings for all products in this page
    const productIds = products.map((p) => p.id);
    const ratingAggregates =
      productIds.length > 0
        ? await this.prisma.productComment.groupBy({
            by: ["productId"],
            where: {
              productId: { in: productIds },
              rating: { not: null },
              isApproved: true,
            },
            _avg: { rating: true },
            _count: { rating: true },
          })
        : [];

    const ratingMap = new Map(
      ratingAggregates.map((r) => [
        r.productId,
        {
          averageRating: Math.round((r._avg.rating || 0) * 10) / 10,
          totalRatings: r._count.rating,
        },
      ]),
    );

    const enrichedProducts = products.map((p) => ({
      ...p,
      averageRating: ratingMap.get(p.id)?.averageRating || 0,
      totalRatings: ratingMap.get(p.id)?.totalRatings || 0,
    }));

    const result = {
      data: enrichedProducts,
      meta: {
        page: filters.page,
        limit: filters.limit,
        total,
        totalPages: Math.ceil(total / filters.limit!),
      },
    };

    await this.cacheManager.set(cacheKey, result, 60 * 1000); // Cache for 1 minute
    return result;
  }

  async findOne(id: string) {
    const cacheKey = `products:one:${id}`;
    const cachedProduct = await this.cacheManager.get(cacheKey);
    if (cachedProduct) {
      return cachedProduct as any; // Cast to any or Product type to avoid TS errors downstream
    }

    const product = await this.prisma.product.findUnique({
      where: { id },
      include: {
        category: true,
        accounts: {
          where: { status: "AVAILABLE" },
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
      throw new NotFoundException("Product not found");
    }

    await this.cacheManager.set(cacheKey, product, 5 * 60 * 1000); // 5 minutes
    return product;
  }

  async findBySlug(slug: string) {
    const cacheKey = `products:slug:v2:${slug}`;
    const cachedProduct = (await this.cacheManager.get(cacheKey)) as any;

    if (cachedProduct) {
      // Increment view count via Redis (non-blocking, no DB write per view)
      this.incrementViewCount(cachedProduct.id).catch(() => {});
      return cachedProduct;
    }

    const product = await this.prisma.product.findFirst({
      where: {
        OR: [{ slugVi: slug }, { slugEn: slug }],
        status: ProductStatus.ACTIVE,
      },
      include: {
        category: {
          select: {
            id: true,
            slugVi: true,
            slugEn: true,
            nameVi: true,
            nameEn: true,
            domainType: {
              select: {
                id: true,
                code: true,
                slugVi: true,
                slugEn: true,
                nameVi: true,
                nameEn: true,
              },
            },
          },
        },
        accounts: {
          where: { status: "AVAILABLE" },
          select: {
            id: true,
            status: true,
            createdAt: true,
          },
        },
        children: {
          where: { status: "ACTIVE" },
          orderBy: { price: "asc" },
          select: {
            id: true,
            sku: true,
            slugVi: true,
            slugEn: true,
            nameVi: true,
            nameEn: true,
            planType: true,
            planNameVi: true,
            planNameEn: true,
            planPrice: true,
            price: true,
            thumbnail: true,
            status: true,
            type: true,
            categoryId: true,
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
      throw new NotFoundException("Product not found");
    }

    // Increment view count via Redis (non-blocking)
    this.incrementViewCount(product.id).catch(() => {});

    // ─── Sibling Variants (same base product name, different duration/plan) ───
    const siblingVariants = await this.findSiblingVariants(product);

    // Fetch related products (same category) - only in non-cached path
    const relatedProducts = await this.prisma.product.findMany({
      where: {
        categoryId: product.categoryId,
        id: { not: product.id },
        // Exclude sibling variants from related products to avoid duplication
        ...(siblingVariants.length > 0
          ? { id: { notIn: [product.id, ...siblingVariants.map((s) => s.id)] } }
          : { id: { not: product.id } }),
        parentProductId: null,
        status: ProductStatus.ACTIVE,
      },
      take: 4,
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        slugVi: true,
        slugEn: true,
        nameVi: true,
        nameEn: true,
        price: true,
        originalPrice: true,
        thumbnail: true,
        status: true,
        viewCount: true,
        soldCount: true,
        category: {
          select: {
            id: true,
            nameVi: true,
            nameEn: true,
            slugVi: true,
            slugEn: true,
          },
        },
      },
    });

    const result = {
      ...product,
      siblingVariants,
      relatedProducts,
    };

    await this.cacheManager.set(cacheKey, result, 5 * 60 * 1000); // 5 mins
    return result;
  }

  async getProductPlans(productId: string) {
    const product = await this.prisma.product.findUnique({
      where: { id: productId },
      select: { parentProductId: true },
    });

    if (!product) {
      throw new NotFoundException("Product not found");
    }

    const parentId = product.parentProductId || productId;

    const variants = await this.prisma.product.findMany({
      where: {
        OR: [{ id: parentId }, { parentProductId: parentId }],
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

    // Remove categoryId if empty string or undefined (prevents FK violation)
    if (!updateData.categoryId || updateData.categoryId === "") {
      delete updateData.categoryId;
    }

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
        throw new ConflictException("Product slug already exists");
      }
    }

    const updatedProduct = await this.prisma.product.update({
      where: { id },
      data: updateData,
      include: {
        category: true,
      },
    });

    // Invalidate ALL related caches (id + both slug keys)
    await Promise.all([
      this.cacheManager.del(`products:one:${id}`),
      this.cacheManager.del(`products:slug:v2:${product.slugVi}`),
      this.cacheManager.del(`products:slug:v2:${product.slugEn}`),
    ]);

    return updatedProduct;
  }

  async importAccounts(productId: string, dto: ImportAccountsDto) {
    const product = await this.findOne(productId);

    const encryptedAccounts = dto.accounts.map((account) => ({
      productId,
      username: this.cryptoService.encrypt(account.username),
      password: this.cryptoService.encrypt(account.password),
      extraInfo: account.extraInfo
        ? this.cryptoService.encrypt(account.extraInfo)
        : null,
      status: "AVAILABLE" as const,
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

    // Invalidate product cache
    await this.cacheManager.del(`products:one:${productId}`);

    // Auto-trigger delivery for pending orders (async, don't wait)
    this.orderDeliveryService
      .deliverPendingOrders()
      .then((result) => {
        if (result.delivered.length > 0) {
          console.log(
            `[Import] Auto-delivered ${result.delivered.length} orders after import`,
          );
        }
      })
      .catch((err) => {
        console.error("[Import] Auto-delivery failed:", err.message);
      });

    return {
      imported: dto.accounts.length,
      productId,
      message:
        "Accounts imported successfully. Pending orders are being processed.",
    };
  }

  async remove(id: string) {
    const product = await this.findOne(id);

    // Check if has accounts
    if ((product as any)._count.accounts > 0) {
      throw new ConflictException("Cannot delete product with accounts");
    }

    if ((product as any)._count.orderItems > 0) {
      throw new ConflictException("Cannot delete product with orders");
    }

    await this.prisma.product.delete({
      where: { id },
    });

    // Invalidate ALL related caches
    await Promise.all([
      this.cacheManager.del(`products:one:${id}`),
      this.cacheManager.del(`products:slug:v2:${product.slugVi}`),
      this.cacheManager.del(`products:slug:v2:${product.slugEn}`),
    ]);

    return { success: true };
  }

  /**
   * Increment view count via Redis INCR (non-blocking, no DB write per view)
   * Syncs to DB periodically when count reaches threshold
   */
  private async incrementViewCount(productId: string) {
    const key = `viewcount:${productId}`;
    const currentStr = await this.cacheManager.get<string>(key);
    const current = currentStr ? parseInt(currentStr as string, 10) : 0;
    const newCount = current + 1;
    await this.cacheManager.set(key, newCount.toString(), 3600 * 1000); // 1hr TTL

    // Sync to DB every 10 views to avoid frequent writes
    if (newCount % 10 === 0) {
      this.prisma.product
        .update({
          where: { id: productId },
          data: { viewCount: { increment: 10 } },
        })
        .catch(() => {}); // Fire and forget
    }
  }

  private generateSlug(name: string): string {
    return name
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9\s-]/g, "")
      .trim()
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-");
  }

  private generateSku(name: string): string {
    const prefix = name.substring(0, 3).toUpperCase();
    const timestamp = Date.now().toString().slice(-6);
    return `${prefix}-${timestamp}`;
  }

  /**
   * Find sibling variants of a product based on shared base name.
   * E.g., "CapCut Pro 28 ngày" → base = "CapCut Pro" → finds 7 ngày, 35 ngày, 6 tháng variants.
   * Also handles prefix variations: "Nâng cấp Figma Edu 1 năm" ↔ "Tài khoản Figma Edu 1 năm"
   */
  private async findSiblingVariants(product: any) {
    const baseName = this.extractBaseName(
      product.nameVi || product.nameEn || "",
    );
    if (!baseName || baseName.length < 3) return [];

    // Use 'contains' to find products sharing the base name regardless of prefix
    const candidates = await this.prisma.product.findMany({
      where: {
        categoryId: product.categoryId,
        id: { not: product.id },
        parentProductId: null,
        status: ProductStatus.ACTIVE,
        OR: [
          { nameVi: { contains: baseName, mode: "insensitive" } },
          { nameEn: { contains: baseName, mode: "insensitive" } },
        ],
      },
      orderBy: { price: "asc" },
      select: {
        id: true,
        slugVi: true,
        slugEn: true,
        nameVi: true,
        nameEn: true,
        price: true,
        originalPrice: true,
        planType: true,
        planNameVi: true,
        planNameEn: true,
        thumbnail: true,
        status: true,
      },
    });

    // Filter: only keep candidates whose own base name matches exactly
    return candidates.filter((c) => {
      const cBase = this.extractBaseName(c.nameVi || c.nameEn || "");
      return cBase === baseName;
    });
  }

  /**
   * Extract base product name by removing prefixes, suffixes, and durations.
   * "Nâng cấp ChatGPT Plus 20$ 1 tháng" → "ChatGPT Plus 20$"
   * "ChatGPT Plus 20$ 1 tháng - Dùng chung" → "ChatGPT Plus 20$"
   * "CapCut Pro 28 ngày" → "CapCut Pro"
   * "Tài khoản Figma Edu 1 năm" → "Figma Edu"
   * "Adobe CC Full App 100GB 1 tháng (Code)" → "Adobe CC Full App 100GB"
   */
  private extractBaseName(name: string): string {
    return (
      name
        // Remove parenthetical suffixes like "(Code)", "(gia hạn)", "(First Time)", "(đăng ký lần đầu)"
        .replace(/\s*\([^)]*\)\s*$/g, "")
        // Remove common Vietnamese prefixes: "Nâng cấp", "Tài khoản"
        .replace(/^(Nâng cấp|Tài khoản)\s+/i, "")
        // Remove common English prefixes: "Upgrade", "Account"
        .replace(/^(Upgrade|Account)\s+/i, "")
        // Remove Vietnamese duration suffixes: "1 tháng", "28 ngày", "1 năm"
        .replace(/\s+\d+\s*(ngày|tháng|năm|thang|nam|ngay)\b.*$/i, "")
        // Remove "vĩnh viễn" / "vinh vien"
        .replace(/\s+v[iĩ]nh vi[eễ]n\b.*$/i, "")
        // Remove English duration suffixes: "7 Days", "1 Month", "1 Year"
        .replace(/\s+\d+\s*(days?|months?|years?|mo)\b.*$/i, "")
        .replace(/\s+lifetime\b.*$/i, "")
        // Remove trailing "- Dùng chung/riêng" or "- Shared/Private"
        .replace(/\s*-\s*(Dùng chung|Dùng riêng|Shared|Private)\s*$/i, "")
        // Remove trailing "chính chủ"
        .replace(/\s+chính chủ\s*$/i, "")
        // Remove trailing dashes and whitespace
        .replace(/[\s-]+$/, "")
        .trim()
    );
  }

  // ============================================
  // INVENTORY MANAGEMENT
  // ============================================

  /**
   * Get inventory statistics for admin dashboard
   */
  async getInventoryStats() {
    // Get overall stats
    const [totalAccounts, statusCounts, productStats] = await Promise.all([
      this.prisma.productAccount.count(),
      this.prisma.productAccount.groupBy({
        by: ["status"],
        _count: { id: true },
      }),
      this.prisma.product.findMany({
        where: {
          status: ProductStatus.ACTIVE,
        },
        select: {
          id: true,
          nameVi: true,
          sku: true,
          stockCount: true,
          soldCount: true,
          category: {
            select: { nameVi: true },
          },
          accounts: {
            select: { status: true },
          },
          _count: {
            select: {
              orderItems: {
                where: {
                  order: { status: "PAID" }, // Pending delivery
                },
              },
            },
          },
        },
        orderBy: { stockCount: "desc" },
      }),
    ]);

    // Count pending orders by product
    const pendingOrdersByProduct = await this.prisma.orderItem.groupBy({
      by: ["productId"],
      where: {
        order: { status: "PAID" },
      },
      _sum: { quantity: true },
    });

    const pendingMap = new Map(
      pendingOrdersByProduct.map((p) => [p.productId, p._sum.quantity || 0]),
    );

    // Process stats
    const statsMap = new Map<string, number>();
    statusCounts.forEach((s) => statsMap.set(s.status, s._count.id));

    const result = {
      totalAccounts,
      availableAccounts: statsMap.get("AVAILABLE") || 0,
      soldAccounts: statsMap.get("SOLD") || 0,
      reservedAccounts: statsMap.get("RESERVED") || 0,
      productStats: productStats.map((product) => {
        const accounts = product.accounts || [];
        const available = accounts.filter(
          (a) => a.status === "AVAILABLE",
        ).length;
        const sold = accounts.filter((a) => a.status === "SOLD").length;
        const reserved = accounts.filter((a) => a.status === "RESERVED").length;

        return {
          productId: product.id,
          productName: product.nameVi,
          productSku: product.sku,
          categoryName: product.category?.nameVi || "Unknown",
          available,
          sold,
          reserved,
          total: accounts.length,
          pendingOrders: pendingMap.get(product.id) || 0,
          stockShortage: Math.max(
            0,
            (pendingMap.get(product.id) || 0) - available,
          ),
        };
      }),
    };

    return result;
  }

  /**
   * Get accounts list for a specific product (admin view)
   * Returns decrypted credentials for admin support
   */
  async getProductAccounts(
    productId: string,
    status?: string,
    page = 1,
    limit = 50,
    search?: string,
  ) {
    const skip = (page - 1) * limit;

    const where: any = { productId };
    if (status) {
      where.status = status;
    }

    const [accounts, total, product] = await Promise.all([
      this.prisma.productAccount.findMany({
        where,
        select: {
          id: true,
          username: true,
          password: true,
          extraInfo: true,
          status: true,
          createdAt: true,
          soldAt: true,
          orderId: true,
          order: {
            select: {
              orderNumber: true,
              user: {
                select: { id: true, email: true, fullName: true },
              },
            },
          },
        },
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
      }),
      this.prisma.productAccount.count({ where }),
      this.prisma.product.findUnique({
        where: { id: productId },
        select: {
          id: true,
          nameVi: true,
          nameEn: true,
          sku: true,
          stockCount: true,
          soldCount: true,
        },
      }),
    ]);

    // Decrypt credentials for admin view
    const decryptedAccounts = accounts.map((account) => {
      let decryptedUsername = "";
      let decryptedPassword = "";
      let decryptedExtraInfo = "";

      try {
        // Check if data looks encrypted (has iv:ciphertext format)
        const isEncrypted = (str: string) =>
          str && str.includes(":") && str.split(":")[0].length === 32;

        if (isEncrypted(account.username)) {
          decryptedUsername = this.cryptoService.decrypt(account.username);
        } else {
          // Fallback: data is plaintext (from old import or seed)
          decryptedUsername = account.username || "";
        }

        if (isEncrypted(account.password)) {
          decryptedPassword = this.cryptoService.decrypt(account.password);
        } else {
          decryptedPassword = account.password || "";
        }

        if (account.extraInfo) {
          if (isEncrypted(account.extraInfo)) {
            decryptedExtraInfo = this.cryptoService.decrypt(account.extraInfo);
          } else {
            decryptedExtraInfo = account.extraInfo;
          }
        }
      } catch (err: any) {
        console.error(`[Decrypt Error] Account ${account.id}:`, err.message);
        // Fallback to raw values if decrypt fails
        decryptedUsername = account.username || "[Error]";
        decryptedPassword = account.password || "[Error]";
        decryptedExtraInfo = account.extraInfo || "";
      }

      return {
        id: account.id,
        username: decryptedUsername,
        password: decryptedPassword,
        extraInfo: decryptedExtraInfo || null,
        status: account.status,
        createdAt: account.createdAt,
        soldAt: account.soldAt,
        orderId: account.orderId,
        orderNumber: account.order?.orderNumber || null,
        buyerEmail: account.order?.user?.email || null,
        buyerName: account.order?.user?.fullName || null,
        buyerId: account.order?.user?.id || null,
      };
    });

    // Filter by search if provided
    let filteredAccounts = decryptedAccounts;
    if (search) {
      const searchLower = search.toLowerCase();
      filteredAccounts = decryptedAccounts.filter(
        (acc) =>
          acc.username.toLowerCase().includes(searchLower) ||
          (acc.buyerEmail &&
            acc.buyerEmail.toLowerCase().includes(searchLower)) ||
          (acc.orderNumber &&
            acc.orderNumber.toLowerCase().includes(searchLower)),
      );
    }

    return {
      product,
      data: filteredAccounts,
      meta: {
        page,
        limit,
        total: search ? filteredAccounts.length : total,
        totalPages: Math.ceil(
          (search ? filteredAccounts.length : total) / limit,
        ),
      },
    };
  }

  /**
   * Get low stock products (for alerts)
   */
  async getLowStockProducts(threshold = 5) {
    const products = await this.prisma.product.findMany({
      where: {
        status: ProductStatus.ACTIVE,
        stockCount: { lte: threshold },
      },
      select: {
        id: true,
        nameVi: true,
        sku: true,
        stockCount: true,
        category: {
          select: { nameVi: true },
        },
      },
      orderBy: { stockCount: "asc" },
    });

    return products;
  }
}
