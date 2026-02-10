/**
 * CS2 Skins Import Script
 * 
 * Sources:
 * 1. ByMykel/CSGO-API (GitHub) — Free, full skin catalog with metadata
 *    URL: https://raw.githubusercontent.com/ByMykel/CSGO-API/main/public/api/en/skins_not_grouped.json
 * 
 * 2. Skinport Public API — Free, market prices (no API key needed)
 *    URL: https://api.skinport.com/v1/items?app_id=730&currency=USD
 * 
 * Usage: npx tsx scripts/import-cs2-skins.ts
 * 
 * This script:
 * - Fetches ~13,000 ungrouped skin variants from ByMykel
 * - Fetches market prices from Skinport
 * - Merges data and upserts into the cs2_skins table
 * - Sets isAvailable=false by default (admin enables skins they have in stock)
 */

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// USD to VND exchange rate (update periodically)
const USD_TO_VND = 25_300;

interface ByMykelSkin {
      id: string;
      name: string;
      description?: string;
      weapon?: { id: string; name: string };
      category?: { id: string; name: string };
      pattern?: { id: string; name: string };
      min_float?: number;
      max_float?: number;
      rarity?: { id: string; name: string; color: string };
      stattrak?: boolean;
      souvenir?: boolean;
      paint_index?: string;
      wears?: { id: string; name: string }[];
      collections?: { id: string; name: string }[];
      image?: string;
      market_hash_name?: string;
}

interface SkinportItem {
      market_hash_name: string;
      currency: string;
      suggested_price: number | null;
      item_page: string;
      market_page: string;
      min_price: number | null;
      max_price: number | null;
      mean_price: number | null;
      median_price: number | null;
      quantity: number;
      created_at: number;
      updated_at: number;
}

async function fetchByMykelSkins(): Promise<ByMykelSkin[]> {
      console.log('📥 Fetching skins from ByMykel/CSGO-API...');
      // Use ungrouped skins — each exterior variant is a separate entry with market_hash_name
      const url = 'https://raw.githubusercontent.com/ByMykel/CSGO-API/main/public/api/en/skins_not_grouped.json';

      const response = await fetch(url);
      if (!response.ok) {
            throw new Error(`Failed to fetch ByMykel skins: ${response.status}`);
      }

      const skins: ByMykelSkin[] = await response.json();
      console.log(`✅ Fetched ${skins.length} skin variants from ByMykel`);
      return skins;
}

async function fetchSkinportPrices(): Promise<Map<string, SkinportItem>> {
      console.log('📥 Fetching prices from Skinport API...');
      const url = 'https://api.skinport.com/v1/items?app_id=730&currency=USD';

      const response = await fetch(url, {
            headers: {
                  'Accept-Encoding': 'br',
                  'User-Agent': 'DailyAcc247/1.0',
            },
      });

      if (!response.ok) {
            console.warn(`⚠️ Skinport API returned ${response.status}. Continuing without prices.`);
            return new Map();
      }

      const items: SkinportItem[] = await response.json();
      console.log(`✅ Fetched ${items.length} items from Skinport`);

      // Create lookup map by market_hash_name
      const priceMap = new Map<string, SkinportItem>();
      for (const item of items) {
            priceMap.set(item.market_hash_name, item);
      }

      return priceMap;
}

function extractExterior(name: string): string {
      const match = name.match(/\(([^)]+)\)$/);
      if (match) {
            return match[1]; // "Factory New", "Minimal Wear", etc.
      }
      return 'Vanilla';
}

function extractWeaponAndSkinType(name: string): { weapon: string; skinType: string } {
      // Remove exterior suffix: "AK-47 | Redline (Field-Tested)" → "AK-47 | Redline"
      const baseName = name.replace(/\s*\([^)]+\)$/, '');

      // Remove ★ prefix for knives/gloves
      const cleanName = baseName.replace(/^★\s*/, '');

      const parts = cleanName.split(' | ');
      if (parts.length >= 2) {
            return {
                  weapon: parts[0].trim(),
                  skinType: parts.slice(1).join(' | ').trim(),
            };
      }

      return {
            weapon: cleanName,
            skinType: 'Vanilla',
      };
}

async function importSkins() {
      console.log('🚀 Starting CS2 Skins Import...\n');

      try {
            // Step 1: Fetch data from both sources
            const [byMykelSkins, skinportPrices] = await Promise.all([
                  fetchByMykelSkins(),
                  fetchSkinportPrices(),
            ]);

            console.log(`\n📊 Data Summary:`);
            console.log(`   ByMykel skins: ${byMykelSkins.length}`);
            console.log(`   Skinport prices: ${skinportPrices.size}`);
            console.log(`   USD/VND rate: ${USD_TO_VND.toLocaleString()}\n`);

            // Step 2: Process and upsert in batches
            const BATCH_SIZE = 100;
            let imported = 0;
            let skipped = 0;
            let priceMatched = 0;

            for (let i = 0; i < byMykelSkins.length; i += BATCH_SIZE) {
                  const batch = byMykelSkins.slice(i, i + BATCH_SIZE);

                  const upsertPromises = batch.map(async (skin) => {
                        try {
                              // Build market_hash_name from the skin name
                              const marketHashName = skin.market_hash_name || skin.name;

                              if (!marketHashName) {
                                    skipped++;
                                    return;
                              }

                              const { weapon, skinType } = skin.weapon
                                    ? { weapon: skin.weapon.name, skinType: skin.pattern?.name || 'Vanilla' }
                                    : extractWeaponAndSkinType(skin.name);

                              const exterior = extractExterior(skin.name);

                              // Look up Skinport price
                              const skinportData = skinportPrices.get(marketHashName);
                              const marketPriceUsd = skinportData?.suggested_price || skinportData?.min_price || null;
                              const marketPriceVnd = marketPriceUsd ? Math.round(marketPriceUsd * USD_TO_VND) : null;

                              if (skinportData) priceMatched++;

                              // Default selling price = market price VND (admin will adjust later)
                              // If no market price, default to 0 (admin must set)
                              const defaultPrice = marketPriceVnd || 0;

                              await prisma.cs2Skin.upsert({
                                    where: { marketHashName },
                                    create: {
                                          name: skin.name,
                                          marketHashName,
                                          price: defaultPrice,
                                          originalPrice: defaultPrice || null,
                                          currency: 'VND',
                                          marketPriceUsd: marketPriceUsd,
                                          marketPriceVnd: marketPriceVnd,
                                          weapon,
                                          skinType,
                                          exterior,
                                          rarity: skin.rarity?.name || 'Mil-Spec',
                                          rarityColor: skin.rarity?.color || null,
                                          statTrak: skin.stattrak || false,
                                          description: skin.description?.substring(0, 500) || null,
                                          collection: skin.collections?.[0]?.name || null,
                                          image: skin.image || null,
                                          isAvailable: false, // Admin enables individually
                                    },
                                    update: {
                                          // Only update market prices + metadata, NOT admin-set price
                                          marketPriceUsd: marketPriceUsd,
                                          marketPriceVnd: marketPriceVnd,
                                          rarity: skin.rarity?.name || 'Mil-Spec',
                                          rarityColor: skin.rarity?.color || null,
                                          description: skin.description?.substring(0, 500) || null,
                                          collection: skin.collections?.[0]?.name || null,
                                          image: skin.image || null,
                                    },
                              });

                              imported++;
                        } catch (err: any) {
                              if (err.code !== 'P2002') { // Ignore unique constraint (race condition)
                                    console.error(`   ❌ Error importing "${skin.name}": ${err.message}`);
                              }
                              skipped++;
                        }
                  });

                  await Promise.all(upsertPromises);

                  // Progress log every 500
                  if ((i + BATCH_SIZE) % 500 === 0 || i + BATCH_SIZE >= byMykelSkins.length) {
                        const progress = Math.min(100, Math.round(((i + BATCH_SIZE) / byMykelSkins.length) * 100));
                        console.log(`   ⏳ Progress: ${progress}% (${imported} imported, ${skipped} skipped)`);
                  }
            }

            // Step 3: Summary
            const totalInDb = await prisma.cs2Skin.count();
            const availableCount = await prisma.cs2Skin.count({ where: { isAvailable: true } });
            const withPrices = await prisma.cs2Skin.count({ where: { marketPriceUsd: { not: null } } });

            console.log(`\n✅ Import Complete!`);
            console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);
            console.log(`   📦 Total in DB:       ${totalInDb.toLocaleString()}`);
            console.log(`   ✅ Imported/Updated:   ${imported.toLocaleString()}`);
            console.log(`   ⏭️  Skipped:           ${skipped.toLocaleString()}`);
            console.log(`   💰 With market price: ${withPrices.toLocaleString()}`);
            console.log(`   🟢 Available (in stock): ${availableCount.toLocaleString()}`);
            console.log(`   💵 Price matches:     ${priceMatched.toLocaleString()}`);
            console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);
            console.log(`\n💡 Next steps:`);
            console.log(`   1. Go to Admin Panel → Skins`);
            console.log(`   2. Search for skins you have in stock`);
            console.log(`   3. Set your selling price and enable isAvailable=true`);
            console.log(`   4. They will appear on the customer-facing skins page\n`);

      } catch (error) {
            console.error('❌ Import failed:', error);
            throw error;
      } finally {
            await prisma.$disconnect();
      }
}

// Run
importSkins();
