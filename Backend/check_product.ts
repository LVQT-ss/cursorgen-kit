
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
    const productId = 'cmkt5b1ku000v10sjkmir6cp0';
    console.log(`Checking for product with ID: ${productId}`);

    const product = await prisma.product.findUnique({
        where: { id: productId },
    });

    if (product) {
        console.log('Product Found:', product);
    } else {
        console.log('Product NOT Found');
        // List some existing products to see what IDs look like
        const allProducts = await prisma.product.findMany({ take: 5 });
        console.log('Here are some existing products:', allProducts.map(p => ({ id: p.id, name: p.nameVi })));
    }
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
