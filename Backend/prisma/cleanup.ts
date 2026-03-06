import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
      const skusToDelete = [
            'GAME-ACC-12',
            'GAME-ACC-11',
            'GAME-ACC-10',
            'GAME-ACC-9',
            'GAME-ACC-7',
            'GAME-ACC-5',
            'GAME-ACC-4',
            'LOL-GOLD-001',
      ];

      // 1. Find product IDs
      const products = await prisma.product.findMany({
            where: { sku: { in: skusToDelete } },
            select: { id: true, sku: true },
      });
      const ids = products.map(p => p.id);
      console.log(`Found ${ids.length} products to delete:`, products.map(p => p.sku));

      if (ids.length === 0) {
            console.log('Nothing to delete.'); return;
      }

      // 2. Delete order items referencing these products
      const deletedItems = await prisma.orderItem.deleteMany({
            where: { productId: { in: ids } },
      });
      console.log(`🗑️  Deleted ${deletedItems.count} order items`);

      // 3. Delete child product variants
      const deletedChildren = await prisma.product.deleteMany({
            where: { parentProductId: { in: ids } },
      });
      console.log(`🗑️  Deleted ${deletedChildren.count} child variants`);

      // 4. Delete the products themselves
      const deleted = await prisma.product.deleteMany({
            where: { id: { in: ids } },
      });
      console.log(`✅ Deleted ${deleted.count} products`);
}

main()
      .catch(e => { console.error(e); process.exit(1); })
      .finally(() => prisma.$disconnect());
