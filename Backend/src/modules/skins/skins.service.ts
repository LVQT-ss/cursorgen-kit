import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from "@nestjs/common";
import { PrismaService } from "../../database/prisma.service";
import { CryptoService } from "../../common/crypto/crypto.service";
import { CreateTradeDto } from "./dto/create-trade.dto";
import { CreateSkinDto } from "./dto/create-skin.dto";
import { CreateSkinOrderDto } from "./dto/create-skin-order.dto";
import { SkinTradeStatus } from "@prisma/client";
import { SettingsService } from "../settings/settings.service";

@Injectable()
export class SkinsService {
  constructor(
    private prisma: PrismaService,
    private cryptoService: CryptoService,
    private settingsService: SettingsService,
  ) {}

  // --- Admin ---
  async createSkin(dto: CreateSkinDto) {
    const skin = await this.prisma.cs2Skin.create({
      data: {
        ...dto,
        currency: "VND",
        isAvailable: true,
      },
    });
    await this.incrementDataVersion();
    return skin;
  }

  /**
   * Admin: Search full catalog with server-side pagination
   * This searches ALL 33k skins, not just available ones
   */
  async findAllAdmin(params: {
    search?: string;
    weapon?: string;
    rarity?: string;
    exterior?: string;
    isAvailable?: boolean;
    page?: number;
    limit?: number;
  }) {
    const {
      search,
      weapon,
      rarity,
      exterior,
      isAvailable,
      page = 1,
      limit = 20,
    } = params;
    const skip = (page - 1) * limit;

    const where: any = {};

    if (search) {
      where.OR = [
        { name: { contains: search, mode: "insensitive" } },
        { marketHashName: { contains: search, mode: "insensitive" } },
        { weapon: { contains: search, mode: "insensitive" } },
      ];
    }
    if (weapon) where.weapon = weapon;
    if (rarity) where.rarity = rarity;
    if (exterior) where.exterior = exterior;
    if (isAvailable !== undefined) where.isAvailable = isAvailable;

    const [data, total] = await Promise.all([
      this.prisma.cs2Skin.findMany({
        where,
        skip,
        take: limit,
        orderBy: { marketPriceVnd: "desc" },
        include: { category: true },
      }),
      this.prisma.cs2Skin.count({ where }),
    ]);

    return {
      data,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * Admin: Get unique filter options for dropdowns
   */
  async getFilterOptions() {
    const [weapons, rarities, exteriors] = await Promise.all([
      this.prisma.cs2Skin.findMany({
        select: { weapon: true },
        distinct: ["weapon"],
        orderBy: { weapon: "asc" },
      }),
      this.prisma.cs2Skin.findMany({
        select: { rarity: true },
        distinct: ["rarity"],
        orderBy: { rarity: "asc" },
      }),
      this.prisma.cs2Skin.findMany({
        select: { exterior: true },
        distinct: ["exterior"],
        orderBy: { exterior: "asc" },
      }),
    ]);

    return {
      weapons: weapons.map((w) => w.weapon),
      rarities: rarities.map((r) => r.rarity),
      exteriors: exteriors.map((e) => e.exterior),
    };
  }

  async updateSkinAvailability(id: string, isAvailable: boolean) {
    return this.prisma.cs2Skin.update({
      where: { id },
      data: { isAvailable },
    });
  }

  async updateSkin(id: string, data: any) {
    const skin = await this.prisma.cs2Skin.update({
      where: { id },
      data,
    });
    await this.incrementDataVersion();
    return skin;
  }

  async deleteSkin(id: string) {
    const skin = await this.prisma.cs2Skin.delete({
      where: { id },
    });
    await this.incrementDataVersion();
    return skin;
  }

  async getTradeRequests() {
    return this.prisma.skinTradeRequest.findMany({
      where: {
        status: {
          in: [SkinTradeStatus.PENDING, SkinTradeStatus.PAID, "WAITING_TRADE"],
        },
      },
      include: { skin: true, user: true },
      orderBy: { createdAt: "asc" },
    });
  }

  async updateRequestStatus(
    id: string,
    status: SkinTradeStatus,
    adminId: string,
    note?: string,
  ) {
    const request = await this.prisma.skinTradeRequest.findUnique({
      where: { id },
      include: { skin: true },
    });

    if (!request) {
      throw new NotFoundException("Trade request not found");
    }

    const updated = await this.prisma.skinTradeRequest.update({
      where: { id },
      data: {
        status,
        processedBy: adminId,
        processedAt: new Date(),
        adminNote: note,
      },
    });

    if (status === "COMPLETED") {
      // Permanently sold — keep skin unavailable
      await this.prisma.cs2Skin.update({
        where: { id: request.skinId },
        data: { isAvailable: false },
      });
    }

    if (status === "CANCELLED") {
      // Refund wallet + make skin available again
      await this.prisma.cs2Skin.update({
        where: { id: request.skinId },
        data: { isAvailable: true },
      });

      // Refund to wallet atomically
      const refundAmount = Number(request.price);
      await this.prisma.user.update({
        where: { id: request.userId },
        data: { walletBalance: { increment: refundAmount } },
      });

      await this.prisma.walletTransaction.create({
        data: {
          userId: request.userId,
          type: "REFUND",
          amount: refundAmount,
          balanceBefore: 0,
          balanceAfter: 0,
          note: `Refund for cancelled skin trade: ${request.skin.name} (${request.requestNumber})`,
        },
      });
    }

    return updated;
  }

  // --- User (Public) ---

  /**
   * LEGACY: Returns ALL available skins (will be deprecated)
   * Kept for backward compatibility
   */
  async findAllAvailable(categoryId?: string) {
    return this.prisma.cs2Skin.findMany({
      where: {
        isAvailable: true,
        ...(categoryId && { categoryId }),
      },
      orderBy: { createdAt: "desc" },
      include: {
        category: true,
      },
    });
  }

  /**
   * Public: Grouped skins by weapon + skinType
   * Returns one card per skin pattern with price range and variant count
   * Optimized for Steam-like marketplace browsing
   */
  async findGrouped(params: {
    weapon?: string;
    rarity?: string;
    search?: string;
    page?: number;
    limit?: number;
  }) {
    const { weapon, rarity, search, page = 1, limit = 24 } = params;
    const offset = (page - 1) * limit;

    // Build WHERE conditions for raw SQL
    const conditions: string[] = [];
    const values: any[] = [];
    let paramIndex = 1;

    if (weapon) {
      conditions.push(`s.weapon = $${paramIndex++}`);
      values.push(weapon);
    }
    if (rarity) {
      conditions.push(`s.rarity = $${paramIndex++}`);
      values.push(rarity);
    }
    if (search) {
      conditions.push(
        `(s.name ILIKE $${paramIndex} OR s.weapon ILIKE $${paramIndex})`,
      );
      values.push(`%${search}%`);
      paramIndex++;
    }

    const whereClause =
      conditions.length > 0 ? conditions.join(" AND ") : "1=1";

    // Count total groups
    const countQuery = `
            SELECT COUNT(*) as total FROM (
                SELECT s.weapon, s.skin_type
                FROM cs2_skins s
                WHERE ${whereClause}
                GROUP BY s.weapon, s.skin_type
            ) sub
        `;
    const countResult: any[] = await this.prisma.$queryRawUnsafe(
      countQuery,
      ...values,
    );
    const total = Number(countResult[0]?.total || 0);

    // Get grouped data with pagination
    const dataQuery = `
            SELECT 
                s.weapon,
                s.skin_type as "skinType",
                MAX(s.rarity) as rarity,
                MAX(s.rarity_color) as "rarityColor",
                MIN(COALESCE(NULLIF(s.market_price_vnd, 0), NULLIF(s.price, 0))) as "minPrice",
                MAX(COALESCE(NULLIF(s.market_price_vnd, 0), NULLIF(s.price, 0))) as "maxPrice",
                COUNT(*)::int as "variantCount",
                COUNT(*) FILTER (WHERE s.is_available = true)::int as "availableCount",
                bool_or(s.stat_trak) as "hasStatTrak",
                (SELECT image FROM cs2_skins sub 
                 WHERE sub.weapon = s.weapon AND sub.skin_type = s.skin_type 
                 AND sub.image IS NOT NULL 
                 LIMIT 1) as image
            FROM cs2_skins s
            WHERE ${whereClause}
            GROUP BY s.weapon, s.skin_type
            ORDER BY MAX(COALESCE(NULLIF(s.market_price_vnd, 0), NULLIF(s.price, 0))) DESC NULLS LAST
            LIMIT $${paramIndex++} OFFSET $${paramIndex++}
        `;
    values.push(limit, offset);

    const data: any[] = await this.prisma.$queryRawUnsafe(dataQuery, ...values);

    // Convert Decimal fields to numbers
    const normalizedData = data.map((item) => ({
      ...item,
      minPrice: Number(item.minPrice),
      maxPrice: Number(item.maxPrice),
    }));

    return {
      data: normalizedData,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * Public: All variants (exteriors) of a specific skin pattern
   * e.g., all AK-47 | Redline variants (FN, MW, FT, WW, BS + StatTrak)
   */
  async findVariants(params: {
    weapon: string;
    skinType: string;
    exterior?: string;
    statTrak?: boolean;
    page?: number;
    limit?: number;
  }) {
    const {
      weapon,
      skinType,
      exterior,
      statTrak,
      page = 1,
      limit = 20,
    } = params;
    const skip = (page - 1) * limit;

    const where: any = {
      weapon,
      skinType,
      price: { gt: 0 },
      isAvailable: true,
    };

    if (exterior) where.exterior = exterior;
    if (statTrak !== undefined) where.statTrak = statTrak;

    const [data, total] = await Promise.all([
      this.prisma.cs2Skin.findMany({
        where,
        skip,
        take: limit,
        orderBy: [{ exterior: "asc" }, { statTrak: "asc" }, { price: "asc" }],
        select: {
          id: true,
          name: true,
          marketHashName: true,
          weapon: true,
          skinType: true,
          exterior: true,
          rarity: true,
          rarityColor: true,
          statTrak: true,
          float: true,
          price: true,
          marketPriceVnd: true,
          image: true,
          inspectLink: true,
          description: true,
          collection: true,
          isAvailable: true,
        },
      }),
      this.prisma.cs2Skin.count({ where }),
    ]);

    // Convert Decimal to number
    const normalizedData = data.map((item) => ({
      ...item,
      price: Number(item.price),
      marketPriceVnd: item.marketPriceVnd ? Number(item.marketPriceVnd) : null,
      float: item.float ? Number(item.float) : null,
    }));

    return {
      data: normalizedData,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * Public: Search skins with server-side pagination
   * For the search bar on the marketplace
   */
  async searchPaginated(params: {
    q?: string;
    weapon?: string;
    rarity?: string;
    exterior?: string;
    statTrak?: boolean;
    minPrice?: number;
    maxPrice?: number;
    page?: number;
    limit?: number;
  }) {
    const {
      q,
      weapon,
      rarity,
      exterior,
      statTrak,
      minPrice,
      maxPrice,
      page = 1,
      limit = 24,
    } = params;
    const skip = (page - 1) * limit;

    const where: any = {
      // Price filter: always require price > 0 (never overwritten)
      AND: [
        {
          OR: [{ marketPriceVnd: { gt: 0 } }, { price: { gt: 0 } }],
        },
      ],
    };

    if (q) {
      // Search filter: added to AND array (does NOT overwrite price filter)
      where.AND.push({
        OR: [
          { name: { contains: q, mode: "insensitive" } },
          { marketHashName: { contains: q, mode: "insensitive" } },
          { weapon: { contains: q, mode: "insensitive" } },
        ],
      });
    }
    if (weapon) where.weapon = weapon;
    if (rarity) where.rarity = rarity;
    if (exterior) where.exterior = exterior;
    if (statTrak !== undefined) where.statTrak = statTrak;
    if (minPrice !== undefined || maxPrice !== undefined) {
      where.price = {
        ...where.price,
        ...(minPrice !== undefined && { gte: minPrice }),
        ...(maxPrice !== undefined && { lte: maxPrice }),
      };
    }

    const [data, total] = await Promise.all([
      this.prisma.cs2Skin.findMany({
        where,
        skip,
        take: limit,
        orderBy: { marketPriceVnd: "desc" },
        select: {
          id: true,
          name: true,
          weapon: true,
          skinType: true,
          exterior: true,
          rarity: true,
          rarityColor: true,
          statTrak: true,
          price: true,
          marketPriceVnd: true,
          image: true,
          isAvailable: true,
        },
      }),
      this.prisma.cs2Skin.count({ where }),
    ]);

    const normalizedData = data.map((item) => ({
      ...item,
      price: Number(item.price),
      marketPriceVnd: item.marketPriceVnd ? Number(item.marketPriceVnd) : null,
    }));

    return {
      data: normalizedData,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * Admin: Recalculate all non-overridden skin prices
   * price = marketPriceVnd * (1 + markup/100)
   */
  async recalculatePrices(markupPercent: number) {
    const result = await this.prisma.$executeRaw`
            UPDATE cs2_skins 
            SET 
                price = ROUND(market_price_vnd * ${(100 + markupPercent) / 100}, 2),
                is_available = true,
                updated_at = NOW()
            WHERE 
                price_overridden = false 
                AND market_price_vnd IS NOT NULL 
                AND market_price_vnd > 0
        `;

    await this.incrementDataVersion();
    return { updated: result, markupPercent };
  }

  async createTradeRequest(userId: string, dto: CreateTradeDto) {
    const skin = await this.prisma.cs2Skin.findUnique({
      where: { id: dto.skinId },
    });

    if (!skin) {
      throw new NotFoundException("Skin not found");
    }

    if (!skin.isAvailable) {
      throw new BadRequestException("Skin is no longer available");
    }

    const skinPrice = Number(skin.price);

    // Pre-check wallet balance
    const wallet = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { walletBalance: true },
    });

    if (!wallet || Number(wallet.walletBalance) < skinPrice) {
      throw new BadRequestException(
        `Insufficient wallet balance. Need ${skinPrice.toLocaleString()} VND`,
      );
    }

    return this.prisma.$transaction(async (tx) => {
      // 1. Mark skin unavailable
      await tx.cs2Skin.update({
        where: { id: skin.id },
        data: { isAvailable: false },
      });

      // 2. Create trade request with PAID status
      const request = await tx.skinTradeRequest.create({
        data: {
          requestNumber: this.generateRequestNumber(),
          userId,
          skinId: dto.skinId,
          steamTradeLink: this.cryptoService.encrypt(dto.steamTradeLink),
          price: skin.price,
          status: SkinTradeStatus.PAID,
        },
      });

      // 3. Deduct wallet balance ATOMICALLY (same pattern as orders)
      const deductResult = await tx.user.updateMany({
        where: {
          id: userId,
          walletBalance: { gte: skinPrice },
        },
        data: { walletBalance: { decrement: skinPrice } },
      });

      if (deductResult.count === 0) {
        throw new BadRequestException(
          "Insufficient wallet balance (Transaction failed)",
        );
      }

      // 4. Record wallet transaction
      await tx.walletTransaction.create({
        data: {
          userId,
          type: "PURCHASE",
          amount: skinPrice * -1,
          balanceBefore: 0,
          balanceAfter: 0,
          note: `Skin trade: ${skin.name} (${request.requestNumber})`,
        },
      });

      return request;
    });
  }

  async findAllRequests(userId?: string) {
    const where = userId ? { userId } : {};
    return this.prisma.skinTradeRequest.findMany({
      where,
      include: { skin: true },
      orderBy: { createdAt: "desc" },
    });
  }

  private generateRequestNumber(): string {
    const timestamp = Date.now().toString().slice(-6);
    const random = Math.floor(Math.random() * 1000)
      .toString()
      .padStart(3, "0");
    return `SK-${timestamp}-${random}`;
  }

  // =============================================
  // ORDER-BASED SKIN PURCHASE (skins.vn style)
  // =============================================

  /**
   * Get pricing options for all exterior + StatTrak combos of a skin pattern.
   * Groups by exterior + statTrak → returns market price + selling price (markup applied).
   * Shows ALL combos (even if not in stock) so user can order any variant.
   */
  async getOrderPricing(weapon: string, skinType: string) {
    const markup = await this.settingsService.getValue<number>(
      "skins.markup",
      15,
    );
    const markupMultiplier = (100 + markup) / 100;

    // Get pricing data grouped by exterior + statTrak (includes ALL skins, not just available)
    // Uses COALESCE to fall back to 'price' if 'market_price_vnd' hasn't been synced yet
    const pricingData: any[] = await this.prisma.$queryRawUnsafe(
      `
      SELECT
        s.exterior,
        s.stat_trak as "statTrak",
        MIN(COALESCE(NULLIF(s.market_price_vnd, 0), NULLIF(s.price, 0))) as "marketPriceVnd",
        MIN(s.market_price_usd) as "marketPriceUsd",
        MIN(s.price) as "minPrice",
        COUNT(*) FILTER (WHERE s.is_available = true)::int as "availableCount",
        (SELECT image FROM cs2_skins sub
         WHERE sub.weapon = s.weapon AND sub.skin_type = s.skin_type
         AND sub.exterior = s.exterior AND sub.stat_trak = s.stat_trak
         AND sub.image IS NOT NULL
         LIMIT 1) as image
      FROM cs2_skins s
      WHERE s.weapon = $1 AND s.skin_type = $2
        AND (s.market_price_vnd > 0 OR s.price > 0)
      GROUP BY s.exterior, s.stat_trak, s.weapon, s.skin_type
      ORDER BY 
        CASE s.exterior
          WHEN 'Factory New' THEN 1
          WHEN 'Minimal Wear' THEN 2
          WHEN 'Field-Tested' THEN 3
          WHEN 'Well-Worn' THEN 4
          WHEN 'Battle-Scarred' THEN 5
          ELSE 6
        END,
        s.stat_trak ASC
    `,
      weapon,
      skinType,
    );

    // Get skin metadata (rarity, collection, etc.)
    const skinMeta = await this.prisma.cs2Skin.findFirst({
      where: { weapon, skinType },
      select: {
        rarity: true,
        rarityColor: true,
        collection: true,
        description: true,
        image: true,
      },
    });

    const options = pricingData.map((item) => {
      const marketPriceVnd = Number(item.marketPriceVnd);
      return {
        exterior: item.exterior,
        statTrak: item.statTrak,
        marketPriceVnd,
        marketPriceUsd: item.marketPriceUsd
          ? Number(item.marketPriceUsd)
          : null,
        sellingPrice: Math.round(marketPriceVnd * markupMultiplier),
        availableCount: item.availableCount,
        inStock: item.availableCount > 0,
        image: item.image,
      };
    });

    return {
      weapon,
      skinType,
      rarity: skinMeta?.rarity || "Mil-Spec",
      rarityColor: skinMeta?.rarityColor || null,
      collection: skinMeta?.collection || null,
      description: skinMeta?.description || null,
      image: skinMeta?.image || null,
      markupPercent: markup,
      options,
      updatedAt: new Date().toISOString(),
    };
  }

  /**
   * Get available skins for a specific combo (for the "Other Prices" table).
   * Lists individual skins with float, price, inspect link.
   */
  async getAvailableForCombo(params: {
    weapon: string;
    skinType: string;
    exterior: string;
    statTrak: boolean;
    page?: number;
    limit?: number;
  }) {
    const {
      weapon,
      skinType,
      exterior,
      statTrak,
      page = 1,
      limit = 20,
    } = params;
    const skip = (page - 1) * limit;

    const where = {
      weapon,
      skinType,
      exterior,
      statTrak,
      isAvailable: true,
      price: { gt: 0 as any },
    };

    const [data, total] = await Promise.all([
      this.prisma.cs2Skin.findMany({
        where,
        skip,
        take: limit,
        orderBy: { price: "asc" },
        select: {
          id: true,
          name: true,
          marketHashName: true,
          float: true,
          price: true,
          marketPriceVnd: true,
          image: true,
          inspectLink: true,
        },
      }),
      this.prisma.cs2Skin.count({ where }),
    ]);

    return {
      data: data.map((item) => ({
        ...item,
        price: Number(item.price),
        marketPriceVnd: item.marketPriceVnd
          ? Number(item.marketPriceVnd)
          : null,
        float: item.float ? Number(item.float) : null,
      })),
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    };
  }

  /**
   * Create a skin order — user specifies weapon + skinType + exterior + statTrak.
   * If a matching skin is in stock → use it (like old trade flow).
   * If not in stock → create a PENDING request for admin to fulfill.
   */
  async createSkinOrder(userId: string, dto: CreateSkinOrderDto) {
    const markup = await this.settingsService.getValue<number>(
      "skins.markup",
      15,
    );
    const markupMultiplier = (100 + markup) / 100;

    // Find market price for this combo (fall back to admin price if market price not synced)
    const pricingRef = await this.prisma.cs2Skin.findFirst({
      where: {
        weapon: dto.weapon,
        skinType: dto.skinType,
        exterior: dto.exterior,
        statTrak: dto.statTrak || false,
        OR: [{ marketPriceVnd: { not: null, gt: 0 } }, { price: { gt: 0 } }],
      },
      select: { marketPriceVnd: true, price: true, name: true },
      orderBy: { marketPriceVnd: "asc" },
    });

    if (!pricingRef) {
      throw new BadRequestException(
        "No pricing data available for this skin combination",
      );
    }

    const basePrice = Number(pricingRef.marketPriceVnd || pricingRef.price);
    const sellingPrice = Math.round(basePrice * markupMultiplier);

    // Pre-check wallet balance
    const wallet = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { walletBalance: true },
    });

    if (!wallet || Number(wallet.walletBalance) < sellingPrice) {
      throw new BadRequestException(
        `Insufficient wallet balance. Need ${sellingPrice.toLocaleString()} VND`,
      );
    }

    // Try to find an in-stock skin matching this combo
    const inStockSkin = await this.prisma.cs2Skin.findFirst({
      where: {
        weapon: dto.weapon,
        skinType: dto.skinType,
        exterior: dto.exterior,
        statTrak: dto.statTrak || false,
        isAvailable: true,
        price: { gt: 0 },
      },
      orderBy: { price: "asc" },
    });

    const skinName =
      inStockSkin?.name ||
      `${dto.statTrak ? "StatTrak™ " : ""}${dto.weapon} | ${dto.skinType} (${dto.exterior})`;

    return this.prisma.$transaction(async (tx) => {
      // If in stock, mark it unavailable
      if (inStockSkin) {
        await tx.cs2Skin.update({
          where: { id: inStockSkin.id },
          data: { isAvailable: false },
        });
      }

      // Create trade request (reuse existing model)
      const request = await tx.skinTradeRequest.create({
        data: {
          requestNumber: this.generateRequestNumber(),
          userId,
          skinId:
            inStockSkin?.id || (await this.getOrCreatePlaceholderSkin(tx, dto)),
          steamTradeLink: this.cryptoService.encrypt(dto.steamTradeLink),
          price: sellingPrice,
          status: inStockSkin ? SkinTradeStatus.PAID : SkinTradeStatus.PENDING,
        },
      });

      // Deduct wallet balance atomically
      const deductResult = await tx.user.updateMany({
        where: {
          id: userId,
          walletBalance: { gte: sellingPrice },
        },
        data: { walletBalance: { decrement: sellingPrice } },
      });

      if (deductResult.count === 0) {
        throw new BadRequestException(
          "Insufficient wallet balance (Transaction failed)",
        );
      }

      // Record wallet transaction with correct balance tracking
      const updatedUser = await tx.user.findUnique({
        where: { id: userId },
        select: { walletBalance: true },
      });
      const balanceAfter = Number(updatedUser?.walletBalance || 0);
      const balanceBefore = balanceAfter + sellingPrice;

      await tx.walletTransaction.create({
        data: {
          userId,
          type: "PURCHASE",
          amount: sellingPrice * -1,
          balanceBefore,
          balanceAfter,
          note: `Skin order: ${skinName} (${request.requestNumber})`,
        },
      });

      return {
        ...request,
        skinName,
        sellingPrice,
        inStock: !!inStockSkin,
      };
    });
  }

  /**
   * If no skin in stock, create a placeholder Cs2Skin record
   * so we can link it to SkinTradeRequest.skinId (required field).
   */
  private async getOrCreatePlaceholderSkin(
    tx: any,
    dto: CreateSkinOrderDto,
  ): Promise<string> {
    const marketHashName = `${dto.statTrak ? "StatTrak™ " : ""}${dto.weapon} | ${dto.skinType} (${dto.exterior})`;

    // Try finding an existing skin (even unavailable) to link to
    const existing = await tx.cs2Skin.findFirst({
      where: {
        weapon: dto.weapon,
        skinType: dto.skinType,
        exterior: dto.exterior,
        statTrak: dto.statTrak || false,
      },
      select: { id: true },
    });

    if (existing) return existing.id;

    // Create placeholder
    const placeholder = await tx.cs2Skin.create({
      data: {
        name: marketHashName,
        marketHashName: `placeholder-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        weapon: dto.weapon,
        skinType: dto.skinType,
        exterior: dto.exterior,
        statTrak: dto.statTrak || false,
        price: 0,
        isAvailable: false,
      },
    });

    return placeholder.id;
  }

  // =============================================
  // VERSION-BASED CACHE SUPPORT
  // =============================================

  /**
   * Get current data version for client-side cache validation
   */
  async getVersion() {
    const setting = await this.prisma.systemSetting.findUnique({
      where: { key: "skins.dataVersion" },
    });
    const version = setting?.value || "1";

    // Get total available groups count (lightweight)
    const countResult: any[] = await this.prisma.$queryRawUnsafe(`
      SELECT COUNT(*) as total FROM (
        SELECT s.weapon, s.skin_type
        FROM cs2_skins s
        WHERE COALESCE(NULLIF(s.market_price_vnd, 0), NULLIF(s.price, 0)) > 0
        GROUP BY s.weapon, s.skin_type
      ) sub
    `);
    const totalGroups = Number(countResult[0]?.total || 0);

    return {
      version,
      totalGroups,
      updatedAt: setting?.updatedAt?.toISOString() || new Date().toISOString(),
    };
  }

  /**
   * Get ALL grouped skins without pagination (for client-side Dexie cache)
   * Returns ALL groups with market price, cached in IndexedDB
   */
  async findAllGrouped() {
    const markup = await this.settingsService.getValue<number>(
      "skins.markup",
      15,
    );
    const markupMultiplier = (100 + markup) / 100;

    const data: any[] = await this.prisma.$queryRawUnsafe(`
      SELECT 
        s.weapon,
        s.skin_type as "skinType",
        MAX(s.rarity) as rarity,
        MAX(s.rarity_color) as "rarityColor",
        MIN(COALESCE(NULLIF(s.market_price_vnd, 0), NULLIF(s.price, 0))) as "minPrice",
        MAX(COALESCE(NULLIF(s.market_price_vnd, 0), NULLIF(s.price, 0))) as "maxPrice",
        COUNT(*)::int as "variantCount",
        COUNT(*) FILTER (WHERE s.is_available = true)::int as "availableCount",
        bool_or(s.stat_trak) as "hasStatTrak",
        (SELECT image FROM cs2_skins sub 
         WHERE sub.weapon = s.weapon AND sub.skin_type = s.skin_type 
         AND sub.image IS NOT NULL 
         LIMIT 1) as image
      FROM cs2_skins s
      WHERE 1=1
      GROUP BY s.weapon, s.skin_type
      ORDER BY MAX(COALESCE(NULLIF(s.market_price_vnd, 0), NULLIF(s.price, 0))) DESC NULLS LAST
    `);

    return data.map((item) => ({
      ...item,
      minPrice: Math.round(Number(item.minPrice) * markupMultiplier),
      maxPrice: Math.round(Number(item.maxPrice) * markupMultiplier),
    }));
  }

  /**
   * Assign estimated market prices to all CS2 skins based on rarity.
   * This is a fallback when Skinport API is geo-blocked.
   * Ported from scripts/assign-estimated-prices.ts
   */
  async assignEstimatedPrices() {
    const RARITY_PRICE_USD: Record<string, { min: number; max: number }> = {
      Contraband: { min: 10000, max: 200000 },
      Covert: { min: 500, max: 15000 },
      Classified: { min: 200, max: 5000 },
      Restricted: { min: 50, max: 1500 },
      "Mil-Spec": { min: 10, max: 500 },
      "Industrial Grade": { min: 5, max: 100 },
      "Consumer Grade": { min: 3, max: 50 },
    };

    const EXTERIOR_MULT: Record<string, number> = {
      "Factory New": 2.0,
      "Minimal Wear": 1.3,
      "Field-Tested": 1.0,
      "Well-Worn": 0.7,
      "Battle-Scarred": 0.5,
    };

    const STATTRAK_MULT = 1.5;
    const USD_TO_VND = 25500;

    const simpleHash = (str: string): number => {
      let hash = 0;
      for (let i = 0; i < str.length; i++) {
        const char = str.charCodeAt(i);
        hash = (hash << 5) - hash + char;
        hash = hash & hash;
      }
      return Math.abs(hash);
    };

    // Find skins without market prices
    const skins = await this.prisma.cs2Skin.findMany({
      where: {
        OR: [{ marketPriceVnd: null }, { marketPriceVnd: 0 }],
      },
      select: {
        id: true,
        rarity: true,
        exterior: true,
        statTrak: true,
        name: true,
      },
    });

    if (skins.length === 0) {
      return {
        updated: 0,
        recalculated: 0,
        message: "All skins already have market prices",
      };
    }

    let updated = 0;
    const batchSize = 500;

    for (let i = 0; i < skins.length; i += batchSize) {
      const batch = skins.slice(i, i + batchSize);

      const updates = batch.map((skin) => {
        const rarityRange =
          RARITY_PRICE_USD[skin.rarity || ""] || RARITY_PRICE_USD["Mil-Spec"];
        const extMult = EXTERIOR_MULT[skin.exterior || ""] || 1.0;
        const stMult = skin.statTrak ? STATTRAK_MULT : 1.0;

        const hash = simpleHash(skin.name || skin.id);
        const fraction = (hash % 100) / 100;

        const basePriceUsd =
          rarityRange.min + fraction * (rarityRange.max - rarityRange.min);
        const adjustedUsd = basePriceUsd * extMult * stMult;
        const priceVnd = Math.round((adjustedUsd * USD_TO_VND) / 100);
        const priceUsd = Math.round(adjustedUsd) / 100;

        return this.prisma.cs2Skin.update({
          where: { id: skin.id },
          data: {
            marketPriceVnd: priceVnd,
            marketPriceUsd: priceUsd,
          },
        });
      });

      await this.prisma.$transaction(updates);
      updated += batch.length;
    }

    // Recalculate selling prices
    const markupResult = await this.prisma.systemSetting.findUnique({
      where: { key: "skins.markup" },
    });
    const markup = markupResult ? Number(markupResult.value) : 15;
    const multiplier = (100 + markup) / 100;

    const recalculated = await this.prisma.$executeRaw`
      UPDATE cs2_skins 
      SET 
        price = ROUND(market_price_vnd * ${multiplier}, 2),
        updated_at = NOW()
      WHERE 
        price_overridden = false 
        AND market_price_vnd IS NOT NULL 
        AND market_price_vnd > 0
    `;

    await this.incrementDataVersion();

    return {
      updated,
      recalculated,
      markupPercent: markup,
      message: `Assigned estimated prices to ${updated} skins, recalculated selling prices for ${recalculated} skins (${markup}% markup)`,
    };
  }

  /**
   * Increment data version — called after any skin data change
   * Clients will re-fetch on next version check
   */
  async incrementDataVersion() {
    try {
      await this.prisma.systemSetting.upsert({
        where: { key: "skins.dataVersion" },
        update: {
          value: String(Date.now()),
          updatedAt: new Date(),
        },
        create: {
          key: "skins.dataVersion",
          value: String(Date.now()),
          type: "NUMBER",
          category: "SKINS",
          isPublic: true,
          description: "Data version for client-side cache invalidation",
        },
      });
    } catch {
      // Non-critical — don't fail the main operation
    }
  }
}
