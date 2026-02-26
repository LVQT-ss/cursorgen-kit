const { PrismaClient } = require('@prisma/client');
const p = new PrismaClient();
(async () => {
      // Find Steam game products by checking thumbnail contains 'steam'
      const prods = await p.product.findMany({
            where: {
                  parentProductId: null,
                  thumbnail: { contains: 'steam' }
            },
            take: 5,
            select: { nameVi: true, thumbnail: true, images: true }
      });
      if (prods.length === 0) {
            // try another approach
            const prods2 = await p.product.findMany({
                  where: { parentProductId: null, slugVi: { contains: 'stray' } },
                  select: { nameVi: true, thumbnail: true, images: true }
            });
            console.log('Stray lookup:', JSON.stringify(prods2, null, 2));
      } else {
            prods.forEach(pr => {
                  console.log('---');
                  console.log('Name:', pr.nameVi);
                  console.log('Thumb:', pr.thumbnail ? pr.thumbnail.substring(0, 120) : 'NULL');
                  const imgs = Array.isArray(pr.images) ? pr.images : [];
                  console.log('Images count:', imgs.length);
                  imgs.forEach((img, i) => console.log(`  [${i}]:`, String(img).substring(0, 120)));
            });
      }
      // Also count total
      const total = await p.product.count({ where: { parentProductId: null } });
      const withSteamThumb = await p.product.count({ where: { parentProductId: null, thumbnail: { contains: 'steam' } } });
      console.log('\nTotal parents:', total, '| With steam thumb:', withSteamThumb);
      await p.$disconnect();
      process.exit(0);
})();
