/**
 * Auto-Price CS2 Skins Script
 * 
 * One-time script to:
 * 1. Set isAvailable = true for all skins with marketPriceVnd > 0
 * 2. Set price = marketPriceVnd * (1 + markup%) for skins not manually overridden
 * 
 * Usage: npx tsx scripts/auto-price-skins.ts [markup%]
 * Example: npx tsx scripts/auto-price-skins.ts 15
 */

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function autoPriceSkins() {
    const markupArg = process.argv[2];
    const markupPercent = markupArg ? parseFloat(markupArg) : 15;
    const multiplier = (100 + markupPercent) / 100;

    console.log(`\n🏷️  Auto-Pricing CS2 Skins`);
    console.log(`   Markup: ${markupPercent}%`);
    console.log(`   Multiplier: ${multiplier}x\n`);

    // Count current state
    const totalSkins = await prisma.cs2Skin.count();
    const withMarketPrice = await prisma.cs2Skin.count({
        where: { marketPriceVnd: { not: null, gt: 0 } },
    });
    const alreadyOverridden = await prisma.cs2Skin.count({
        where: { priceOverridden: true },
    });
    const currentlyAvailable = await prisma.cs2Skin.count({
        where: { isAvailable: true },
    });

    console.log(`📊 Current State:`);
    console.log(`   Total skins: ${totalSkins.toLocaleString()}`);
    console.log(`   With market price: ${withMarketPrice.toLocaleString()}`);
    console.log(`   Already overridden: ${alreadyOverridden.toLocaleString()}`);
    console.log(`   Currently available: ${currentlyAvailable.toLocaleString()}\n`);

    // Step 1: Set selling price for non-overridden skins
    const priceResult = await prisma.$executeRaw`
        UPDATE cs2_skins 
        SET 
            price = ROUND(market_price_vnd * ${multiplier}, 2),
            updated_at = NOW()
        WHERE 
            price_overridden = false 
            AND market_price_vnd IS NOT NULL 
            AND market_price_vnd > 0
    `;
    console.log(`✅ Step 1: Set selling prices for ${priceResult} skins`);

    // Step 2: Enable availability for skins with price > 0
    const availResult = await prisma.$executeRaw`
        UPDATE cs2_skins 
        SET 
            is_available = true,
            updated_at = NOW()
        WHERE 
            market_price_vnd IS NOT NULL 
            AND market_price_vnd > 0
            AND is_available = false
    `;
    console.log(`✅ Step 2: Enabled ${availResult} skins as available`);

    // Final counts
    const finalAvailable = await prisma.cs2Skin.count({
        where: { isAvailable: true },
    });
    const finalWithPrice = await prisma.cs2Skin.count({
        where: { price: { gt: 0 } },
    });

    console.log(`\n📊 Final State:`);
    console.log(`   Available skins: ${finalAvailable.toLocaleString()}`);
    console.log(`   With selling price: ${finalWithPrice.toLocaleString()}`);

    // Show price distribution
    const priceStats = await prisma.$queryRaw<any[]>`
        SELECT 
            COUNT(*)::int as count,
            ROUND(MIN(price)::numeric, 0) as min_price,
            ROUND(AVG(price)::numeric, 0) as avg_price,
            ROUND(MAX(price)::numeric, 0) as max_price
        FROM cs2_skins 
        WHERE price > 0 AND is_available = true
    `;

    if (priceStats.length > 0) {
        const stats = priceStats[0];
        console.log(`\n💰 Price Distribution (VND):`);
        console.log(`   Min: ${Number(stats.min_price).toLocaleString()}`);
        console.log(`   Avg: ${Number(stats.avg_price).toLocaleString()}`);
        console.log(`   Max: ${Number(stats.max_price).toLocaleString()}`);
    }

    console.log('\n✨ Done!\n');
}

autoPriceSkins()
    .catch(console.error)
    .finally(() => prisma.$disconnect());
