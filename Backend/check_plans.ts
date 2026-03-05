// @ts-nocheck
import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
      // Find one product with children and examine the structure
      const sample = await prisma.product.findFirst({
            where: {
                  parentProductId: null,
                  children: { some: {} },
                  category: { slugVi: { startsWith: 'steam-' } }
            },
            include: {
                  children: true,
                  category: { select: { nameVi: true, slugVi: true } }
            }
      });

      if (sample) {
            console.log('\n=== PARENT PRODUCT ===');
            console.log(`  SKU: ${sample.sku}`);
            console.log(`  Name: ${sample.nameVi}`);
            console.log(`  Slug: ${sample.slugVi}`);
            console.log(`  Price: ${sample.price}`);
            console.log(`  Category: ${sample.category?.nameVi} (${sample.category?.slugVi})`);
            console.log(`  Type: ${sample.type}`);

            console.log('\n=== CHILDREN ===');
            for (const child of sample.children) {
                  console.log(`\n  --- Child ---`);
                  console.log(`  SKU: ${child.sku}`);
                  console.log(`  Name: ${child.nameVi}`);
                  console.log(`  Slug: ${child.slugVi}`);
                  console.log(`  Price: ${child.price}`);
                  console.log(`  planType: ${child.planType}`);
                  console.log(`  planNameVi: ${child.planNameVi}`);
                  console.log(`  planNameEn: ${child.planNameEn}`);
                  console.log(`  planPrice: ${child.planPrice}`);
                  console.log(`  type: ${child.type}`);
                  console.log(`  categoryId: ${child.categoryId}`);
                  console.log(`  parentProductId: ${child.parentProductId}`);
                  console.log(`  status: ${child.status}`);
            }
      }

      // Count Steam game parents that DON'T have a cdkey child yet
      const steamParents = await prisma.product.findMany({
            where: {
                  parentProductId: null,
                  category: { slugVi: { startsWith: 'steam-' } },
                  children: { some: {} },
            },
            select: { id: true, sku: true, nameVi: true, price: true, slugVi: true, categoryId: true, children: { select: { planType: true } } }
      });

      const withoutCdkey = steamParents.filter(p => !p.children.some(c => c.planType === 'cdkey' || c.planType === 'CDKEY'));
      console.log(`\n=== STEAM GAMES WITHOUT CD KEY PLAN: ${withoutCdkey.length} / ${steamParents.length} ===`);
}

main().catch(console.error).finally(() => prisma.$disconnect());
