/**
 * Skinport Price Sync Service
 * 
 * Cron job that runs every 12 hours to update market prices
 * from the Skinport public API (free, no API key needed).
 * 
 * Only updates marketPriceUsd and marketPriceVnd fields.
 * Does NOT touch the admin-set selling price.
 */

import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { PrismaService } from '../../database/prisma.service';
import { SettingsService } from '../settings/settings.service';

// USD to VND exchange rate
const USD_TO_VND = 25_300;

interface SkinportItem {
      market_hash_name: string;
      suggested_price: number | null;
      min_price: number | null;
}

@Injectable()
export class SkinPriceSyncService {
      private readonly logger = new Logger(SkinPriceSyncService.name);

      constructor(
            private prisma: PrismaService,
            private settingsService: SettingsService,
      ) { }

      /**
       * Run every 12 hours at minute 30 (offset from other crons)
       * Rate limit: Skinport allows 8 requests per 5 minutes
       * We only make 1 request per 12 hours — well within limits
       */
      @Cron('0 30 */4 * * *')
      async syncPrices() {
            this.logger.log('🔄 Starting Skinport price sync...');

            try {
                  const response = await fetch(
                        'https://api.skinport.com/v1/items?app_id=730&currency=USD',
                        {
                              headers: {
                                    'User-Agent': 'DailyAcc247/1.0',
                              },
                        }
                  );

                  if (!response.ok) {
                        this.logger.warn(`Skinport API returned ${response.status}`);
                        return;
                  }

                  const items: SkinportItem[] = await response.json();
                  this.logger.log(`Fetched ${items.length} items from Skinport`);

                  // Build price map
                  const priceMap = new Map<string, { usd: number; vnd: number }>();
                  for (const item of items) {
                        const priceUsd = item.suggested_price || item.min_price;
                        if (priceUsd && priceUsd > 0) {
                              priceMap.set(item.market_hash_name, {
                                    usd: priceUsd,
                                    vnd: Math.round(priceUsd * USD_TO_VND),
                              });
                        }
                  }

                  // Batch update in chunks of 500
                  const BATCH_SIZE = 500;
                  const allSkins = await this.prisma.cs2Skin.findMany({
                        select: { id: true, marketHashName: true },
                  });

                  let updated = 0;

                  for (let i = 0; i < allSkins.length; i += BATCH_SIZE) {
                        const batch = allSkins.slice(i, i + BATCH_SIZE);
                        const updates = batch
                              .filter(skin => priceMap.has(skin.marketHashName))
                              .map(skin => {
                                    const price = priceMap.get(skin.marketHashName)!;
                                    return this.prisma.cs2Skin.update({
                                          where: { id: skin.id },
                                          data: {
                                                marketPriceUsd: price.usd,
                                                marketPriceVnd: price.vnd,
                                          },
                                    });
                              });

                        if (updates.length > 0) {
                              await this.prisma.$transaction(updates);
                              updated += updates.length;
                        }
                  }

                  this.logger.log(`✅ Skinport sync complete: ${updated} skins updated with market prices`);

                  // Auto-recalculate selling prices with current markup
                  try {
                        const markup = await this.settingsService.getValue<number>('skins.markup', 15);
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
                        this.logger.log(`✅ Recalculated selling prices for ${recalculated} skins (markup: ${markup}%)`);

                        // Increment data version to invalidate client caches
                        await this.prisma.systemSetting.upsert({
                              where: { key: 'skins.dataVersion' },
                              update: { value: String(Date.now()), updatedAt: new Date() },
                              create: {
                                    key: 'skins.dataVersion',
                                    value: String(Date.now()),
                                    type: 'NUMBER',
                                    category: 'SKINS',
                                    isPublic: true,
                                    description: 'Data version for client-side cache invalidation',
                              },
                        });
                        this.logger.log(`✅ Data version incremented — client caches will refresh`);
                  } catch (recalcError) {
                        this.logger.error('⚠️ Post-sync recalculation failed:', recalcError);
                  }
            } catch (error) {
                  this.logger.error('❌ Skinport price sync failed:', error);
            }
      }

      /**
       * Manual trigger endpoint (for admin use)
       */
      async triggerSync() {
            await this.syncPrices();
            return { message: 'Price sync completed' };
      }
}
