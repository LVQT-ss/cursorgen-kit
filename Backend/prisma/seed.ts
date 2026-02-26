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

  const webappDomain = await prisma.domainType.upsert({
    where: { code: 'WEBAPP' },
    update: {},
    create: {
      code: 'WEBAPP',
      slugVi: 'lam-web',
      slugEn: 'web-development',
      nameVi: 'Làm Website',
      nameEn: 'Web Development',
      description: 'Professional web development services - Landing page, eCommerce, Web App, SEO',
      icon: '🌐',
      sortOrder: 4,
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

  // CS2 Weapon Type Categories
  const skinCategoryDefs = [
    { slugVi: 'dao', slugEn: 'knives', nameVi: 'Dao', nameEn: 'Knives', sortOrder: 1 },
    { slugVi: 'gang-tay', slugEn: 'gloves', nameVi: 'Găng Tay', nameEn: 'Gloves', sortOrder: 2 },
    { slugVi: 'sung-truong', slugEn: 'rifles', nameVi: 'Súng Trường', nameEn: 'Rifles', sortOrder: 3 },
    { slugVi: 'sung-ngan', slugEn: 'pistols', nameVi: 'Súng Ngắn', nameEn: 'Pistols', sortOrder: 4 },
    { slugVi: 'smg', slugEn: 'smgs', nameVi: 'SMGs', nameEn: 'SMGs', sortOrder: 5 },
    { slugVi: 'sung-nang', slugEn: 'heavy', nameVi: 'Súng Nặng', nameEn: 'Heavy', sortOrder: 6 },
    { slugVi: 'nhan-vat', slugEn: 'agents', nameVi: 'Nhân Vật', nameEn: 'Agents', sortOrder: 7 },
    { slugVi: 'khac', slugEn: 'others', nameVi: 'Khác', nameEn: 'Others', sortOrder: 8 },
  ];

  const skinCategories: Record<string, any> = {};
  for (const cat of skinCategoryDefs) {
    skinCategories[cat.slugEn] = await prisma.category.upsert({
      where: { slugVi: cat.slugVi },
      update: { domainTypeId: skinDomain.id },
      create: {
        slugVi: cat.slugVi,
        slugEn: cat.slugEn,
        nameVi: cat.nameVi,
        nameEn: cat.nameEn,
        descriptionVi: `Skin CS2 - ${cat.nameVi}`,
        descriptionEn: `CS2 Skins - ${cat.nameEn}`,
        sortOrder: cat.sortOrder,
        domainTypeId: skinDomain.id,
      },
    });
  }
  // Backward compat alias
  const skinsCategory = skinCategories['rifles'];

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

  // ─── Cleanup old web dev categories & services ───
  const oldWebServiceSlugs = [
    'landing-page-design', 'business-website-design', 'ecommerce-website-design',
    'custom-web-app-development', 'blog-news-website-design', 'portfolio-cv-design',
    'monthly-website-maintenance', 'seo-marketing-service', 'professional-ui-ux-design',
    'website-rebuild-upgrade',
  ];
  await prisma.gameTopupService.deleteMany({
    where: { slugEn: { in: oldWebServiceSlugs } },
  });

  const oldWebCategorySlugs = [
    'landing-page', 'website-doanh-nghiep', 'website-ban-hang',
    'web-app-custom', 'blog-tin-tuc', 'portfolio-cv',
    'bao-tri-nang-cap', 'seo-marketing', 'thiet-ke-ui-ux',
  ];
  await prisma.category.deleteMany({
    where: { slugVi: { in: oldWebCategorySlugs } },
  });
  console.log('🗑️  Old web dev categories & services cleaned up');

  // ─── Web/App Development Categories (3 main services) ───
  const webCategoryDefs = [
    { slugVi: 'lam-website', slugEn: 'web-dev-service', nameVi: 'Làm Website', nameEn: 'Web Development', descVi: 'Dịch vụ thiết kế & phát triển website chuyên nghiệp từ A-Z', descEn: 'Professional website design & development from A to Z', sortOrder: 1 },
    { slugVi: 'fix-code-ai', slugEn: 'ai-code-fix', nameVi: 'Fix Code / AI', nameEn: 'AI Code Fix', descVi: 'Sửa lỗi code, debug, tối ưu hoá bằng AI chuyên nghiệp', descEn: 'Code debugging, fixing, and AI-powered optimization', sortOrder: 2 },
    { slugVi: 'lam-app-mobile', slugEn: 'mobile-app-dev', nameVi: 'Làm App Mobile', nameEn: 'Mobile App Development', descVi: 'Phát triển ứng dụng iOS (App Store) & Android (Google Play)', descEn: 'iOS (App Store) & Android (Google Play) app development', sortOrder: 3 },
  ];

  const webCategories: Record<string, any> = {};
  for (const cat of webCategoryDefs) {
    webCategories[cat.slugEn] = await prisma.category.upsert({
      where: { slugVi: cat.slugVi },
      update: { domainTypeId: webappDomain.id },
      create: {
        slugVi: cat.slugVi,
        slugEn: cat.slugEn,
        nameVi: cat.nameVi,
        nameEn: cat.nameEn,
        descriptionVi: cat.descVi,
        descriptionEn: cat.descEn,
        sortOrder: cat.sortOrder,
        domainTypeId: webappDomain.id,
      },
    });
  }
  console.log('✅ Web/App development categories created');

  // ─── Sample CS2 Skins ───
  const sampleSkins = [
    // Knives
    { name: 'Butterfly Knife | Fade', marketHashName: '★ Butterfly Knife | Fade (Factory New)', weapon: 'Butterfly Knife', skinType: 'Fade', exterior: 'Factory New', statTrak: false, float: 0.0089, price: 45000000, rarity: 'Covert', categoryKey: 'knives', image: 'https://community.fastly.steamstatic.com/economy/image/-9a81dlWLwJ2UXnSI5-tiZS7zrRYzEhi6caLU9mnxvagYMh1g87BOJcNpNqJAlu3IfHaB5QNGRof5On9eAZh1PH9jbcAexMzJzFNvfbzFlYwnfbEIm0Q7ouzk4OQka6sZ-2IlTkF6cYljLyW84ij0QK3_EBtZG_xcoHEdQ46NAnW_FjvkOy71JK_upnJyyRm7SkrtyqImBTgIE5IbOBmhvXHHgvJJH0IP-hUAA' },
    { name: 'Karambit | Doppler', marketHashName: '★ Karambit | Doppler (Factory New)', weapon: 'Karambit', skinType: 'Doppler', exterior: 'Factory New', statTrak: false, float: 0.0112, price: 38000000, rarity: 'Covert', categoryKey: 'knives', image: 'https://community.fastly.steamstatic.com/economy/image/-9a81dlWLwJ2UXnSI5-tiZS7zrRYzEhi6caLU9mnxvagYMh1g87BOJcNpNqJAlu3IfHaB5QNGRof5On9eAZh1PH9jbcAexMzJzFNvfbzFlYwnfbEdTsW4N_mgdqQkfDxN7rQklEM6cYhjLCV89uk0VCxrhA5amr1I4PGdg46ZwuW81W5xO_p0Z66upvPwSBhvCIn5H_D30vg4xaemGQ' },
    { name: 'M9 Bayonet | Tiger Tooth', marketHashName: '★ M9 Bayonet | Tiger Tooth (Factory New)', weapon: 'M9 Bayonet', skinType: 'Tiger Tooth', exterior: 'Factory New', statTrak: false, float: 0.0234, price: 22000000, rarity: 'Covert', categoryKey: 'knives', image: 'https://community.fastly.steamstatic.com/economy/image/-9a81dlWLwJ2UXnSI5-tiZS7zrRYzEhi6caLU9mnxvagYMh1g87BOJcNpNqJAlu3IfHaB5QNGRof5On9eAZh1PH9jbcAexMzJzFNvfbzFlZynfKeJm0Q7ouzlImSkPD3N76AklQI7cAgiLmX8YmhjADnr0ZrZG6lddWLMwFqM7TI5k-' },

    // Gloves
    { name: 'Sport Gloves | Pandora\'s Box', marketHashName: 'Sport Gloves | Pandora\'s Box (Minimal Wear)', weapon: 'Sport Gloves', skinType: 'Pandora\'s Box', exterior: 'Minimal Wear', statTrak: false, float: 0.1245, price: 55000000, rarity: 'Covert', categoryKey: 'gloves', image: 'https://community.fastly.steamstatic.com/economy/image/-9a81dlWLwJ2UXnSI5-tiZS7zrRYzEhi5o1Gl5OGpM73iDZP716ildOtMtyEJ_Pvbia_TH3nNRsA4OF9DSFev9n6t2ABQF6p1zCNjZe-i_PLMzFzgZLOdC8h4-Ck9X1NrrQm1JcFOgDA-bqVpIn321DlrhQ5aG2nLILAcA48fovC-A' },

    // Rifles
    { name: 'AK-47 | Asiimov', marketHashName: 'AK-47 | Asiimov (Field-Tested)', weapon: 'AK-47', skinType: 'Asiimov', exterior: 'Field-Tested', statTrak: false, float: 0.2567, price: 850000, rarity: 'Covert', categoryKey: 'rifles', image: 'https://community.fastly.steamstatic.com/economy/image/-9a81dlWLwJ2UXnSI5-tiZS7zrRYzEhi5o1Gl5OGpM73iDZP716ildOtMtyEJ_Pvbia_TH3nNRsA4OF9DSFev9n6t2ABQF6p1zCNjZe-i_PLMz5e7OHxdAJbJSzlYOFxfvkYb3Vx28AuMYm0uuYo9-g3gfkr0JvMmD0J46JN08Z' },
    { name: 'AK-47 | Redline', marketHashName: 'AK-47 | Redline (Field-Tested)', weapon: 'AK-47', skinType: 'Redline', exterior: 'Field-Tested', statTrak: true, float: 0.1876, price: 450000, rarity: 'Classified', categoryKey: 'rifles', image: 'https://community.fastly.steamstatic.com/economy/image/-9a81dlWLwJ2UXnSI5-tiZS7zrRYzEhi5o1Gl5OGpM73iDZP716ildOtMtyEJ_Pvbia_TH3nNRsA4OF9DSFev9n6t2ABQF6p1zCNjZe-i_PLMz5e7OHxdAJbJWzlYSEkvvkYb3Vx28FvsRy2LySoNms0VHi-hFqN2z6IYTEelI5ZF-D-Vbtw-_o0MK07JSbz3Z9-n51' },
    { name: 'M4A4 | Howl', marketHashName: 'M4A4 | Howl (Factory New)', weapon: 'M4A4', skinType: 'Howl', exterior: 'Factory New', statTrak: false, float: 0.0456, price: 120000000, rarity: 'Contraband', categoryKey: 'rifles', image: 'https://community.fastly.steamstatic.com/economy/image/-9a81dlWLwJ2UXnSI5-tiZS7zrRYzEhi5o1Gl5OGpM73iDZP716ildOtMtyEJ_Pvbia_TH3nNRsA4OF9DSFev9n6t2ABQF6p1zCNjZe-i_PLMz5e7OHxdAJbJWzxa-hkvbkYb3Vx28F68Yn0-2WoYqt0AWx_kM4amH0d4SScQ4-NF3R_FG_xr3s0JS7uJvMzCM2vHQk4yvUmkfhhBtLO7M' },
    { name: 'M4A1-S | Hyper Beast', marketHashName: 'M4A1-S | Hyper Beast (Minimal Wear)', weapon: 'M4A1-S', skinType: 'Hyper Beast', exterior: 'Minimal Wear', statTrak: false, float: 0.0987, price: 380000, rarity: 'Covert', categoryKey: 'rifles', image: 'https://community.fastly.steamstatic.com/economy/image/-9a81dlWLwJ2UXnSI5-tiZS7zrRYzEhi5o1Gl5OGpM73iDZP716ildOtMtyEJ_Pvbia_TH3nNRsA4OF9DSFev9n6t2ABQF6p1zCNjZe-i_PLMz5e7OHxdAJbJWzxa6hx_LLNr3ux2dY781o27yVoY2h3AXlqkRlZ272LYHDclNqM97W-QW-xOfog5K96JvBzXY17CQj4HfezUDjhRxKb-Jmx' },
    { name: 'AWP | Dragon Lore', marketHashName: 'AWP | Dragon Lore (Factory New)', weapon: 'AWP', skinType: 'Dragon Lore', exterior: 'Factory New', statTrak: false, float: 0.0123, price: 250000000, rarity: 'Covert', categoryKey: 'rifles', image: 'https://community.fastly.steamstatic.com/economy/image/-9a81dlWLwJ2UXnSI5-tiZS7zrRYzEhi5o1Gl5OGpM73iDZP716ildOtMtyEJ_Pvbia_TH3nNRsA4OF9DSFev9n6t2ABQF6p1zCNjZe-i_PLMz5e7OHxdAJbJWzla2hkvblYb3Vx28F68Mn3byXoYmt0AWx_BBtNW6nLNWJZFU_M1vR-VK8k--5hcPiuZ-fyXtl7ildWGJGwiGRlfXD' },
    { name: 'AWP | Asiimov', marketHashName: 'AWP | Asiimov (Field-Tested)', weapon: 'AWP', skinType: 'Asiimov', exterior: 'Field-Tested', statTrak: false, float: 0.3211, price: 650000, rarity: 'Covert', categoryKey: 'rifles', image: 'https://community.fastly.steamstatic.com/economy/image/-9a81dlWLwJ2UXnSI5-tiZS7zrRYzEhi5o1Gl5OGpM73iDZP716ildOtMtyEJ_Pvbia_TH3nNRsA4OF9DSFev9n6t2ABQF6p1zCNjZe-i_PLMz5e7OHxdAJbJSzlI-FkvbkYb3Vx28F6cYn27rEpYqt0QTl-UNrMG-nI4SRJlI3NF_T-FG_xeq905a06Z_NznAxuSQl5yvUmkfihxZMb-Jmx' },
    { name: 'SSG 08 | Blood in the Water', marketHashName: 'SSG 08 | Blood in the Water (Minimal Wear)', weapon: 'SSG 08', skinType: 'Blood in the Water', exterior: 'Minimal Wear', statTrak: false, float: 0.0789, price: 320000, rarity: 'Covert', categoryKey: 'rifles', image: 'https://community.fastly.steamstatic.com/economy/image/-9a81dlWLwJ2UXnSI5-tiZS7zrRYzEhi5o1Gl5OGpM73iDZP716ildOtMtyEJ_Pvbia_TH3nNRsA4OF9DSFev9n6t2ABQF6p1zCNjZe-i_PLMz5e7OHxdAJbJWzxa-hkvb0Yr7Qx2oD7MIhir-XoY2g3gfl-hBtNWCnLtWLMwA5' },

    // Pistols
    { name: 'Desert Eagle | Blaze', marketHashName: 'Desert Eagle | Blaze (Factory New)', weapon: 'Desert Eagle', skinType: 'Blaze', exterior: 'Factory New', statTrak: false, float: 0.0034, price: 1200000, rarity: 'Restricted', categoryKey: 'pistols', image: 'https://community.fastly.steamstatic.com/economy/image/-9a81dlWLwJ2UXnSI5-tiZS7zrRYzEhi5o1Gl5OGpM73iDZP716ildOtMtyEJ_Pvbia_TH3nNRsA4OF9DSFev9n6t2ABQF6p1zCNjZe-i_PLMz5e7OHxdAJbJWzxa-hkvblY-6IlUIJuMEgjbiU8Yqh2wDlqhFvam-lJ4fEdVJqN1nR_Fm7w-bo0ZC1u52a1zI97Q1F72Q' },
    { name: 'USP-S | Kill Confirmed', marketHashName: 'USP-S | Kill Confirmed (Minimal Wear)', weapon: 'USP-S', skinType: 'Kill Confirmed', exterior: 'Minimal Wear', statTrak: true, float: 0.1123, price: 780000, rarity: 'Covert', categoryKey: 'pistols', image: 'https://community.fastly.steamstatic.com/economy/image/-9a81dlWLwJ2UXnSI5-tiZS7zrRYzEhi5o1Gl5OGpM73iDZP716ildOtMtyEJ_Pvbia_TH3nNRsA4OF9DSFev9n6t2ABQF6p1zCNjZe-i_PLMz5e7OHxdAJbJWzxa-hkvb4YeOIw28IuJwg0rmVoYmt0AWx_kRtYm_6ctOScFI_YljX_FO-x-i808O7upnBzndrvXIg5H3VzEfi' },
    { name: 'Glock-18 | Fade', marketHashName: 'Glock-18 | Fade (Factory New)', weapon: 'Glock-18', skinType: 'Fade', exterior: 'Factory New', statTrak: false, float: 0.0067, price: 3500000, rarity: 'Restricted', categoryKey: 'pistols', image: 'https://community.fastly.steamstatic.com/economy/image/-9a81dlWLwJ2UXnSI5-tiZS7zrRYzEhi5o1Gl5OGpM73iDZP716ildOtMtyEJ_Pvbia_TH3nNRsA4OF9DSFev9n6t2ABQF6p1zCNjZe-i_PLMz5e7OHxdAJbJWzxa-hkvb0OL3Qx28F68Ym0LyXoYmt0QS3-kQ9Zm2lJNWLMwQ5Y1uBqFG5yOi710' },

    // SMGs
    { name: 'UMP-45 | Primal Saber', marketHashName: 'UMP-45 | Primal Saber (Factory New)', weapon: 'UMP-45', skinType: 'Primal Saber', exterior: 'Factory New', statTrak: false, float: 0.0345, price: 120000, rarity: 'Classified', categoryKey: 'smgs', image: 'https://community.fastly.steamstatic.com/economy/image/-9a81dlWLwJ2UXnSI5-tiZS7zrRYzEhi5o1Gl5OGpM73iDZP716ildOtMtyEJ_Pvbia_TH3nNRsA4OF9DSFev9n6t2ABQF6p1zCNjZe-i_PLMz5e7OHxdAJbJSzlYWFxvLLMrjuxlRf7v5007-Urd-g0Q' },
    { name: 'MP9 | Hydra', marketHashName: 'MP9 | Hydra (Factory New)', weapon: 'MP9', skinType: 'Hydra', exterior: 'Factory New', statTrak: false, float: 0.0456, price: 85000, rarity: 'Restricted', categoryKey: 'smgs', image: 'https://community.fastly.steamstatic.com/economy/image/-9a81dlWLwJ2UXnSI5-tiZS7zrRYzEhi5o1Gl5OGpM73iDZP716ildOtMtyEJ_Pvbia_TH3nNRsA4OF9DSFev9n6t2ABQF6p1zCNjZe-i_PLMz5e7OHxdAJbJSzlYWFxvLLMrjuxlRf7v5H37-Urd-g0Q' },

    // Heavy
    { name: 'Nova | Hyper Beast', marketHashName: 'Nova | Hyper Beast (Factory New)', weapon: 'Nova', skinType: 'Hyper Beast', exterior: 'Factory New', statTrak: false, float: 0.0234, price: 55000, rarity: 'Classified', categoryKey: 'heavy', image: 'https://community.fastly.steamstatic.com/economy/image/-9a81dlWLwJ2UXnSI5-tiZS7zrRYzEhi5o1Gl5OGpM73iDZP716ildOtMtyEJ_Pvbia_TH3nNRsA4OF9DSFev9n6t2ABQF6p1zCNjZe-i_PLMz5e7OHxdAJbJSzlYqFxfukY7-JxFQAvJwn3OuVpI-t2lHm_0VrZWv6d4OVIQZqMF3R-Vm4x-a61sC7upucynBi6ygh5H3D30vg1E5Kb-Jmx' },
    { name: 'MAG-7 | Bulldozer', marketHashName: 'MAG-7 | Bulldozer (Factory New)', weapon: 'MAG-7', skinType: 'Bulldozer', exterior: 'Factory New', statTrak: false, float: 0.0678, price: 120000, rarity: 'Restricted', categoryKey: 'heavy', image: 'https://community.fastly.steamstatic.com/economy/image/-9a81dlWLwJ2UXnSI5-tiZS7zrRYzEhi5o1Gl5OGpM73iDZP716ildOtMtyEJ_Pvbia_TH3nNRsA4OF9DSFev9n6t2ABQF6p1zCNjZe-i_PLMz5e7OHxdAJbJSzlYWFxvLLMrjuxlRf7v5H2r-Urd-g0Q' },
  ];

  // Helper to map category key to actual category ID
  const getCatId = (key: string) => skinCategories[key]?.id;

  for (const skin of sampleSkins) {
    await prisma.cs2Skin.upsert({
      where: { marketHashName: skin.marketHashName },
      update: {
        price: skin.price,
        categoryId: getCatId(skin.categoryKey),
      },
      create: {
        name: skin.name,
        marketHashName: skin.marketHashName,
        weapon: skin.weapon,
        skinType: skin.skinType,
        exterior: skin.exterior,
        statTrak: skin.statTrak,
        float: skin.float,
        price: skin.price,
        rarity: skin.rarity || 'Mil-Spec',
        image: skin.image || '',
        categoryId: getCatId(skin.categoryKey),
        isAvailable: true,
      },
    });
  }
  console.log(`✅ ${sampleSkins.length} CS2 skins created`);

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
    update: { categoryId: topupCategory.id },
    create: {
      slugVi: 'nap-rp-lien-minh',
      slugEn: 'lol-rp-topup',
      nameVi: 'Nạp RP Liên Minh',
      nameEn: 'League of Legends RP',
      gameCode: 'LIENMINH',
      categoryId: topupCategory.id,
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
      inputType: 'UID_ONLY',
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
      categoryId: topupCategory.id,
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
      categoryId: topupCategory.id,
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
      categoryId: topupCategory.id,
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
      categoryId: topupCategory.id,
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
      categoryId: topupCategory.id,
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
      categoryId: topupCategory.id,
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
      categoryId: topupCategory.id,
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
      categoryId: topupCategory.id,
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
      categoryId: socialCategory.id,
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
      categoryId: boostingCategory.id,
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
      categoryId: socialCategory.id,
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
      categoryId: socialCategory.id,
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
      categoryId: boostingCategory.id,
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
      categoryId: topupCategory.id,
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
        pricingOptions: service.pricingOptions,
        image: service.image,
        categoryId: service.categoryId,
      },
      create: {
        slugVi: service.slugVi,
        slugEn: service.slugEn,
        nameVi: service.nameVi,
        nameEn: service.nameEn,
        gameCode: service.gameCode,
        image: service.image,
        categoryId: service.categoryId,
        inputType: (service.inputType || 'UID_ONLY') as any,
        pricingOptions: service.pricingOptions,
        instructionsVi: service.instructionsVi,
        instructionsEn: service.instructionsEn,
        isActive: true,
        sortOrder: service.sortOrder,
      }
    });
  }

  console.log('✅ Game topup services created');

  // ─── Web/App Development Services (3 core services × 3 tiers) ───
  const webDevServices = [
    {
      slugVi: 'dich-vu-lam-website',
      slugEn: 'website-development-service',
      nameVi: '🌐 Làm Website Trọn Gói',
      nameEn: '🌐 Website Development',
      gameCode: 'WEB_DEV',
      image: '/images/web-dev.png',
      inputType: 'OTHER',
      categoryId: webCategories['web-dev-service']?.id,
      pricingOptions: [
        {
          id: 'web-basic', name: '⭐ Basic', nameVi: '⭐ Gói Cơ Bản',
          price: 3000000, priceUsd: 99,
          features: [
            'Landing page hoặc website 1-3 trang',
            'Responsive (PC + Mobile)',
            'Contact form',
            'SEO cơ bản',
            'Hosting hướng dẫn miễn phí',
            'Bàn giao trong 3-5 ngày',
          ],
          featuresEn: [
            'Landing page or 1-3 page website',
            'Responsive (PC + Mobile)',
            'Contact form',
            'Basic SEO',
            'Free hosting guidance',
            'Delivery in 3-5 days',
          ],
        },
        {
          id: 'web-standard', name: '🔥 Standard', nameVi: '🔥 Gói Tiêu Chuẩn',
          price: 10000000, priceUsd: 399,
          features: [
            'Website 5-10 trang đầy đủ',
            'CMS quản lý nội dung (WordPress/Next.js)',
            'Blog / Tin tức',
            'SEO tối ưu + Google Analytics',
            'Email doanh nghiệp setup',
            'Responsive + Dark mode',
            'Bàn giao trong 7-14 ngày',
            'Hỗ trợ kỹ thuật 30 ngày',
          ],
          featuresEn: [
            'Full 5-10 page website',
            'CMS (WordPress/Next.js)',
            'Blog / News section',
            'SEO optimized + Google Analytics',
            'Business email setup',
            'Responsive + Dark mode',
            'Delivery in 7-14 days',
            '30-day technical support',
          ],
        },
        {
          id: 'web-premium', name: '💎 Premium', nameVi: '💎 Gói Thượng Hạng',
          price: 30000000, priceUsd: 999,
          features: [
            'Website/eCommerce không giới hạn trang',
            'Full-stack custom (React/Next.js + API)',
            'Thanh toán online (Stripe/PayOS/PayPal)',
            'Admin dashboard quản lý',
            'Multi-language (Đa ngôn ngữ)',
            'Tốc độ tải < 2 giây',
            'SSL + Security audit',
            'Bàn giao trong 14-30 ngày',
            'Hỗ trợ kỹ thuật 90 ngày',
            'Source code 100% thuộc về bạn',
          ],
          featuresEn: [
            'Unlimited pages Website/eCommerce',
            'Full-stack custom (React/Next.js + API)',
            'Online payment (Stripe/PayOS/PayPal)',
            'Admin dashboard',
            'Multi-language support',
            'Load time < 2 seconds',
            'SSL + Security audit',
            'Delivery in 14-30 days',
            '90-day technical support',
            '100% source code ownership',
          ],
        },
      ],
      instructionsVi: 'Vui lòng mô tả yêu cầu của bạn:\n1. Loại website (giới thiệu, bán hàng, blog, web app...)\n2. Số trang dự kiến\n3. Tính năng đặc biệt cần có\n4. Website tham khảo (nếu có)\n5. Deadline mong muốn\n6. Bạn đã có domain + hosting chưa?\n\n📞 Chúng tôi sẽ liên hệ tư vấn MIỄN PHÍ trong vòng 2 giờ.',
      instructionsEn: 'Please describe your requirements:\n1. Website type (business, eCommerce, blog, web app...)\n2. Estimated number of pages\n3. Special features needed\n4. Reference websites (if any)\n5. Desired deadline\n6. Do you have domain + hosting?\n\n📞 We will contact you for FREE consultation within 2 hours.',
      sortOrder: 20,
    },
    {
      slugVi: 'fix-code-ai-service',
      slugEn: 'ai-code-fix-service',
      nameVi: '🤖 Fix Code & AI Optimization',
      nameEn: '🤖 AI Code Fix & Debug',
      gameCode: 'CODE_FIX',
      image: '/images/code-fix.png',
      inputType: 'OTHER',
      categoryId: webCategories['ai-code-fix']?.id,
      pricingOptions: [
        {
          id: 'fix-basic', name: '⭐ Basic Fix', nameVi: '⭐ Sửa Lỗi Cơ Bản',
          price: 500000, priceUsd: 19,
          features: [
            'Fix 1-3 bugs đơn giản',
            'Debug lỗi hiển thị / CSS',
            'Fix responsive issues',
            'Thời gian xử lý: 1-2 ngày',
            'Hỗ trợ: HTML/CSS/JS/React/Next.js',
          ],
          featuresEn: [
            'Fix 1-3 simple bugs',
            'Debug display / CSS issues',
            'Fix responsive issues',
            'Processing: 1-2 days',
            'Support: HTML/CSS/JS/React/Next.js',
          ],
        },
        {
          id: 'fix-standard', name: '🔥 Standard Fix', nameVi: '🔥 Sửa Lỗi Nâng Cao',
          price: 2000000, priceUsd: 79,
          features: [
            'Fix bugs phức tạp (logic, API, database)',
            'Code review & optimization',
            'Performance improvement',
            'Refactor code structure',
            'Thời gian xử lý: 2-5 ngày',
            'Hỗ trợ: Full-stack (FE + BE)',
          ],
          featuresEn: [
            'Fix complex bugs (logic, API, database)',
            'Code review & optimization',
            'Performance improvement',
            'Refactor code structure',
            'Processing: 2-5 days',
            'Support: Full-stack (FE + BE)',
          ],
        },
        {
          id: 'fix-premium', name: '💎 Premium Fix', nameVi: '💎 Sửa Lỗi & Nâng Cấp Toàn Diện',
          price: 5000000, priceUsd: 199,
          features: [
            'Fix bugs không giới hạn số lượng',
            'AI-powered code analysis',
            'Security vulnerability fix',
            'Database optimization',
            'CI/CD setup',
            'Deployment & DevOps support',
            'Thời gian xử lý: 3-7 ngày',
            'Hỗ trợ kỹ thuật 14 ngày sau fix',
          ],
          featuresEn: [
            'Unlimited bug fixes',
            'AI-powered code analysis',
            'Security vulnerability fix',
            'Database optimization',
            'CI/CD setup',
            'Deployment & DevOps support',
            'Processing: 3-7 days',
            '14-day post-fix support',
          ],
        },
      ],
      instructionsVi: 'Mô tả vấn đề cần fix:\n1. URL repo hoặc gửi source code (qua Google Drive/GitHub)\n2. Mô tả lỗi chi tiết (screenshot, error log)\n3. Ngôn ngữ / framework đang dùng\n4. Deadline cần hoàn thành\n\n⚡ Chúng tôi sẽ đánh giá và báo giá chính xác trong vòng 1 giờ.',
      instructionsEn: 'Describe the issue:\n1. Repo URL or send source code (via Google Drive/GitHub)\n2. Detailed bug description (screenshots, error logs)\n3. Language / framework being used\n4. Completion deadline\n\n⚡ We will assess and provide accurate quote within 1 hour.',
      sortOrder: 21,
    },
    {
      slugVi: 'lam-app-mobile-ios-android',
      slugEn: 'mobile-app-ios-android',
      nameVi: '📱 Làm App Mobile (iOS & Android)',
      nameEn: '📱 Mobile App (iOS & Android)',
      gameCode: 'MOBILE_APP',
      image: '/images/mobile-app.png',
      inputType: 'OTHER',
      categoryId: webCategories['mobile-app-dev']?.id,
      pricingOptions: [
        {
          id: 'app-basic', name: '⭐ Basic App', nameVi: '⭐ App Cơ Bản',
          price: 15000000, priceUsd: 599,
          features: [
            'App 3-5 màn hình cơ bản',
            'React Native (iOS + Android cùng lúc)',
            'UI/UX design đi kèm',
            'API kết nối backend',
            'Push notifications',
            'Đưa lên App Store + Google Play',
            'Bàn giao trong 14-21 ngày',
          ],
          featuresEn: [
            'Basic 3-5 screen app',
            'React Native (iOS + Android at once)',
            'UI/UX design included',
            'API backend integration',
            'Push notifications',
            'Published on App Store + Google Play',
            'Delivery in 14-21 days',
          ],
        },
        {
          id: 'app-standard', name: '🔥 Standard App', nameVi: '🔥 App Tiêu Chuẩn',
          price: 35000000, priceUsd: 1499,
          features: [
            'App 8-15 màn hình',
            'React Native hoặc Flutter',
            'Login (Google, Facebook, Apple)',
            'Payment integration',
            'Real-time chat / notifications',
            'Admin panel quản lý',
            'Đưa lên App Store + Google Play',
            'Bàn giao trong 30-45 ngày',
            'Hỗ trợ kỹ thuật 60 ngày',
          ],
          featuresEn: [
            '8-15 screen app',
            'React Native or Flutter',
            'Login (Google, Facebook, Apple)',
            'Payment integration',
            'Real-time chat / notifications',
            'Admin management panel',
            'Published on App Store + Google Play',
            'Delivery in 30-45 days',
            '60-day technical support',
          ],
        },
        {
          id: 'app-premium', name: '💎 Premium App', nameVi: '💎 App Thượng Hạng',
          price: 80000000, priceUsd: 3499,
          features: [
            'App không giới hạn tính năng',
            'Native hoặc Cross-platform',
            'Backend + API + Database riêng',
            'Offline mode support',
            'Analytics & crash reporting',
            'In-app purchase / Subscription',
            'Multi-language',
            'Đưa lên App Store + Google Play',
            'Bàn giao trong 45-90 ngày',
            'Hỗ trợ kỹ thuật 6 tháng',
            'Source code 100% thuộc về bạn',
          ],
          featuresEn: [
            'Unlimited feature app',
            'Native or Cross-platform',
            'Backend + API + Database included',
            'Offline mode support',
            'Analytics & crash reporting',
            'In-app purchase / Subscription',
            'Multi-language',
            'Published on App Store + Google Play',
            'Delivery in 45-90 days',
            '6-month technical support',
            '100% source code ownership',
          ],
        },
      ],
      instructionsVi: 'Mô tả app bạn muốn làm:\n1. Mục đích app (bán hàng, social, game, booking...)\n2. Đối tượng người dùng\n3. Danh sách tính năng chính\n4. Có cần backend/API không?\n5. App tham khảo (nếu có)\n6. Deadline / timeline mong muốn\n7. Cần đưa lên App Store, Google Play hay cả hai?\n\n📞 Chúng tôi sẽ gửi proposal chi tiết trong 24 giờ.',
      instructionsEn: 'Describe the app you want:\n1. App purpose (eCommerce, social, game, booking...)\n2. Target users\n3. Key feature list\n4. Need backend/API?\n5. Reference apps (if any)\n6. Desired timeline / deadline\n7. App Store, Google Play, or both?\n\n📞 We will send a detailed proposal within 24 hours.',
      sortOrder: 22,
    },
  ];

  for (const service of webDevServices) {
    await prisma.gameTopupService.upsert({
      where: { slugEn: service.slugEn },
      update: {
        pricingOptions: service.pricingOptions,
        image: service.image,
        categoryId: service.categoryId,
      },
      create: {
        slugVi: service.slugVi,
        slugEn: service.slugEn,
        nameVi: service.nameVi,
        nameEn: service.nameEn,
        gameCode: service.gameCode,
        image: service.image,
        categoryId: service.categoryId,
        inputType: (service.inputType || 'OTHER') as any,
        pricingOptions: service.pricingOptions,
        instructionsVi: service.instructionsVi,
        instructionsEn: service.instructionsEn,
        isActive: true,
        sortOrder: service.sortOrder,
      }
    });
  }

  console.log('✅ Web/App development services created');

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
        categoryId: skinsCategory.id,
      },
    });
  } else {
    // Update existing skin to link category
    await prisma.cs2Skin.update({
      where: { id: existingSkin.id },
      data: { categoryId: skinsCategory.id },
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

  // Create sample Blog Posts — SEO-Optimized with full content
  // Post 1: Hướng dẫn mua tài khoản game
  await prisma.blogPost.upsert({
    where: { slugEn: 'how-to-buy-game-account' },
    update: {},
    create: {
      titleVi: 'Hướng dẫn mua tài khoản game trên DailyAcc247 từ A-Z',
      titleEn: 'Complete Guide to Buying Game Accounts on DailyAcc247',
      slugVi: 'huong-dan-mua-tai-khoan-game',
      slugEn: 'how-to-buy-game-account',
      categoryId: guidesCategory.id,
      authorId: admin.id,
      metaTitleVi: 'Hướng dẫn mua tài khoản game | DailyAcc247 - Uy tín #1',
      metaTitleEn: 'How to Buy Game Accounts | DailyAcc247 - Trusted #1',
      metaDescVi: 'Hướng dẫn chi tiết cách mua tài khoản game Steam, LOL, Valorant trên DailyAcc247. Bảo hành trọn đời, giao hàng tự động.',
      metaDescEn: 'Step-by-step guide to buying Steam, LOL, Valorant game accounts on DailyAcc247. Lifetime warranty, instant delivery.',
      excerptVi: 'Hướng dẫn chi tiết từng bước cách tìm kiếm, chọn mua và nhận tài khoản game trên DailyAcc247 với bảo hành trọn đời.',
      excerptEn: 'A complete step-by-step guide on how to search, purchase, and receive game accounts on DailyAcc247 with lifetime warranty.',
      contentVi: `<h2>Giới thiệu</h2>
<p>DailyAcc247 là nền tảng mua bán tài khoản game uy tín hàng đầu Việt Nam. Với hệ thống giao hàng tự động và bảo hành trọn đời, bạn có thể yên tâm mua sắm.</p>

<h2>Bước 1: Đăng ký tài khoản</h2>
<p>Truy cập <strong>DailyAcc247.com</strong> và nhấn nút <strong>"Đăng ký"</strong> ở góc trên bên phải. Điền email, mật khẩu và xác nhận tài khoản qua email.</p>
<ul>
<li>Sử dụng email thật để nhận thông tin đơn hàng</li>
<li>Mật khẩu tối thiểu 8 ký tự</li>
</ul>

<h2>Bước 2: Nạp tiền vào ví</h2>
<p>Vào mục <strong>"Ví tiền"</strong> trên thanh menu, chọn số tiền muốn nạp và thanh toán qua:</p>
<ul>
<li><strong>Banking</strong> - Chuyển khoản ngân hàng (tự động xác nhận)</li>
<li><strong>MoMo</strong> - Ví điện tử MoMo</li>
<li><strong>ZaloPay</strong> - Ví ZaloPay</li>
</ul>
<blockquote><p>💡 <strong>Mẹo:</strong> Nạp qua banking sẽ được xác nhận tự động trong vòng 1-5 phút.</p></blockquote>

<h2>Bước 3: Tìm và chọn tài khoản</h2>
<p>Vào mục <strong>"Tài khoản"</strong> trên menu chính. Sử dụng bộ lọc để tìm kiếm theo:</p>
<ul>
<li><strong>Loại game:</strong> Steam, LOL, Valorant, PUBG...</li>
<li><strong>Giá tiền:</strong> Từ thấp đến cao</li>
<li><strong>Rank/Level:</strong> Tùy theo game</li>
</ul>
<p>Nhấn vào sản phẩm để xem chi tiết thông tin tài khoản như rank, level, số tướng, skin...</p>

<h2>Bước 4: Mua và nhận tài khoản</h2>
<p>Nhấn nút <strong>"Mua ngay"</strong> và xác nhận đơn hàng. Hệ thống sẽ:</p>
<ol>
<li>Trừ tiền từ ví của bạn</li>
<li>Giao thông tin tài khoản game <strong>tự động</strong> trong vòng vài giây</li>
<li>Gửi email xác nhận đơn hàng</li>
</ol>
<p>Bạn có thể xem lại thông tin tài khoản đã mua trong mục <strong>"Đơn hàng của tôi"</strong>.</p>

<h2>Bảo hành và hỗ trợ</h2>
<p>Tất cả tài khoản đều được <strong>bảo hành trọn đời</strong>. Nếu gặp vấn đề, liên hệ hỗ trợ qua:</p>
<ul>
<li><strong>Live Chat:</strong> Góc dưới bên phải website</li>
<li><strong>Facebook:</strong> DailyAcc247 Fanpage</li>
</ul>`,
      contentEn: `<h2>Introduction</h2>
<p>DailyAcc247 is Vietnam's leading trusted game account marketplace. With automatic delivery and lifetime warranty, you can shop with confidence.</p>

<h2>Step 1: Register an Account</h2>
<p>Visit <strong>DailyAcc247.com</strong> and click <strong>"Register"</strong> in the top right corner. Fill in your email, password and verify your account via email.</p>

<h2>Step 2: Top Up Your Wallet</h2>
<p>Go to <strong>"Wallet"</strong> in the menu, select the amount and pay via Banking, MoMo, or ZaloPay.</p>

<h2>Step 3: Find and Select an Account</h2>
<p>Browse the <strong>"Accounts"</strong> section. Use filters to search by game type, price range, and rank/level.</p>

<h2>Step 4: Purchase and Receive</h2>
<p>Click <strong>"Buy Now"</strong> and confirm. The system will automatically deliver account details within seconds.</p>

<h2>Warranty and Support</h2>
<p>All accounts come with <strong>lifetime warranty</strong>. Contact support via Live Chat or Facebook.</p>`,
      status: 'PUBLISHED',
      publishedAt: new Date(Date.now() - 86400000 * 5),
      thumbnail: '/images/product-placeholder.png',
    }
  });

  // Post 2: Hướng dẫn nạp tiền ví
  await prisma.blogPost.upsert({
    where: { slugEn: 'how-to-topup-wallet' },
    update: {},
    create: {
      titleVi: 'Hướng dẫn nạp tiền vào ví DailyAcc247 - Nhanh, an toàn',
      titleEn: 'How to Top Up Your DailyAcc247 Wallet - Fast & Secure',
      slugVi: 'huong-dan-nap-tien-vi',
      slugEn: 'how-to-topup-wallet',
      categoryId: guidesCategory.id,
      authorId: admin.id,
      metaTitleVi: 'Hướng dẫn nạp tiền ví DailyAcc247 | Banking, MoMo, ZaloPay',
      metaTitleEn: 'How to Top Up DailyAcc247 Wallet | Banking, MoMo, ZaloPay',
      metaDescVi: 'Cách nạp tiền vào ví DailyAcc247 qua chuyển khoản ngân hàng, MoMo, ZaloPay. Xác nhận tự động, an toàn 100%.',
      metaDescEn: 'How to deposit money into DailyAcc247 wallet via bank transfer, MoMo, ZaloPay. Auto-confirmed, 100% secure.',
      excerptVi: 'Hướng dẫn 3 cách nạp tiền vào ví DailyAcc247: chuyển khoản ngân hàng (tự động), MoMo và ZaloPay.',
      excerptEn: '3 methods to top up your DailyAcc247 wallet: bank transfer (auto), MoMo and ZaloPay.',
      contentVi: `<h2>Tại sao cần nạp tiền vào ví?</h2>
<p>Ví DailyAcc247 giúp bạn thanh toán nhanh chóng cho mọi dịch vụ: mua tài khoản game, nạp game, mua skin CS2... mà không cần nhập thông tin thanh toán mỗi lần.</p>

<h2>Cách 1: Nạp qua chuyển khoản ngân hàng (Khuyên dùng)</h2>
<p>Đây là cách <strong>nhanh nhất và phổ biến nhất</strong>:</p>
<ol>
<li>Đăng nhập vào tài khoản DailyAcc247</li>
<li>Nhấn vào biểu tượng <strong>Ví tiền</strong> trên thanh menu</li>
<li>Chọn <strong>"Nạp tiền"</strong></li>
<li>Nhập số tiền muốn nạp (tối thiểu 10.000đ)</li>
<li>Chọn phương thức <strong>"Banking"</strong></li>
<li>Quét mã QR hoặc chuyển khoản đến tài khoản hiển thị</li>
<li>Tiền sẽ được cộng <strong>tự động trong 1-3 phút</strong></li>
</ol>
<blockquote><p>⚠️ <strong>Lưu ý quan trọng:</strong> Không thay đổi nội dung chuyển khoản! Hệ thống sử dụng mã giao dịch để xác nhận tự động.</p></blockquote>

<h2>Cách 2: Nạp qua MoMo</h2>
<ol>
<li>Chọn phương thức <strong>"MoMo"</strong></li>
<li>Quét mã QR bằng app MoMo</li>
<li>Xác nhận thanh toán trên app</li>
<li>Tiền được cộng ngay lập tức</li>
</ol>

<h2>Cách 3: Nạp qua ZaloPay</h2>
<ol>
<li>Chọn phương thức <strong>"ZaloPay"</strong></li>
<li>Mở app ZaloPay và quét mã</li>
<li>Xác nhận thanh toán</li>
<li>Hoàn tất trong vài giây</li>
</ol>

<h2>Kiểm tra số dư</h2>
<p>Số dư ví luôn hiển thị ở <strong>góc trên bên phải</strong> website. Bạn cũng có thể vào <strong>Ví tiền → Lịch sử giao dịch</strong> để xem chi tiết.</p>

<h2>Câu hỏi thường gặp</h2>
<h3>Nạp tiền có mất phí không?</h3>
<p>Không! DailyAcc247 <strong>không thu phí nạp tiền</strong>.</p>

<h3>Nạp tối thiểu bao nhiêu?</h3>
<p>Tối thiểu <strong>10.000đ</strong> cho mọi phương thức.</p>

<h3>Tiền nạp sai thì sao?</h3>
<p>Liên hệ Live Chat ngay, đội ngũ hỗ trợ sẽ xử lý trong vòng 15 phút.</p>`,
      contentEn: `<h2>Why Top Up Your Wallet?</h2>
<p>The DailyAcc247 wallet lets you pay instantly for all services without entering payment info each time.</p>

<h2>Method 1: Bank Transfer (Recommended)</h2>
<ol>
<li>Login to your DailyAcc247 account</li>
<li>Click the Wallet icon in the menu</li>
<li>Select "Top Up"</li>
<li>Enter the amount (minimum 10,000 VND)</li>
<li>Choose "Banking" and scan the QR code</li>
<li>Money is added automatically in 1-3 minutes</li>
</ol>

<h2>Method 2: MoMo</h2>
<p>Select MoMo, scan QR in the app, confirm — money added instantly.</p>

<h2>Method 3: ZaloPay</h2>
<p>Select ZaloPay, scan QR, confirm — done in seconds.</p>

<h2>FAQ</h2>
<p><strong>Any fees?</strong> No! Deposits are free.<br><strong>Minimum?</strong> 10,000 VND.</p>`,
      status: 'PUBLISHED',
      publishedAt: new Date(Date.now() - 86400000 * 3),
      thumbnail: '/images/product-placeholder.png',
    }
  });

  // Post 3: Hướng dẫn mua skin CS2
  await prisma.blogPost.upsert({
    where: { slugEn: 'how-to-buy-cs2-skins' },
    update: {},
    create: {
      titleVi: 'Hướng dẫn mua skin CS2 (Counter-Strike 2) trên DailyAcc247',
      titleEn: 'How to Buy CS2 Skins on DailyAcc247',
      slugVi: 'huong-dan-mua-skin-cs2',
      slugEn: 'how-to-buy-cs2-skins',
      categoryId: guidesCategory.id,
      authorId: admin.id,
      metaTitleVi: 'Mua skin CS2 giá rẻ uy tín | DailyAcc247',
      metaTitleEn: 'Buy CS2 Skins at Best Prices | DailyAcc247',
      metaDescVi: 'Hướng dẫn mua skin CS2 trên DailyAcc247: AK-47, AWP, Knife, Gloves. Giá rẻ hơn Steam Market, giao dịch an toàn qua Trade Offer.',
      metaDescEn: 'Guide to buying CS2 skins on DailyAcc247: AK-47, AWP, Knives, Gloves. Cheaper than Steam Market, safe trade offers.',
      excerptVi: 'Cách mua skin CS2 như AK-47 Asiimov, AWP Dragon Lore trên DailyAcc247 với giá rẻ hơn Steam Market.',
      excerptEn: 'How to purchase CS2 skins like AK-47 Asiimov, AWP Dragon Lore on DailyAcc247 at prices lower than Steam Market.',
      contentVi: `<h2>Tại sao mua skin CS2 tại DailyAcc247?</h2>
<ul>
<li>💰 <strong>Giá rẻ hơn</strong> Steam Market 10-30%</li>
<li>🔒 <strong>Giao dịch an toàn</strong> qua Steam Trade Offer</li>
<li>⚡ <strong>Xử lý nhanh</strong> trong vòng 15-60 phút</li>
<li>💳 <strong>Thanh toán linh hoạt:</strong> Banking, MoMo, ZaloPay</li>
</ul>

<h2>Bước 1: Duyệt và chọn skin</h2>
<p>Vào mục <strong>"CS2 Skins"</strong> trên menu chính. Bạn có thể lọc skin theo:</p>
<ul>
<li>Loại vũ khí: Dao, Găng tay, Súng trường, Súng ngắn</li>
<li>Giá tiền: Từ thấp đến cao</li>
<li>Rarity: Consumer → Covert → Contraband</li>
<li>Tình trạng: Factory New, Minimal Wear, Field-Tested...</li>
</ul>

<h2>Bước 2: Lấy Steam Trade Link</h2>
<p>Đây là bước <strong>quan trọng nhất</strong>. Bạn cần lấy Trade Link từ Steam:</p>
<ol>
<li>Mở <strong>Steam</strong> → Inventory</li>
<li>Nhấn <strong>"Trade Offers"</strong></li>
<li>Nhấn <strong>"Who can send me offers?"</strong></li>
<li>Sao chép <strong>Trade Link</strong> ở cuối trang</li>
</ol>
<blockquote><p>💡 Trade Link có dạng: <code>https://steamcommunity.com/tradeoffer/new/?partner=XXXXX&token=YYYYY</code></p></blockquote>

<h2>Bước 3: Đặt mua và thanh toán</h2>
<ol>
<li>Nhấn <strong>"Mua skin"</strong> trên trang chi tiết</li>
<li>Dán <strong>Steam Trade Link</strong> của bạn</li>
<li>Xác nhận thanh toán từ ví DailyAcc247</li>
<li>Đợi admin gửi <strong>Trade Offer</strong> trên Steam</li>
</ol>

<h2>Bước 4: Nhận skin</h2>
<ol>
<li>Mở <strong>Steam</strong> trên máy tính hoặc app</li>
<li>Chấp nhận <strong>Trade Offer</strong> từ DailyAcc247</li>
<li>Skin sẽ xuất hiện trong inventory của bạn!</li>
</ol>

<h2>Lưu ý quan trọng</h2>
<ul>
<li>Trade Link phải chính xác, nếu sai admin không thể gửi offer</li>
<li>Không có skin bị VAC ban hay trade locked</li>
<li>Thời gian xử lý: 15-60 phút trong giờ hành chính</li>
</ul>`,
      contentEn: `<h2>Why Buy CS2 Skins at DailyAcc247?</h2>
<ul>
<li>10-30% cheaper than Steam Market</li>
<li>Safe transactions via Steam Trade Offer</li>
<li>Processing within 15-60 minutes</li>
</ul>

<h2>Step 1: Browse and Select Skins</h2>
<p>Go to "CS2 Skins" in the menu. Filter by weapon type, price, rarity, and condition.</p>

<h2>Step 2: Get Your Steam Trade Link</h2>
<p>Open Steam → Inventory → Trade Offers → "Who can send me offers?" → Copy Trade Link.</p>

<h2>Step 3: Purchase and Pay</h2>
<p>Click "Buy Skin", paste your Trade Link, confirm payment from your DailyAcc247 wallet.</p>

<h2>Step 4: Receive Your Skin</h2>
<p>Accept the Trade Offer in Steam. The skin will appear in your inventory!</p>`,
      status: 'PUBLISHED',
      publishedAt: new Date(Date.now() - 86400000 * 2),
      thumbnail: '/images/product-placeholder.png',
    }
  });

  // Post 4: Hướng dẫn nạp game qua DailyAcc247
  await prisma.blogPost.upsert({
    where: { slugEn: 'how-to-topup-games' },
    update: {},
    create: {
      titleVi: 'Hướng dẫn nạp game Genshin, Valorant, PUBG qua DailyAcc247',
      titleEn: 'How to Top Up Genshin, Valorant, PUBG via DailyAcc247',
      slugVi: 'huong-dan-nap-game',
      slugEn: 'how-to-topup-games',
      categoryId: guidesCategory.id,
      authorId: admin.id,
      metaTitleVi: 'Nạp game Genshin, Valorant, PUBG | Giá rẻ, nạp nhanh',
      metaTitleEn: 'Top Up Genshin, Valorant, PUBG | Best Prices, Fast',
      metaDescVi: 'Dịch vụ nạp game uy tín: Genshin Impact, Valorant, PUBG Mobile, LOL, Steam Wallet. Giá rẻ, xử lý 5-30 phút.',
      metaDescEn: 'Trusted game top-up: Genshin Impact, Valorant, PUBG Mobile, LOL, Steam Wallet. Best prices, 5-30 min processing.',
      excerptVi: 'Hướng dẫn sử dụng dịch vụ nạp game trên DailyAcc247 cho Genshin, Valorant, PUBG Mobile và nhiều game khác.',
      excerptEn: 'Guide to using DailyAcc247 game top-up services for Genshin, Valorant, PUBG Mobile and more.',
      contentVi: `<h2>Dịch vụ nạp game tại DailyAcc247</h2>
<p>DailyAcc247 cung cấp dịch vụ nạp game cho hơn <strong>15 game phổ biến</strong> với giá rẻ nhất thị trường:</p>
<ul>
<li>🎮 <strong>Genshin Impact</strong> - Nạp Genesis Crystals</li>
<li>🔫 <strong>Valorant</strong> - Nạp Valorant Points</li>
<li>🎯 <strong>PUBG Mobile</strong> - Nạp UC</li>
<li>⚔️ <strong>Liên Minh Huyền Thoại</strong> - Nạp RP</li>
<li>🎮 <strong>Steam Wallet</strong> - Mã nạp Steam</li>
<li>🌟 <strong>Honkai: Star Rail</strong> - Nạp Oneiric Shards</li>
<li>⚽ <strong>FC Mobile</strong> - Nạp FC Points</li>
</ul>

<h2>Cách nạp game (3 bước đơn giản)</h2>

<h3>Bước 1: Chọn game cần nạp</h3>
<p>Vào <strong>"Dịch Vụ" → "Nạp Game"</strong> trên menu. Chọn game bạn muốn nạp.</p>

<h3>Bước 2: Chọn mệnh giá và nhập thông tin</h3>
<ul>
<li>Chọn mệnh giá nạp (ví dụ: 60 Genesis Crystals - 25.000đ)</li>
<li>Nhập thông tin game theo yêu cầu:
<ul>
<li><strong>Genshin/PUBG:</strong> Nhập UID + Server</li>
<li><strong>Valorant/LOL:</strong> Nhập Riot ID</li>
<li><strong>Steam:</strong> Mã code gửi tự động</li>
</ul></li>
</ul>

<h3>Bước 3: Thanh toán và chờ xử lý</h3>
<ol>
<li>Xác nhận đơn hàng</li>
<li>Thanh toán từ ví DailyAcc247</li>
<li>Đợi xử lý <strong>5-30 phút</strong> trong giờ hành chính</li>
<li>Nhận thông báo khi hoàn tất</li>
</ol>
<blockquote><p>💡 <strong>Mẹo:</strong> Nạp Steam Wallet sẽ nhận mã code tự động ngay sau khi thanh toán!</p></blockquote>

<h2>Bảng giá tham khảo</h2>
<p>Giá có thể thay đổi, vui lòng kiểm tra trên website để có giá mới nhất.</p>

<h2>Theo dõi đơn nạp game</h2>
<p>Vào <strong>"Dịch Vụ" → "Đơn Dịch Vụ"</strong> để xem trạng thái đơn nạp game. Trạng thái gồm:</p>
<ul>
<li><strong>Đang xử lý:</strong> Admin đang nạp cho bạn</li>
<li><strong>Hoàn thành:</strong> Đã nạp thành công</li>
<li><strong>Thất bại:</strong> Có lỗi, tiền sẽ hoàn lại ví</li>
</ul>`,
      contentEn: `<h2>Game Top-Up Services</h2>
<p>DailyAcc247 provides top-up services for 15+ popular games at the best market prices.</p>

<h2>How to Top Up (3 Simple Steps)</h2>
<h3>Step 1: Select the Game</h3>
<p>Go to "Services" → "Game Top-up" and select your game.</p>
<h3>Step 2: Choose Amount & Enter Info</h3>
<p>Select denomination and enter game info (UID, Riot ID, etc.).</p>
<h3>Step 3: Pay and Wait</h3>
<p>Confirm payment from wallet. Processing takes 5-30 minutes.</p>`,
      status: 'PUBLISHED',
      publishedAt: new Date(Date.now() - 86400000),
      thumbnail: '/images/product-placeholder.png',
    }
  });

  // Post 5: Tin tức - Giới thiệu DailyAcc247
  await prisma.blogPost.upsert({
    where: { slugEn: 'welcome-to-dailyacc247' },
    update: {},
    create: {
      titleVi: 'DailyAcc247 - Nền tảng mua bán tài khoản game và dịch vụ game uy tín',
      titleEn: 'DailyAcc247 - Trusted Game Account & Service Marketplace',
      slugVi: 'gioi-thieu-dailyacc247',
      slugEn: 'welcome-to-dailyacc247',
      categoryId: newsCategory.id,
      authorId: admin.id,
      metaTitleVi: 'DailyAcc247 - Mua bán tài khoản game uy tín, nạp game giá rẻ',
      metaTitleEn: 'DailyAcc247 - Trusted Game Accounts, Cheap Top-up',
      metaDescVi: 'DailyAcc247 cung cấp tài khoản game, nạp game, skin CS2 uy tín. Bảo hành trọn đời, giao hàng tự động, thanh toán đa dạng.',
      metaDescEn: 'DailyAcc247 offers game accounts, top-up, CS2 skins. Lifetime warranty, instant delivery, multiple payment methods.',
      excerptVi: 'Giới thiệu về DailyAcc247 - Nền tảng hàng đầu Việt Nam về mua bán tài khoản game, nạp game và CS2 skins.',
      excerptEn: 'Introduction to DailyAcc247 - Vietnam\'s leading platform for game accounts, top-up services and CS2 skins.',
      contentVi: `<h2>Chào mừng đến với DailyAcc247!</h2>
<p><strong>DailyAcc247</strong> là nền tảng hàng đầu Việt Nam về mua bán tài khoản game, dịch vụ nạp game và giao dịch skin CS2.</p>

<h2>Tại sao chọn DailyAcc247?</h2>
<ul>
<li>✅ <strong>Uy tín hàng đầu:</strong> Hoạt động từ năm 2024, phục vụ hàng nghìn khách hàng</li>
<li>✅ <strong>Giao hàng tự động:</strong> Nhận tài khoản ngay sau khi thanh toán</li>
<li>✅ <strong>Bảo hành trọn đời:</strong> Mọi sản phẩm đều được bảo hành</li>
<li>✅ <strong>Giá cạnh tranh:</strong> Cam kết giá tốt nhất thị trường</li>
<li>✅ <strong>Hỗ trợ 24/7:</strong> Live chat, Facebook, Zalo</li>
</ul>

<h2>Dịch vụ chính</h2>

<h3>🎮 Mua bán tài khoản game</h3>
<p>Tài khoản game Steam, LOL, Valorant, PUBG... với đầy đủ thông tin, bảo hành và giao hàng tự động.</p>

<h3>⚡ Nạp game</h3>
<p>Dịch vụ nạp tiền cho hơn 15 game phổ biến: Genshin Impact, Valorant, PUBG Mobile, Steam Wallet...</p>

<h3>🔫 CS2 Skins Marketplace</h3>
<p>Mua skin CS2 với giá rẻ hơn Steam Market 10-30%. Giao dịch an toàn qua Trade Offer.</p>

<h3>🤖 Tài khoản AI</h3>
<p>ChatGPT Plus, Midjourney, Canva Pro... với giá ưu đãi.</p>

<h2>Bắt đầu mua sắm</h2>
<p>Đăng ký tài khoản miễn phí ngay hôm nay và khám phá hàng trăm sản phẩm tại <strong>DailyAcc247.com</strong>!</p>`,
      contentEn: `<h2>Welcome to DailyAcc247!</h2>
<p><strong>DailyAcc247</strong> is Vietnam's leading platform for game accounts, top-up services, and CS2 skin trading.</p>

<h2>Why Choose DailyAcc247?</h2>
<ul>
<li>Trusted since 2024, serving thousands of customers</li>
<li>Instant automatic delivery</li>
<li>Lifetime warranty on all products</li>
<li>Best market prices</li>
<li>24/7 support via Live Chat, Facebook, Zalo</li>
</ul>

<h2>Our Services</h2>
<p>Game accounts, game top-up (15+ games), CS2 skins marketplace, and AI accounts (ChatGPT, Midjourney).</p>

<h2>Start Shopping</h2>
<p>Register for free today and explore hundreds of products at DailyAcc247.com!</p>`,
      status: 'PUBLISHED',
      publishedAt: new Date(Date.now() - 86400000 * 7),
      thumbnail: '/images/product-placeholder.png',
    }
  });

  // Delete old posts with old slugs to avoid conflicts
  await prisma.blogPost.deleteMany({
    where: { slugEn: { in: ['how-to-topup'] } }
  }).catch(() => { });

  console.log('✅ SEO-optimized blog posts created (5 posts)');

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