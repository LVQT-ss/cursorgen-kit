import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Create SUPER ADMIN (Full Access)
  const adminEmail = 'admin@dailyacc247.com';
  const passwordHash = await bcrypt.hash('Admin@123', 10);

  const superAdmin = await prisma.user.upsert({
    where: { email: adminEmail },
    update: {
      role: 'SUPER_ADMIN', // Ensure existing user gets updated role
    },
    create: {
      email: adminEmail,
      passwordHash,
      fullName: 'Super Admin',
      role: 'SUPER_ADMIN',
      status: 'ACTIVE',
      permissions: [], // SuperAdmin implicitly has all, but empty array is fine
    },
  });
  console.log('✅ Super Admin created:', superAdmin.email);
  const admin = superAdmin; // Alias for backward compatibility with existing seed logic

  // Create REGULAR ADMIN (Restricted Access)
  const regularAdminEmail = 'mod@dailyacc247.com';
  const regularAdmin = await prisma.user.upsert({
    where: { email: regularAdminEmail },
    update: {
      role: 'ADMIN',
    },
    create: {
      email: regularAdminEmail,
      passwordHash,
      fullName: 'Regular Admin',
      role: 'ADMIN',
      status: 'ACTIVE',
      permissions: [], // Start with NO permissions as requested
    },
  });
  console.log('✅ Regular Admin created:', regularAdmin.email);

  // Save logins for ease of use
  const fs = require('fs');
  const path = require('path');
  const loginInfo = {
    superAdmin: { email: adminEmail, password: 'Admin@123', role: 'SUPER_ADMIN' },
    regularAdmin: { email: regularAdminEmail, password: 'Admin@123', role: 'ADMIN' },
    customer: { email: 'user1@test.com', password: 'Admin@123', role: 'CUSTOMER' }
  };

  // Save to project root
  const loginPath = path.join(__dirname, '../../login.json');
  fs.writeFileSync(loginPath, JSON.stringify(loginInfo, null, 2));
  console.log('✅ Login info saved to:', loginPath);

  // Create Test Users
  const user1 = await prisma.user.upsert({
    where: { email: 'user1@test.com' },
    update: {},
    create: {
      email: 'user1@test.com',
      passwordHash,
      fullName: 'Nguyen Van Test 1',
      role: 'CUSTOMER',
      status: 'ACTIVE',
      walletBalance: 1500000,
    },
  });

  const user2 = await prisma.user.upsert({
    where: { email: 'user2@test.com' },
    update: {},
    create: {
      email: 'user2@test.com',
      passwordHash,
      fullName: 'Tran Van Ban',
      role: 'CUSTOMER',
      status: 'BANNED',
      walletBalance: 0,
    },
  });
  console.log('✅ Test users created');

  // Create Domain Types (Root categorization)
  const accountDomain = await prisma.domainType.upsert({
    where: { code: 'ACCOUNT' },
    update: {},
    create: {
      code: 'ACCOUNT',
      slugVi: 'tai-khoan',
      slugEn: 'accounts',
      nameVi: 'Tài Khoản',
      nameEn: 'Accounts',
      description: 'Game accounts, AI accounts, etc.',
      icon: '🎮',
      sortOrder: 1,
    },
  });

  const serviceDomain = await prisma.domainType.upsert({
    where: { code: 'SERVICE' },
    update: {},
    create: {
      code: 'SERVICE',
      slugVi: 'dich-vu',
      slugEn: 'services',
      nameVi: 'Dịch Vụ',
      nameEn: 'Services',
      description: 'Game topup, social media, boosting',
      icon: '⚡',
      sortOrder: 2,
    },
  });

  const skinDomain = await prisma.domainType.upsert({
    where: { code: 'SKIN' },
    update: {},
    create: {
      code: 'SKIN',
      slugVi: 'skins',
      slugEn: 'skins',
      nameVi: 'CS2 Skins',
      nameEn: 'CS2 Skins',
      description: 'Counter-Strike 2 weapon skins',
      icon: '🔫',
      sortOrder: 3,
    },
  });

  console.log('✅ Domain types created');

  // Create sample categories (linked to domains)
  const gameAccountsCategory = await prisma.category.upsert({
    where: { slugVi: 'tai-khoan-game' },
    update: { domainTypeId: accountDomain.id },
    create: {
      slugVi: 'tai-khoan-game',
      slugEn: 'game-accounts',
      nameVi: 'Tài Khoản Game',
      nameEn: 'Game Accounts',
      descriptionVi: 'Mua bán tài khoản game chất lượng cao',
      descriptionEn: 'High-quality game accounts for sale',
      sortOrder: 1,
      domainTypeId: accountDomain.id,
    },
  });

  const topupCategory = await prisma.category.upsert({
    where: { slugVi: 'nap-tien-game' },
    update: { domainTypeId: serviceDomain.id },
    create: {
      slugVi: 'nap-tien-game',
      slugEn: 'game-topup',
      nameVi: 'Nạp Tiền Game',
      nameEn: 'Game Top-up',
      descriptionVi: 'Dịch vụ nạp tiền game nhanh chóng',
      descriptionEn: 'Fast game top-up services',
      sortOrder: 1,
      domainTypeId: serviceDomain.id,
    },
  });

  const skinsCategory = await prisma.category.upsert({
    where: { slugVi: 'skin-cs2' },
    update: { domainTypeId: skinDomain.id },
    create: {
      slugVi: 'skin-cs2',
      slugEn: 'cs2-skins',
      nameVi: 'Skin CS2',
      nameEn: 'CS2 Skins',
      descriptionVi: 'Mua bán skin Counter-Strike 2',
      descriptionEn: 'Buy and sell Counter-Strike 2 skins',
      sortOrder: 1,
      domainTypeId: skinDomain.id,
    },
  });

  const socialCategory = await prisma.category.upsert({
    where: { slugVi: 'dich-vu-mxh' },
    update: { domainTypeId: serviceDomain.id },
    create: {
      slugVi: 'dich-vu-mxh',
      slugEn: 'social-services',
      nameVi: 'Dịch vụ MXH',
      nameEn: 'Social Services',
      descriptionVi: 'Tăng tương tác Facebook, TikTok, Instagram',
      descriptionEn: 'Boost social media interaction',
      sortOrder: 2,
      domainTypeId: serviceDomain.id,
    },
  });

  const boostingCategory = await prisma.category.upsert({
    where: { slugVi: 'cay-thue-game' },
    update: { domainTypeId: serviceDomain.id },
    create: {
      slugVi: 'cay-thue-game',
      slugEn: 'game-boosting',
      nameVi: 'Cày Thuê Game',
      nameEn: 'Game Boosting',
      descriptionVi: 'Dịch vụ cày thuê game chuyên nghiệp',
      descriptionEn: 'Professional game boosting services',
      sortOrder: 3,
      domainTypeId: serviceDomain.id,
    },
  });

  const aiCategory = await prisma.category.upsert({
    where: { slugVi: 'tai-khoan-ai' },
    update: { domainTypeId: accountDomain.id },
    create: {
      slugVi: 'tai-khoan-ai',
      slugEn: 'ai-accounts',
      nameVi: 'Tài Khoản AI',
      nameEn: 'AI Accounts',
      descriptionVi: 'Tài khoản ChatGPT, Midjourney, Canva...',
      descriptionEn: 'ChatGPT, Midjourney, Canva accounts...',
      sortOrder: 2,
      domainTypeId: accountDomain.id,
    },
  });

  console.log('✅ Categories created');

  // Create sample products
  const lolAccount = await prisma.product.upsert({
    where: { sku: 'LOL-GOLD-001' },
    update: {},
    create: {
      sku: 'LOL-GOLD-001',
      slugVi: 'tai-khoan-lol-vang',
      slugEn: 'lol-gold-account',
      nameVi: 'Tài Khoản LOL Vàng',
      nameEn: 'LOL Gold Account',
      descriptionVi: 'Tài khoản Liên Minh Huyền Thoại rank Vàng với nhiều tướng',
      descriptionEn: 'League of Legends Gold rank account with multiple champions',
      price: 500000,
      type: 'GAME_ACCOUNT',
      categoryId: gameAccountsCategory.id,
      status: 'ACTIVE',
      gameInfo: {
        server: 'VN',
        rank: 'Gold',
        level: 45,
        champions: 25,
        skins: 5,
      },
      stockCount: 10,
    },
  });

  // Create bulk products for grid verification
  for (let i = 1; i <= 12; i++) {
    await prisma.product.upsert({
      where: { sku: `GAME-ACC-${i}` },
      update: {},
      create: {
        sku: `GAME-ACC-${i}`,
        slugVi: `tai-khoan-game-${i}`,
        slugEn: `game-account-${i}`,
        nameVi: `Tài Khoản Game Level ${i * 10 + 50}`,
        nameEn: `Game Account Level ${i * 10 + 50}`,
        descriptionVi: 'Full access, bảo hành trọn đời',
        descriptionEn: 'Full access, lifetime warranty',
        price: (i + 1) * 100000,
        type: 'GAME_ACCOUNT',
        categoryId: gameAccountsCategory.id,
        status: 'ACTIVE',
        stockCount: 1,
        thumbnail: '/images/product-placeholder.png', // Add thumbnail
      }
    });
  }

  console.log('✅ Sample products created');

  // Create Sample AI Products
  // Using existing aiCategory

  await prisma.product.upsert({
    where: { sku: 'GPT-PLUS-001' },
    update: {},
    create: {
      sku: 'GPT-PLUS-001',
      slugVi: 'tai-khoan-chatgpt-plus',
      slugEn: 'chatgpt-plus-account',
      nameVi: 'Tài Khoản ChatGPT Plus (Dùng Chung)',
      nameEn: 'ChatGPT Plus Account (Shared)',
      descriptionVi: 'Tài khoản dùng chung, bảo hành 30 ngày.',
      descriptionEn: 'Shared account, 30 days warranty.',
      price: 99000,
      type: 'GAME_ACCOUNT',
      categoryId: aiCategory.id,
      status: 'ACTIVE',
      stockCount: 50,
      thumbnail: '/images/chatgpt.png',
      accounts: {
        create: [
          { username: 'user1@gpt.com', password: 'password123', status: 'AVAILABLE' },
          { username: 'user2@gpt.com', password: 'password123', status: 'AVAILABLE' },
        ],
      },
    }
  });

  await prisma.product.upsert({
    where: { sku: 'MJ-PRO-001' },
    update: {},
    create: {
      sku: 'MJ-PRO-001',
      slugVi: 'tai-khoan-midjourney',
      slugEn: 'midjourney-account',
      nameVi: 'Tài Khoản Midjourney Pro',
      nameEn: 'Midjourney Pro Account',
      descriptionVi: 'Tài khoản riêng, full tính năng.',
      descriptionEn: 'Private account, full features.',
      price: 750000,
      type: 'GAME_ACCOUNT',
      categoryId: aiCategory.id,
      status: 'ACTIVE',
      stockCount: 5,
      thumbnail: '/images/midjourney.png',
    }
  });

  console.log('✅ Sample AI products created');

  // Create sample game topup service
  const lolTopup = await prisma.gameTopupService.upsert({
    where: { slugVi: 'nap-rp-lien-minh' },
    update: {},
    create: {
      slugVi: 'nap-rp-lien-minh',
      slugEn: 'lol-rp-topup',
      nameVi: 'Nạp RP Liên Minh',
      nameEn: 'League of Legends RP',
      gameCode: 'LIENMINH',
      pricingOptions: [
        { amount: 100, price: 22000 },
        { amount: 520, price: 100000 },
        { amount: 1080, price: 200000 },
        { amount: 2180, price: 400000 },
      ],
      instructionsVi: 'Nhập tên tài khoản và mật khẩu game để nạp RP',
      instructionsEn: 'Enter game username and password to top-up RP',
      isActive: true,
      sortOrder: 1,
      inputType: 'UID_ONLY', // Default was UID, but explicit is better
    },
  });

  const otherServices = [
    {
      slugVi: 'nap-da-genshin',
      slugEn: 'genshin-impact',
      nameVi: 'Nạp Đá Sáng Thế Genshin',
      nameEn: 'Genshin Impact Genesis Crystals',
      gameCode: 'GENSHIN',
      image: '/images/genshin.png',
      pricingOptions: [
        { id: 'g1', name: '60 Genesis Crystals', price: 25000, bonus: '+60' },
        { id: 'g2', name: '300 Genesis Crystals', price: 125000, bonus: '+300' },
        { id: 'g3', name: '980 Genesis Crystals', price: 350000, bonus: '+980' },
        { id: 'g4', name: '1980 Genesis Crystals', price: 700000, bonus: '+1980' },
      ],
      instructionsVi: 'Nhập UID và Server',
      instructionsEn: 'Enter UID and Server',
      sortOrder: 2,
    },
    {
      slugVi: 'nap-honkai-star-rail',
      slugEn: 'honkai-star-rail',
      nameVi: 'Nạp Honkai: Star Rail',
      nameEn: 'Honkai: Star Rail',
      gameCode: 'HSR',
      image: '/images/honkai.png',
      pricingOptions: [
        { id: 'h1', name: '60 Oneiric Shards', price: 25000, bonus: '+60' },
        { id: 'h2', name: '300 Oneiric Shards', price: 125000, bonus: '+300' },
        { id: 'h3', name: '980 Oneiric Shards', price: 350000, bonus: '+980' },
      ],
      instructionsVi: 'Nhập UID và Server',
      instructionsEn: 'Enter UID and Server',
      sortOrder: 3,
    },
    {
      slugVi: 'nap-valorant',
      slugEn: 'valorant',
      nameVi: 'Nạp Valorant Points',
      nameEn: 'Valorant Points',
      gameCode: 'VALORANT',
      image: '/images/valorant.png',
      pricingOptions: [
        { id: 'v1', name: '475 VP', price: 115000, bonus: '' },
        { id: 'v2', name: '1000 VP', price: 230000, bonus: '+50' },
        { id: 'v3', name: '2050 VP', price: 460000, bonus: '+100' },
      ],
      instructionsVi: 'Nhập Riot ID',
      instructionsEn: 'Enter Riot ID',
      sortOrder: 4,
    },
    {
      slugVi: 'nap-league-of-legends',
      slugEn: 'league-of-legends',
      nameVi: 'Nạp RP Liên Minh Huyền Thoại',
      nameEn: 'League of Legends RP',
      gameCode: 'LOL',
      image: '/images/lol.png',
      pricingOptions: [
        { id: 'l1', name: '200 RP', price: 50000 },
        { id: 'l2', name: '450 RP', price: 100000, bonus: '+20' },
        { id: 'l3', name: '1000 RP', price: 200000, bonus: '+100' },
      ],
      instructionsVi: 'Nhập tên tài khoản',
      instructionsEn: 'Enter username',
      sortOrder: 5,
    },
    {
      slugVi: 'nap-fc-mobile',
      slugEn: 'fc-mobile',
      nameVi: 'Nạp FC Mobile (FIFA)',
      nameEn: 'FC Mobile Top-up',
      gameCode: 'FCMOBILE',
      image: '/images/fc-mobile.png',
      pricingOptions: [
        { id: 'f1', name: '300 FC Points', price: 29000 },
        { id: 'f2', name: '600 FC Points', price: 59000 },
        { id: 'f3', name: '1500 FC Points', price: 149000 },
        { id: 'f4', name: 'Star Pass', price: 129000, bonus: 'Season Pass' },
      ],
      instructionsVi: 'Nhập UID và Server (Ví dụ: 123456789 - Asia)',
      instructionsEn: 'Enter UID and Server (e.g., 123456789 - Asia)',
      sortOrder: 6,
    },
    {
      slugVi: 'nap-steam-wallet',
      slugEn: 'steam-wallet',
      nameVi: 'Nạp Steam Wallet',
      nameEn: 'Steam Wallet Code',
      gameCode: 'STEAM',
      image: '/images/steam.png',
      pricingOptions: [
        { id: 's1', name: 'Waitlet 50.000đ', price: 55000 },
        { id: 's2', name: 'Wallet 100.000đ', price: 110000 },
        { id: 's3', name: 'Wallet 200.000đ', price: 220000 },
        { id: 's4', name: 'Wallet 500.000đ', price: 550000 },
      ],
      instructionsVi: 'Mã code sẽ được gửi tự động sau khi thanh toán',
      instructionsEn: 'Code will be sent automatically after payment',
      sortOrder: 7,
    },
    {
      slugVi: 'nap-pubg-mobile',
      slugEn: 'pubg-mobile',
      nameVi: 'Nạp PUBG Mobile',
      nameEn: 'PUBG Mobile UC',
      gameCode: 'PUBGM',
      image: '/images/pubg-mobile.png',
      inputType: 'UID_ONLY',
      pricingOptions: [
        { id: 'p1', name: '60 UC', price: 24000 },
        { id: 'p2', name: '325 UC', price: 120000, bonus: '+15' },
        { id: 'p3', name: '660 UC', price: 240000, bonus: '+60' },
        { id: 'p4', name: '1800 UC', price: 600000, bonus: '+200' },
      ],
      instructionsVi: 'Nhập Player ID (UID)',
      instructionsEn: 'Enter Player ID (UID)',
      sortOrder: 8,
    },
    {
      slugVi: 'nang-cap-chatgpt',
      slugEn: 'chatgpt-upgrade',
      nameVi: 'Nâng Cấp ChatGPT Plus',
      nameEn: 'Upgrade ChatGPT Plus',
      gameCode: 'CHATGPT',
      image: '/images/chatgpt.png',
      inputType: 'CREDENTIALS',
      pricingOptions: [
        { id: 'c1', name: '1 Tháng (Chính chủ)', price: 450000 },
        { id: 'c2', name: '1 Năm (Chính chủ)', price: 5000000 },
      ],
      instructionsVi: 'Nhập tài khoản và mật khẩu OpenAI của bạn. Chúng tôi sẽ nâng cấp trong vòng 15 phút.',
      instructionsEn: 'Enter your OpenAI credentials. We will upgrade within 15 minutes.',
      sortOrder: 9,
    },
    {
      slugVi: 'tang-follow-facebook',
      slugEn: 'facebook-follow',
      nameVi: 'Tăng Follow Facebook',
      nameEn: 'Facebook Follow Boost',
      gameCode: 'FACEBOOK',
      image: '/images/facebook.png',
      inputType: 'LINK_ONLY',
      pricingOptions: [
        { id: 'f1', name: '1.000 Follow (Việt)', price: 50000 },
        { id: 'f2', name: '5.000 Follow (Việt)', price: 220000 },
        { id: 'f3', name: '10.000 Follow (Việt)', price: 400000 },
      ],
      instructionsVi: 'Nhập Link Profile Facebook cần tăng (Ví dụ: https://facebook.com/zuck).',
      instructionsEn: 'Enter Facebook Profile URL (e.g. https://facebook.com/zuck).',
      sortOrder: 10,
    },
    {
      slugVi: 'cay-thue-lien-minh',
      slugEn: 'lol-boosting',
      nameVi: 'Cày Thuê Liên Minh',
      nameEn: 'LoL Boosting',
      gameCode: 'LOL_BOOST',
      image: '/images/lol-boost.png',
      inputType: 'CREDENTIALS',
      pricingOptions: [
        { id: 'b1', name: 'Sắt -> Đồng', price: 100000 },
        { id: 'b2', name: 'Đồng -> Bạc', price: 150000 },
        { id: 'b3', name: 'Bạc -> Vàng', price: 250000 },
        { id: 'b4', name: 'Vàng -> Bạch Kim', price: 400000 },
      ],
      instructionsVi: 'Nhập tài khoản/mật khẩu game. Ghi chú rõ rank hiện tại và mong muốn.',
      instructionsEn: 'Enter game credentials. Note your current rank and desired rank.',
      sortOrder: 11,
    },
    {
      slugVi: 'tang-follow-tiktok',
      slugEn: 'tiktok-follow',
      nameVi: 'Tăng Follow TikTok',
      nameEn: 'TikTok Follow Boost',
      gameCode: 'TIKTOK',
      image: '/images/tiktok.png',
      inputType: 'LINK_ONLY',
      pricingOptions: [
        { id: 't1', name: '100 Follow', price: 15000 },
        { id: 't2', name: '1.000 Follow', price: 120000 },
        { id: 't3', name: '10.000 Follow', price: 900000 },
      ],
      instructionsVi: 'Nhập Link Profile TikTok cần tăng.',
      instructionsEn: 'Enter TikTok Profile URL.',
      sortOrder: 12,
    },
    {
      slugVi: 'tang-view-tiktok',
      slugEn: 'tiktok-view',
      nameVi: 'Tăng View TikTok',
      nameEn: 'TikTok View Boost',
      gameCode: 'TIKTOK_VIEW',
      image: '/images/tiktok.png',
      inputType: 'LINK_ONLY',
      pricingOptions: [
        { id: 'v1', name: '1.000 View', price: 1000 },
        { id: 'v2', name: '10.000 View', price: 9000 },
        { id: 'v3', name: '1.000.000 View', price: 800000 },
      ],
      instructionsVi: 'Nhập Link Video TikTok.',
      instructionsEn: 'Enter TikTok Video URL.',
      sortOrder: 13,
    },
    {
      slugVi: 'cay-thue-valorant',
      slugEn: 'valorant-boosting',
      nameVi: 'Cày Thuê Valorant',
      nameEn: 'Valorant Boosting',
      gameCode: 'VALORANT_BOOST',
      image: '/images/valorant-boost.png',
      inputType: 'CREDENTIALS',
      pricingOptions: [
        { id: 'vb1', name: 'Iron -> Bronze', price: 150000 },
        { id: 'vb2', name: 'Bronze -> Silver', price: 250000 },
        { id: 'vb3', name: 'Silver -> Gold', price: 400000 },
        { id: 'vb4', name: 'Gold -> Platinum', price: 700000 },
      ],
      instructionsVi: 'Nhập tài khoản Riot/Password. Tắt 2FA.',
      instructionsEn: 'Enter Riot ID/Password. Disable 2FA.',
      sortOrder: 14,
    },
    {
      slugVi: 'acc-netflix-premium',
      slugEn: 'netflix-account',
      nameVi: 'Tài Khoản Netflix Premium',
      nameEn: 'Netflix Premium Account',
      gameCode: 'NETFLIX',
      image: '/images/netflix.png',
      inputType: 'OTHER',
      pricingOptions: [
        { id: 'n1', name: '1 Slot (1 Profile)', price: 65000 },
        { id: 'n2', name: 'Tài khoản riêng (5 Profiles)', price: 250000 },
      ],
      instructionsVi: 'Tài khoản sẽ được gửi qua email sau khi thanh toán.',
      instructionsEn: 'Account details will be sent via email after payment.',
      sortOrder: 15,
    }
  ];

  for (const service of otherServices) {
    await prisma.gameTopupService.upsert({
      where: { slugEn: service.slugEn },
      update: {
        pricingOptions: service.pricingOptions, // Update pricing if exists
        image: service.image
      },
      create: {
        slugVi: service.slugVi,
        slugEn: service.slugEn,
        nameVi: service.nameVi,
        nameEn: service.nameEn,
        gameCode: service.gameCode,
        image: service.image,
        inputType: (service.inputType || 'UID_ONLY') as any, // Cast to any to bypass type check before generation
        pricingOptions: service.pricingOptions,
        instructionsVi: service.instructionsVi,
        instructionsEn: service.instructionsEn,
        isActive: true,
        sortOrder: service.sortOrder,
      }
    });
  }

  console.log('✅ Game topup services created');

  // Create sample CS2 skin
  // Create sample CS2 skin
  const existingSkin = await prisma.cs2Skin.findFirst({
    where: { marketHashName: 'AK-47 | Asiimov (Field-Tested)' },
  });

  if (!existingSkin) {
    await prisma.cs2Skin.create({
      data: {
        name: 'AK-47 | Asiimov',
        marketHashName: 'AK-47 | Asiimov (Field-Tested)',
        price: 1500000,
        weapon: 'AK-47',
        skinType: 'Covert',
        exterior: 'Field-Tested',
        statTrak: false,
        float: 0.25,
        isAvailable: true,
        image: 'https://cdn.dailyacc247.com/skins/ak-asiimov.jpg',
      },
    });
  }

  console.log('✅ Sample CS2 skins created');

  // Create sample Blog Categories
  const newsCategory = await prisma.blogCategory.upsert({
    where: { slugEn: 'news' },
    update: {},
    create: {
      slugVi: 'tin-tuc',
      slugEn: 'news',
      nameVi: 'Tin Tức',
      nameEn: 'News',
      isActive: true,
      sortOrder: 1,
    }
  });

  const guidesCategory = await prisma.blogCategory.upsert({
    where: { slugEn: 'guides' },
    update: {},
    create: {
      slugVi: 'huong-dan',
      slugEn: 'guides',
      nameVi: 'Hướng Dẫn',
      nameEn: 'Guides',
      isActive: true,
      sortOrder: 2,
    }
  });

  console.log('✅ Blog categories created');

  // Create sample Blog Posts
  await prisma.blogPost.upsert({
    where: { slugEn: 'welcome-to-dailyacc247' },
    update: {},
    create: {
      titleVi: 'Chào mừng đến với DailyAcc247',
      titleEn: 'Welcome to DailyAcc247',
      slugVi: 'chao-mung-den-voi-dailyacc247',
      slugEn: 'welcome-to-dailyacc247',
      categoryId: newsCategory.id,
      authorId: admin.id,
      contentVi: '<p>Chào mừng bạn đến với DailyAcc247 - Nền tảng mua bán tài khoản game hàng đầu Việt Nam.</p>',
      contentEn: '<p>Welcome to DailyAcc247 - The leading game account marketplace in Vietnam.</p>',
      excerptVi: 'Giới thiệu về DailyAcc247',
      excerptEn: 'Introduction to DailyAcc247',
      status: 'PUBLISHED',
      publishedAt: new Date(),
      thumbnail: '/images/product-placeholder.png',
      createdAt: new Date(),
    }
  });

  await prisma.blogPost.upsert({
    where: { slugEn: 'how-to-topup' },
    update: {},
    create: {
      titleVi: 'Hướng dẫn nạp tiền vào tài khoản',
      titleEn: 'How to Top-up Your Account',
      slugVi: 'huong-dan-nap-tien',
      slugEn: 'how-to-topup',
      categoryId: guidesCategory.id,
      authorId: admin.id,
      contentVi: '<p>Bước 1: Đăng nhập...<br>Bước 2: Chọn Nạp Tiền...</p>',
      contentEn: '<p>Step 1: Login...<br>Step 2: Select Top-up...</p>',
      excerptVi: 'Chi tiết cách nạp tiền nhanh chóng',
      excerptEn: 'Detailed guide on fast top-up',
      status: 'PUBLISHED',
      publishedAt: new Date(),
      thumbnail: '/images/product-placeholder.png',
      createdAt: new Date(),
    }
  });

  console.log('✅ Blog posts created');

  // Create chat scripts
  const chatScripts = [
    {
      keywords: ['xin chào', 'hello', 'hi', 'chào'],
      responseVi: 'Xin chào! Cảm ơn bạn đã liên hệ DailyAcc247. Mình có thể giúp gì cho bạn?',
      responseEn: 'Hello! Thank you for contacting DailyAcc247. How can I help you?',
      priority: 100,
    },
    {
      keywords: ['thanh toán', 'payment', 'pay', 'trả tiền'],
      responseVi: 'Về thanh toán, chúng tôi hỗ trợ:\n- PayOS (Banking, MoMo, ZaloPay)\n- PayPal (Quốc tế)\n\nBạn có câu hỏi cụ thể nào không?',
      responseEn: 'For payment, we support:\n- PayOS (Vietnamese banks, MoMo, ZaloPay)\n- PayPal (International)\n\nDo you have any specific questions?',
      priority: 90,
    },
    {
      keywords: ['nạp game', 'nạp tiền', 'topup', 'top up'],
      responseVi: 'Để nạp tiền game, bạn cần:\n1. Chọn game cần nạp\n2. Chọn mệnh giá\n3. Nhập thông tin tài khoản game\n4. Thanh toán\n\nThời gian xử lý: 5-30 phút trong giờ hành chính.',
      responseEn: 'To top up your game:\n1. Select the game\n2. Choose the amount\n3. Enter your game account info\n4. Complete payment\n\nProcessing time: 5-30 minutes during business hours.',
      priority: 85,
    },
    {
      keywords: ['skin', 'cs2', 'trade', 'trade link'],
      responseVi: 'Để mua skin CS2:\n1. Chọn skin bạn muốn\n2. Nhập Steam Trade Link\n3. Thanh toán\n4. Chờ admin gửi trade offer\n\nHướng dẫn lấy Trade Link: Steam > Inventory > Trade Offers > Who can send me offers?',
      responseEn: 'To buy CS2 skins:\n1. Select your skin\n2. Enter Steam Trade Link\n3. Complete payment\n4. Wait for trade offer\n\nHow to get Trade Link: Steam > Inventory > Trade Offers > Who can send me offers?',
      priority: 85,
    },
    {
      keywords: ['đơn hàng', 'order', 'tình trạng', 'status'],
      responseVi: 'Để kiểm tra đơn hàng, vui lòng vào: Menu > Đơn hàng của tôi.\n\nNếu cần hỗ trợ thêm, vui lòng cung cấp mã đơn hàng (VD: DA247-xxx).',
      responseEn: 'To check your order, please go to: Menu > My Orders.\n\nIf you need further assistance, please provide your order number (e.g., DA247-xxx).',
      priority: 80,
    },
  ];

  for (const script of chatScripts) {
    const existingScript = await prisma.chatScript.findFirst({
      where: {
        keywords: { has: script.keywords[0] }
      }
    });

    if (!existingScript) {
      await prisma.chatScript.create({
        data: script,
      });
    }
  }

  console.log('✅ Chat scripts created');

  // Create Settings
  const defaultSettings = [
    { key: 'BANNER_HOME', value: { url: '/images/banner-home.jpg', link: '/products' }, group: 'UI' },
    { key: 'CONTACT_INFO', value: { phone: '0901234567', email: 'support@dailyacc247.com', facebook: 'fb.com/dailyacc247' }, group: 'GENERAL' },
    { key: 'BANK_INFO', value: { bankName: 'MB Bank', accountNum: '123456789', accountName: 'NGUYEN VAN A' }, group: 'PAYMENT' },
    { key: 'AUTO_BANK_CONFIG', value: { apiKey: 'demo-api-key', webhookSecret: 'demo-secret' }, group: 'SYSTEM' },
  ];

  for (const setting of defaultSettings) {
    await prisma.setting.upsert({
      where: { key: setting.key },
      update: {},
      create: {
        key: setting.key,
        value: setting.value,
        group: setting.group,
      },
    });
  }
  console.log('✅ Settings created');

  // Wallet Transactions for Admin (Simulation)
  await prisma.walletTransaction.createMany({
    data: [
      {
        userId: admin.id,
        type: 'DEPOSIT',
        amount: 5000000,
        balanceBefore: 0,
        balanceAfter: 5000000,
        note: 'Nạp tiền khởi tạo',
        createdAt: new Date(Date.now() - 86400000 * 2), // 2 days ago
      },
      {
        userId: admin.id,
        type: 'PURCHASE',
        amount: -200000,
        balanceBefore: 5000000,
        balanceAfter: 4800000,
        note: 'Mua acc test',
        createdAt: new Date(Date.now() - 86400000), // 1 day ago
      }
    ]
  });
  console.log('✅ Wallet transactions created');

  // Create Leaderboard for Admin
  await prisma.leaderboard.upsert({
    where: { userId: admin.id },
    update: {},
    create: {
      userId: admin.id,
      walletBalance: 4800000,
      totalOrders: 1,
      totalSpent: 200000,
      totalTopups: 1,
      totalSkinTrades: 0,
    }
  });
  console.log('✅ Leaderboard created');

  // Create Notifications
  await prisma.notification.createMany({
    data: [
      {
        userId: admin.id,
        titleVi: 'Chào mừng thành viên mới',
        titleEn: 'Welcome new member',
        messageVi: 'Chào mừng bạn đến với DailyAcc247!',
        messageEn: 'Welcome to DailyAcc247!',
        type: 'SYSTEM',
        isRead: false,
      },
      {
        userId: admin.id,
        titleVi: 'Khuyến mãi nạp tiền',
        titleEn: 'Top-up promotion',
        messageVi: 'Tặng 10% giá trị nạp trong hôm nay.',
        messageEn: 'Get 10% bonus on top-up today.',
        type: 'PROMOTION',
        isRead: true,
      }
    ]
  });
  console.log('✅ Notifications created');


  // Create Sample Orders
  // Create Sample Orders
  const order1 = await prisma.order.upsert({
    where: { orderNumber: 'ORD-TEST-001' },
    update: {},
    create: {
      userId: admin.id,
      status: 'COMPLETED',
      orderNumber: 'ORD-TEST-001',
      subtotal: 500000,
      total: 500000,
      customerEmail: admin.email,
      items: {
        create: {
          productId: lolAccount.id,
          unitPrice: 500000,
          totalPrice: 500000,
          quantity: 1,
          productName: lolAccount.nameVi,
          productSku: lolAccount.sku,
        }
      }
    }
  });

  await prisma.order.upsert({
    where: { orderNumber: 'ORD-TEST-002' },
    update: {},
    create: {
      userId: user1.id,
      status: 'PENDING',
      orderNumber: 'ORD-TEST-002',
      subtotal: 200000,
      total: 200000,
      customerEmail: user1.email,
      items: {
        create: {
          productId: lolAccount.id,
          unitPrice: 200000,
          totalPrice: 200000,
          quantity: 1,
          productName: 'Random Product',
          productSku: 'RANDOM-SKU',
        }
      }
    }
  });
  console.log('✅ Sample orders created');

  // Create 10 Dummy Users for Leaderboard
  const dummyUsers = [];
  for (let i = 1; i <= 10; i++) {
    const balance = Math.floor(Math.random() * 10000000) + 100000;
    const user = await prisma.user.upsert({
      where: { email: `richuser${i}@test.com` },
      update: { walletBalance: balance },
      create: {
        email: `richuser${i}@test.com`,
        passwordHash,
        fullName: `Rich User ${i}`,
        role: 'CUSTOMER',
        status: 'ACTIVE',
        walletBalance: balance,
      },
    });
    dummyUsers.push(user);

    // Create random completed orders for this user
    const orderCount = Math.floor(Math.random() * 5) + 1;
    for (let j = 0; j < orderCount; j++) {
      await prisma.order.create({
        data: {
          orderNumber: `ORD-RICH-${i}-${j}-${Date.now()}`,
          userId: user.id,
          status: 'COMPLETED',
          subtotal: 100000,
          total: 100000,
          customerEmail: user.email,
          items: {
            create: {
              productId: lolAccount.id,
              unitPrice: 100000,
              totalPrice: 100000,
              quantity: 1,
              productName: 'Dummy Product',
              productSku: 'DUMMY-SKU'
            }
          }
        }
      });
    }
  }
  console.log('✅ 10 Rich Users and Orders created for Leaderboard');

  // Create Topup Requests
  // Create Topup Requests
  await prisma.topupRequest.upsert({
    where: { requestNumber: 'TR-001' },
    update: {},
    create: {
      userId: user1.id,
      serviceId: lolTopup.id,
      requestNumber: 'TR-001',
      topupAmount: 100,
      price: 22000,
      status: 'PENDING',
      gameUsername: 'testuser_lol',
      gamePassword: 'password123',
    }
  });
  console.log('✅ Sample topup requests created');

  // Create Withdraw Requests
  // Create Withdraw Requests
  await prisma.withdrawRequest.upsert({
    where: { requestNumber: 'WR-001' },
    update: {},
    create: {
      userId: user1.id,
      requestNumber: 'WR-001',
      amount: 500000,
      bankName: 'Vietcombank',
      bankAccount: '001100223344',
      bankHolder: 'NGUYEN VAN TEST',
      status: 'PENDING',
    }
  });
  console.log('✅ Sample withdraw requests created');

  console.log('🎉 Database seeded successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });