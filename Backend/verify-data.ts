import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
    console.log('🔍 Verifying Data Consistency...');

    // 1. Products
    const productCount = await prisma.product.count();
    const activeProducts = await prisma.product.count({ where: { status: 'ACTIVE' } });
    console.log(`📦 Products: Total=${productCount}, Active=${activeProducts}`);

    // 2. Orders
    const orderCount = await prisma.order.count();
    console.log(`🛒 Orders: Total=${orderCount}`);

    // 3. Topup Services
    const topupServices = await prisma.gameTopupService.count();
    const topupRequests = await prisma.topupRequest.count();
    console.log(`💎 Topup: Services=${topupServices}, Requests=${topupRequests}`);

    // 4. Skins
    const skins = await prisma.cs2Skin.count();
    const skinRequests = await prisma.skinTradeRequest.count();
    console.log(`🔫 Skins: Total=${skins}, Requests=${skinRequests}`);

    // 5. Users
    const users = await prisma.user.count();
    const admins = await prisma.user.count({ where: { role: { in: ['ADMIN', 'SUPER_ADMIN'] } } });
    console.log(`busts Users: Total=${users}, Admins=${admins}`);
}

main()
    .catch(e => console.error(e))
    .finally(async () => await prisma.$disconnect());
