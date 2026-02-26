import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../database/prisma.service';
import { POPULAR_STEAM_GAMES, GACHA_GAMES_WITH_TOPUP, DEFAULT_GAME_PLANS, REROLL_ACCOUNTS } from './import.data';

@Injectable()
export class ImportService {
    private readonly logger = new Logger(ImportService.name);
    private readonly steamApiKey: string;

    constructor(
        private prisma: PrismaService,
        private configService: ConfigService,
    ) {
        this.steamApiKey = this.configService.get<string>('STEAM_API_KEY', '');
        if (!this.steamApiKey || this.steamApiKey === 'your-steam-api-key-here') {
            this.logger.warn('⚠️ STEAM_API_KEY not configured. Steam full-scan import will be limited.');
        }
    }

    // ============================================
    // HELPER: Ensure DomainType exists
    // ============================================

    private async ensureDomainType(
        code: string,
        nameVi: string,
        nameEn: string,
        slugVi: string,
        slugEn: string,
    ) {
        let domainType = await this.prisma.domainType.findUnique({ where: { code } });

        if (!domainType) {
            domainType = await this.prisma.domainType.create({
                data: {
                    code,
                    nameVi,
                    nameEn,
                    slugVi,
                    slugEn,
                    isActive: true,
                    sortOrder: code === 'ACCOUNT' ? 1 : code === 'SERVICE' ? 2 : 3,
                },
            });
            this.logger.log(`✅ Created DomainType: ${code}`);
        }

        return domainType;
    }

    // ============================================
    // HELPER: Ensure Category exists
    // ============================================

    private async ensureCategory(
        slugVi: string,
        slugEn: string,
        nameVi: string,
        nameEn: string,
        domainTypeId: string,
        image?: string,
        parentId?: string,
    ) {
        let category = await this.prisma.category.findFirst({
            where: {
                OR: [{ slugVi }, { slugEn }],
            },
        });

        if (!category) {
            category = await this.prisma.category.create({
                data: {
                    slugVi,
                    slugEn,
                    nameVi,
                    nameEn,
                    domainTypeId,
                    image,
                    parentId,
                    isActive: true,
                    sortOrder: 0,
                },
            });
            this.logger.log(`✅ Created Category: ${nameVi}`);
        }

        return category;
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
        const prefix = name
            .replace(/[^a-zA-Z0-9]/g, '')
            .substring(0, 4)
            .toUpperCase();
        const timestamp = Date.now().toString().slice(-6);
        return `${prefix}-${timestamp}`;
    }

    // ============================================
    // IMPORT STEAM GAMES (Full API scan)
    // ============================================

    async importSteamGames(limit = 500, offset = 0) {
        this.logger.log(`🎮 Starting Steam games import (limit=${limit}, offset=${offset})...`);

        // 1. Ensure ACCOUNT domain type exists
        const accountDomain = await this.ensureDomainType(
            'ACCOUNT',
            'Tài Khoản Game',
            'Game Accounts',
            'tai-khoan-game',
            'game-accounts',
        );

        // 2. Ensure "Steam Games" parent category exists
        const steamCategory = await this.ensureCategory(
            'game-steam',
            'steam-games',
            'Game Steam',
            'Steam Games',
            accountDomain.id,
            'https://store.steampowered.com/favicon.ico',
        );

        // 3. Fetch Steam app list
        // Use IStoreService/GetAppList (requires API key) or fallback to deprecated v2
        let allApps: { appid: number; name: string }[] = [];

        if (this.steamApiKey && this.steamApiKey !== 'your-steam-api-key-here') {
            // New API: IStoreService/GetAppList (recommended)
            this.logger.log('🔑 Using IStoreService/GetAppList with API key...');
            const url = `https://api.steampowered.com/IStoreService/GetAppList/v1/?key=${this.steamApiKey}&include_games=true&include_dlc=false&include_software=false&include_videos=false&include_hardware=false&max_results=${limit}`;
            const response = await fetch(url);

            if (!response.ok) {
                throw new Error(`Steam IStoreService API failed: ${response.status}`);
            }

            const data = await response.json();
            allApps = (data.response?.apps || []).map((app: any) => ({
                appid: app.appid,
                name: app.name || '',
            }));
        } else {
            // Fallback to deprecated v2 API (no key needed)
            this.logger.warn('⚠️ Using deprecated ISteamApps/GetAppList/v2 (no API key configured)');
            const response = await fetch(
                'https://api.steampowered.com/ISteamApps/GetAppList/v2/',
            );

            if (!response.ok) {
                throw new Error(`Steam API failed: ${response.status}`);
            }

            const data = await response.json();
            allApps = data.applist.apps as { appid: number; name: string }[];
        }

        // Filter: only apps with names (skip empty/DLC/test entries)
        const validApps = allApps
            .filter(app => app.name && app.name.trim().length > 0)
            .filter(app => !app.name.toLowerCase().includes('test'))
            .filter(app => !app.name.toLowerCase().includes('beta'))
            .filter(app => !app.name.toLowerCase().includes('demo'))
            .filter(app => !app.name.toLowerCase().includes('soundtrack'))
            .filter(app => !app.name.toLowerCase().includes('dlc'))
            .filter(app => !app.name.toLowerCase().includes('dedicated server'))
            .slice(offset, offset + limit);

        this.logger.log(`📋 Processing ${validApps.length} Steam apps (total valid: ${allApps.length})...`);

        let imported = 0;
        let skipped = 0;
        let failed = 0;

        // 4. For each game, get details and create Product
        for (const app of validApps) {
            try {
                // Check if already exists
                const existingProduct = await this.prisma.product.findFirst({
                    where: {
                        OR: [
                            { slugVi: this.generateSlug(app.name) },
                            { slugEn: this.generateSlug(app.name) },
                        ],
                    },
                });

                if (existingProduct) {
                    skipped++;
                    continue;
                }

                // Fetch app details from Steam Store API
                const details = await this.fetchSteamAppDetails(app.appid);

                if (!details || details.type !== 'game') {
                    skipped++;
                    continue;
                }

                // Find or create genre-based sub-category
                const genreName = details.genres?.[0]?.description || 'Other';
                const genreSlugVi = this.generateSlug(`steam-${genreName}`);
                const genreSlugEn = this.generateSlug(`steam-${genreName}-en`);

                const genreCategory = await this.ensureCategory(
                    genreSlugVi,
                    genreSlugEn,
                    genreName,
                    genreName,
                    accountDomain.id,
                    null,
                    steamCategory.id,
                );

                // Create product
                const slug = this.generateSlug(app.name);
                const sku = this.generateSku(app.name);

                await this.prisma.product.create({
                    data: {
                        sku,
                        slugVi: slug,
                        slugEn: `${slug}-en`,
                        nameVi: app.name,
                        nameEn: app.name,
                        descriptionVi: details.short_description || details.detailed_description || null,
                        descriptionEn: details.short_description || details.detailed_description || null,
                        price: 0, // Admin sets price later
                        originalPrice: details.price_overview?.final
                            ? Math.round((details.price_overview.final / 100) * 25300) // USD cents → VND
                            : null,
                        currency: 'VND',
                        type: 'GAME_ACCOUNT',
                        categoryId: genreCategory.id,
                        status: 'ACTIVE',
                        thumbnail: details.header_image || null,
                        images: details.screenshots
                            ? details.screenshots.map((s: any) => s.path_full)
                            : [],
                        gameInfo: this.buildGameInfo(app.appid, details),
                        stockCount: 0,
                    },
                });

                imported++;
                this.logger.log(`✅ [${imported}/${validApps.length}] Imported: ${app.name}`);

                // Rate limiting: Steam API has 200 req/5min limit
                await this.sleep(1500);
            } catch (error: any) {
                failed++;
                this.logger.warn(`⚠️ Failed to import ${app.name}: ${error.message}`);
            }
        }

        this.logger.log(`🎮 Steam import complete: ${imported} imported, ${skipped} skipped, ${failed} failed`);

        return {
            message: 'Steam games import completed',
            imported,
            skipped,
            failed,
            total: validApps.length,
        };
    }

    // ============================================
    // IMPORT POPULAR STEAM GAMES (Curated list)
    // ============================================

    async importPopularSteamGames() {
        this.logger.log('🎮 Starting popular Steam games import...');

        // 1. Ensure ACCOUNT domain type exists
        const accountDomain = await this.ensureDomainType(
            'ACCOUNT',
            'Tài Khoản Game',
            'Game Accounts',
            'tai-khoan-game',
            'game-accounts',
        );

        // 2. Ensure "Steam Games" parent category exists
        const steamCategory = await this.ensureCategory(
            'game-steam',
            'steam-games',
            'Game Steam',
            'Steam Games',
            accountDomain.id,
            'https://store.steampowered.com/favicon.ico',
        );

        let imported = 0;
        let skipped = 0;
        let failed = 0;

        for (const game of POPULAR_STEAM_GAMES) {
            try {
                // Check if already exists
                const existingProduct = await this.prisma.product.findFirst({
                    where: {
                        OR: [
                            { slugVi: this.generateSlug(game.name) },
                            { slugEn: this.generateSlug(game.name) },
                        ],
                    },
                });

                if (existingProduct) {
                    // Always refresh images, thumbnail, description & gameInfo from Steam
                    const details = await this.fetchSteamAppDetails(game.appId);
                    if (details) {
                        const steamPriceVnd = details?.price_overview?.final
                            ? Math.round((details.price_overview.final / 100) * 25300)
                            : null;

                        const updateData: any = {
                            thumbnail: details.header_image || existingProduct.thumbnail,
                            images: details.screenshots
                                ? details.screenshots.map((s: any) => s.path_full)
                                : existingProduct.images,
                            descriptionVi: details.short_description || existingProduct.descriptionVi,
                            descriptionEn: details.short_description || existingProduct.descriptionEn,
                            gameInfo: this.buildGameInfo(game.appId, details, game.genre),
                        };

                        // Only update price if it's 0 or null (avoid overwriting manual prices)
                        if (Number(existingProduct.price) === 0 || existingProduct.price === null) {
                            const sellingPrice = this.calculateSellingPrice(steamPriceVnd, details?.is_free);
                            if (sellingPrice > 0) {
                                updateData.price = sellingPrice;
                                updateData.originalPrice = steamPriceVnd || existingProduct.originalPrice;
                            }
                        }

                        await this.prisma.product.update({
                            where: { id: existingProduct.id },
                            data: updateData,
                        });
                        this.logger.log(`🔄 Refreshed: ${game.name}`);
                        await this.sleep(1500);
                    }
                    skipped++;
                    continue;
                }

                // Fetch live details from Steam
                const details = await this.fetchSteamAppDetails(game.appId);

                // Create or find genre category
                const genreName = game.genre || details?.genres?.[0]?.description || 'Action';
                const genreCategory = await this.ensureCategory(
                    this.generateSlug(`steam-${genreName}`),
                    this.generateSlug(`steam-${genreName}-en`),
                    genreName,
                    genreName,
                    accountDomain.id,
                    null,
                    steamCategory.id,
                );

                const slug = this.generateSlug(game.name);
                const sku = this.generateSku(game.name);

                // Calculate price from Steam data
                const steamPriceVnd = details?.price_overview?.final
                    ? Math.round((details.price_overview.final / 100) * 25300)
                    : null;

                // Set selling price: use a percentage of Steam VND price
                // Free games get a default account price
                const sellingPrice = this.calculateSellingPrice(steamPriceVnd, details?.is_free);

                const parentProduct = await this.prisma.product.create({
                    data: {
                        sku,
                        slugVi: slug,
                        slugEn: `${slug}-en`,
                        nameVi: game.name,
                        nameEn: game.name,
                        descriptionVi: details?.short_description || game.description || null,
                        descriptionEn: details?.short_description || game.description || null,
                        price: 0, // Parent price = 0, price lives on plans
                        originalPrice: steamPriceVnd,
                        currency: 'VND',
                        type: 'GAME_ACCOUNT',
                        categoryId: genreCategory.id,
                        status: 'ACTIVE',
                        thumbnail: details?.header_image || null,
                        images: details?.screenshots
                            ? details.screenshots.map((s: any) => s.path_full)
                            : [],
                        gameInfo: this.buildGameInfo(game.appId, details, game.genre),
                        stockCount: 0,
                    },
                });

                // Create default plans (Standard / Deluxe)
                for (const plan of DEFAULT_GAME_PLANS) {
                    const planPrice = sellingPrice + plan.priceOffset;
                    const planSlugSuffix = plan.type.toLowerCase();

                    await this.prisma.product.create({
                        data: {
                            sku: `${sku}-${planSlugSuffix}`,
                            slugVi: `${slug}-${planSlugSuffix}`,
                            slugEn: `${slug}-en-${planSlugSuffix}`,
                            nameVi: `${game.name} - ${plan.nameVi}`,
                            nameEn: `${game.name} - ${plan.nameEn}`,
                            price: planPrice,
                            originalPrice: steamPriceVnd,
                            currency: 'VND',
                            type: 'GAME_ACCOUNT',
                            categoryId: genreCategory.id,
                            status: 'ACTIVE',
                            thumbnail: details?.header_image || null,
                            images: details?.screenshots
                                ? details.screenshots.map((s: any) => s.path_full)
                                : [],
                            gameInfo: parentProduct.gameInfo as any,
                            planType: plan.type,
                            planNameVi: plan.nameVi,
                            planNameEn: plan.nameEn,
                            planPrice: planPrice,
                            parentProductId: parentProduct.id,
                        },
                    });
                }

                imported++;
                this.logger.log(`✅ [${imported}] Imported: ${game.name} (+ ${DEFAULT_GAME_PLANS.length} plans)`);

                // Rate limiting
                await this.sleep(1500);
            } catch (error: any) {
                failed++;
                this.logger.warn(`⚠️ Failed to import ${game.name}: ${error.message}`);
            }
        }

        this.logger.log(`🎮 Popular Steam import complete: ${imported} imported, ${skipped} skipped, ${failed} failed`);

        return {
            message: 'Popular Steam games import completed',
            imported,
            skipped,
            failed,
            total: POPULAR_STEAM_GAMES.length,
        };
    }

    // ============================================
    // IMPORT GACHA GAMES + TOP-UP PACKAGES
    // ============================================

    async importGachaGames() {
        this.logger.log('🎰 Starting gacha games import...');

        // 1. Ensure SERVICE domain type exists
        const serviceDomain = await this.ensureDomainType(
            'SERVICE',
            'Dịch Vụ Nạp Game',
            'Game Top-up Services',
            'dich-vu-nap-game',
            'game-topup-services',
        );

        // 2. Ensure "Gacha Games" parent category exists
        const gachaCategory = await this.ensureCategory(
            'nap-game-gacha',
            'gacha-game-topup',
            'Nạp Game Gacha',
            'Gacha Game Top-up',
            serviceDomain.id,
            null,
        );

        let imported = 0;
        let skipped = 0;
        let failed = 0;

        for (const game of GACHA_GAMES_WITH_TOPUP) {
            try {
                // Check if service already exists
                const existingService = await this.prisma.gameTopupService.findFirst({
                    where: {
                        OR: [
                            { slugVi: this.generateSlug(game.nameVi) },
                            { slugEn: this.generateSlug(game.nameEn) },
                            { gameCode: game.gameCode },
                        ],
                    },
                });

                if (existingService) {
                    skipped++;
                    continue;
                }

                // Find or create game-specific category
                const gameCategory = await this.ensureCategory(
                    this.generateSlug(`nap-${game.nameVi}`),
                    this.generateSlug(`topup-${game.nameEn}`),
                    game.nameVi,
                    game.nameEn,
                    serviceDomain.id,
                    game.image,
                    gachaCategory.id,
                );

                // Create GameTopupService with pricing options
                await this.prisma.gameTopupService.create({
                    data: {
                        slugVi: this.generateSlug(game.nameVi),
                        slugEn: this.generateSlug(game.nameEn),
                        nameVi: game.nameVi,
                        nameEn: game.nameEn,
                        gameCode: game.gameCode,
                        image: game.image,
                        categoryId: gameCategory.id,
                        inputType: game.inputType || 'UID_ONLY',
                        pricingOptions: game.pricingOptions,
                        instructionsVi: game.instructionsVi || null,
                        instructionsEn: game.instructionsEn || null,
                        isActive: true,
                        sortOrder: imported,
                    },
                });

                imported++;
                this.logger.log(`✅ [${imported}] Imported gacha: ${game.nameVi} with ${game.pricingOptions.length} pricing options`);
            } catch (error: any) {
                failed++;
                this.logger.warn(`⚠️ Failed to import gacha ${game.nameVi}: ${error.message}`);
            }
        }

        this.logger.log(`🎰 Gacha import complete: ${imported} imported, ${skipped} skipped, ${failed} failed`);

        return {
            message: 'Gacha games import completed',
            imported,
            skipped,
            failed,
            total: GACHA_GAMES_WITH_TOPUP.length,
        };
    }

    // ============================================
    // SYNC STEAM PRICES (Manual fetch, no cron)
    // ============================================

    async syncSteamPrices() {
        this.logger.log('🔄 Starting Steam price sync for existing products...');

        // Only sync PARENT products to avoid duplicate API calls for plans
        const products = await this.prisma.product.findMany({
            where: {
                type: 'GAME_ACCOUNT',
                parentProductId: null,
            },
            select: { id: true, nameVi: true, gameInfo: true },
        });

        let updated = 0;
        let failed = 0;
        let skipped = 0;
        let childrenSynced = 0;

        for (const product of products) {
            try {
                const gameInfo = product.gameInfo as any;
                const steamAppId = gameInfo?.steamAppId;

                if (!steamAppId) {
                    skipped++;
                    continue;
                }

                const details = await this.fetchSteamAppDetails(steamAppId);
                if (!details) {
                    skipped++;
                    continue;
                }

                // Update product with latest Steam data
                const updateData: any = {};

                // Update price if available
                if (details.price_overview?.final) {
                    updateData.originalPrice = Math.round((details.price_overview.final / 100) * 25300);
                }

                // Update images
                if (details.header_image) {
                    updateData.thumbnail = details.header_image;
                }
                if (details.screenshots?.length > 0) {
                    updateData.images = details.screenshots.map((s: any) => s.path_full);
                }

                // Update description — only update descriptionEn from Steam
                // Don't overwrite descriptionVi if it already has a translation
                if (details.short_description) {
                    updateData.descriptionEn = details.short_description;
                }

                // Update gameInfo with latest data (including new TIER 2 fields)
                updateData.gameInfo = {
                    ...gameInfo,
                    ...this.buildGameInfo(steamAppId, details),
                    lastSynced: new Date().toISOString(),
                };

                if (Object.keys(updateData).length > 0) {
                    await this.prisma.product.update({
                        where: { id: product.id },
                        data: updateData,
                    });

                    // Sync to children (plans) — images, thumbnail, description, gameInfo
                    const childUpdateData: any = { gameInfo: updateData.gameInfo };
                    if (updateData.thumbnail) childUpdateData.thumbnail = updateData.thumbnail;
                    if (updateData.images) childUpdateData.images = updateData.images;
                    if (updateData.descriptionEn) childUpdateData.descriptionEn = updateData.descriptionEn;
                    if (updateData.originalPrice) childUpdateData.originalPrice = updateData.originalPrice;

                    const syncResult = await this.prisma.product.updateMany({
                        where: { parentProductId: product.id },
                        data: childUpdateData,
                    });
                    childrenSynced += syncResult.count;

                    updated++;
                    this.logger.log(`✅ [${updated}] Synced: ${product.nameVi} (+ ${syncResult.count} plans)`);
                }

                // Rate limiting
                await this.sleep(1500);
            } catch (error: any) {
                failed++;
                this.logger.warn(`⚠️ Failed to sync ${product.nameVi}: ${error.message}`);
            }
        }

        this.logger.log(`🔄 Steam sync complete: ${updated} parents updated, ${childrenSynced} plans synced, ${skipped} skipped, ${failed} failed`);

        return {
            message: `Steam price sync completed. ${childrenSynced} plan variants auto-synced.`,
            updated,
            childrenSynced,
            skipped,
            failed,
            total: products.length,
        };
    }

    // ============================================
    // IMPORT STATS
    // ============================================

    async getImportStats() {
        const [
            totalProducts,
            gameAccountProducts,
            totalTopupServices,
            totalCategories,
            domainTypes,
        ] = await Promise.all([
            this.prisma.product.count(),
            this.prisma.product.count({ where: { type: 'GAME_ACCOUNT' } }),
            this.prisma.gameTopupService.count(),
            this.prisma.category.count(),
            this.prisma.domainType.findMany({
                include: {
                    _count: {
                        select: { categories: true },
                    },
                },
            }),
        ]);

        return {
            totalProducts,
            gameAccountProducts,
            totalTopupServices,
            totalCategories,
            domainTypes: domainTypes.map(dt => ({
                code: dt.code,
                name: dt.nameVi,
                categoriesCount: dt._count.categories,
            })),
        };
    }

    // ============================================
    // REFRESH ALL GAME INFO (Re-fetch TIER 2 data for existing games)
    // ============================================

    async refreshAllGameInfo() {
        this.logger.log('🔄 Starting full gameInfo refresh for all Steam games...');

        // Only refresh PARENT products (not children/plans) to avoid 3x duplicate API calls
        const products = await this.prisma.product.findMany({
            where: {
                type: 'GAME_ACCOUNT',
                parentProductId: null, // Only parent products
            },
            select: { id: true, nameVi: true, gameInfo: true },
        });

        let updated = 0;
        let failed = 0;
        let skipped = 0;
        let childrenSynced = 0;

        for (const product of products) {
            try {
                const gameInfo = product.gameInfo as any;
                const steamAppId = gameInfo?.steamAppId;

                if (!steamAppId) {
                    skipped++;
                    continue;
                }

                const details = await this.fetchSteamAppDetails(steamAppId);
                if (!details) {
                    skipped++;
                    continue;
                }

                const updateData: any = {};

                // Update price
                if (details.price_overview?.final) {
                    updateData.originalPrice = Math.round((details.price_overview.final / 100) * 25300);
                }

                // Update images
                if (details.header_image) {
                    updateData.thumbnail = details.header_image;
                }
                if (details.screenshots?.length > 0) {
                    updateData.images = details.screenshots.map((s: any) => s.path_full);
                }

                // Update description — only update descriptionEn from Steam
                // Don't overwrite descriptionVi if it already has a translation
                if (details.short_description) {
                    updateData.descriptionEn = details.short_description;
                }

                // Update gameInfo with ALL fields including TIER 2+3 data
                updateData.gameInfo = {
                    ...gameInfo,
                    ...this.buildGameInfo(steamAppId, details),
                    lastSynced: new Date().toISOString(),
                };

                // Update parent product
                await this.prisma.product.update({
                    where: { id: product.id },
                    data: updateData,
                });

                // Sync gameInfo, images, thumbnail, description to ALL children (plans)
                const childUpdateData: any = {
                    gameInfo: updateData.gameInfo,
                };
                if (updateData.thumbnail) childUpdateData.thumbnail = updateData.thumbnail;
                if (updateData.images) childUpdateData.images = updateData.images;
                if (updateData.descriptionVi) childUpdateData.descriptionVi = updateData.descriptionVi;
                if (updateData.descriptionEn) childUpdateData.descriptionEn = updateData.descriptionEn;

                const syncResult = await this.prisma.product.updateMany({
                    where: { parentProductId: product.id },
                    data: childUpdateData,
                });
                childrenSynced += syncResult.count;

                updated++;
                this.logger.log(`✅ [${updated}/${products.length}] Refreshed: ${product.nameVi} (+ ${syncResult.count} plans synced)`);

                // Rate limiting: Steam API 200 req/5min
                await this.sleep(1500);
            } catch (error: any) {
                failed++;
                this.logger.warn(`⚠️ Failed to refresh ${product.nameVi}: ${error.message}`);
            }
        }

        this.logger.log(`🔄 GameInfo refresh complete: ${updated} parents updated, ${childrenSynced} plans synced, ${skipped} skipped, ${failed} failed`);

        return {
            message: `GameInfo refresh completed (parents only → synced to plans). ${childrenSynced} plan variants auto-synced.`,
            updated,
            childrenSynced,
            skipped,
            failed,
            total: products.length,
        };
    }

    // ============================================
    // HELPERS
    // ============================================

    /**
     * Build gameInfo object from Steam API response
     * Includes all TIER 1 + TIER 2 fields for SEO
     */
    private buildGameInfo(appId: number, details: any, fallbackGenre?: string) {
        return {
            steamAppId: appId,
            steamUrl: `https://store.steampowered.com/app/${appId}`,

            // TIER 1: Core fields
            genres: details?.genres?.map((g: any) => g.description) || (fallbackGenre ? [fallbackGenre] : []),
            developers: details?.developers || [],
            publishers: details?.publishers || [],
            platforms: details?.platforms || {},
            releaseDate: details?.release_date?.date || null,
            isFree: details?.is_free || false,
            metacritic: details?.metacritic?.score || null,

            // TIER 2: SEO-boosting fields
            aboutGame: details?.about_the_game
                ? this.sanitizeHtml(details.about_the_game)
                : null,
            categories: details?.categories?.map((c: any) => c.description) || [],
            languages: details?.supported_languages
                ? this.sanitizeHtml(details.supported_languages)
                    .replace(/<[^>]*>/g, '') // strip remaining HTML for languages
                    .replace(/\*/g, '')
                    .trim()
                : null,
            recommendations: details?.recommendations?.total || null,
            requiredAge: typeof details?.required_age === 'number'
                ? details.required_age
                : (parseInt(details?.required_age) || 0),

            // TIER 3: System Requirements
            pcRequirements: details?.pc_requirements && typeof details.pc_requirements === 'object' && Object.keys(details.pc_requirements).length > 0
                ? {
                    minimum: details.pc_requirements.minimum
                        ? this.sanitizeHtml(details.pc_requirements.minimum)
                        : null,
                    recommended: details.pc_requirements.recommended
                        ? this.sanitizeHtml(details.pc_requirements.recommended)
                        : null,
                }
                : null,
            macRequirements: details?.mac_requirements && typeof details.mac_requirements === 'object' && Object.keys(details.mac_requirements).length > 0
                ? {
                    minimum: details.mac_requirements.minimum
                        ? this.sanitizeHtml(details.mac_requirements.minimum)
                        : null,
                    recommended: details.mac_requirements.recommended
                        ? this.sanitizeHtml(details.mac_requirements.recommended)
                        : null,
                }
                : null,
            linuxRequirements: details?.linux_requirements && typeof details.linux_requirements === 'object' && Object.keys(details.linux_requirements).length > 0
                ? {
                    minimum: details.linux_requirements.minimum
                        ? this.sanitizeHtml(details.linux_requirements.minimum)
                        : null,
                    recommended: details.linux_requirements.recommended
                        ? this.sanitizeHtml(details.linux_requirements.recommended)
                        : null,
                }
                : null,
        };
    }

    /**
     * Sanitize HTML from Steam API:
     * - Strip dangerous tags: <video>, <iframe>, <script>, <style>, <object>, <embed>
     * - Keep safe formatting: <p>, <br>, <strong>, <em>, <h2>, <ul>, <ol>, <li>, <img>, <a>
     * - This runs once at import time, not on every render
     */
    private sanitizeHtml(html: string): string {
        if (!html) return '';
        return html
            // Remove dangerous tags and their content
            .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '')
            .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '')
            .replace(/<iframe[^>]*>[\s\S]*?<\/iframe>/gi, '')
            .replace(/<object[^>]*>[\s\S]*?<\/object>/gi, '')
            .replace(/<embed[^>]*>[\s\S]*?<\/embed>/gi, '')
            .replace(/<video[^>]*>[\s\S]*?<\/video>/gi, '')
            // Remove self-closing dangerous tags
            .replace(/<(script|style|iframe|object|embed|video)[^>]*\/>/gi, '')
            // Remove on* event handlers from remaining tags
            .replace(/\s+on\w+\s*=\s*(["'])[^"']*\1/gi, '')
            .replace(/\s+on\w+\s*=\s*[^\s>]+/gi, '')
            .trim();
    }

    /**
     * Calculate selling price based on Steam's original VND price
     * Pricing tiers (% of Steam price):
     * - Game miễn phí: 29,000đ (giá tài khoản)
     * - Game < 300k VND: 20% (games rẻ)
     * - Game 300k-800k: 18%
     * - Game 800k-1.5M: 15% (games AAA)
     * - Game > 1.5M: 12% (games premium)
     * Min price: 19,000đ
     */
    private calculateSellingPrice(steamPriceVnd: number | null, isFree?: boolean): number {
        if (isFree || !steamPriceVnd || steamPriceVnd <= 0) {
            return 29000; // Default price for free-to-play account
        }

        let ratio: number;
        if (steamPriceVnd < 300000) {
            ratio = 0.20; // 20% for cheap games
        } else if (steamPriceVnd < 800000) {
            ratio = 0.18; // 18% for mid-range
        } else if (steamPriceVnd < 1500000) {
            ratio = 0.15; // 15% for AAA
        } else {
            ratio = 0.12; // 12% for premium
        }

        const rawPrice = Math.round(steamPriceVnd * ratio);

        // Round to nearest 1000 VND
        const roundedPrice = Math.round(rawPrice / 1000) * 1000;

        // Minimum price: 19,000đ
        return Math.max(roundedPrice, 19000);
    }

    /**
     * Fetch game details from Steam Store API
     * Note: store.steampowered.com/api/appdetails does NOT use API keys
     * It's a public endpoint with rate limiting (~200 req/5min)
     * The Steam Web API key is used for IStoreService endpoints instead
     */
    private async fetchSteamAppDetails(appId: number): Promise<any | null> {
        try {
            const response = await fetch(
                `https://store.steampowered.com/api/appdetails?appids=${appId}&cc=us&l=english`,
                {
                    headers: {
                        'Accept': 'application/json',
                        'Accept-Language': 'en-US,en;q=0.9',
                    },
                },
            );

            if (!response.ok) {
                if (response.status === 429) {
                    this.logger.warn(`🚫 Rate limited by Steam for appId ${appId}, waiting 30s...`);
                    await this.sleep(30000);
                    return this.fetchSteamAppDetails(appId); // Retry once
                }
                return null;
            }

            const data = await response.json();
            const appData = data[String(appId)];

            if (!appData?.success) return null;

            return appData.data;
        } catch (error) {
            this.logger.warn(`Failed to fetch Steam details for appId ${appId}`);
            return null;
        }
    }

    // ============================================
    // GENERATE DEFAULT PLANS (Standard/Deluxe)
    // ============================================

    async generateDefaultPlans() {
        this.logger.log('📦 Starting default plans generation for existing Steam games...');

        // Find Steam games category
        const steamCategory = await this.prisma.category.findFirst({
            where: { slugVi: 'game-steam' },
        });

        if (!steamCategory) {
            this.logger.warn('❌ Steam category not found. Run import first.');
            return { processed: 0, skipped: 0, message: 'Steam category not found' };
        }

        // Get all steam categories (parent + children genres)
        const steamCategories = await this.prisma.category.findMany({
            where: {
                OR: [
                    { id: steamCategory.id },
                    { parentId: steamCategory.id },
                ],
            },
            select: { id: true },
        });
        const steamCategoryIds = steamCategories.map(c => c.id);

        // Find all parent products (no parentProductId) in steam categories that don't have children
        const products = await this.prisma.product.findMany({
            where: {
                categoryId: { in: steamCategoryIds },
                parentProductId: null, // Only parent products
            },
            include: {
                _count: { select: { children: true } },
            },
        });

        let processed = 0;
        let skipped = 0;
        const processedGames: string[] = [];

        for (const product of products) {
            // Skip if already has plans
            if (product._count.children > 0) {
                skipped++;
                continue;
            }

            const basePrice = Number(product.price);

            try {
                // Create plans in a transaction
                await this.prisma.$transaction(async (tx) => {
                    // Set parent product price to 0 (price is on plans now)
                    await tx.product.update({
                        where: { id: product.id },
                        data: { price: 0 },
                    });

                    // Create plan children
                    for (const plan of DEFAULT_GAME_PLANS) {
                        const planPrice = basePrice + plan.priceOffset;
                        const planSlugSuffix = plan.type.toLowerCase();

                        await tx.product.create({
                            data: {
                                sku: `${product.sku}-${planSlugSuffix}`,
                                slugVi: `${product.slugVi}-${planSlugSuffix}`,
                                slugEn: `${product.slugEn}-${planSlugSuffix}`,
                                nameVi: `${product.nameVi} - ${plan.nameVi}`,
                                nameEn: `${product.nameEn} - ${plan.nameEn}`,
                                price: planPrice,
                                originalPrice: product.originalPrice,
                                currency: product.currency,
                                type: product.type,
                                categoryId: product.categoryId,
                                status: product.status,
                                thumbnail: product.thumbnail,
                                images: product.images as any,
                                gameInfo: product.gameInfo as any,
                                planType: plan.type,
                                planNameVi: plan.nameVi,
                                planNameEn: plan.nameEn,
                                planPrice: planPrice,
                                parentProductId: product.id,
                            },
                        });
                    }
                });

                processed++;
                processedGames.push(product.nameVi);
                this.logger.log(`✅ [${processed}] Created plans for: ${product.nameVi} (base: ${basePrice.toLocaleString()}đ)`);
            } catch (error) {
                this.logger.error(`❌ Failed to create plans for: ${product.nameVi}`, error);
            }
        }

        const result = {
            processed,
            skipped,
            total: products.length,
            message: `Created plans for ${processed}/${products.length} products (${skipped} already had plans)`,
            games: processedGames,
        };

        this.logger.log(`📦 Plan generation complete: ${result.message}`);
        return result;
    }

    /**
     * Import Taobao game reroll accounts (parent products only, no plans)
     * Plans/SKU variants will be added later via admin or separate import
     */
    async importTaobaoRerollAccounts() {
        this.logger.log('🎮 Starting Taobao reroll accounts import...');

        // 1. Ensure ACCOUNT domain type exists
        const accountDomain = await this.ensureDomainType(
            'ACCOUNT',
            'Tài Khoản Game',
            'Game Accounts',
            'tai-khoan-game',
            'game-accounts',
        );

        // 2. Ensure "Game Reroll Account" category exists
        const rerollCategory = await this.ensureCategory(
            'tai-khoan-reroll',
            'reroll-accounts',
            'Tài Khoản Reroll',
            'Reroll Accounts',
            accountDomain.id,
            'https://gw.alicdn.com/imgextra/O1CN01gncOzI1vooeVvwdli_!!750876220.jpg_q95.jpg_.webp',
        );

        let imported = 0;
        let skipped = 0;
        let failed = 0;

        for (const game of REROLL_ACCOUNTS) {
            try {
                const slug = this.generateSlug(game.nameEn);

                // Check if already exists
                const existing = await this.prisma.product.findFirst({
                    where: {
                        OR: [
                            { slugVi: slug },
                            { slugEn: slug },
                            { slugEn: `${slug}-en` },
                        ],
                    },
                });

                if (existing) {
                    skipped++;
                    this.logger.log(`⏭️ Skipped (exists): ${game.nameEn}`);
                    continue;
                }

                const sku = this.generateSku(game.nameEn);

                await this.prisma.product.create({
                    data: {
                        sku,
                        slugVi: slug,
                        slugEn: `${slug}-en`,
                        nameVi: game.nameVi,
                        nameEn: game.nameEn,
                        descriptionVi: game.descriptionVi || `Tài khoản reroll ${game.nameVi.replace('Tài Khoản Reroll ', '')} - Tự chọn server, nhận hàng tự động`,
                        descriptionEn: game.descriptionEn || `${game.nameEn} - Auto delivery, choose your server`,
                        metaTitleVi: `${game.nameVi} giá rẻ | DailyAcc247`,
                        metaTitleEn: `Buy ${game.nameEn} | DailyAcc247`,
                        metaDescVi: (game.descriptionVi || '').substring(0, 160),
                        metaDescEn: (game.descriptionEn || '').substring(0, 160),
                        price: 0, // Parent price = 0, plans will have actual prices
                        currency: 'VND',
                        type: 'GAME_ACCOUNT',
                        categoryId: rerollCategory.id,
                        status: 'ACTIVE',
                        thumbnail: game.image,
                        images: [game.image],
                        stockCount: 0,
                    },
                });

                imported++;
                this.logger.log(`✅ [${imported}] Imported: ${game.nameEn}`);
            } catch (error: any) {
                failed++;
                this.logger.warn(`⚠️ Failed: ${game.nameEn}: ${error.message}`);
            }
        }

        const result = {
            message: `Taobao reroll import: ${imported} imported, ${skipped} skipped, ${failed} failed`,
            imported,
            skipped,
            failed,
            total: REROLL_ACCOUNTS.length,
        };

        this.logger.log(`🎮 ${result.message}`);
        return result;
    }

    private sleep(ms: number): Promise<void> {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}
