import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding test data...');

  // Create admin user
  const adminPasswordHash = await bcrypt.hash('admin123', 12);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@dailyacc247.com' },
    update: {},
    create: {
      email: 'admin@dailyacc247.com',
      passwordHash: adminPasswordHash,
      fullName: 'Administrator',
      role: 'SUPER_ADMIN',
      status: 'ACTIVE',
    },
  });

  // Create test user
  const userPasswordHash = await bcrypt.hash('user123', 12);
  const testUser = await prisma.user.upsert({
    where: { email: 'user@example.com' },
    update: {},
    create: {
      email: 'user@example.com',
      passwordHash: userPasswordHash,
      fullName: 'Test User',
      role: 'CUSTOMER',
      status: 'ACTIVE',
      walletBalance: 1000000, // 1M VND
    },
  });

  console.log('✅ Users created');

  // Create categories
  const gameCategory = await prisma.category.upsert({
    where: { slugVi: 'tai-khoan-game' },
    update: {},
    create: {
      slugVi: 'tai-khoan-game',
      slugEn: 'game-accounts',
      nameVi: 'Tài Khoản Game',
      nameEn: 'Game Accounts',
      descriptionVi: 'Mua bán tài khoản game chất lượng cao',
      descriptionEn: 'High-quality game accounts for sale',
      sortOrder: 1,
    },
  });

  const lolCategory = await prisma.category.upsert({
    where: { slugVi: 'lien-minh-huyen-thoai' },
    update: {},
    create: {
      slugVi: 'lien-minh-huyen-thoai',
      slugEn: 'league-of-legends',
      nameVi: 'Liên Minh Huyền Thoại',
      nameEn: 'League of Legends',
      parentId: gameCategory.id,
      sortOrder: 1,
    },
  });

  console.log('✅ Categories created');

  // Create products
  const lolProduct = await prisma.product.upsert({
    where: { sku: 'LOL-GOLD-TEST' },
    update: {},
    create: {
      sku: 'LOL-GOLD-TEST',
      slugVi: 'tai-khoan-lol-gold-test',
      slugEn: 'lol-gold-account-test',
      nameVi: 'Tài Khoản LOL Rank Kim Cương (Test)',
      nameEn: 'LOL Diamond Account (Test)',
      descriptionVi: 'Tài khoản Liên Minh Huyền Thoại rank Kim Cương với tướng và trang phục',
      descriptionEn: 'League of Legends Diamond rank account with champions and skins',
      price: 500000,
      type: 'GAME_ACCOUNT',
      categoryId: lolCategory.id,
      status: 'ACTIVE',
      gameInfo: {
        server: 'VN',
        rank: 'Diamond',
        level: 50,
        champions: 15,
        skins: 8,
      },
      stockCount: 5,
    },
  });

  // Import test accounts
  const testAccounts = [
    { username: 'test_acc_001', password: 'pass123', extraInfo: 'Server VN1' },
    { username: 'test_acc_002', password: 'pass456', extraInfo: 'Server VN2' },
    { username: 'test_acc_003', password: 'pass789', extraInfo: 'Server VN3' },
    { username: 'test_acc_004', password: 'pass101', extraInfo: 'Server VN4' },
    { username: 'test_acc_005', password: 'pass202', extraInfo: 'Server VN5' },
  ];

  for (const account of testAccounts) {
    await prisma.productAccount.create({
      data: {
        productId: lolProduct.id,
        username: account.username,
        password: account.password,
        extraInfo: account.extraInfo,
        status: 'AVAILABLE',
      },
    });
  }

  console.log('✅ Products and accounts created');

  // Create sample order
  const sampleOrder = await prisma.order.upsert({
    where: { orderNumber: 'DA247-TEST-001' },
    update: {},
    create: {
      orderNumber: 'DA247-TEST-001',
      userId: testUser.id,
      status: 'PENDING',
      subtotal: 500000,
      total: 500000,
      customerEmail: testUser.email,
      customerName: testUser.fullName,
      items: {
        create: {
          productId: lolProduct.id,
          productName: lolProduct.nameVi,
          productSku: lolProduct.sku,
          quantity: 1,
          unitPrice: lolProduct.price,
          totalPrice: lolProduct.price,
        },
      },
    },
  });

  console.log('✅ Sample order created');
  console.log('🎉 Test data seeded successfully!');
  console.log('');
  console.log('📋 Test Accounts:');
  console.log('Admin: admin@dailyacc247.com / admin123');
  console.log('User: user@example.com / user123');
  console.log('');
  console.log('🔗 Swagger UI: http://localhost:3001/api/docs');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });