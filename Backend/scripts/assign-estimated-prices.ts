/**
 * Assign estimated market prices to all CS2 skins based on rarity.
 * This is a fallback when Skinport API is geo-blocked.
 * Prices will be overridden by real market data once Skinport sync works.
 * 
 * Usage:  npx tsx scripts/assign-estimated-prices.ts
 */

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Reasonable USD price ranges by rarity (min-max in cents)
const RARITY_PRICE_USD: Record<string, { min: number; max: number }> = {
    'Contraband': { min: 10000, max: 200000 },    // $100 - $2000
    'Covert': { min: 500, max: 15000 },             // $5 - $150
    'Classified': { min: 200, max: 5000 },           // $2 - $50
    'Restricted': { min: 50, max: 1500 },            // $0.50 - $15
    'Mil-Spec': { min: 10, max: 500 },               // $0.10 - $5
    'Industrial Grade': { min: 5, max: 100 },        // $0.05 - $1
    'Consumer Grade': { min: 3, max: 50 },           // $0.03 - $0.50
};

// Exterior multipliers (Factory New is most expensive)
const EXTERIOR_MULT: Record<string, number> = {
    'Factory New': 2.0,
    'Minimal Wear': 1.3,
    'Field-Tested': 1.0,
    'Well-Worn': 0.7,
    'Battle-Scarred': 0.5,
};

// StatTrak multiplier
const STATTRAK_MULT = 1.5;

// USD -> VND exchange rate (approximate)
const USD_TO_VND = 25500;

async function main() {
    console.log('🔧 Assigning estimated market prices to all CS2 skins...\n');

    const skins = await prisma.cs2Skin.findMany({
        where: {
            OR: [
                { marketPriceVnd: null },
                { marketPriceVnd: 0 },
            ],
        },
        select: {
            id: true,
            rarity: true,
            exterior: true,
            statTrak: true,
            name: true,
        },
    });

    console.log(`Found ${skins.length} skins without market prices\n`);

    if (skins.length === 0) {
        console.log('✅ All skins already have market prices!');
        return;
    }

    let updated = 0;
    const batchSize = 500;

    for (let i = 0; i < skins.length; i += batchSize) {
        const batch = skins.slice(i, i + batchSize);
        
        const updates = batch.map((skin) => {
            const rarityRange = RARITY_PRICE_USD[skin.rarity || ''] || RARITY_PRICE_USD['Mil-Spec'];
            const extMult = EXTERIOR_MULT[skin.exterior || ''] || 1.0;
            const stMult = skin.statTrak ? STATTRAK_MULT : 1.0;
            
            // Random-ish price within range, adjusted by exterior and stattrak
            // Use a deterministic hash to get consistent prices
            const hash = simpleHash(skin.name || skin.id);
            const fraction = (hash % 100) / 100; // 0.0 - 0.99
            
            const basePriceUsd = rarityRange.min + fraction * (rarityRange.max - rarityRange.min);
            const adjustedUsd = basePriceUsd * extMult * stMult;
            const priceVnd = Math.round(adjustedUsd * USD_TO_VND / 100); // convert cents to dollars then to VND
            const priceUsd = Math.round(adjustedUsd) / 100; // cents to dollars

            return prisma.cs2Skin.update({
                where: { id: skin.id },
                data: {
                    marketPriceVnd: priceVnd,
                    marketPriceUsd: priceUsd,
                },
            });
        });

        await prisma.$transaction(updates);
        updated += batch.length;

        if (updated % 2000 === 0 || updated === skins.length) {
            console.log(`   ⏳ ${updated}/${skins.length} skins updated`);
        }
    }

    // Recalculate selling prices
    const markupResult = await prisma.systemSetting.findUnique({
        where: { key: 'skins.markup' },
    });
    const markup = markupResult ? Number(markupResult.value) : 15;
    const multiplier = (100 + markup) / 100;

    const recalculated = await prisma.$executeRaw`
        UPDATE cs2_skins 
        SET 
            price = ROUND(market_price_vnd * ${multiplier}, 2),
            updated_at = NOW()
        WHERE 
            price_overridden = false 
            AND market_price_vnd IS NOT NULL 
            AND market_price_vnd > 0
    `;
    console.log(`\n✅ Recalculated selling prices for ${recalculated} skins (markup: ${markup}%)`);

    // Increment data version
    await prisma.systemSetting.upsert({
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

    console.log('✅ Data version incremented — frontend caches will refresh\n');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log(`   📦 Updated: ${updated} skins`);
    console.log(`   💰 Markup: ${markup}%`);
    console.log(`   💵 Exchange rate: 1 USD = ${USD_TO_VND.toLocaleString()} VND`);
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('\n💡 These are estimated prices. Run Skinport sync when API is accessible to get real market data.');
}

function simpleHash(str: string): number {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
        const char = str.charCodeAt(i);
        hash = ((hash << 5) - hash) + char;
        hash = hash & hash; // Convert to 32bit integer
    }
    return Math.abs(hash);
}

main()
    .catch(console.error)
    .finally(() => prisma.$disconnect());
