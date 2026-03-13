import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

// ─── SEO Helper: Generate meta tags & descriptions ───
function generateSEO(p: { nameVi: string; nameEn: string; planNameVi: string; planNameEn: string; features: string[] }) {
  const descVi = `Mua ${p.nameVi} giá rẻ nhất tại DailyAcc247. ${p.features.join('. ')}. Giao hàng nhanh, bảo hành FULL-TIME, thanh toán an toàn.`;
  const descEn = `Buy ${p.nameEn} at best price on DailyAcc247. ${p.features.join('. ')}. Fast delivery, FULL-TIME warranty, secure payment.`;
  return {
    metaTitleVi: `${p.nameVi} Giá Rẻ | ${p.planNameVi} | DailyAcc247`.slice(0, 65),
    metaTitleEn: `${p.nameEn} | ${p.planNameEn} | DailyAcc247`.slice(0, 65),
    metaDescVi: descVi.slice(0, 160),
    metaDescEn: descEn.slice(0, 160),
    descriptionVi: descVi.slice(0, 500),
    descriptionEn: descEn.slice(0, 500),
  };
}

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

  const digitalServiceDomain = await prisma.domainType.upsert({
    where: { code: 'DIGITAL_SERVICE' },
    update: { sortOrder: 2 },
    create: {
      code: 'DIGITAL_SERVICE',
      slugVi: 'giai-tri-hoc-tap',
      slugEn: 'digital-services',
      nameVi: 'Giải Trí & Học Tập',
      nameEn: 'Entertainment & Learning',
      description: 'AI, Streaming, Thiết kế, Học tập, VPN, Phần mềm, Key bản quyền',
      icon: '🎓',
      sortOrder: 2,
    },
  });

  const serviceDomain = await prisma.domainType.upsert({
    where: { code: 'SERVICE' },
    update: { nameVi: 'Dịch Vụ Nạp', nameEn: 'Top-up Services', description: 'Nạp tiền game, Steam Wallet, cày thuê game chuyên nghiệp', sortOrder: 3 },
    create: {
      code: 'SERVICE',
      slugVi: 'dich-vu',
      slugEn: 'services',
      nameVi: 'Dịch Vụ Nạp',
      nameEn: 'Top-up Services',
      description: 'Nạp tiền game, Steam Wallet, cày thuê game chuyên nghiệp',
      icon: '⚡',
      sortOrder: 3,
    },
  });

  const skinDomain = await prisma.domainType.upsert({
    where: { code: 'SKIN' },
    update: { sortOrder: 5 },
    create: {
      code: 'SKIN',
      slugVi: 'skins',
      slugEn: 'skins',
      nameVi: 'CS2 Skins',
      nameEn: 'CS2 Skins',
      description: 'Counter-Strike 2 weapon skins',
      icon: '🔫',
      sortOrder: 5,
    },
  });

  const webappDomain = await prisma.domainType.upsert({
    where: { code: 'WEBAPP' },
    update: { sortOrder: 6 },
    create: {
      code: 'WEBAPP',
      slugVi: 'lam-web',
      slugEn: 'web-development',
      nameVi: 'Làm Website',
      nameEn: 'Web Development',
      description: 'Professional web development services - Landing page, eCommerce, Web App, SEO',
      icon: '🌐',
      sortOrder: 6,
    },
  });

  const socialServiceDomain = await prisma.domainType.upsert({
    where: { code: 'SOCIAL_SERVICE' },
    update: { sortOrder: 4 },
    create: {
      code: 'SOCIAL_SERVICE',
      slugVi: 'dich-vu-mxh',
      slugEn: 'social-services',
      nameVi: 'Dịch Vụ MXH',
      nameEn: 'Social Media Services',
      description: 'Tăng tương tác Facebook, TikTok, Instagram. Kháng & lấy lại tài khoản.',
      icon: '📱',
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
    update: { domainTypeId: socialServiceDomain.id },
    create: {
      slugVi: 'dich-vu-mxh',
      slugEn: 'social-services',
      nameVi: 'Dịch vụ MXH',
      nameEn: 'Social Services',
      descriptionVi: 'Tăng tương tác Facebook, TikTok, Instagram',
      descriptionEn: 'Boost social media interaction',
      sortOrder: 2,
      domainTypeId: socialServiceDomain.id,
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
    update: { domainTypeId: digitalServiceDomain.id },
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

  const designToolsCategory = await prisma.category.upsert({
    where: { slugVi: 'cong-cu-ban-quyen' },
    update: { domainTypeId: digitalServiceDomain.id, nameVi: 'Thiết Kế & Sáng Tạo', nameEn: 'Design & Creative Tools' },
    create: {
      slugVi: 'cong-cu-ban-quyen',
      slugEn: 'licensed-tools',
      nameVi: 'Thiết Kế & Sáng Tạo',
      nameEn: 'Design & Creative Tools',
      descriptionVi: 'Phần mềm thiết kế bản quyền: Canva, Adobe, Figma, CapCut, Freepik...',
      descriptionEn: 'Licensed design software: Canva, Adobe, Figma, CapCut, Freepik...',
      sortOrder: 3,
      domainTypeId: digitalServiceDomain.id,
    },
  });

  const accRerollCategory = await prisma.category.upsert({
    where: { slugVi: 'tai-khoan-reroll' },
    update: {
      domainTypeId: accountDomain.id,
      slugEn: 'reroll-accounts',
      descriptionVi: 'Mua acc reroll gacha game giá rẻ nhất: Fate JP, Nikke, Honkai Star Rail, Blue Archive, Arknights, Project Sekai... 50+ game. Giao nhanh 5-15 phút, bảo hành đổi trả.',
      descriptionEn: 'Buy gacha reroll accounts cheap: Fate JP, Nikke, HSR, Blue Archive, Arknights, Project Sekai... 50+ games. Fast delivery 5-15 min, warranty.',
    },
    create: {
      slugVi: 'tai-khoan-reroll',
      slugEn: 'reroll-accounts',
      nameVi: 'Acc Reroll',
      nameEn: 'Reroll Accounts',
      descriptionVi: 'Mua acc reroll gacha game giá rẻ nhất: Fate JP, Nikke, Honkai Star Rail, Blue Archive, Arknights, Project Sekai... 50+ game. Giao nhanh 5-15 phút, bảo hành đổi trả.',
      descriptionEn: 'Buy gacha reroll accounts cheap: Fate JP, Nikke, HSR, Blue Archive, Arknights, Project Sekai... 50+ games. Fast delivery 5-15 min, warranty.',
      sortOrder: 4,
      domainTypeId: accountDomain.id,
    },
  });

  const streamingCategory = await prisma.category.upsert({
    where: { slugVi: 'tai-khoan-streaming' },
    update: { domainTypeId: digitalServiceDomain.id },
    create: {
      slugVi: 'tai-khoan-streaming',
      slugEn: 'streaming-accounts',
      nameVi: 'Streaming & Giải Trí',
      nameEn: 'Streaming & Entertainment',
      descriptionVi: 'Tài khoản Spotify, YouTube, Netflix, Disney+, Apple Music...',
      descriptionEn: 'Spotify, YouTube, Netflix, Disney+, Apple Music accounts...',
      sortOrder: 5,
      domainTypeId: digitalServiceDomain.id,
    },
  });

  const educationCategory = await prisma.category.upsert({
    where: { slugVi: 'tai-khoan-giao-duc' },
    update: { domainTypeId: digitalServiceDomain.id },
    create: {
      slugVi: 'tai-khoan-giao-duc',
      slugEn: 'education-accounts',
      nameVi: 'Học Tập & Giáo Dục',
      nameEn: 'Education & Learning',
      descriptionVi: 'Udemy, Duolingo, Elsa, Coursera, LinkedIn Business, Skillshare...',
      descriptionEn: 'Udemy, Duolingo, Elsa, Coursera, LinkedIn Business, Skillshare...',
      sortOrder: 6,
      domainTypeId: digitalServiceDomain.id,
    },
  });

  const vpnCategory = await prisma.category.upsert({
    where: { slugVi: 'vpn-bao-mat' },
    update: { domainTypeId: digitalServiceDomain.id },
    create: {
      slugVi: 'vpn-bao-mat',
      slugEn: 'vpn-security',
      nameVi: 'VPN & Bảo Mật',
      nameEn: 'VPN & Security',
      descriptionVi: 'NordVPN, ExpressVPN, Surfshark, Cyberghost, IP Vanish...',
      descriptionEn: 'NordVPN, ExpressVPN, Surfshark, Cyberghost, IP Vanish...',
      sortOrder: 7,
      domainTypeId: digitalServiceDomain.id,
    },
  });

  const softwareCategory = await prisma.category.upsert({
    where: { slugVi: 'phan-mem-tien-ich' },
    update: { domainTypeId: digitalServiceDomain.id, nameVi: 'Phần Mềm & Lưu Trữ', nameEn: 'Software & Cloud Storage' },
    create: {
      slugVi: 'phan-mem-tien-ich',
      slugEn: 'software-utilities',
      nameVi: 'Phần Mềm & Lưu Trữ',
      nameEn: 'Software & Cloud Storage',
      descriptionVi: 'Google Drive, iCloud, OneDrive, Zoom, Office 365, Vietmap...',
      descriptionEn: 'Google Drive, iCloud, OneDrive, Zoom, Office 365, Vietmap...',
      sortOrder: 8,
      domainTypeId: digitalServiceDomain.id,
    },
  });

  const licenseKeysCategory = await prisma.category.upsert({
    where: { slugVi: 'key-ban-quyen' },
    update: { domainTypeId: digitalServiceDomain.id },
    create: {
      slugVi: 'key-ban-quyen',
      slugEn: 'license-keys',
      nameVi: 'Key Bản Quyền',
      nameEn: 'License Keys',
      descriptionVi: 'Key Windows 10/11 Pro, Home, Office bản quyền chính hãng',
      descriptionEn: 'Genuine Windows 10/11 Pro, Home, Office license keys',
      sortOrder: 9,
      domainTypeId: digitalServiceDomain.id,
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
    { name: 'Butterfly Knife | Fade', marketHashName: '★ Butterfly Knife | Fade (Factory New)', weapon: 'Butterfly Knife', skinType: 'Fade', exterior: 'Factory New', statTrak: false, float: 0.0089, price: 45000000, rarity: 'Covert', categoryKey: 'knives', image: '' },
    { name: 'Karambit | Doppler', marketHashName: '★ Karambit | Doppler (Factory New)', weapon: 'Karambit', skinType: 'Doppler', exterior: 'Factory New', statTrak: false, float: 0.0112, price: 38000000, rarity: 'Covert', categoryKey: 'knives', image: '' },
    { name: 'M9 Bayonet | Tiger Tooth', marketHashName: '★ M9 Bayonet | Tiger Tooth (Factory New)', weapon: 'M9 Bayonet', skinType: 'Tiger Tooth', exterior: 'Factory New', statTrak: false, float: 0.0234, price: 22000000, rarity: 'Covert', categoryKey: 'knives', image: '' },

    // Gloves
    { name: 'Sport Gloves | Pandora\'s Box', marketHashName: 'Sport Gloves | Pandora\'s Box (Minimal Wear)', weapon: 'Sport Gloves', skinType: 'Pandora\'s Box', exterior: 'Minimal Wear', statTrak: false, float: 0.1245, price: 55000000, rarity: 'Covert', categoryKey: 'gloves', image: '' },

    // Rifles
    { name: 'AK-47 | Asiimov', marketHashName: 'AK-47 | Asiimov (Field-Tested)', weapon: 'AK-47', skinType: 'Asiimov', exterior: 'Field-Tested', statTrak: false, float: 0.2567, price: 850000, rarity: 'Covert', categoryKey: 'rifles', image: '' },
    { name: 'AK-47 | Redline', marketHashName: 'AK-47 | Redline (Field-Tested)', weapon: 'AK-47', skinType: 'Redline', exterior: 'Field-Tested', statTrak: true, float: 0.1876, price: 450000, rarity: 'Classified', categoryKey: 'rifles', image: '' },
    { name: 'M4A4 | Howl', marketHashName: 'M4A4 | Howl (Factory New)', weapon: 'M4A4', skinType: 'Howl', exterior: 'Factory New', statTrak: false, float: 0.0456, price: 120000000, rarity: 'Contraband', categoryKey: 'rifles', image: '' },
    { name: 'M4A1-S | Hyper Beast', marketHashName: 'M4A1-S | Hyper Beast (Minimal Wear)', weapon: 'M4A1-S', skinType: 'Hyper Beast', exterior: 'Minimal Wear', statTrak: false, float: 0.0987, price: 380000, rarity: 'Covert', categoryKey: 'rifles', image: '' },
    { name: 'AWP | Dragon Lore', marketHashName: 'AWP | Dragon Lore (Factory New)', weapon: 'AWP', skinType: 'Dragon Lore', exterior: 'Factory New', statTrak: false, float: 0.0123, price: 250000000, rarity: 'Covert', categoryKey: 'rifles', image: '' },
    { name: 'AWP | Asiimov', marketHashName: 'AWP | Asiimov (Field-Tested)', weapon: 'AWP', skinType: 'Asiimov', exterior: 'Field-Tested', statTrak: false, float: 0.3211, price: 650000, rarity: 'Covert', categoryKey: 'rifles', image: '' },
    { name: 'SSG 08 | Blood in the Water', marketHashName: 'SSG 08 | Blood in the Water (Minimal Wear)', weapon: 'SSG 08', skinType: 'Blood in the Water', exterior: 'Minimal Wear', statTrak: false, float: 0.0789, price: 320000, rarity: 'Covert', categoryKey: 'rifles', image: '' },

    // Pistols
    { name: 'Desert Eagle | Blaze', marketHashName: 'Desert Eagle | Blaze (Factory New)', weapon: 'Desert Eagle', skinType: 'Blaze', exterior: 'Factory New', statTrak: false, float: 0.0034, price: 1200000, rarity: 'Restricted', categoryKey: 'pistols', image: '' },
    { name: 'USP-S | Kill Confirmed', marketHashName: 'USP-S | Kill Confirmed (Minimal Wear)', weapon: 'USP-S', skinType: 'Kill Confirmed', exterior: 'Minimal Wear', statTrak: true, float: 0.1123, price: 780000, rarity: 'Covert', categoryKey: 'pistols', image: '' },
    { name: 'Glock-18 | Fade', marketHashName: 'Glock-18 | Fade (Factory New)', weapon: 'Glock-18', skinType: 'Fade', exterior: 'Factory New', statTrak: false, float: 0.0067, price: 3500000, rarity: 'Restricted', categoryKey: 'pistols', image: '' },

    // SMGs
    { name: 'UMP-45 | Primal Saber', marketHashName: 'UMP-45 | Primal Saber (Factory New)', weapon: 'UMP-45', skinType: 'Primal Saber', exterior: 'Factory New', statTrak: false, float: 0.0345, price: 120000, rarity: 'Classified', categoryKey: 'smgs', image: '' },
    { name: 'MP9 | Hydra', marketHashName: 'MP9 | Hydra (Factory New)', weapon: 'MP9', skinType: 'Hydra', exterior: 'Factory New', statTrak: false, float: 0.0456, price: 85000, rarity: 'Restricted', categoryKey: 'smgs', image: '' },

    // Heavy
    { name: 'Nova | Hyper Beast', marketHashName: 'Nova | Hyper Beast (Factory New)', weapon: 'Nova', skinType: 'Hyper Beast', exterior: 'Factory New', statTrak: false, float: 0.0234, price: 55000, rarity: 'Classified', categoryKey: 'heavy', image: '' },
    { name: 'MAG-7 | Bulldozer', marketHashName: 'MAG-7 | Bulldozer (Factory New)', weapon: 'MAG-7', skinType: 'Bulldozer', exterior: 'Factory New', statTrak: false, float: 0.0678, price: 120000, rarity: 'Restricted', categoryKey: 'heavy', image: '' },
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

  // ─── Game Account Products (Tài Khoản Game category) ───
  await prisma.product.upsert({
    where: { sku: 'COC-001' },
    update: { categoryId: gameAccountsCategory.id },
    create: {
      sku: 'COC-001',
      slugVi: 'tai-khoan-clash-of-clans',
      slugEn: 'clash-of-clans-account',
      nameVi: 'Tài Khoản Clash of Clans',
      nameEn: 'Clash of Clans Account',
      descriptionVi: 'Tài khoản Clash of Clans đã có Town Hall cao, quân đội mạnh, sẵn sàng chiến đấu. Giao tài khoản ngay sau khi thanh toán.',
      descriptionEn: 'Clash of Clans account with high Town Hall, strong troops, ready to battle. Instant delivery after payment.',
      price: 200000,
      originalPrice: 350000,
      type: 'GAME_ACCOUNT',
      categoryId: gameAccountsCategory.id,
      status: 'ACTIVE',
      stockCount: 15,
      gameInfo: {
        platform: 'iOS/Android',
        features: ['Town Hall cao', 'Quân đội mạnh', 'Nhiều tài nguyên', 'Giao ngay'],
      },
    },
  });

  await prisma.product.upsert({
    where: { sku: 'CR-001' },
    update: { categoryId: gameAccountsCategory.id },
    create: {
      sku: 'CR-001',
      slugVi: 'tai-khoan-clash-royale',
      slugEn: 'clash-royale-account',
      nameVi: 'Tài Khoản Clash Royale',
      nameEn: 'Clash Royale Account',
      descriptionVi: 'Tài khoản Clash Royale có nhiều thẻ Legendary, King Level cao. Giao tài khoản ngay sau khi thanh toán.',
      descriptionEn: 'Clash Royale account with multiple Legendary cards, high King Level. Instant delivery after payment.',
      price: 150000,
      originalPrice: 280000,
      type: 'GAME_ACCOUNT',
      categoryId: gameAccountsCategory.id,
      status: 'ACTIVE',
      stockCount: 10,
      gameInfo: {
        platform: 'iOS/Android',
        features: ['King Level cao', 'Nhiều thẻ Legendary', 'Deck mạnh', 'Giao ngay'],
      },
    },
  });

  await prisma.product.upsert({
    where: { sku: 'EPIC-001' },
    update: { categoryId: gameAccountsCategory.id },
    create: {
      sku: 'EPIC-001',
      slugVi: 'tai-khoan-epic-games',
      slugEn: 'epic-games-account',
      nameVi: 'Tài Khoản Epic Games',
      nameEn: 'Epic Games Account',
      descriptionVi: 'Tài khoản Epic Games có nhiều game bản quyền (Fortnite, GTA V, RDR2...). Đăng nhập và chơi ngay.',
      descriptionEn: 'Epic Games account with multiple premium games (Fortnite, GTA V, RDR2...). Login and play instantly.',
      price: 100000,
      originalPrice: 200000,
      type: 'GAME_ACCOUNT',
      categoryId: gameAccountsCategory.id,
      status: 'ACTIVE',
      stockCount: 20,
      gameInfo: {
        platform: 'PC',
        features: ['Nhiều game bản quyền', 'Fortnite, GTA V, RDR2...', 'Đăng nhập chơi ngay'],
      },
    },
  });

  console.log('✅ 3 game account products created (COC, CR, Epic Games)');

  // ─── Clash of Clans — Individual TH level products ───
  const cocProducts = [
    { sku: 'COC-TH11', slugVi: 'coc-th11-3workers-lv9', slugEn: 'coc-th11-3workers-lv9', nameVi: 'Acc Clash of Clans TH11 + 3 Workers + King Queen Warden Lv9', nameEn: 'Clash of Clans TH11 + 3 Workers + King Queen Warden Lv9', price: 100000, desc: 'TH11, 3 workers, king queen warden lv9' },
    { sku: 'COC-TH12', slugVi: 'coc-th12-3workers-lv9', slugEn: 'coc-th12-3workers-lv9', nameVi: 'Acc Clash of Clans TH12 + 3 Workers + King Queen Warden Lv9', nameEn: 'Clash of Clans TH12 + 3 Workers + King Queen Warden Lv9', price: 120000, desc: 'TH12, 3 workers, king queen warden lv9' },
    { sku: 'COC-TH13', slugVi: 'coc-th13-4workers-super', slugEn: 'coc-th13-4workers-super', nameVi: 'Acc Clash of Clans TH13 + 4 Workers + Super Barbarian/Goblin', nameEn: 'Clash of Clans TH13 + 4 Workers + Super Barbarian/Goblin', price: 200000, desc: 'TH13, 4 workers, super Barbarian/Goblin' },
    { sku: 'COC-TH14A', slugVi: 'coc-th14-4workers-no-supercell', slugEn: 'coc-th14-4workers-no-supercell', nameVi: 'Acc Clash of Clans TH14 + 4 Workers (Chưa gắn Supercell ID)', nameEn: 'Clash of Clans TH14 + 4 Workers (No Supercell ID)', price: 250000, desc: 'TH14, 4 workers, chưa gắn supercell id' },
    { sku: 'COC-TH14B', slugVi: 'coc-th14-5workers-lv9', slugEn: 'coc-th14-5workers-lv9', nameVi: 'Acc Clash of Clans TH14 + 5 Workers + King Queen Warden Lv9', nameEn: 'Clash of Clans TH14 + 5 Workers + King Queen Warden Lv9', price: 250000, desc: 'TH14, 5 workers, king queen warden lv9' },
    { sku: 'COC-TH15A', slugVi: 'coc-th15-1000gems-5workers', slugEn: 'coc-th15-1000gems-5workers', nameVi: 'Acc Clash of Clans TH15 + 1000 Gems + 5 Workers + King Queen Warden Lv10+', nameEn: 'Clash of Clans TH15 + 1000 Gems + 5 Workers + King Queen Warden Lv10+', price: 400000, desc: 'TH15, 1000 gems, 5 workers, king queen warden lv10+' },
    { sku: 'COC-TH15B', slugVi: 'coc-th15-5workers-lv10', slugEn: 'coc-th15-5workers-lv10', nameVi: 'Acc Clash of Clans TH15 + 5 Workers + King Queen Warden Lv10+', nameEn: 'Clash of Clans TH15 + 5 Workers + King Queen Warden Lv10+', price: 500000, desc: 'TH15, 5 workers, king queen warden lv10+' },
    { sku: 'COC-TH16', slugVi: 'coc-th16-2000gems-5workers', slugEn: 'coc-th16-2000gems-5workers', nameVi: 'Acc Clash of Clans TH16 + 5 Workers + 2000 Gems + King Queen Warden Lv10+', nameEn: 'Clash of Clans TH16 + 5 Workers + 2000 Gems + King Queen Warden Lv10+', price: 400000, desc: 'TH16, 5 workers, 2000 gems, king queen warden lv10+' },
  ];
  for (const p of cocProducts) {
    await prisma.product.upsert({
      where: { sku: p.sku },
      update: { price: p.price, categoryId: gameAccountsCategory.id },
      create: {
        sku: p.sku, slugVi: p.slugVi, slugEn: p.slugEn,
        nameVi: p.nameVi, nameEn: p.nameEn,
        descriptionVi: `${p.desc}. Giao tài khoản ngay sau khi thanh toán, bảo hành đổi trả.`,
        descriptionEn: `${p.desc}. Instant delivery after payment, warranty included.`,
        price: p.price, type: 'GAME_ACCOUNT',
        categoryId: gameAccountsCategory.id, status: 'ACTIVE', stockCount: 10,
        gameInfo: { platform: 'iOS/Android', game: 'Clash of Clans' },
      },
    });
  }
  console.log(`✅ ${cocProducts.length} Clash of Clans products created`);

  // ─── Clash Royale — Individual tier products ───
  const crProducts = [
    { sku: 'CR-50CARDS', slugVi: 'cr-50-the-bai-random-skin', slugEn: 'cr-50cards-random-skin', nameVi: 'Acc Clash Royale Mở Khoá 50 Thẻ Bài / Random Card Skin Emoji', nameEn: 'Clash Royale 50 Cards Unlocked / Random Card Skin Emoji', price: 200000, desc: 'Mở khóa 50 thẻ bài, random card skin emoji' },
    { sku: 'CR-KL8', slugVi: 'cr-king-lv8-trophies-1013', slugEn: 'cr-king-lv8-trophies-1013', nameVi: 'Acc Clash Royale King Lv8 - Trophies 1013 - Gold 7139 - Gems 455', nameEn: 'Clash Royale King Lv8 - Trophies 1013 - Gold 7139 - Gems 455', price: 100000, desc: 'King Lv8, Trophies 1013, Gold 7139, Gems 455' },
    { sku: 'CR-KL30', slugVi: 'cr-king-lv30-arena-electro-valley', slugEn: 'cr-king-lv30-electro-valley', nameVi: 'Acc Clash Royale King Lv30+ - Arena Electro Valley - Lv15 Cards 9', nameEn: 'Clash Royale King Lv30+ - Arena Electro Valley - Lv15 Cards x9', price: 300000, desc: 'King Lv30+, Arena Electro Valley, 9x Lv15 Cards' },
  ];
  for (const p of crProducts) {
    await prisma.product.upsert({
      where: { sku: p.sku },
      update: { price: p.price, categoryId: gameAccountsCategory.id },
      create: {
        sku: p.sku, slugVi: p.slugVi, slugEn: p.slugEn,
        nameVi: p.nameVi, nameEn: p.nameEn,
        descriptionVi: `${p.desc}. Giao tài khoản ngay sau khi thanh toán.`,
        descriptionEn: `${p.desc}. Instant delivery after payment.`,
        price: p.price, type: 'GAME_ACCOUNT',
        categoryId: gameAccountsCategory.id, status: 'ACTIVE', stockCount: 10,
        gameInfo: { platform: 'iOS/Android', game: 'Clash Royale' },
      },
    });
  }
  console.log(`✅ ${crProducts.length} Clash Royale products created`);

  // ─── CS2 / CSGO — Individual account type products ───
  const cs2Products = [
    { sku: 'CS2-MEDAL5Y', slugVi: 'cs2-acc-medal-5-nam-du-playtime-faceit', slugEn: 'cs2-acc-medal-5y-faceit-ready', nameVi: 'Acc CS2 / CSGO Có Medal 5 Năm, Đủ Thời Gian Chơi Faceit', nameEn: 'CS2 / CSGO Account 5 Year Medal, Faceit Eligible', price: 100000, desc: 'Medal 5 năm, đủ thời gian chơi Faceit' },
    { sku: 'CS2-FACEIT600', slugVi: 'cs2-acc-du-tg-faceit-600h', slugEn: 'cs2-acc-faceit-600h-ready', nameVi: 'Acc CS2 / CSGO Đủ Thời Gian Chơi Faceit 600+ Giờ', nameEn: 'CS2 / CSGO Account Faceit Eligible 600+ Hours', price: 60000, desc: 'Đủ thời gian chơi Faceit 600+ giờ' },
    { sku: 'CS2-MEDAL10Y', slugVi: 'cs2-acc-medal-5-10-nam', slugEn: 'cs2-acc-medal-5-10y', nameVi: 'Acc CS2 / CSGO Có Medal 5-10 Năm', nameEn: 'CS2 / CSGO Account 5-10 Year Medal', price: 200000, desc: 'Medal 5-10 năm' },
    { sku: 'CS2-PRIME', slugVi: 'cs2-acc-co-prime', slugEn: 'cs2-acc-with-prime', nameVi: 'Acc CS2 / CSGO Có Prime', nameEn: 'CS2 / CSGO Account With Prime', price: 250000, desc: 'Tài khoản có Prime status' },
  ];
  for (const p of cs2Products) {
    await prisma.product.upsert({
      where: { sku: p.sku },
      update: { price: p.price, categoryId: gameAccountsCategory.id },
      create: {
        sku: p.sku, slugVi: p.slugVi, slugEn: p.slugEn,
        nameVi: p.nameVi, nameEn: p.nameEn,
        descriptionVi: `${p.desc}. Giao tài khoản ngay sau khi thanh toán, bảo hành đổi trả.`,
        descriptionEn: `${p.desc}. Instant delivery after payment, warranty included.`,
        price: p.price, type: 'GAME_ACCOUNT',
        categoryId: gameAccountsCategory.id, status: 'ACTIVE', stockCount: 10,
        gameInfo: { platform: 'PC', game: 'CS2/CSGO' },
      },
    });
  }
  console.log(`✅ ${cs2Products.length} CS2/CSGO products created`);

  // ─── Epic Game — Từng game riêng lẻ ───
  const epicGames = [
    { sku: 'EPIC-HOGWARTS', slugVi: 'tk-epic-game-hogwarts-legacy', slugEn: 'epic-game-hogwarts-legacy', nameVi: 'Tài Khoản Epic Game - Hogwarts Legacy', nameEn: 'Epic Game Account - Hogwarts Legacy', price: 150000, originalPrice: 300000 },
    { sku: 'EPIC-RUST', slugVi: 'tk-epic-game-rust', slugEn: 'epic-game-rust', nameVi: 'Tài Khoản Epic Game - Rust', nameEn: 'Epic Game Account - Rust', price: 120000, originalPrice: 250000 },
    { sku: 'EPIC-GTAV', slugVi: 'tk-epic-game-gta-v', slugEn: 'epic-game-gta-v', nameVi: 'Tài Khoản Epic Game - GTA V', nameEn: 'Epic Game Account - GTA V', price: 100000, originalPrice: 200000 },
    { sku: 'EPIC-RDR2', slugVi: 'tk-epic-game-rdr2', slugEn: 'epic-game-rdr2', nameVi: 'Tài Khoản Epic Game - Red Dead Redemption 2', nameEn: 'Epic Game Account - Red Dead Redemption 2', price: 150000, originalPrice: 300000 },
    { sku: 'EPIC-WITCHER3', slugVi: 'tk-epic-game-witcher-3', slugEn: 'epic-game-witcher-3', nameVi: 'Tài Khoản Epic Game - The Witcher 3', nameEn: 'Epic Game Account - The Witcher 3', price: 100000, originalPrice: 200000 },
    { sku: 'EPIC-CYBERPUNK', slugVi: 'tk-epic-game-cyberpunk-2077', slugEn: 'epic-game-cyberpunk-2077', nameVi: 'Tài Khoản Epic Game - Cyberpunk 2077', nameEn: 'Epic Game Account - Cyberpunk 2077', price: 150000, originalPrice: 300000 },
  ];
  for (const p of epicGames) {
    await prisma.product.upsert({
      where: { sku: p.sku },
      update: { price: p.price, nameVi: p.nameVi, nameEn: p.nameEn, categoryId: gameAccountsCategory.id },
      create: {
        sku: p.sku, slugVi: p.slugVi, slugEn: p.slugEn,
        nameVi: p.nameVi, nameEn: p.nameEn,
        descriptionVi: `${p.nameVi} bản quyền, đăng nhập và chơi ngay. Giao tài khoản sau khi thanh toán, bảo hành đổi trả.`,
        descriptionEn: `${p.nameEn} full license, login and play instantly. Instant delivery, warranty included.`,
        price: p.price, originalPrice: p.originalPrice, type: 'GAME_ACCOUNT',
        categoryId: gameAccountsCategory.id, status: 'ACTIVE', stockCount: 15,
        gameInfo: { platform: 'PC', store: 'Epic Games Store' },
      },
    });
  }
  console.log(`✅ ${epicGames.length} Epic Game individual products created`);


  // ─── AI Products from Divine Shop ───
  const aiProducts = [
    // === ChatGPT Plus/Go ===
    { sku: 'GPT-SHARED-001', slugVi: 'tai-khoan-chatgpt-plus-dung-chung', slugEn: 'chatgpt-plus-shared', nameVi: 'ChatGPT Plus 20$ 1 tháng - Dùng chung', nameEn: 'ChatGPT Plus $20/mo - Shared', price: 255000, originalPrice: 510000, planType: 'shared', planNameVi: 'Tài khoản chung', planNameEn: 'Shared Account', thumbnail: '', sourceUrl: 'https://divineshop.vn/tai-khoan-chatgpt-openai-plus', features: ['Mở rộng quyền truy cập mô hình mới nhất', 'Tải tệp lên, phân tích dữ liệu nâng cao', 'Tăng giới hạn tạo hình ảnh', 'Phân tích hình ảnh và Video', 'Thiết kế GPT tùy chỉnh', 'Tạo Video AI với Sora'] },
    { sku: 'GPT-UPGRADE-001', slugVi: 'nang-cap-chatgpt-plus-1-thang', slugEn: 'chatgpt-plus-upgrade-1mo', nameVi: 'Nâng cấp ChatGPT Plus 20$ 1 tháng', nameEn: 'Upgrade ChatGPT Plus $20 1 Month', price: 490000, originalPrice: 590000, planType: 'upgrade', planNameVi: 'Nâng cấp chính chủ', planNameEn: 'Owner Upgrade', thumbnail: '', sourceUrl: 'https://divineshop.vn/nang-cap-chatgpt-openai-plus', features: ['Nâng cấp tài khoản chính chủ của bạn', 'Mở rộng quyền truy cập mô hình mới nhất', 'Tải tệp lên, phân tích dữ liệu nâng cao', 'Tạo Video AI với Sora'] },
    { sku: 'GPT-PRIVATE-001', slugVi: 'tai-khoan-chatgpt-plus-dung-rieng', slugEn: 'chatgpt-plus-private', nameVi: 'ChatGPT Plus 20$ 1 tháng - Dùng riêng', nameEn: 'ChatGPT Plus $20/mo - Private', price: 255000, originalPrice: 510000, planType: 'private', planNameVi: 'Tài khoản riêng', planNameEn: 'Private Account', thumbnail: '', sourceUrl: 'https://divineshop.vn/tai-khoan-chat-gpt-plus-dung-rieng', features: ['Tài khoản dùng riêng, không chia sẻ', 'Mở rộng quyền truy cập mô hình mới nhất', 'Tải tệp lên, phân tích dữ liệu nâng cao', 'Tạo Video AI với Sora'] },
    { sku: 'GPT-TEAM-001', slugVi: 'nang-cap-chatgpt-team-1-thang', slugEn: 'chatgpt-team-upgrade-1mo', nameVi: 'Nâng cấp ChatGPT Team 25$ 1 tháng', nameEn: 'Upgrade ChatGPT Team $25 1 Month', price: 255000, originalPrice: 510000, planType: 'upgrade', planNameVi: 'Nâng cấp Team', planNameEn: 'Team Upgrade', thumbnail: '', sourceUrl: 'https://divineshop.vn/chatgpt-team-nang-cap-chinh-chu-1-thang', features: ['Gói Team với giới hạn cao hơn Plus', 'Workspace riêng cho nhóm', 'Mở rộng quyền truy cập mô hình mới nhất'] },
    { sku: 'GPT-GO-1Y', slugVi: 'chatgpt-go-1-nam-dung-rieng', slugEn: 'chatgpt-go-1year-private', nameVi: 'ChatGPT Go 1 năm - Dùng riêng', nameEn: 'ChatGPT Go 1 Year - Private', price: 255000, originalPrice: 510000, planType: 'private', planNameVi: 'Tài khoản riêng 1 năm', planNameEn: 'Private 1 Year', thumbnail: '', sourceUrl: 'https://divineshop.vn/chatgpt-go-1-nam-tai-khoan-dung-rieng', features: ['Gói Go với usage thấp hơn Plus', 'Dùng riêng 1 năm', 'Mở rộng quyền truy cập mô hình mới nhất'] },
    { sku: 'GPT-UPGRADE-FT', slugVi: 'nang-cap-chatgpt-plus-lan-dau', slugEn: 'chatgpt-plus-upgrade-first-time', nameVi: 'Nâng cấp ChatGPT Plus 20$ 1 tháng (đăng ký lần đầu)', nameEn: 'Upgrade ChatGPT Plus $20 1mo (First Time)', price: 255000, originalPrice: 510000, planType: 'upgrade', planNameVi: 'Nâng cấp lần đầu', planNameEn: 'First Time Upgrade', thumbnail: '', sourceUrl: 'https://divineshop.vn/chatgpt-plus-20-1-thang-goi-nang-cap-chinh-chu-dang-ky-lan-dau', features: ['Dành cho tài khoản chưa từng đăng ký Plus', 'Nâng cấp chính chủ', 'Mở rộng quyền truy cập mô hình mới nhất'] },
    { sku: 'GPT-UPGRADE-12M', slugVi: 'nang-cap-chatgpt-plus-12-thang', slugEn: 'chatgpt-plus-upgrade-12mo', nameVi: 'Nâng cấp ChatGPT Plus 20$ 12 tháng', nameEn: 'Upgrade ChatGPT Plus $20 12 Months', price: 255000, originalPrice: 510000, planType: 'upgrade', planNameVi: 'Nâng cấp 12 tháng', planNameEn: '12 Month Upgrade', thumbnail: '', sourceUrl: 'https://divineshop.vn/chatgpt-plus-20-12-thang-goi-nang-cap-chinh-chu', features: ['Nâng cấp chính chủ 12 tháng', 'Tiết kiệm so với mua từng tháng', 'Mở rộng quyền truy cập mô hình mới nhất'] },

    // === SuperGrok ===
    { sku: 'GROK-ACC-7D', slugVi: 'tai-khoan-super-grok-7-ngay', slugEn: 'supergrok-account-7days', nameVi: 'Tài khoản SuperGrok 30$ 7 ngày', nameEn: 'SuperGrok $30 Account 7 Days', price: 255000, originalPrice: 510000, planType: 'shared', planNameVi: 'Tài khoản 7 ngày', planNameEn: 'Account 7 Days', thumbnail: '', sourceUrl: 'https://divineshop.vn/tai-khoan-super-grok-gia-re', features: ['Truy cập mô hình mới nhất của Grok', 'Mở rộng giới hạn tạo ảnh', 'Khả năng nhớ Context tốt hơn', 'Mở rộng giới hạn Thinking', 'Mở rộng giới hạn DeepSearch', 'Mở rộng giới hạn DeeperSearch'] },
    { sku: 'GROK-UPGRADE-1M', slugVi: 'nang-cap-super-grok-1-thang', slugEn: 'supergrok-upgrade-1mo', nameVi: 'Nâng cấp SuperGrok 30$ 1 tháng', nameEn: 'Upgrade SuperGrok $30 1 Month', price: 255000, originalPrice: 510000, planType: 'upgrade', planNameVi: 'Nâng cấp 1 tháng', planNameEn: 'Upgrade 1 Month', thumbnail: '', sourceUrl: 'https://divineshop.vn/nang-cap-super-grok-ai', features: ['Nâng cấp tài khoản chính chủ', 'Truy cập mô hình mới nhất của Grok', 'Mở rộng giới hạn tạo ảnh', 'Mở rộng giới hạn DeepSearch'] },

    // === Replit Core ===
    { sku: 'REPLIT-CORE-1M', slugVi: 'replit-core-1-thang', slugEn: 'replit-core-1mo', nameVi: 'Replit Core 1 tháng', nameEn: 'Replit Core 1 Month', price: 255000, originalPrice: 510000, planType: 'shared', planNameVi: 'Tài khoản 1 tháng', planNameEn: 'Account 1 Month', thumbnail: '', sourceUrl: 'https://divineshop.vn/nang-cap-replit-core-1-thang', features: ['Truy cập đầy đủ vào Replit Agent', '25$ Credit mỗi tháng', 'Không giới hạn Public và Private App', 'Kết nối với Claude và OpenAI', 'Deploy và Host Live App'] },

    // === Claude Pro ===
    { sku: 'CLAUDE-PRO-FT', slugVi: 'nang-cap-claude-pro-lan-dau', slugEn: 'claude-pro-upgrade-first-time', nameVi: 'Nâng cấp Claude Pro 1 tháng (đăng ký lần đầu)', nameEn: 'Upgrade Claude Pro 1mo (First Time)', price: 255000, originalPrice: 510000, planType: 'upgrade', planNameVi: 'Nâng cấp lần đầu', planNameEn: 'First Time Upgrade', thumbnail: '', sourceUrl: 'https://divineshop.vn/claude-ai-pro-1-thang-nang-cap-chinh-chu-dang-ky-lan-dau', features: ['Sử dụng nhiều hơn gói miễn phí', 'Khả năng dùng nhiều mô hình Claude hơn', 'Suy nghĩ mở rộng cho các tác vụ phức tạp', 'Phân tích văn bản, hình ảnh', 'Tạo mã và trực quan hóa dữ liệu'] },

    // === Bolt Pro ===
    { sku: 'BOLT-PRO-1Y', slugVi: 'nang-cap-bolt-pro-1-nam', slugEn: 'bolt-pro-upgrade-1year', nameVi: 'Nâng cấp Bolt Pro 10M Token 1 năm', nameEn: 'Upgrade Bolt Pro 10M Token 1 Year', price: 255000, originalPrice: 510000, planType: 'upgrade', planNameVi: 'Nâng cấp 1 năm', planNameEn: 'Upgrade 1 Year', thumbnail: '', sourceUrl: 'https://divineshop.vn/nang-cap-bolt-pro-1-nam', features: ['Gói 10 triệu token', 'Hỗ trợ đa dạng Framework: Astro, Vite, Next.js…', 'Tạo ứng dụng Full-stack ngay trong trình duyệt', 'Cung cấp môi trường phát triển tích hợp (IDE)', 'Tự phát hiện và sửa lỗi theo yêu cầu'] },

    // === ElevenLabs Creator ===
    { sku: 'ELEVENLABS-1M', slugVi: 'elevenlabs-creator-1-thang', slugEn: 'elevenlabs-creator-1mo', nameVi: 'ElevenLabs Creator 1 tháng', nameEn: 'ElevenLabs Creator 1 Month', price: 890000, originalPrice: 2800000, planType: 'shared', planNameVi: 'Tài khoản 1 tháng', planNameEn: 'Account 1 Month', thumbnail: '', sourceUrl: 'https://divineshop.vn/elevenlabs-creator-1-thang-tai-khoan', features: ['Thêm 100.000 Credit mỗi tháng', 'Text To Speech, Speech To Speech, Speech To Text', 'Model chất lượng cao hơn', '30 Custom Voices', '62 phút Eleven Music', 'Giấy phép thương mại'] },

    // === KlingAI ===
    { sku: 'KLINGAI-STD-1M', slugVi: 'klingai-standard-1-thang', slugEn: 'klingai-standard-1mo', nameVi: 'KlingAI Standard (660 Credit) 1 tháng', nameEn: 'KlingAI Standard (660 Credit) 1 Month', price: 99000, originalPrice: 500000, planType: 'shared', planNameVi: 'Tài khoản Standard', planNameEn: 'Standard Account', thumbnail: '', sourceUrl: '', features: ['Chế độ tạo Video Fast-track', 'Bỏ Watermark', 'Upscale hình ảnh', 'Tạo Video chân thực sống động', 'Tạo chuyển động nhân vật, cảnh tự nhiên', 'Tạo hiệu ứng, âm thanh cho Video'] },

    // === Copilot Pro ===
    { sku: 'COPILOT-PRO-1M', slugVi: 'copilot-pro-microsoft-365-1-thang', slugEn: 'copilot-pro-m365-1mo', nameVi: 'Copilot Pro và Microsoft 365 1 tháng', nameEn: 'Copilot Pro & Microsoft 365 1 Month', price: 99000, originalPrice: 500000, planType: 'shared', planNameVi: 'Tài khoản 1 tháng', planNameEn: 'Account 1 Month', thumbnail: '', sourceUrl: '', features: ['Thông tin liên tục được cập nhật', 'Truy cập mô hình AI mới nhất', 'Tạo hình ảnh', 'Tích hợp vào ứng dụng Microsoft 365', 'Viết Code với các ngôn ngữ lập trình mạnh mẽ', 'Tổng hợp và phân tích tài liệu'] },

    // === Perplexity Pro ===
    { sku: 'PERPLEXITY-1M', slugVi: 'perplexity-pro-1-thang', slugEn: 'perplexity-pro-1mo', nameVi: 'Perplexity Pro 1 tháng', nameEn: 'Perplexity Pro 1 Month', price: 255000, originalPrice: 510000, planType: 'shared', planNameVi: 'Tài khoản 1 tháng', planNameEn: 'Account 1 Month', thumbnail: '', sourceUrl: 'https://divineshop.vn/tai-khoan-perplexity-professional-1-thang', features: ['Perplexity Copilot thông tin chuyên sâu', 'Tìm kiếm thông minh với nguồn trích dẫn minh bạch', 'Cơ sở dữ liệu cập nhật theo thời gian thực', 'Tương tác với tài liệu tải lên', 'Thư viện cá nhân hóa', 'Pro Search tinh chỉnh câu trả lời'] },
    { sku: 'PERPLEXITY-6M', slugVi: 'perplexity-pro-6-thang', slugEn: 'perplexity-pro-6mo', nameVi: 'Perplexity Pro 6 tháng', nameEn: 'Perplexity Pro 6 Months', price: 890000, originalPrice: 2800000, planType: 'shared', planNameVi: 'Tài khoản 6 tháng', planNameEn: 'Account 6 Months', thumbnail: '', sourceUrl: 'https://divineshop.vn/tai-khoan-perplexity-professional-gia-re', features: ['Perplexity Copilot thông tin chuyên sâu', 'Tìm kiếm thông minh với nguồn trích dẫn minh bạch', 'Tiết kiệm hơn so với mua từng tháng'] },
    { sku: 'PERPLEXITY-1Y', slugVi: 'perplexity-pro-1-nam', slugEn: 'perplexity-pro-1year', nameVi: 'Perplexity Pro 1 năm', nameEn: 'Perplexity Pro 1 Year', price: 890000, originalPrice: 2800000, planType: 'shared', planNameVi: 'Tài khoản 1 năm', planNameEn: 'Account 1 Year', thumbnail: '', sourceUrl: 'https://divineshop.vn/tai-khoan-perplexity-professional-1-nam-gia-re', features: ['Perplexity Copilot thông tin chuyên sâu', 'Tìm kiếm thông minh', 'Giá tốt nhất khi mua 1 năm'] },
    { sku: 'PERPLEXITY-UG-1Y', slugVi: 'nang-cap-perplexity-pro-1-nam-lan-dau', slugEn: 'perplexity-pro-upgrade-1year-ft', nameVi: 'Nâng cấp Perplexity Pro 1 năm (đăng ký lần đầu)', nameEn: 'Upgrade Perplexity Pro 1 Year (First Time)', price: 890000, originalPrice: 2800000, planType: 'upgrade', planNameVi: 'Nâng cấp 1 năm', planNameEn: 'Upgrade 1 Year', thumbnail: '', sourceUrl: 'https://divineshop.vn/gh-perplexity-pro-12-thang-ft', features: ['Nâng cấp chính chủ lần đầu', 'Perplexity Copilot thông tin chuyên sâu'] },

    // === Midjourney ===
    { sku: 'MJ-BASIC-1M', slugVi: 'nang-cap-midjourney-basic-1-thang', slugEn: 'midjourney-basic-upgrade-1mo', nameVi: 'Nâng cấp Midjourney Basic 10$ 1 tháng', nameEn: 'Upgrade Midjourney Basic $10 1 Month', price: 890000, originalPrice: null, planType: 'upgrade', planNameVi: 'Nâng cấp Basic', planNameEn: 'Basic Upgrade', thumbnail: '', sourceUrl: 'https://divineshop.vn/nang-cap-midjourney-basic-1-thang', features: ['Tạo ảnh, video SD/HD', 'Hiểu ngôn ngữ tự nhiên tốt', 'Upload và trích xuất Style', 'Thư viện quản lý hình ảnh và Prompt', 'Tích hợp tham chiếu nhân vật và phong cách'] },
    { sku: 'MJ-STD-1M', slugVi: 'nang-cap-midjourney-standard-1-thang', slugEn: 'midjourney-standard-upgrade-1mo', nameVi: 'Nâng cấp Midjourney Standard 30$ 1 tháng', nameEn: 'Upgrade Midjourney Standard $30 1 Month', price: 890000, originalPrice: null, planType: 'upgrade', planNameVi: 'Nâng cấp Standard', planNameEn: 'Standard Upgrade', thumbnail: '', sourceUrl: 'https://divineshop.vn/nang-cap-midjourney-standard-1-thang', features: ['Tạo ảnh, video SD/HD', 'Giới hạn cao hơn gói Basic', 'Upload và trích xuất Style', 'Thư viện quản lý hình ảnh và Prompt'] },
    { sku: 'MJ-PRO-1M', slugVi: 'nang-cap-midjourney-pro-1-thang', slugEn: 'midjourney-pro-upgrade-1mo', nameVi: 'Nâng cấp Midjourney Pro 60$ 1 tháng', nameEn: 'Upgrade Midjourney Pro $60 1 Month', price: 890000, originalPrice: null, planType: 'upgrade', planNameVi: 'Nâng cấp Pro', planNameEn: 'Pro Upgrade', thumbnail: '', sourceUrl: 'https://divineshop.vn/nang-cap-midjourney-pro-1-thang', features: ['Tạo ảnh, video SD/HD', 'Giới hạn cao nhất', 'Upload và trích xuất Style', 'Thư viện quản lý hình ảnh và Prompt'] },

    // === Beautiful.ai ===
    { sku: 'BEAUTIFULAI-1Y', slugVi: 'beautiful-ai-edu-1-nam', slugEn: 'beautiful-ai-edu-1year', nameVi: 'Beautiful.ai Edu 1 năm', nameEn: 'Beautiful.ai Edu 1 Year', price: 890000, originalPrice: 2800000, planType: 'shared', planNameVi: 'Tài khoản Edu 1 năm', planNameEn: 'Edu Account 1 Year', thumbnail: '', sourceUrl: 'https://divineshop.vn/tai-khoan-beautiful-ai-1-nam', features: ['Thiết kế Slide thông minh và nhanh chóng', 'Căn chỉnh nội dung và thiết kế tự động', 'Xuất định dạng File Powerpoint', 'Kho Template phong phú', 'Phân tích tương tác người xem'] },

    // === Curiosity Pro ===
    { sku: 'CURIOSITY-14D', slugVi: 'curiosity-pro-14-ngay', slugEn: 'curiosity-pro-14days', nameVi: 'Curiosity Pro 14 ngày', nameEn: 'Curiosity Pro 14 Days', price: 255000, originalPrice: 510000, planType: 'shared', planNameVi: 'Tài khoản 14 ngày', planNameEn: 'Account 14 Days', thumbnail: '', sourceUrl: 'https://divineshop.vn/tai-khoan-curiosity-ai-14-ngay', features: ['Khả năng tìm kiếm mạnh mẽ', 'Phân tích, tổng hợp, gợi ý nội dung công việc', 'Kết nối đa nền tảng', 'Giúp bạn tiết kiệm thời gian'] },

    // === Lovable ===
    { sku: 'LOVABLE-PRO-1M', slugVi: 'lovable-pro-1-thang', slugEn: 'lovable-pro-1mo', nameVi: 'Lovable Pro 1 tháng', nameEn: 'Lovable Pro 1 Month', price: 255000, originalPrice: 510000, planType: 'shared', planNameVi: 'Tài khoản 1 tháng', planNameEn: 'Account 1 Month', thumbnail: '', sourceUrl: 'https://divineshop.vn/lovable-pro-1-thang-tai-khoan', features: ['Tạo ứng dụng web từ mô tả văn bản', 'Giao diện trực quan', 'Deploy nhanh chóng'] },
  ];

  for (const ai of aiProducts) {
    await prisma.product.upsert({
      where: { sku: ai.sku },
      update: {
        price: ai.price,
        originalPrice: ai.originalPrice,
        planType: ai.planType,
        planNameVi: ai.planNameVi,
        planNameEn: ai.planNameEn,
        gameInfo: { features: ai.features, sourceUrl: ai.sourceUrl },
      },
      create: {
        sku: ai.sku,
        slugVi: ai.slugVi,
        slugEn: ai.slugEn,
        nameVi: ai.nameVi,
        nameEn: ai.nameEn,
        descriptionVi: ai.features.join('. ') + '.',
        descriptionEn: ai.features.join('. ') + '.',
        price: ai.price,
        originalPrice: ai.originalPrice,
        type: 'GAME_ACCOUNT',
        categoryId: aiCategory.id,
        status: 'ACTIVE',
        stockCount: 99,
        thumbnail: ai.thumbnail,
        planType: ai.planType,
        planNameVi: ai.planNameVi,
        planNameEn: ai.planNameEn,
        gameInfo: { features: ai.features, sourceUrl: ai.sourceUrl },
      },
    });
  }
  console.log(`✅ ${aiProducts.length} AI products created (Divine Shop data)`);

  // ─── Design/Licensed Tools from Divine Shop ───
  const designProducts = [
    // === Canva Pro ===
    { sku: 'CANVA-1M', slugVi: 'canva-pro-1-thang', slugEn: 'canva-pro-1mo', nameVi: 'Canva Pro 1 tháng', nameEn: 'Canva Pro 1 Month', price: 25000, originalPrice: 150000, planType: 'shared', planNameVi: 'Tài khoản 1 tháng', planNameEn: 'Account 1 Month', thumbnail: '', sourceUrl: 'https://divineshop.vn/tai-khoan-canva-1-thang', features: ['Thiết kế Banner, Poster, bài đăng MXH', 'Thiết kế Slide trình chiếu', 'Tách nền cao cấp', 'Tạo, chỉnh sửa Video', 'Template cao cấp', 'Đổi kích cỡ thiết kế', 'Brand Kit', 'Tạo ảnh bằng AI'] },
    { sku: 'CANVA-1M-GH', slugVi: 'canva-pro-1-thang-gia-han', slugEn: 'canva-pro-1mo-renew', nameVi: 'Canva Pro 1 tháng (gia hạn)', nameEn: 'Canva Pro 1 Month (Renew)', price: 25000, originalPrice: 150000, planType: 'upgrade', planNameVi: 'Gia hạn 1 tháng', planNameEn: 'Renew 1 Month', thumbnail: '', sourceUrl: 'https://divineshop.vn/canvas-1-month', features: ['Gia hạn tài khoản Canva Pro', 'Template cao cấp', 'Tạo ảnh bằng AI'] },
    { sku: 'CANVA-1Y-GH', slugVi: 'canva-pro-1-nam-gia-han', slugEn: 'canva-pro-1year-renew', nameVi: 'Canva Pro 1 năm (gia hạn)', nameEn: 'Canva Pro 1 Year (Renew)', price: 25000, originalPrice: 150000, planType: 'upgrade', planNameVi: 'Gia hạn 1 năm', planNameEn: 'Renew 1 Year', thumbnail: '', sourceUrl: 'https://divineshop.vn/canvas-1-year', features: ['Gia hạn 1 năm', 'Tiết kiệm hơn so với mua từng tháng'] },
    { sku: 'CANVA-1M-3TV', slugVi: 'canva-pro-1-thang-3-thanh-vien', slugEn: 'canva-pro-1mo-3members', nameVi: 'Canva Pro 1 tháng - 3 thành viên', nameEn: 'Canva Pro 1 Month - 3 Members', price: 25000, originalPrice: 150000, planType: 'upgrade', planNameVi: 'Nhóm 3 thành viên', planNameEn: 'Team 3 Members', thumbnail: '', sourceUrl: 'https://divineshop.vn/canvas-1-month-3tv', features: ['Gia hạn nhóm 3 thành viên', 'Tất cả tính năng Canva Pro'] },
    { sku: 'CANVA-1M-5TV', slugVi: 'canva-pro-1-thang-5-thanh-vien', slugEn: 'canva-pro-1mo-5members', nameVi: 'Canva Pro 1 tháng - 5 thành viên', nameEn: 'Canva Pro 1 Month - 5 Members', price: 25000, originalPrice: 150000, planType: 'upgrade', planNameVi: 'Nhóm 5 thành viên', planNameEn: 'Team 5 Members', thumbnail: '', sourceUrl: 'https://divineshop.vn/canvas-1-month-5tv', features: ['Gia hạn nhóm 5 thành viên'] },
    { sku: 'CANVA-1M-10TV', slugVi: 'canva-pro-1-thang-10-thanh-vien', slugEn: 'canva-pro-1mo-10members', nameVi: 'Canva Pro 1 tháng - 10 thành viên', nameEn: 'Canva Pro 1 Month - 10 Members', price: 25000, originalPrice: 150000, planType: 'upgrade', planNameVi: 'Nhóm 10 thành viên', planNameEn: 'Team 10 Members', thumbnail: '', sourceUrl: 'https://divineshop.vn/canvas-1-month-10tv', features: ['Gia hạn nhóm 10 thành viên'] },

    // === Adobe Creative Cloud ===
    { sku: 'ADOBE-CC-1M', slugVi: 'adobe-cc-full-app-1-thang-code', slugEn: 'adobe-cc-fullapp-1mo-code', nameVi: 'Adobe CC Full App 100GB 1 tháng (Code)', nameEn: 'Adobe CC Full App 100GB 1 Month (Code)', price: 299000, originalPrice: 1500000, planType: 'code', planNameVi: 'Code kích hoạt 1 tháng', planNameEn: 'Activation Code 1 Month', thumbnail: '', sourceUrl: 'https://divineshop.vn/code-ay-dop-1m', features: ['Photoshop, Illustrator, InDesign', 'Premiere Pro, After Effects', 'Lightroom, XD, Express', 'Acrobat, Dreamweaver', 'Generative AI', '100GB Adobe Cloud'] },
    { sku: 'ADOBE-CC-3M', slugVi: 'adobe-cc-full-app-3-thang-code', slugEn: 'adobe-cc-fullapp-3mo-code', nameVi: 'Adobe CC Full App 100GB 3 tháng (Code)', nameEn: 'Adobe CC Full App 100GB 3 Months (Code)', price: 299000, originalPrice: 1500000, planType: 'code', planNameVi: 'Code kích hoạt 3 tháng', planNameEn: 'Activation Code 3 Months', thumbnail: '', sourceUrl: 'https://divineshop.vn/code-ay-dop-3m', features: ['Full App 3 tháng', 'Photoshop, Illustrator, Premiere Pro', '100GB Cloud'] },
    { sku: 'ADOBE-CC-1Y-1TB', slugVi: 'adobe-cc-full-app-1-nam-1-thiet-bi', slugEn: 'adobe-cc-fullapp-1year-1device', nameVi: 'Adobe CC Full App 80GB 1 năm 1 thiết bị (Share)', nameEn: 'Adobe CC Full App 80GB 1 Year 1 Device (Share)', price: 299000, originalPrice: 1500000, planType: 'shared', planNameVi: 'Tài khoản share 1 năm', planNameEn: 'Share Account 1 Year', thumbnail: '', sourceUrl: 'https://divineshop.vn/tai-khoan-ay-dop-1y-80gb-1tb', features: ['Full App 1 năm', '80GB Cloud', '1 thiết bị'] },
    { sku: 'ADOBE-CC-1Y-2TB', slugVi: 'adobe-cc-full-app-1-nam-2-thiet-bi', slugEn: 'adobe-cc-fullapp-1year-2device', nameVi: 'Adobe CC Full App 80GB 1 năm 2 thiết bị (Share)', nameEn: 'Adobe CC Full App 80GB 1 Year 2 Devices (Share)', price: 299000, originalPrice: 1500000, planType: 'shared', planNameVi: 'Tài khoản share 2 thiết bị', planNameEn: 'Share 2 Devices', thumbnail: '', sourceUrl: 'https://divineshop.vn/tai-khoan-ay-dop-1y-80gb', features: ['Full App 1 năm', '80GB Cloud', '2 thiết bị'] },
    { sku: 'ADOBE-CC-1M-5TB', slugVi: 'adobe-cc-full-app-1-thang-5-thiet-bi', slugEn: 'adobe-cc-fullapp-1mo-5device', nameVi: 'Adobe CC Full App 100GB 1 tháng 5 thiết bị', nameEn: 'Adobe CC Full App 100GB 1 Month 5 Devices', price: 299000, originalPrice: 1500000, planType: 'shared', planNameVi: 'Tài khoản 5 thiết bị', planNameEn: 'Account 5 Devices', thumbnail: '', sourceUrl: 'https://divineshop.vn/phan-mem-thiet-ke-full-app-100gb-cloud-1-thang-tai-khoan-5-thiet-bi', features: ['Full App 1 tháng', '100GB Cloud', '5 thiết bị'] },
    { sku: 'ADOBE-CC-UG-4M', slugVi: 'adobe-cc-nang-cap-4-thang-lan-dau', slugEn: 'adobe-cc-upgrade-4mo-ft', nameVi: 'Adobe CC Full App 100GB 4 tháng (Nâng cấp lần đầu)', nameEn: 'Adobe CC Full App 100GB 4 Months (First Time Upgrade)', price: 299000, originalPrice: 1500000, planType: 'upgrade', planNameVi: 'Nâng cấp lần đầu', planNameEn: 'First Time Upgrade', thumbnail: '', sourceUrl: 'https://divineshop.vn/phan-mem-thiet-ke-full-app-100gb-cloud-4-thang-goi-nang-cap-dang-ky-lan-dau', features: ['Nâng cấp chính chủ lần đầu', '100GB Cloud', '4 tháng'] },
    { sku: 'ADOBE-PHOTO-1M', slugVi: 'adobe-photography-1tb-1-thang', slugEn: 'adobe-photography-1tb-1mo', nameVi: 'Adobe Photography 1TB Cloud 1 tháng (Code)', nameEn: 'Adobe Photography 1TB Cloud 1 Month (Code)', price: 299000, originalPrice: 1500000, planType: 'code', planNameVi: 'Photography 1 tháng', planNameEn: 'Photography 1 Month', thumbnail: '', sourceUrl: 'https://divineshop.vn/code-ay-dop-photography-1-thang', features: ['Photoshop', 'Lightroom + Lightroom Classic', '1TB Cloud'] },
    { sku: 'ADOBE-PHOTO-3M', slugVi: 'adobe-photography-1tb-3-thang', slugEn: 'adobe-photography-1tb-3mo', nameVi: 'Adobe Photography 1TB Cloud 3 tháng (Code)', nameEn: 'Adobe Photography 1TB Cloud 3 Months (Code)', price: 299000, originalPrice: 1500000, planType: 'code', planNameVi: 'Photography 3 tháng', planNameEn: 'Photography 3 Months', thumbnail: '', sourceUrl: 'https://divineshop.vn/a-do-be-photography-1tb-cloud-3-thang-code-kich-hoat-clone', features: ['Photoshop', 'Lightroom + Lightroom Classic', '1TB Cloud', '3 tháng'] },

    // === CapCut Pro ===
    { sku: 'CAPCUT-7D', slugVi: 'capcut-pro-7-ngay', slugEn: 'capcut-pro-7days', nameVi: 'CapCut Pro 7 ngày', nameEn: 'CapCut Pro 7 Days', price: 19000, originalPrice: 55000, planType: 'shared', planNameVi: 'Tài khoản 7 ngày', planNameEn: 'Account 7 Days', thumbnail: '', sourceUrl: 'https://divineshop.vn/tk-cap-cut-pro-7d', features: ['Chỉnh sửa và thiết kế Video', 'Template cao cấp', 'Chỉnh sửa âm thanh nâng cao', 'AI tăng cường', '100GB lưu trữ đám mây'] },
    { sku: 'CAPCUT-28D', slugVi: 'capcut-pro-28-ngay', slugEn: 'capcut-pro-28days', nameVi: 'CapCut Pro 28 ngày', nameEn: 'CapCut Pro 28 Days', price: 19000, originalPrice: 55000, planType: 'shared', planNameVi: 'Tài khoản 28 ngày', planNameEn: 'Account 28 Days', thumbnail: '', sourceUrl: 'https://divineshop.vn/capcut-pro-28-ngay-tai-khoan', features: ['Chỉnh sửa Video', 'Template cao cấp', 'AI tăng cường'] },
    { sku: 'CAPCUT-35D', slugVi: 'capcut-pro-35-ngay', slugEn: 'capcut-pro-35days', nameVi: 'CapCut Pro 35 ngày', nameEn: 'CapCut Pro 35 Days', price: 79000, originalPrice: 200000, planType: 'shared', planNameVi: 'Tài khoản 35 ngày', planNameEn: 'Account 35 Days', thumbnail: '', sourceUrl: 'https://divineshop.vn/tk-cap-cut-pro-35d', features: ['Chỉnh sửa Video', 'Template cao cấp', '35 ngày sử dụng'] },
    { sku: 'CAPCUT-6M', slugVi: 'capcut-pro-6-thang', slugEn: 'capcut-pro-6mo', nameVi: 'CapCut Pro 6 tháng', nameEn: 'CapCut Pro 6 Months', price: 19000, originalPrice: 55000, planType: 'shared', planNameVi: 'Tài khoản 6 tháng', planNameEn: 'Account 6 Months', thumbnail: '', sourceUrl: 'https://divineshop.vn/capcut-pro-6-thang-tai-khoan', features: ['Chỉnh sửa Video 6 tháng', 'Template cao cấp', 'AI tăng cường'] },

    // === Freepik Premium ===
    { sku: 'FREEPIK-1D', slugVi: 'freepik-premium-1-ngay', slugEn: 'freepik-premium-1day', nameVi: 'Freepik Premium 1 ngày 3 thiết bị', nameEn: 'Freepik Premium 1 Day 3 Devices', price: 19000, originalPrice: 180000, planType: 'shared', planNameVi: 'Tài khoản 1 ngày', planNameEn: 'Account 1 Day', thumbnail: '', sourceUrl: 'https://divineshop.vn/tai-khoan-freepik-premium-1day', features: ['Vector, Illustration, Stock, Banner', 'AI tạo hình, Upscales', 'Trình chỉnh sửa Online', 'Không quảng cáo'] },
    { sku: 'FREEPIK-7D', slugVi: 'freepik-premium-7-ngay', slugEn: 'freepik-premium-7days', nameVi: 'Freepik Premium 7 ngày 1 thiết bị', nameEn: 'Freepik Premium 7 Days 1 Device', price: 49000, originalPrice: 180000, planType: 'shared', planNameVi: 'Tài khoản 7 ngày', planNameEn: 'Account 7 Days', thumbnail: '', sourceUrl: 'https://divineshop.vn/tai-khoan-freepik-premium-7days', features: ['Tài nguyên đồ họa cao cấp', 'AI tăng cường', '7 ngày sử dụng'] },
    { sku: 'FREEPIK-1M', slugVi: 'freepik-premium-1-thang', slugEn: 'freepik-premium-1mo', nameVi: 'Freepik Premium 1 tháng 1 thiết bị', nameEn: 'Freepik Premium 1 Month 1 Device', price: 149000, originalPrice: 300000, planType: 'shared', planNameVi: 'Tài khoản 1 tháng', planNameEn: 'Account 1 Month', thumbnail: '', sourceUrl: 'https://divineshop.vn/tai-khoan-freepik-premium-1m', features: ['Tài nguyên đồ họa cao cấp', '1 tháng sử dụng'] },
    { sku: 'FREEPIK-1Y', slugVi: 'freepik-premium-1-nam', slugEn: 'freepik-premium-1year', nameVi: 'Freepik Premium 1 năm 3 thiết bị', nameEn: 'Freepik Premium 1 Year 3 Devices', price: 149000, originalPrice: 300000, planType: 'shared', planNameVi: 'Tài khoản 1 năm', planNameEn: 'Account 1 Year', thumbnail: '', sourceUrl: 'https://divineshop.vn/acc-freepik-1-nam', features: ['Tài nguyên đồ họa cao cấp', '1 năm, 3 thiết bị'] },

    // === Figma ===
    { sku: 'FIGMA-EDU-UG-1Y', slugVi: 'nang-cap-figma-edu-1-nam', slugEn: 'figma-edu-upgrade-1year', nameVi: 'Nâng cấp Figma Edu 1 năm', nameEn: 'Upgrade Figma Edu 1 Year', price: 149000, originalPrice: 800000, planType: 'upgrade', planNameVi: 'Nâng cấp Edu 1 năm', planNameEn: 'Edu Upgrade 1 Year', thumbnail: '', sourceUrl: 'https://divineshop.vn/figma-edu-1y', features: ['Không giới hạn File và Folder', 'Prototyping nâng cao', 'Thư viện Team', '3000 AI Credit/tháng', 'FigJam, Figma Slide, Dev Mode, Figma Site'] },
    { sku: 'FIGMA-EDU-ACC-1Y', slugVi: 'tai-khoan-figma-edu-1-nam', slugEn: 'figma-edu-account-1year', nameVi: 'Tài khoản Figma Edu 1 năm', nameEn: 'Figma Edu Account 1 Year', price: 149000, originalPrice: 800000, planType: 'shared', planNameVi: 'Tài khoản Edu 1 năm', planNameEn: 'Edu Account 1 Year', thumbnail: '', sourceUrl: 'https://divineshop.vn/figma-edu-1-nam-tai-khoan', features: ['Không giới hạn File và Folder', 'Prototyping nâng cao', '3000 AI Credit/tháng'] },

    // === Framer Basic ===
    { sku: 'FRAMER-1Y', slugVi: 'nang-cap-framer-basic-1-nam', slugEn: 'framer-basic-upgrade-1year', nameVi: 'Nâng cấp Framer Basic 1 năm (đăng ký lần đầu)', nameEn: 'Upgrade Framer Basic 1 Year (First Time)', price: 149000, originalPrice: 800000, planType: 'upgrade', planNameVi: 'Nâng cấp lần đầu', planNameEn: 'First Time Upgrade', thumbnail: '', sourceUrl: 'https://divineshop.vn/framer-basic-1-nam-%E2%80%93-key-kich-hoat', features: ['Custom Domain', '30 Site Page', '1 CMS Collection', '10 GB/tháng', 'Bảo vệ trang bằng mật khẩu'] },

    // === Picsart Pro ===
    { sku: 'PICSART-7D', slugVi: 'picsart-pro-7-ngay', slugEn: 'picsart-pro-7days', nameVi: 'Picsart Pro 7 ngày', nameEn: 'Picsart Pro 7 Days', price: 19000, originalPrice: 180000, planType: 'shared', planNameVi: 'Tài khoản 7 ngày', planNameEn: 'Account 7 Days', thumbnail: '', sourceUrl: 'https://divineshop.vn/picsart-pro-7ngay', features: ['15 công cụ AI Generator', 'Xóa nền, đối tượng, tăng phân giải', '500 Credit AI', '20GB Cloud', 'Xuất nhiều định dạng'] },
    { sku: 'PICSART-1M', slugVi: 'picsart-pro-1-thang', slugEn: 'picsart-pro-1mo', nameVi: 'Picsart Pro 1 tháng', nameEn: 'Picsart Pro 1 Month', price: 19000, originalPrice: 180000, planType: 'shared', planNameVi: 'Tài khoản 1 tháng', planNameEn: 'Account 1 Month', thumbnail: '', sourceUrl: 'https://divineshop.vn/tai-khoan-picsart-pro-1-thang', features: ['15 công cụ AI Generator', 'Xóa nền, tăng phân giải', '500 Credit AI'] },
    { sku: 'PICSART-1Y', slugVi: 'picsart-pro-1-nam', slugEn: 'picsart-pro-1year', nameVi: 'Picsart Pro 1 năm', nameEn: 'Picsart Pro 1 Year', price: 19000, originalPrice: 180000, planType: 'shared', planNameVi: 'Tài khoản 1 năm', planNameEn: 'Account 1 Year', thumbnail: '', sourceUrl: 'https://divineshop.vn/picsart-pro-1-nam-tai-khoan', features: ['15 công cụ AI Generator', '1 năm sử dụng'] },

    // === Mobbin Pro ===
    { sku: 'MOBBIN-UG-1Y', slugVi: 'nang-cap-mobbin-pro-1-nam', slugEn: 'mobbin-pro-upgrade-1year', nameVi: 'Nâng cấp Mobbin Pro 1 năm', nameEn: 'Upgrade Mobbin Pro 1 Year', price: 149000, originalPrice: 800000, planType: 'upgrade', planNameVi: 'Nâng cấp 1 năm', planNameEn: 'Upgrade 1 Year', thumbnail: '', sourceUrl: 'https://divineshop.vn/nang-cap-mobbin-pro-1-nam', features: ['Truy cập tất cả ứng dụng và trang', 'Xem Design Flow', 'Không giới hạn Collection', 'Tải xuống nhiều màn hình', 'Lịch sử ứng dụng'] },
    { sku: 'MOBBIN-ACC-3M', slugVi: 'tai-khoan-mobbin-pro-3-thang', slugEn: 'mobbin-pro-account-3mo', nameVi: 'Tài khoản Mobbin Pro 3 tháng', nameEn: 'Mobbin Pro Account 3 Months', price: 149000, originalPrice: 800000, planType: 'shared', planNameVi: 'Tài khoản 3 tháng', planNameEn: 'Account 3 Months', thumbnail: '', sourceUrl: 'https://divineshop.vn/tai-khoan-mobbin-pro-3-thang', features: ['Truy cập tất cả ứng dụng', 'Xem Design Flow', '3 tháng sử dụng'] },

    // === Prezi Premium ===
    { sku: 'PREZI-14D', slugVi: 'prezi-premium-14-ngay', slugEn: 'prezi-premium-14days', nameVi: 'Prezi Premium 14 ngày', nameEn: 'Prezi Premium 14 Days', price: 19000, originalPrice: 320000, planType: 'shared', planNameVi: 'Tài khoản 14 ngày', planNameEn: 'Account 14 Days', thumbnail: '', sourceUrl: 'https://divineshop.vn/prezi-premium-14d-nang-cap-chinh-chu', features: ['Prezi AI không giới hạn', 'Tạo Video', 'Chuyển đổi từ PowerPoint', 'Hình ảnh, Icon, Background Premium', 'Xuất PDF', 'Thống kê bài thuyết trình'] },

    // === Doodly ===
    { sku: 'DOODLY-STD', slugVi: 'doodly-standard-vinh-vien', slugEn: 'doodly-standard-lifetime', nameVi: 'Doodly Standard vĩnh viễn', nameEn: 'Doodly Standard Lifetime', price: 599000, originalPrice: 4800000, planType: 'private', planNameVi: 'Vĩnh viễn Standard', planNameEn: 'Lifetime Standard', thumbnail: '', sourceUrl: 'https://divineshop.vn/tai-khoan-doodly-standard-vinh-vien', features: ['Tạo Video minh họa hoạt hình', 'Thư viện hình ảnh và âm thanh', 'Hoạt hình viết tay tùy chỉnh', 'Xuất Video chất lượng cao'] },
    { sku: 'DOODLY-ENT', slugVi: 'doodly-enterprise-vinh-vien', slugEn: 'doodly-enterprise-lifetime', nameVi: 'Doodly Enterprise vĩnh viễn', nameEn: 'Doodly Enterprise Lifetime', price: 990000, originalPrice: 6800000, planType: 'private', planNameVi: 'Vĩnh viễn Enterprise', planNameEn: 'Lifetime Enterprise', thumbnail: '', sourceUrl: 'https://divineshop.vn/tai-khoan-doodly%20-enterprise-vinh-vien', features: ['Tất cả tính năng Standard', 'Tính năng Enterprise nâng cao'] },
    { sku: 'DOODLY-RAINBOW', slugVi: 'doodly-rainbow-enterprise-vinh-vien', slugEn: 'doodly-rainbow-enterprise-lifetime', nameVi: 'Doodly Rainbow & Enterprise vĩnh viễn', nameEn: 'Doodly Rainbow & Enterprise Lifetime', price: 1790000, originalPrice: 8800000, planType: 'private', planNameVi: 'Vĩnh viễn Rainbow', planNameEn: 'Lifetime Rainbow', thumbnail: '', sourceUrl: 'https://divineshop.vn/tai-khoan-doodly%20-rainbow-enterprise-vinh-vien', features: ['Tất cả tính năng Enterprise', 'Thêm màu sắc Rainbow'] },

    // === Autodesk ===
    { sku: 'AUTODESK-1APP-1Y', slugVi: 'nang-cap-autodesk-1-ung-dung-1-nam', slugEn: 'autodesk-1app-upgrade-1year', nameVi: 'Nâng cấp Autodesk 1 ứng dụng 1 năm', nameEn: 'Upgrade Autodesk 1 App 1 Year', price: 390000, originalPrice: 41950000, planType: 'upgrade', planNameVi: 'Nâng cấp 1 ứng dụng', planNameEn: 'Upgrade 1 App', thumbnail: '', sourceUrl: 'https://divineshop.vn/nang-cap-autodesk-1nam', features: ['AutoCAD, Revit, Civil 3D', 'Maya, Arnold, 3ds Max', 'Flame', 'Chọn 1 ứng dụng tùy chọn'] },
    { sku: 'AUTOCAD-1Y', slugVi: 'nang-cap-autocad-1-nam', slugEn: 'autocad-upgrade-1year', nameVi: 'Nâng cấp AutoCAD 1 năm chính chủ', nameEn: 'Upgrade AutoCAD 1 Year', price: 390000, originalPrice: 41950000, planType: 'upgrade', planNameVi: 'Nâng cấp AutoCAD', planNameEn: 'AutoCAD Upgrade', thumbnail: '', sourceUrl: 'https://divineshop.vn/nang-cap-auto-cad-1nam', features: ['AutoCAD 1 năm chính chủ'] },
    { sku: 'REVIT-1Y', slugVi: 'nang-cap-revit-1-nam', slugEn: 'revit-upgrade-1year', nameVi: 'Nâng cấp Revit 1 năm chính chủ', nameEn: 'Upgrade Revit 1 Year', price: 390000, originalPrice: 62860000, planType: 'upgrade', planNameVi: 'Nâng cấp Revit', planNameEn: 'Revit Upgrade', thumbnail: '', sourceUrl: 'https://divineshop.vn/nang-cap-revit-1nam', features: ['Revit 1 năm chính chủ'] },
    { sku: 'MAYA-1Y', slugVi: 'nang-cap-maya-1-nam', slugEn: 'maya-upgrade-1year', nameVi: 'Nâng cấp Maya 1 năm chính chủ', nameEn: 'Upgrade Maya 1 Year', price: 390000, originalPrice: 41950000, planType: 'upgrade', planNameVi: 'Nâng cấp Maya', planNameEn: 'Maya Upgrade', thumbnail: '', sourceUrl: 'https://divineshop.vn/nang-cap-maya-1nam', features: ['Maya 1 năm chính chủ'] },
    { sku: '3DSMAX-1Y', slugVi: 'nang-cap-3ds-max-1-nam', slugEn: '3dsmax-upgrade-1year', nameVi: 'Nâng cấp 3ds Max 1 năm chính chủ', nameEn: 'Upgrade 3ds Max 1 Year', price: 390000, originalPrice: 41950000, planType: 'upgrade', planNameVi: 'Nâng cấp 3ds Max', planNameEn: '3ds Max Upgrade', thumbnail: '', sourceUrl: 'https://divineshop.vn/nang-cap-3ds-max-1nam', features: ['3ds Max 1 năm chính chủ'] },

    // === Wondershare Filmora ===
    { sku: 'FILMORA12-WIN-VV', slugVi: 'filmora-12-windows-vinh-vien', slugEn: 'filmora-12-windows-lifetime', nameVi: 'Filmora 12 (Windows) vĩnh viễn', nameEn: 'Filmora 12 (Windows) Lifetime', price: 490000, originalPrice: 1900000, planType: 'private', planNameVi: 'Vĩnh viễn Windows', planNameEn: 'Lifetime Windows', thumbnail: '', sourceUrl: 'https://divineshop.vn/tai-khoan-filmora-12-vinh-vien-windows', features: ['Giao diện đơn giản', 'Edit Video mạnh mẽ', 'Bộ âm thanh đầy đủ', 'Windows'] },
    { sku: 'FILMORA12-MAC-VV', slugVi: 'filmora-12-macos-vinh-vien', slugEn: 'filmora-12-macos-lifetime', nameVi: 'Filmora 12 (macOS) vĩnh viễn', nameEn: 'Filmora 12 (macOS) Lifetime', price: 490000, originalPrice: 1900000, planType: 'private', planNameVi: 'Vĩnh viễn macOS', planNameEn: 'Lifetime macOS', thumbnail: '', sourceUrl: 'https://divineshop.vn/tai-khoan-filmora-12-vinh-vien-macos', features: ['Giao diện đơn giản', 'Edit Video mạnh mẽ', 'macOS'] },
    { sku: 'FILMORA14-WIN-1Y', slugVi: 'filmora-14-windows-1-nam', slugEn: 'filmora-14-windows-1year', nameVi: 'Filmora 14 (1 năm) Windows', nameEn: 'Filmora 14 (1 Year) Windows', price: 199000, originalPrice: 900000, planType: 'shared', planNameVi: 'Tài khoản 1 năm', planNameEn: 'Account 1 Year', thumbnail: '', sourceUrl: 'https://divineshop.vn/tk-filmora-12-1y-win', features: ['Credit dùng AI', 'Edit Video mạnh mẽ', 'Windows, 1 năm'] },
    { sku: 'FILMORA14-MAC-1Y', slugVi: 'filmora-14-macos-1-nam', slugEn: 'filmora-14-macos-1year', nameVi: 'Filmora 14 (1 năm) macOS', nameEn: 'Filmora 14 (1 Year) macOS', price: 199000, originalPrice: 900000, planType: 'shared', planNameVi: 'Tài khoản 1 năm', planNameEn: 'Account 1 Year', thumbnail: '', sourceUrl: 'https://divineshop.vn/tk-filmora-12-1y-mac', features: ['Credit dùng AI', 'Edit Video mạnh mẽ', 'macOS, 1 năm'] },
    { sku: 'FILMORA14-WIN-1Y-CODE', slugVi: 'filmora-14-windows-1-nam-code', slugEn: 'filmora-14-windows-1year-code', nameVi: 'Filmora 14 - 1 năm - Windows (Code)', nameEn: 'Filmora 14 - 1 Year - Windows (Code)', price: 449000, originalPrice: 1600000, planType: 'code', planNameVi: 'Code kích hoạt 1 năm', planNameEn: 'Activation Code 1 Year', thumbnail: '', sourceUrl: 'https://divineshop.vn/gh-filmora-14-1y-win', features: ['Code kích hoạt chính chủ', 'Windows, 1 năm'] },
    { sku: 'FILMORA14-WIN-VV-CODE', slugVi: 'filmora-14-windows-vinh-vien-code', slugEn: 'filmora-14-windows-lifetime-code', nameVi: 'Filmora 14 vĩnh viễn - Windows (Code)', nameEn: 'Filmora 14 Lifetime - Windows (Code)', price: 849000, originalPrice: 2500000, planType: 'code', planNameVi: 'Code vĩnh viễn', planNameEn: 'Lifetime Code', thumbnail: '', sourceUrl: 'https://divineshop.vn/gh-filmora-14-vv-win', features: ['Code kích hoạt vĩnh viễn', 'Windows'] },

    // === Gamma Pro ===
    { sku: 'GAMMA-PRO-1Y', slugVi: 'nang-cap-gamma-pro-1-nam', slugEn: 'gamma-pro-upgrade-1year', nameVi: 'Nâng cấp Gamma Pro 1 năm', nameEn: 'Upgrade Gamma Pro 1 Year', price: 490000, originalPrice: 1900000, planType: 'upgrade', planNameVi: 'Nâng cấp 1 năm', planNameEn: 'Upgrade 1 Year', thumbnail: '', sourceUrl: 'https://divineshop.vn/nang-cap-gamma-pro-1-nam', features: ['Tạo Slide tự động với AI', 'Thư viện Template phong phú', 'Thiết kế hiện đại', 'Hỗ trợ đa nền tảng', 'Phân tích hiệu quả trình bày'] },

    // === Photoroom ===
    { sku: 'PHOTOROOM-7D', slugVi: 'photoroom-7-ngay', slugEn: 'photoroom-7days', nameVi: 'Photoroom 7 ngày', nameEn: 'Photoroom 7 Days', price: 490000, originalPrice: 1900000, planType: 'shared', planNameVi: 'Tài khoản 7 ngày', planNameEn: 'Account 7 Days', thumbnail: '', sourceUrl: 'https://divineshop.vn/tai-khoan-photoroom-7-ngay', features: ['Xóa/ghép nền tự động', 'Giao diện đơn giản', 'Chỉnh sửa dễ dàng', 'Hỗ trợ nhiều định dạng', 'Đa nền tảng'] },
    { sku: 'PHOTOROOM-UG-1Y', slugVi: 'nang-cap-photoroom-1-nam', slugEn: 'photoroom-upgrade-1year', nameVi: 'Nâng cấp Photoroom 1 năm', nameEn: 'Upgrade Photoroom 1 Year', price: 490000, originalPrice: 1900000, planType: 'upgrade', planNameVi: 'Nâng cấp 1 năm', planNameEn: 'Upgrade 1 Year', thumbnail: '', sourceUrl: 'https://divineshop.vn/photoroom-1-nam-nang-cap-chinh-chu', features: ['Nâng cấp chính chủ 1 năm', 'Xóa/ghép nền tự động'] },
  ];

  for (const tool of designProducts) {
    await prisma.product.upsert({
      where: { sku: tool.sku },
      update: {
        price: tool.price,
        originalPrice: tool.originalPrice,
        planType: tool.planType,
        planNameVi: tool.planNameVi,
        planNameEn: tool.planNameEn,
        gameInfo: { features: tool.features, sourceUrl: tool.sourceUrl },
      },
      create: {
        sku: tool.sku,
        slugVi: tool.slugVi,
        slugEn: tool.slugEn,
        nameVi: tool.nameVi,
        nameEn: tool.nameEn,
        descriptionVi: tool.features.join('. ') + '.',
        descriptionEn: tool.features.join('. ') + '.',
        price: tool.price,
        originalPrice: tool.originalPrice,
        type: 'GAME_ACCOUNT',
        categoryId: designToolsCategory.id,
        status: 'ACTIVE',
        stockCount: 99,
        thumbnail: tool.thumbnail,
        planType: tool.planType,
        planNameVi: tool.planNameVi,
        planNameEn: tool.planNameEn,
        gameInfo: { features: tool.features, sourceUrl: tool.sourceUrl },
      },
    });
  }
  console.log(`✅ ${designProducts.length} Design/Licensed Tool products created (Divine Shop data)`);

  // ─── Streaming & Entertainment Products (EmpireTech data) ───
  const streamingProducts = [
    { sku: 'SPOTIFY-FAM-ADD', slugVi: 'spotify-premium-add-family', slugEn: 'spotify-premium-add-family', nameVi: 'Spotify Premium chính chủ add family', nameEn: 'Spotify Premium Add Family', price: 180000, originalPrice: 280000, planType: 'upgrade', planNameVi: '6T/12T', planNameEn: '6M/12M', thumbnail: '', features: ['Spotify Premium chính chủ', 'Add vào Family Plan', '6 tháng hoặc 12 tháng'] },
    { sku: 'SPOTIFY-PERSONAL', slugVi: 'spotify-premium-ca-nhan', slugEn: 'spotify-premium-personal', nameVi: 'Spotify Premium chính chủ cá nhân ổn định', nameEn: 'Spotify Premium Personal Stable', price: 260000, originalPrice: 360000, planType: 'private', planNameVi: '6T/12T', planNameEn: '6M/12M', thumbnail: '', features: ['Spotify Premium cá nhân', 'Ổn định, chính chủ', '6 tháng hoặc 12 tháng'] },
    { sku: 'SPOTIFY-FAM-5', slugVi: 'fam-spotify-5-thanh-vien', slugEn: 'spotify-family-5-members', nameVi: 'Fam Spotify 5 thành viên', nameEn: 'Spotify Family 5 Members', price: 200000, originalPrice: 630000, planType: 'shared', planNameVi: 'Family 5 TV', planNameEn: 'Family 5 Members', thumbnail: '', features: ['Spotify Family 5 thành viên', 'Premium cho cả nhóm'] },
    { sku: 'YOUTUBE-PREMIUM', slugVi: 'youtube-premium-chinh-chu', slugEn: 'youtube-premium-owner', nameVi: 'Youtube Premium chính chủ', nameEn: 'YouTube Premium Owner', price: 185000, originalPrice: 180000, planType: 'upgrade', planNameVi: '6T/12T', planNameEn: '6M/12M', thumbnail: '', features: ['YouTube Premium chính chủ', 'Không quảng cáo', 'YouTube Music Premium'] },
    { sku: 'YOUTUBE-PREMIUM-PRIVATE', slugVi: 'youtube-premium-cap-san-rieng-tu', slugEn: 'youtube-premium-private', nameVi: 'Youtube Premium cấp sẵn riêng tư', nameEn: 'YouTube Premium Private Account', price: 149000, originalPrice: null, planType: 'shared', planNameVi: 'Cấp sẵn', planNameEn: 'Pre-made', thumbnail: '', features: ['YouTube Premium cấp sẵn', 'Tài khoản riêng tư'] },
    { sku: 'NETFLIX-SLOT', slugVi: 'netflix-slot-family-1-slot', slugEn: 'netflix-family-slot', nameVi: 'Netflix Slot Family 1 SLOT XIN CÁ NHÂN', nameEn: 'Netflix Family 1 Slot Personal', price: 100000, originalPrice: null, planType: 'shared', planNameVi: '1 tháng', planNameEn: '1 Month', thumbnail: '', features: ['Netflix Family 1 Slot', 'Xin cá nhân'] },
    { sku: 'VIEON-VIP', slugVi: 'vieon-vip-chinh-chu', slugEn: 'vieon-vip-owner', nameVi: 'Vieon VIP chính chủ', nameEn: 'Vieon VIP Owner', price: 160000, originalPrice: null, planType: 'private', planNameVi: '6 tháng', planNameEn: '6 Months', thumbnail: '', features: ['Vieon VIP chính chủ', '6 tháng sử dụng'] },
    { sku: 'VIEON-HBO', slugVi: 'vieon-hbo-chinh-chu', slugEn: 'vieon-hbo-owner', nameVi: 'Vieon HBO chính chủ', nameEn: 'Vieon HBO Owner', price: 260000, originalPrice: null, planType: 'private', planNameVi: '6 tháng', planNameEn: '6 Months', thumbnail: '', features: ['Vieon HBO chính chủ', '6 tháng'] },
    { sku: 'VIEON-ALLACCESS', slugVi: 'vieon-all-access', slugEn: 'vieon-all-access', nameVi: 'Vieon All Access', nameEn: 'Vieon All Access', price: 310000, originalPrice: 500000, planType: 'private', planNameVi: '3T/6T', planNameEn: '3M/6M', thumbnail: '', features: ['Vieon All Access', '3 tháng hoặc 6 tháng'] },
    { sku: 'VIEON-HBO-MAX', slugVi: 'vieon-vip-hbo-max-cap-san', slugEn: 'vieon-hbo-max-premade', nameVi: 'VIEON VIP HBO Max cấp sẵn', nameEn: 'Vieon VIP HBO Max Pre-made', price: 150000, originalPrice: null, planType: 'shared', planNameVi: '12 tháng', planNameEn: '12 Months', thumbnail: '', features: ['VIEON VIP HBO Max', 'Cấp sẵn 12 tháng'] },
    { sku: 'KPLUS-TRONVEN', slugVi: 'k-plus-tron-ven-2-man', slugEn: 'kplus-full-2-screens', nameVi: 'K+ trọn vẹn xem 2 màn cùng lúc', nameEn: 'K+ Full 2 Screens Simultaneous', price: 400000, originalPrice: 600000, planType: 'private', planNameVi: '3T/6T', planNameEn: '3M/6M', thumbnail: '', features: ['K+ trọn vẹn', 'Xem 2 màn cùng lúc'] },
    { sku: 'MYTV-SCTV', slugVi: 'mytv-goi-sctv', slugEn: 'mytv-sctv-package', nameVi: 'MyTV gói SCTV', nameEn: 'MyTV SCTV Package', price: 170000, originalPrice: null, planType: 'shared', planNameVi: '6 tháng', planNameEn: '6 Months', thumbnail: '', features: ['MyTV gói SCTV', '6 tháng'] },
    { sku: 'MYTV-SPORT', slugVi: 'mytv-goi-sport', slugEn: 'mytv-sport-package', nameVi: 'MyTV gói Sport', nameEn: 'MyTV Sport Package', price: 155000, originalPrice: null, planType: 'shared', planNameVi: '1 tháng', planNameEn: '1 Month', thumbnail: '', features: ['MyTV gói Sport', '1 tháng'] },
    { sku: 'AMAZON-PRIME', slugVi: 'amazon-prime-videos', slugEn: 'amazon-prime-videos', nameVi: 'Amazon Prime Videos', nameEn: 'Amazon Prime Videos', price: 115000, originalPrice: 145000, planType: 'shared', planNameVi: '3T/6T', planNameEn: '3M/6M', thumbnail: '', features: ['Amazon Prime Videos', '3 tháng hoặc 6 tháng'] },
    { sku: 'SLING-TV', slugVi: 'sling-tv-blue-organ', slugEn: 'sling-tv-blue-organ', nameVi: 'Sling TV (BLUE VÀ ORGAN)', nameEn: 'Sling TV (Blue & Orange)', price: 200000, originalPrice: null, planType: 'shared', planNameVi: '12 tháng', planNameEn: '12 Months', thumbnail: '', features: ['Sling TV Blue và Orange', '12 tháng'] },
    { sku: 'WWE-NETWORK', slugVi: 'wwe-network', slugEn: 'wwe-network', nameVi: 'WWE-Network', nameEn: 'WWE Network', price: 210000, originalPrice: null, planType: 'shared', planNameVi: '12 tháng', planNameEn: '12 Months', thumbnail: '', features: ['WWE Network Premium', '12 tháng'] },
    { sku: 'NBA-LEAGUEPASS', slugVi: 'nba-league-pass-premium', slugEn: 'nba-league-pass-premium', nameVi: 'NBA League Pass PREMIUM', nameEn: 'NBA League Pass Premium', price: 260000, originalPrice: null, planType: 'shared', planNameVi: '12 tháng', planNameEn: '12 Months', thumbnail: '', features: ['NBA League Pass Premium', '12 tháng'] },
    { sku: 'TIDAL-HIFI', slugVi: 'tidal-hifi-plus-chinh-chu', slugEn: 'tidal-hifi-plus-owner', nameVi: 'Tidal Hifi Plus chính chủ', nameEn: 'Tidal HiFi Plus Owner', price: 310000, originalPrice: 450000, planType: 'private', planNameVi: '6T/12T', planNameEn: '6M/12M', thumbnail: '', features: ['Tidal HiFi Plus chính chủ', 'Âm thanh chất lượng cao'] },
    { sku: 'SOUNDCLOUD-GO', slugVi: 'soundcloud-cap-san', slugEn: 'soundcloud-premade', nameVi: 'SoundCloud cấp sẵn', nameEn: 'SoundCloud Pre-made', price: 330000, originalPrice: null, planType: 'shared', planNameVi: '6 tháng', planNameEn: '6 Months', thumbnail: '', features: ['SoundCloud Go+', '6 tháng'] },
    { sku: 'APPLE-MUSIC', slugVi: 'apple-music-chinh-chu', slugEn: 'apple-music-owner', nameVi: 'Apple Music 6 tháng/12 tháng chính chủ', nameEn: 'Apple Music Owner 6M/12M', price: 200000, originalPrice: 250000, planType: 'private', planNameVi: '6T/12T', planNameEn: '6M/12M', thumbnail: '', features: ['Apple Music chính chủ', '6 tháng hoặc 12 tháng'] },
    { sku: 'YOUSICIAN-PREMIUM', slugVi: 'yousician-premium-cap-san', slugEn: 'yousician-premium-premade', nameVi: 'YOUSICIAN PREMIUM cấp sẵn', nameEn: 'Yousician Premium Pre-made', price: 200000, originalPrice: 330000, planType: 'shared', planNameVi: '6T/12T', planNameEn: '6M/12M', thumbnail: '', features: ['Yousician Premium', 'Học nhạc cụ online'] },
    { sku: 'DISNEY-PLUS', slugVi: 'disney-plus-cap-san', slugEn: 'disney-plus-premade', nameVi: 'Disney Plus cấp sẵn', nameEn: 'Disney+ Pre-made', price: 230000, originalPrice: null, planType: 'shared', planNameVi: '12 tháng', planNameEn: '12 Months', thumbnail: '', features: ['Disney+ Premium', '12 tháng'] },
    { sku: 'IQUIYI', slugVi: 'iquiyi-cap-san', slugEn: 'iqiyi-premade', nameVi: 'Iquiyi cấp sẵn', nameEn: 'iQIYI Pre-made', price: 139000, originalPrice: null, planType: 'shared', planNameVi: '12T/1T', planNameEn: '12M/1M', thumbnail: '', features: ['iQIYI VIP', '12 tháng hoặc 1 tháng'] },
  ];

  for (const sp of streamingProducts) {
    await prisma.product.upsert({
      where: { sku: sp.sku },
      update: { price: sp.price, originalPrice: sp.originalPrice, planType: sp.planType, planNameVi: sp.planNameVi, planNameEn: sp.planNameEn, gameInfo: { features: sp.features } },
      create: {
        sku: sp.sku, slugVi: sp.slugVi, slugEn: sp.slugEn, nameVi: sp.nameVi, nameEn: sp.nameEn,
        ...generateSEO(sp),
        price: sp.price, originalPrice: sp.originalPrice, type: 'GAME_ACCOUNT',
        categoryId: streamingCategory.id, status: 'ACTIVE', stockCount: 99,
        thumbnail: sp.thumbnail, planType: sp.planType, planNameVi: sp.planNameVi, planNameEn: sp.planNameEn,
        gameInfo: { features: sp.features },
      },
    });
  }
  console.log(`✅ ${streamingProducts.length} Streaming products created`);

  // ─── Education & Learning Products (EmpireTech data) ───
  const educationProducts = [
    { sku: 'UDEMY-BIZ', slugVi: 'udemy-business-cap-san', slugEn: 'udemy-business-premade', nameVi: 'Udemy Business cấp sẵn', nameEn: 'Udemy Business Pre-made', price: 350000, originalPrice: null, planType: 'shared', planNameVi: '6 tháng', planNameEn: '6 Months', features: ['Udemy Business', 'Truy cập toàn bộ khoá học', '6 tháng'] },
    { sku: 'QUIZLET-PREMIUM', slugVi: 'quizlet-premium-chinh-chu', slugEn: 'quizlet-premium-owner', nameVi: 'Quizlet Premium chính chủ', nameEn: 'Quizlet Premium Owner', price: 190000, originalPrice: null, planType: 'private', planNameVi: '12 tháng', planNameEn: '12 Months', features: ['Quizlet Premium chính chủ', '12 tháng'] },
    { sku: 'ELSA-PREMIUM', slugVi: 'elsa-premium-chinh-chu', slugEn: 'elsa-premium-owner', nameVi: 'Elsa Premium chính chủ', nameEn: 'ELSA Premium Owner', price: 510000, originalPrice: null, planType: 'private', planNameVi: '12 tháng', planNameEn: '12 Months', features: ['ELSA Premium chính chủ', 'Luyện phát âm tiếng Anh AI', '12 tháng'] },
    { sku: 'ELSA-PRO', slugVi: 'elsa-pro-chinh-chu', slugEn: 'elsa-pro-owner', nameVi: 'Elsa Pro chính chủ', nameEn: 'ELSA Pro Owner', price: 420000, originalPrice: null, planType: 'private', planNameVi: '12 tháng', planNameEn: '12 Months', features: ['ELSA Pro chính chủ', 'Luyện phát âm tiếng Anh', '12 tháng'] },
    { sku: 'DUOLINGO-SUPER', slugVi: 'duolingo-super-chinh-chu', slugEn: 'duolingo-super-owner', nameVi: 'Duolingo Super chính chủ cá nhân', nameEn: 'Duolingo Super Personal Owner', price: 170000, originalPrice: null, planType: 'private', planNameVi: '12 tháng', planNameEn: '12 Months', features: ['Duolingo Super chính chủ', 'Không quảng cáo', '12 tháng'] },
    { sku: 'DUOLINGO-FAM-5', slugVi: 'fam-duolingo-5-thanh-vien', slugEn: 'duolingo-family-5-members', nameVi: 'Fam Duolingo 5 thành viên', nameEn: 'Duolingo Family 5 Members', price: 500000, originalPrice: null, planType: 'shared', planNameVi: '12 tháng', planNameEn: '12 Months', features: ['Duolingo Family 5 thành viên', '12 tháng'] },
    { sku: 'CODEACADEMY', slugVi: 'code-academy-cap-san', slugEn: 'codecademy-premade', nameVi: 'Code Academy cấp sẵn', nameEn: 'Codecademy Pre-made', price: 250000, originalPrice: null, planType: 'shared', planNameVi: '12 tháng', planNameEn: '12 Months', features: ['Codecademy Pro', 'Học lập trình online', '12 tháng'] },
    { sku: 'DATACAMP', slugVi: 'data-camp-cap-san', slugEn: 'datacamp-premade', nameVi: 'Data Camp cấp sẵn', nameEn: 'DataCamp Pre-made', price: 250000, originalPrice: null, planType: 'shared', planNameVi: '12 tháng', planNameEn: '12 Months', features: ['DataCamp Premium', 'Học Data Science', '12 tháng'] },
    { sku: 'SKILLSHARE', slugVi: 'skillshare-cap-san', slugEn: 'skillshare-premade', nameVi: 'Skillshare cấp sẵn', nameEn: 'Skillshare Pre-made', price: 250000, originalPrice: null, planType: 'shared', planNameVi: '12 tháng', planNameEn: '12 Months', features: ['Skillshare Premium', 'Khoá học sáng tạo', '12 tháng'] },
    { sku: 'MASTERCLASS', slugVi: 'master-class-cap-san', slugEn: 'masterclass-premade', nameVi: 'Master Class cấp sẵn', nameEn: 'MasterClass Pre-made', price: 250000, originalPrice: null, planType: 'shared', planNameVi: '12 tháng', planNameEn: '12 Months', features: ['MasterClass Premium', 'Học từ chuyên gia', '12 tháng'] },
    { sku: 'TURNITIN', slugVi: 'turnitin-chinh-chu', slugEn: 'turnitin-owner', nameVi: 'Turnitin chính chủ', nameEn: 'Turnitin Owner', price: 200000, originalPrice: 280000, planType: 'private', planNameVi: '6T/12T', planNameEn: '6M/12M', features: ['Turnitin chính chủ', 'Kiểm tra đạo văn', '6 tháng hoặc 12 tháng'] },
    { sku: 'COURSERA-BIZ', slugVi: 'coursera-business-chinh-chu', slugEn: 'coursera-business-owner', nameVi: 'Coursera Business chính chủ', nameEn: 'Coursera Business Owner', price: 250000, originalPrice: 450000, planType: 'private', planNameVi: '3T/6T', planNameEn: '3M/6M', features: ['Coursera Business chính chủ', 'Truy cập toàn bộ khoá học', '3 tháng hoặc 6 tháng'] },
    { sku: 'LINKEDIN-BIZ', slugVi: 'linkedin-business-chinh-chu', slugEn: 'linkedin-business-owner', nameVi: 'Linkedin Business chính chủ', nameEn: 'LinkedIn Business Owner', price: 900000, originalPrice: 1650000, planType: 'private', planNameVi: '6T/12T', planNameEn: '6M/12M', features: ['LinkedIn Business chính chủ', 'LinkedIn Learning', 'InMail Credits', '6 tháng hoặc 12 tháng'] },
  ];

  for (const ep of educationProducts) {
    await prisma.product.upsert({
      where: { sku: ep.sku },
      update: { price: ep.price, originalPrice: ep.originalPrice, planType: ep.planType, planNameVi: ep.planNameVi, planNameEn: ep.planNameEn, gameInfo: { features: ep.features } },
      create: {
        sku: ep.sku, slugVi: ep.slugVi, slugEn: ep.slugEn, nameVi: ep.nameVi, nameEn: ep.nameEn,
        ...generateSEO(ep),
        price: ep.price, originalPrice: ep.originalPrice, type: 'GAME_ACCOUNT',
        categoryId: educationCategory.id, status: 'ACTIVE', stockCount: 99,
        thumbnail: '', planType: ep.planType, planNameVi: ep.planNameVi, planNameEn: ep.planNameEn,
        gameInfo: { features: ep.features },
      },
    });
  }
  console.log(`✅ ${educationProducts.length} Education products created`);

  // ─── AI & Productivity Products (EmpireTech data - additions) ───
  // NOTE: Products are now correctly categorized. Removed non-AI items to proper categories below.
  const aiExtraProducts = [
    { sku: 'GPT-UPGRADE-CC', slugVi: 'gpt-nang-cap-chinh-chu', slugEn: 'gpt-upgrade-owner', nameVi: 'GPT nâng cấp chính chủ', nameEn: 'GPT Upgrade Owner', price: 390000, originalPrice: null, planType: 'upgrade', planNameVi: '1 tháng', planNameEn: '1 Month', features: ['Nâng cấp GPT chính chủ', '1 tháng'] },
    { sku: 'GRAMMARLY-AI', slugVi: 'grammarly-cap-san-co-ai', slugEn: 'grammarly-premade-ai', nameVi: 'Grammarly cấp sẵn (Có AI)', nameEn: 'Grammarly Pre-made (with AI)', price: 149000, originalPrice: null, planType: 'shared', planNameVi: '12 tháng', planNameEn: '12 Months', features: ['Grammarly Premium + AI', 'Kiểm tra ngữ pháp', 'Viết lại với AI', '12 tháng'] },
    { sku: 'QUILLBOT-PREMIUM', slugVi: 'quillbot-premium-cap-san', slugEn: 'quillbot-premium-premade', nameVi: 'Quillbot Premium cấp sẵn', nameEn: 'QuillBot Premium Pre-made', price: 110000, originalPrice: 150000, planType: 'shared', planNameVi: '6T/12T', planNameEn: '6M/12M', features: ['QuillBot Premium', 'Paraphrase không giới hạn', '6 tháng hoặc 12 tháng'] },
    { sku: 'GEMINI-ADVANCED', slugVi: 'gemini-ai-advanced-add-mail', slugEn: 'gemini-ai-advanced-add-mail', nameVi: 'Gemini AI Advanced add mail chính chủ', nameEn: 'Gemini AI Advanced Add Mail Owner', price: 200000, originalPrice: null, planType: 'upgrade', planNameVi: '12 tháng', planNameEn: '12 Months', features: ['Gemini AI Advanced', 'Add mail chính chủ', '12 tháng'] },
    { sku: 'POE-UPGRADE', slugVi: 'poe-nang-chinh-chu', slugEn: 'poe-upgrade-owner', nameVi: 'Poe nâng chính chủ', nameEn: 'Poe Upgrade Owner', price: 360000, originalPrice: null, planType: 'upgrade', planNameVi: '1 tháng', planNameEn: '1 Month', features: ['Poe nâng cấp chính chủ', 'Truy cập GPT-4, Claude, Gemini', '1 tháng'] },
  ];

  for (const ai of aiExtraProducts) {
    await prisma.product.upsert({
      where: { sku: ai.sku },
      update: { price: ai.price, originalPrice: ai.originalPrice, planType: ai.planType, planNameVi: ai.planNameVi, planNameEn: ai.planNameEn, gameInfo: { features: ai.features } },
      create: {
        sku: ai.sku, slugVi: ai.slugVi, slugEn: ai.slugEn, nameVi: ai.nameVi, nameEn: ai.nameEn,
        ...generateSEO(ai),
        price: ai.price, originalPrice: ai.originalPrice, type: 'GAME_ACCOUNT',
        categoryId: aiCategory.id, status: 'ACTIVE', stockCount: 99,
        thumbnail: '', planType: ai.planType, planNameVi: ai.planNameVi, planNameEn: ai.planNameEn,
        gameInfo: { features: ai.features },
      },
    });
  }
  console.log(`✅ ${aiExtraProducts.length} AI/Productivity extra products created`);

  // ─── VPN & Security Products (EmpireTech data) ───
  const vpnProducts = [
    { sku: 'HMA-VPN', slugVi: 'hma-vpn-cap-san', slugEn: 'hma-vpn-premade', nameVi: 'HMA VPN cấp sẵn', nameEn: 'HMA VPN Pre-made', price: 40000, originalPrice: 150000, planType: 'shared', planNameVi: '1T/12T', planNameEn: '1M/12M', features: ['HMA VPN', '1 tháng hoặc 12 tháng'] },
    { sku: 'EXPRESS-VPN', slugVi: 'express-vpn-cap-san', slugEn: 'expressvpn-premade', nameVi: 'Express VPN cấp sẵn', nameEn: 'ExpressVPN Pre-made', price: 40000, originalPrice: 150000, planType: 'shared', planNameVi: '1T/12T', planNameEn: '1M/12M', features: ['ExpressVPN Premium', '1 tháng hoặc 12 tháng'] },
    { sku: 'NORD-VPN', slugVi: 'nord-vpn-cap-san', slugEn: 'nordvpn-premade', nameVi: 'NORD VPN cấp sẵn', nameEn: 'NordVPN Pre-made', price: 110000, originalPrice: 150000, planType: 'shared', planNameVi: '6T/12T', planNameEn: '6M/12M', features: ['NordVPN Premium', '6 tháng hoặc 12 tháng'] },
    { sku: 'CF-WARP-VPN', slugVi: 'cloudflare-1111-vpn-chinh-chu', slugEn: 'cloudflare-warp-vpn-owner', nameVi: 'Cloudflare 1.1.1.1 VPN chính chủ', nameEn: 'Cloudflare 1.1.1.1 WARP+ Owner', price: 120000, originalPrice: null, planType: 'private', planNameVi: 'Vĩnh viễn', planNameEn: 'Lifetime', features: ['Cloudflare 1.1.1.1 WARP+', 'Vĩnh viễn'] },
    { sku: 'TUNNELBEAR-VPN', slugVi: 'tunnel-bear-vpn-cap-san', slugEn: 'tunnelbear-vpn-premade', nameVi: 'Tunnel Bear VPN cấp sẵn', nameEn: 'TunnelBear VPN Pre-made', price: 150000, originalPrice: null, planType: 'shared', planNameVi: '12 tháng', planNameEn: '12 Months', features: ['TunnelBear VPN', '12 tháng'] },
    { sku: 'CYBERGHOST-VPN', slugVi: 'cyberghost-vpn-cap-san', slugEn: 'cyberghost-vpn-premade', nameVi: 'Cyberghost VPN cấp sẵn', nameEn: 'CyberGhost VPN Pre-made', price: 200000, originalPrice: null, planType: 'shared', planNameVi: '12 tháng', planNameEn: '12 Months', features: ['CyberGhost VPN', '12 tháng'] },
    { sku: 'IPVANISH-VPN', slugVi: 'ip-vanish-vpn', slugEn: 'ipvanish-vpn', nameVi: 'IP VANISH VPN', nameEn: 'IPVanish VPN', price: 150000, originalPrice: null, planType: 'shared', planNameVi: '12 tháng', planNameEn: '12 Months', features: ['IPVanish VPN', '12 tháng'] },
    { sku: 'SURFSHARK-VPN', slugVi: 'surfshark-vpn-cap-san', slugEn: 'surfshark-vpn-premade', nameVi: 'Surfshark VPN cấp sẵn', nameEn: 'Surfshark VPN Pre-made', price: 90000, originalPrice: null, planType: 'shared', planNameVi: '1 tháng', planNameEn: '1 Month', features: ['Surfshark VPN', '1 tháng'] },
  ];

  for (const vp of vpnProducts) {
    await prisma.product.upsert({
      where: { sku: vp.sku },
      update: { price: vp.price, originalPrice: vp.originalPrice, planType: vp.planType, planNameVi: vp.planNameVi, planNameEn: vp.planNameEn, gameInfo: { features: vp.features } },
      create: {
        sku: vp.sku, slugVi: vp.slugVi, slugEn: vp.slugEn, nameVi: vp.nameVi, nameEn: vp.nameEn,
        ...generateSEO(vp),
        price: vp.price, originalPrice: vp.originalPrice, type: 'GAME_ACCOUNT',
        categoryId: vpnCategory.id, status: 'ACTIVE', stockCount: 99,
        thumbnail: '', planType: vp.planType, planNameVi: vp.planNameVi, planNameEn: vp.planNameEn,
        gameInfo: { features: vp.features },
      },
    });
  }
  console.log(`✅ ${vpnProducts.length} VPN products created`);

  // ─── Software & Utilities Products (EmpireTech data) ───
  const softwareProducts = [
    { sku: 'FPT-SMAX', slugVi: 'fpt-smax-chinh-chu', slugEn: 'fpt-smax-owner', nameVi: 'FPT Smax chính chủ', nameEn: 'FPT Smax Owner', price: 125000, originalPrice: null, planType: 'private', planNameVi: '4 tháng', planNameEn: '4 Months', features: ['FPT Smax chính chủ', '4 tháng'] },
    { sku: 'TINDER-GOLD', slugVi: 'tinder-gold-chinh-chu', slugEn: 'tinder-gold-owner', nameVi: 'Tinder Gold chính chủ', nameEn: 'Tinder Gold Owner', price: 300000, originalPrice: null, planType: 'private', planNameVi: '6 tháng', planNameEn: '6 Months', features: ['Tinder Gold chính chủ', '6 tháng'] },
    { sku: 'TINDER-PLATINUM', slugVi: 'tinder-platinum-chinh-chu', slugEn: 'tinder-platinum-owner', nameVi: 'Tinder Plantium chính chủ', nameEn: 'Tinder Platinum Owner', price: 450000, originalPrice: null, planType: 'private', planNameVi: '6 tháng', planNameEn: '6 Months', features: ['Tinder Platinum chính chủ', '6 tháng'] },
    { sku: 'TRUECALLER', slugVi: 'truecaller-chinh-chu', slugEn: 'truecaller-owner', nameVi: 'TrueCaller chính chủ', nameEn: 'TrueCaller Owner', price: 160000, originalPrice: null, planType: 'private', planNameVi: '12 tháng', planNameEn: '12 Months', features: ['TrueCaller Premium', '12 tháng'] },
    { sku: 'GOOGLE-MEET-2TB', slugVi: 'google-meet-chinh-chu-tang-2tb', slugEn: 'google-meet-owner-2tb', nameVi: 'Google Meet chính chủ tặng kèm 2TB', nameEn: 'Google Meet Owner + 2TB', price: 200000, originalPrice: null, planType: 'private', planNameVi: '12 tháng', planNameEn: '12 Months', features: ['Google Meet chính chủ', 'Tặng kèm 2TB Google Drive', '12 tháng'] },
    { sku: 'ICLOUD-400GB', slugVi: 'dung-luong-icloud-400gb-slot-le', slugEn: 'icloud-400gb-slot', nameVi: 'Dung lượng iCloud 400GB chính chủ slot lẻ', nameEn: 'iCloud 400GB Owner Single Slot', price: 530000, originalPrice: null, planType: 'private', planNameVi: '12 tháng', planNameEn: '12 Months', features: ['iCloud 400GB', 'Chính chủ slot lẻ', '12 tháng'] },
    { sku: 'ICLOUD-2TB-FAM', slugVi: 'fam-icloud-2tb-toan-quyen', slugEn: 'icloud-2tb-family-full', nameVi: 'Fam iCloud 2TB sử dụng toàn quyền', nameEn: 'iCloud 2TB Family Full Access', price: 1500000, originalPrice: null, planType: 'shared', planNameVi: '12 tháng', planNameEn: '12 Months', features: ['iCloud 2TB Family', 'Sử dụng toàn quyền', '12 tháng'] },
    { sku: 'ONEDRIVE-1TB', slugVi: 'dung-luong-onedrive-microsoft-1tb', slugEn: 'onedrive-microsoft-1tb', nameVi: 'Dung lượng OneDrive (Microsoft) 1TB', nameEn: 'OneDrive Microsoft 1TB', price: 150000, originalPrice: null, planType: 'shared', planNameVi: '12 tháng', planNameEn: '12 Months', features: ['OneDrive 1TB', '12 tháng'] },
    { sku: 'GDRIVE-2TB', slugVi: 'dung-luong-google-drive-2tb', slugEn: 'google-drive-2tb', nameVi: 'Dung lượng Google Driver chính chủ 2TB', nameEn: 'Google Drive Owner 2TB', price: 200000, originalPrice: null, planType: 'private', planNameVi: '12 tháng', planNameEn: '12 Months', features: ['Google Drive 2TB', 'Chính chủ', '12 tháng'] },
    { sku: 'GDRIVE-5TB', slugVi: 'dung-luong-google-drive-5tb', slugEn: 'google-drive-5tb', nameVi: 'Dung lượng Google Driver chính chủ 5TB', nameEn: 'Google Drive Owner 5TB', price: 230000, originalPrice: null, planType: 'private', planNameVi: '12 tháng', planNameEn: '12 Months', features: ['Google Drive 5TB', 'Chính chủ', '12 tháng'] },
    { sku: 'GDRIVE-10TB', slugVi: 'dung-luong-google-drive-10tb', slugEn: 'google-drive-10tb', nameVi: 'Dung lượng Google Driver chính chủ 10TB', nameEn: 'Google Drive Owner 10TB', price: 310000, originalPrice: null, planType: 'private', planNameVi: '12 tháng', planNameEn: '12 Months', features: ['Google Drive 10TB', 'Chính chủ', '12 tháng'] },
    { sku: 'GOOGLE-ONE-2TB-FAM', slugVi: 'fam-google-one-2tb-5-nguoi', slugEn: 'google-one-2tb-family-5', nameVi: 'Fam Google One 2TB NGUYÊN FAM 5 NGƯỜI', nameEn: 'Google One 2TB Family 5 Members', price: 330000, originalPrice: null, planType: 'shared', planNameVi: '12 tháng', planNameEn: '12 Months', features: ['Google One 2TB', 'Family 5 người', '12 tháng'] },
    { sku: 'OFFICE-365', slugVi: 'office-microsoft-365-chinh-chu', slugEn: 'office-microsoft-365-owner', nameVi: 'Office Microsoft 365 chính chủ', nameEn: 'Office Microsoft 365 Owner', price: 150000, originalPrice: null, planType: 'private', planNameVi: '12 tháng', planNameEn: '12 Months', features: ['Microsoft 365', 'Word, Excel, PowerPoint, Outlook', '12 tháng'] },
    { sku: 'VBEE-AI', slugVi: 'vbee-ai-giong-noi', slugEn: 'vbee-ai-voice', nameVi: 'Vbee AI giọng nói', nameEn: 'Vbee AI Voice', price: 230000, originalPrice: null, planType: 'shared', planNameVi: '12 tháng', planNameEn: '12 Months', features: ['Vbee AI giọng nói', 'Text to Speech', '12 tháng'] },
    { sku: 'EXITLAG', slugVi: 'exitlag-chinh-chu', slugEn: 'exitlag-owner', nameVi: 'Exitlag chính chủ', nameEn: 'ExitLag Owner', price: 200000, originalPrice: null, planType: 'private', planNameVi: '1 tháng', planNameEn: '1 Month', features: ['ExitLag chính chủ', 'Giảm lag game', '1 tháng'] },
    { sku: 'ZOOM-PRO-300', slugVi: 'zoom-pro-300-member-chinh-chu', slugEn: 'zoom-pro-300-member-owner', nameVi: 'ZOOM PRO 300 member chính chủ', nameEn: 'Zoom Pro 300 Members Owner', price: 400000, originalPrice: null, planType: 'private', planNameVi: '1 tháng', planNameEn: '1 Month', features: ['Zoom Pro 300 member', 'Chính chủ', '1 tháng'] },
    { sku: 'ZOOM-PRO-100', slugVi: 'zoom-pro-100-member-chinh-chu', slugEn: 'zoom-pro-100-member-owner', nameVi: 'ZOOM PRO 100 member chính chủ', nameEn: 'Zoom Pro 100 Members Owner', price: 110000, originalPrice: 600000, planType: 'private', planNameVi: '1T/12T', planNameEn: '1M/12M', features: ['Zoom Pro 100 member', 'Chính chủ', '1 tháng hoặc 12 tháng'] },
    { sku: 'VIETMAP-CAR', slugVi: 'phan-mem-vietmap-cho-xe-o-to', slugEn: 'vietmap-car-navigation', nameVi: 'Phần Mềm Vietmap cho xe ô tô', nameEn: 'Vietmap Car Navigation', price: 449000, originalPrice: null, planType: 'private', planNameVi: '1 năm', planNameEn: '1 Year', features: ['Vietmap cho xe ô tô', 'Bản đồ dẫn đường', '1 năm'] },
    { sku: 'FILMORA12-VV', slugVi: 'tai-khoan-filmora-12-vinh-vien', slugEn: 'filmora-12-lifetime-account', nameVi: 'Tài khoản Wondershare Filmora 12 (vĩnh viên)', nameEn: 'Wondershare Filmora 12 Lifetime Account', price: 500000, originalPrice: null, planType: 'private', planNameVi: 'Vĩnh viễn', planNameEn: 'Lifetime', features: ['Filmora 12 vĩnh viễn', 'Edit video chuyên nghiệp'] },
  ];

  for (const sw of softwareProducts) {
    await prisma.product.upsert({
      where: { sku: sw.sku },
      update: { price: sw.price, originalPrice: sw.originalPrice, planType: sw.planType, planNameVi: sw.planNameVi, planNameEn: sw.planNameEn, gameInfo: { features: sw.features } },
      create: {
        sku: sw.sku, slugVi: sw.slugVi, slugEn: sw.slugEn, nameVi: sw.nameVi, nameEn: sw.nameEn,
        ...generateSEO(sw),
        price: sw.price, originalPrice: sw.originalPrice, type: 'GAME_ACCOUNT',
        categoryId: softwareCategory.id, status: 'ACTIVE', stockCount: 99,
        thumbnail: '', planType: sw.planType, planNameVi: sw.planNameVi, planNameEn: sw.planNameEn,
        gameInfo: { features: sw.features },
      },
    });
  }
  console.log(`✅ ${softwareProducts.length} Software/Utilities products created`);

  // ─── License Keys Products (EmpireTech data) ───
  const licenseKeyProducts = [
    { sku: 'WIN-PRO-KEY', slugVi: 'key-window-10-11-pro-ban-quyen', slugEn: 'windows-10-11-pro-license-key', nameVi: 'Key Window 10/11 Pro bản quyền', nameEn: 'Windows 10/11 Pro License Key', price: 150000, originalPrice: null, planType: 'private', planNameVi: 'Vĩnh viễn', planNameEn: 'Lifetime', features: ['Windows 10/11 Pro', 'Key bản quyền chính hãng', 'Vĩnh viễn'] },
    { sku: 'WIN-HOME-KEY', slugVi: 'key-window-10-11-home-oem-ban-quyen', slugEn: 'windows-10-11-home-oem-key', nameVi: 'Key Window 10/11 Home-OEM bản quyền', nameEn: 'Windows 10/11 Home OEM Key', price: 120000, originalPrice: null, planType: 'private', planNameVi: 'Vĩnh viễn', planNameEn: 'Lifetime', features: ['Windows 10/11 Home OEM', 'Key bản quyền', 'Vĩnh viễn'] },
    { sku: 'WIN-RETAIL-KEY', slugVi: 'key-win-retail-ho-tro-chuyen-home-pro', slugEn: 'windows-retail-home-to-pro-key', nameVi: 'Key Win retail hỗ trợ chuyển HOME>PRO', nameEn: 'Windows Retail Key Home to Pro', price: 190000, originalPrice: null, planType: 'private', planNameVi: 'Vĩnh viễn', planNameEn: 'Lifetime', features: ['Windows Retail Key', 'Chuyển Home sang Pro', 'Vĩnh viễn'] },
  ];

  for (const lk of licenseKeyProducts) {
    await prisma.product.upsert({
      where: { sku: lk.sku },
      update: { price: lk.price, originalPrice: lk.originalPrice, planType: lk.planType, planNameVi: lk.planNameVi, planNameEn: lk.planNameEn, gameInfo: { features: lk.features } },
      create: {
        sku: lk.sku, slugVi: lk.slugVi, slugEn: lk.slugEn, nameVi: lk.nameVi, nameEn: lk.nameEn,
        ...generateSEO(lk),
        price: lk.price, originalPrice: lk.originalPrice, type: 'GAME_ACCOUNT',
        categoryId: licenseKeysCategory.id, status: 'ACTIVE', stockCount: 99,
        thumbnail: '', planType: lk.planType, planNameVi: lk.planNameVi, planNameEn: lk.planNameEn,
        gameInfo: { features: lk.features },
      },
    });
  }
  console.log(`✅ ${licenseKeyProducts.length} License Key products created`);

  // ─── Acc Reroll: Game Sub-Categories + Products ───
  // Each game becomes a CHILD CATEGORY under accRerollCategory for gacha-style browsing
  // URL pattern: /tai-khoan/[game-slug] → shows products for that game
  const rerollGames = [
    // ── Top Revenue / Most Popular ──
    { slugVi: 'fate-grand-order-jp', slugEn: 'fate-grand-order-jp', nameVi: 'Fate/Grand Order JP', nameEn: 'Fate/Grand Order JP', sku: 'REROLL-FGO-JP', price: 49000, image: '' },
    { slugVi: 'honkai-star-rail', slugEn: 'honkai-star-rail-reroll', nameVi: 'Honkai: Star Rail', nameEn: 'Honkai: Star Rail', sku: 'REROLL-HSR', price: 49000, image: '' },
    { slugVi: 'arknights', slugEn: 'arknights', nameVi: 'Arknights', nameEn: 'Arknights', sku: 'REROLL-AK', price: 49000, image: '' },
    { slugVi: 'epic-seven', slugEn: 'epic-seven', nameVi: 'Epic Seven', nameEn: 'Epic Seven', sku: 'REROLL-E7', price: 49000, image: '' },
    { slugVi: 'reverse-1999', slugEn: 'reverse-1999', nameVi: 'Reverse: 1999', nameEn: 'Reverse: 1999', sku: 'REROLL-R1999', price: 49000, image: '' },
    { slugVi: 'infinity-nikki', slugEn: 'infinity-nikki', nameVi: 'Infinity Nikki', nameEn: 'Infinity Nikki', sku: 'REROLL-INFNIKKI', price: 49000, image: '' },
    { slugVi: 'girls-frontline-2', slugEn: 'girls-frontline-2', nameVi: 'GIRLS FRONTLINE 2', nameEn: 'GIRLS FRONTLINE 2', sku: 'REROLL-GF2', price: 49000, image: '' },
    { slugVi: 'limbus-company', slugEn: 'limbus-company', nameVi: 'Limbus Company', nameEn: 'Limbus Company', sku: 'REROLL-LIMBUS', price: 49000, image: '' },
    { slugVi: 'princess-connect', slugEn: 'princess-connect', nameVi: 'Princess Connect Re:Dive', nameEn: 'Princess Connect Re:Dive', sku: 'REROLL-PCR', price: 49000, image: '' },
    { slugVi: 'memento-mori', slugEn: 'memento-mori', nameVi: 'Memento Mori', nameEn: 'Memento Mori', sku: 'REROLL-MM', price: 49000, image: '' },
    { slugVi: 'aether-gazer', slugEn: 'aether-gazer', nameVi: 'Aether Gazer', nameEn: 'Aether Gazer', sku: 'REROLL-AGAZER', price: 49000, image: '' },
    { slugVi: 'heaven-burns-red', slugEn: 'heaven-burns-red', nameVi: 'Heaven Burns Red', nameEn: 'Heaven Burns Red', sku: 'REROLL-HBR', price: 49000, image: '' },
    // ── Mid-tier Popular ──
    { slugVi: 'outerplane', slugEn: 'outerplane', nameVi: 'OUTERPLANE', nameEn: 'OUTERPLANE', sku: 'REROLL-OP', price: 49000, image: '' },
    { slugVi: 'pokemon-masters', slugEn: 'pokemon-masters', nameVi: 'Pokemon Masters Ex', nameEn: 'Pokemon Masters Ex', sku: 'REROLL-PMEX', price: 49000, image: '' },
    { slugVi: 'bang-dream-jp', slugEn: 'bang-dream-jp', nameVi: 'BanG Dream! JP', nameEn: 'BanG Dream! JP', sku: 'REROLL-BANDORI-JP', price: 49000, image: '' },
    { slugVi: 'neural-cloud', slugEn: 'neural-cloud', nameVi: 'Neural Cloud', nameEn: 'Neural Cloud', sku: 'REROLL-NC', price: 49000, image: '' },
    { slugVi: 'tower-of-god', slugEn: 'tower-of-god', nameVi: 'Tower of God New World', nameEn: 'Tower of God New World', sku: 'REROLL-TOG', price: 49000, image: '' },
    { slugVi: 'alchemy-stars', slugEn: 'alchemy-stars', nameVi: 'Alchemy Stars', nameEn: 'Alchemy Stars', sku: 'REROLL-ALCHEMY', price: 49000, image: '' },
    { slugVi: 'astra-knights', slugEn: 'astra-knights', nameVi: 'ASTRA: Knights of Veda', nameEn: 'ASTRA: Knights of Veda', sku: 'REROLL-ASTRA', price: 49000, image: '' },
    { slugVi: 'echocalypse', slugEn: 'echocalypse', nameVi: 'Echocalypse', nameEn: 'Echocalypse', sku: 'REROLL-ECHO', price: 49000, image: '' },
    { slugVi: 'd4dj', slugEn: 'd4dj', nameVi: 'D4DJ', nameEn: 'D4DJ', sku: 'REROLL-D4DJ', price: 49000, image: '' },
    { slugVi: 'artery-gear', slugEn: 'artery-gear', nameVi: 'Artery Gear: Fusion', nameEn: 'Artery Gear: Fusion', sku: 'REROLL-AG', price: 49000, image: '' },
    { slugVi: 'idolmaster-cgss', slugEn: 'idolmaster-cgss', nameVi: 'Idolmaster CGSS', nameEn: 'Idolmaster CGSS', sku: 'REROLL-CGSS', price: 49000, image: '' },
    { slugVi: 'takt-op-symphony', slugEn: 'takt-op-symphony', nameVi: 'takt op. Symphony', nameEn: 'takt op. Symphony', sku: 'REROLL-TAKT', price: 49000, image: '' },
    // ── Niche / Smaller ──
    { slugVi: 'slime-isekai', slugEn: 'slime-isekai', nameVi: 'SLIME - ISEKAI Memories', nameEn: 'SLIME - ISEKAI Memories', sku: 'REROLL-SLIME', price: 49000, image: '' },
    { slugVi: 'world-flipper', slugEn: 'world-flipper', nameVi: 'World Flipper', nameEn: 'World Flipper', sku: 'REROLL-WF', price: 49000, image: '' },
    { slugVi: 'idoly-pride', slugEn: 'idoly-pride', nameVi: 'Idoly Pride', nameEn: 'Idoly Pride', sku: 'REROLL-IDOLPRIDE', price: 49000, image: '' },
    { slugVi: 'higan-eruthyll', slugEn: 'higan-eruthyll', nameVi: 'Higan: Eruthyll', nameEn: 'Higan: Eruthyll', sku: 'REROLL-HIGAN', price: 49000, image: '' },
    { slugVi: 'world-dai-star', slugEn: 'world-dai-star', nameVi: 'World Dai Star', nameEn: 'World Dai Star', sku: 'REROLL-WDS', price: 49000, image: '' },
    { slugVi: 'dolphin-wave', slugEn: 'dolphin-wave', nameVi: 'Dolphin Wave', nameEn: 'Dolphin Wave', sku: 'REROLL-DW', price: 49000, image: '' },
    { slugVi: 'nu-carnival', slugEn: 'nu-carnival', nameVi: 'NU: Carnival', nameEn: 'NU: Carnival', sku: 'REROLL-NUC', price: 49000, image: '' },
    { slugVi: 'rise-of-eros', slugEn: 'rise-of-eros', nameVi: 'Rise of Eros (18+)', nameEn: 'Rise of Eros (18+)', sku: 'REROLL-ROE', price: 49000, image: '' },
    { slugVi: 'aster-tatariqus', slugEn: 'aster-tatariqus', nameVi: 'Aster Tatariqus', nameEn: 'Aster Tatariqus', sku: 'REROLL-ASTER', price: 49000, image: '' },
    { slugVi: 'daraku-gear', slugEn: 'daraku-gear', nameVi: 'Daraku Gear', nameEn: 'Daraku Gear', sku: 'REROLL-DG', price: 49000, image: '' },
    { slugVi: 'tenkafuma', slugEn: 'tenkafuma', nameVi: 'TenkafuMA', nameEn: 'TenkafuMA', sku: 'REROLL-TENKAFU', price: 49000, image: '' },
    { slugVi: 'ark-recode', slugEn: 'ark-recode', nameVi: 'Ark Re:Code', nameEn: 'Ark Re:Code', sku: 'REROLL-ARKRECODE', price: 49000, image: '' },
    { slugVi: 'cherry-tale', slugEn: 'cherry-tale', nameVi: 'Cherry Tale', nameEn: 'Cherry Tale', sku: 'REROLL-CHERRY', price: 49000, image: '' },
    { slugVi: 'pangea-odyssey', slugEn: 'pangea-odyssey', nameVi: 'Pangea Odyssey', nameEn: 'Pangea Odyssey', sku: 'REROLL-PANGEA', price: 49000, image: '' },
    { slugVi: 'what-in-hell-is-bad', slugEn: 'what-in-hell-is-bad', nameVi: 'What in Hell is Bad', nameEn: 'What in Hell is Bad', sku: 'REROLL-WIHB', price: 49000, image: '' },
    { slugVi: 'velvet-react', slugEn: 'velvet-react', nameVi: 'Velvet React', nameEn: 'Velvet React', sku: 'REROLL-VR', price: 49000, image: '' },
    { slugVi: 'noctilucent', slugEn: 'noctilucent', nameVi: 'Noctilucent: Before Dawn', nameEn: 'Noctilucent: Before Dawn', sku: 'REROLL-NOCT', price: 49000, image: '' },
    { slugVi: 'star-lusts', slugEn: 'star-lusts', nameVi: 'Star Lusts', nameEn: 'Star Lusts', sku: 'REROLL-STARLUSTS', price: 49000, image: '' },
    { slugVi: 'alliance-sages', slugEn: 'alliance-sages', nameVi: 'Alliance Sages', nameEn: 'Alliance Sages', sku: 'REROLL-AS', price: 49000, image: '' },
  ];

  for (let i = 0; i < rerollGames.length; i++) {
    const g = rerollGames[i];
    const descVi = `Mua acc reroll ${g.nameVi} giá rẻ nhất. Acc Reroll, Starter, End-game sẵn. Giao hàng 5-15 phút, bảo hành đổi trả.`;
    const descEn = `Buy ${g.nameEn} reroll accounts cheap. Reroll, Starter, End-game accounts ready. Fast delivery 5-15 min, warranty.`;

    // Create game as child category under Acc Reroll (find by either slug to avoid unique conflicts)
    let gameCat = await prisma.category.findFirst({
      where: { OR: [{ slugVi: g.slugVi }, { slugEn: g.slugEn }] },
    });
    if (gameCat) {
      gameCat = await prisma.category.update({
        where: { id: gameCat.id },
        data: {
          parentId: accRerollCategory.id,
          domainTypeId: accountDomain.id,
          nameVi: g.nameVi,
          nameEn: g.nameEn,
          slugVi: g.slugVi,
          slugEn: g.slugEn,
          image: g.image || null,
        },
      });
    } else {
      gameCat = await prisma.category.create({
        data: {
          slugVi: g.slugVi,
          slugEn: g.slugEn,
          nameVi: g.nameVi,
          nameEn: g.nameEn,
          descriptionVi: descVi,
          descriptionEn: descEn,
          image: g.image || null,
          sortOrder: i + 1,
          parentId: accRerollCategory.id,
          domainTypeId: accountDomain.id,
        },
      });
    }

    // Create a sample "Acc Reroll" product under this game category
    await prisma.product.upsert({
      where: { sku: g.sku },
      update: {
        price: g.price,
        categoryId: gameCat.id,
      },
      create: {
        sku: g.sku,
        slugVi: `acc-reroll-${g.slugVi}`,
        slugEn: `acc-reroll-${g.slugEn}`,
        nameVi: `${g.nameVi} - Acc Reroll`,
        nameEn: `${g.nameEn} - Reroll Account`,
        descriptionVi: `Tài khoản reroll ${g.nameVi} - SSR/SSR+ sẵn. Giao nhanh 5-15 phút, bảo hành.`,
        descriptionEn: `Reroll account for ${g.nameEn} - SSR/SSR+ ready. Fast delivery 5-15 min, warranty.`,
        metaTitleVi: `Acc Reroll ${g.nameVi} Giá Rẻ | DailyAcc247`.slice(0, 65),
        metaTitleEn: `${g.nameEn} Reroll Account | DailyAcc247`.slice(0, 65),
        metaDescVi: `Mua acc reroll ${g.nameVi} giá rẻ nhất. Giao hàng nhanh, bảo hành đổi trả. 50+ gacha games tại DailyAcc247.`.slice(0, 160),
        metaDescEn: `Buy ${g.nameEn} reroll account cheap. Fast delivery, warranty. 50+ gacha games at DailyAcc247.`.slice(0, 160),
        price: g.price,
        type: 'GAME_ACCOUNT',
        categoryId: gameCat.id,
        status: 'ACTIVE',
        stockCount: 99,
        planType: 'reroll',
        planNameVi: 'Acc Reroll',
        planNameEn: 'Reroll Account',
        gameInfo: { gameName: g.nameEn, features: ['Acc reroll chất lượng', 'Giá rẻ nhất', 'Bảo hành'] },
      },
    });
  }
  console.log(`✅ ${rerollGames.length} Reroll game categories + products created (child of Acc Reroll)`);

  // 🗑️ Cleanup old duplicate/misplaced services
  const oldSlugsVi = ['nap-rp-lien-minh', 'nap-da-genshin', 'nap-honkai-star-rail', 'nang-cap-chatgpt', 'acc-netflix-premium'];
  const oldSlugsEn = ['lol-rp-topup', 'genshin-impact', 'honkai-star-rail', 'chatgpt-upgrade', 'netflix-account'];
  const oldServices = await prisma.gameTopupService.findMany({
    where: { OR: [{ slugVi: { in: oldSlugsVi } }, { slugEn: { in: oldSlugsEn } }] },
    select: { id: true },
  });
  if (oldServices.length > 0) {
    const oldIds = oldServices.map(s => s.id);
    await prisma.topupRequest.deleteMany({ where: { serviceId: { in: oldIds } } });
    await prisma.gameTopupService.deleteMany({ where: { id: { in: oldIds } } });
  }
  console.log('🗑️  Old duplicate/misplaced services cleaned up');

  // ─── Game Topup Services (Nạp Tiền Game only - gacha handled by import) ───
  const topupServices = [
    {
      slugVi: 'nap-league-of-legends',
      slugEn: 'league-of-legends',
      nameVi: 'Nạp RP Liên Minh Huyền Thoại',
      nameEn: 'League of Legends RP',
      gameCode: 'LOL',
      image: '',
      categoryId: topupCategory.id,
      pricingOptions: [
        { id: 'l1', name: '200 RP', price: 50000 },
        { id: 'l2', name: '450 RP', price: 100000, bonus: '+20' },
        { id: 'l3', name: '1000 RP', price: 200000, bonus: '+100' },
      ],
      instructionsVi: 'Nhập tên tài khoản',
      instructionsEn: 'Enter username',
      sortOrder: 1,
    },
    {
      slugVi: 'nap-valorant',
      slugEn: 'valorant',
      nameVi: 'Nạp Valorant Points',
      nameEn: 'Valorant Points',
      gameCode: 'VALORANT',
      image: '',
      categoryId: topupCategory.id,
      pricingOptions: [
        { id: 'v1', name: '475 VP', price: 115000, bonus: '' },
        { id: 'v2', name: '1000 VP', price: 230000, bonus: '+50' },
        { id: 'v3', name: '2050 VP', price: 460000, bonus: '+100' },
      ],
      instructionsVi: 'Nhập Riot ID',
      instructionsEn: 'Enter Riot ID',
      sortOrder: 2,
    },
    {
      slugVi: 'nap-fc-mobile',
      slugEn: 'fc-mobile',
      nameVi: 'Nạp FC Mobile (FIFA)',
      nameEn: 'FC Mobile Top-up',
      gameCode: 'FCMOBILE',
      image: '',
      categoryId: topupCategory.id,
      pricingOptions: [
        { id: 'f1', name: '300 FC Points', price: 29000 },
        { id: 'f2', name: '600 FC Points', price: 59000 },
        { id: 'f3', name: '1500 FC Points', price: 149000 },
        { id: 'f4', name: 'Star Pass', price: 129000, bonus: 'Season Pass' },
      ],
      instructionsVi: 'Nhập UID và Server (Ví dụ: 123456789 - Asia)',
      instructionsEn: 'Enter UID and Server (e.g., 123456789 - Asia)',
      sortOrder: 3,
    },
    {
      slugVi: 'nap-steam-wallet',
      slugEn: 'steam-wallet',
      nameVi: 'Nạp Steam Wallet',
      nameEn: 'Steam Wallet Code',
      gameCode: 'STEAM',
      image: '',
      categoryId: topupCategory.id,
      pricingOptions: [
        { id: 's1', name: 'Wallet 50.000đ', price: 55000 },
        { id: 's2', name: 'Wallet 100.000đ', price: 110000 },
        { id: 's3', name: 'Wallet 200.000đ', price: 220000 },
        { id: 's4', name: 'Wallet 500.000đ', price: 550000 },
      ],
      instructionsVi: 'Mã code sẽ được gửi tự động sau khi thanh toán',
      instructionsEn: 'Code will be sent automatically after payment',
      sortOrder: 4,
    },
    {
      slugVi: 'nap-pubg-mobile',
      slugEn: 'pubg-mobile',
      nameVi: 'Nạp PUBG Mobile',
      nameEn: 'PUBG Mobile UC',
      gameCode: 'PUBGM',
      image: '',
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
      sortOrder: 5,
    },
    // === Social Media Services ===
    {
      slugVi: 'tang-follow-facebook',
      slugEn: 'facebook-follow',
      nameVi: 'Tăng Follow Facebook',
      nameEn: 'Facebook Follow Boost',
      gameCode: 'FACEBOOK',
      image: '',
      inputType: 'LINK_ONLY',
      categoryId: socialCategory.id,
      pricingOptions: [
        { id: 'fb1', name: '1.000 Follow (Việt)', price: 50000 },
        { id: 'fb2', name: '5.000 Follow (Việt)', price: 220000 },
        { id: 'fb3', name: '10.000 Follow (Việt)', price: 400000 },
      ],
      instructionsVi: 'Nhập Link Profile Facebook cần tăng.',
      instructionsEn: 'Enter Facebook Profile URL.',
      sortOrder: 10,
    },
    {
      slugVi: 'tang-follow-tiktok',
      slugEn: 'tiktok-follow',
      nameVi: 'Tăng Follow TikTok',
      nameEn: 'TikTok Follow Boost',
      gameCode: 'TIKTOK',
      image: '',
      inputType: 'LINK_ONLY',
      categoryId: socialCategory.id,
      pricingOptions: [
        { id: 'tt1', name: '100 Follow', price: 15000 },
        { id: 'tt2', name: '1.000 Follow', price: 120000 },
        { id: 'tt3', name: '10.000 Follow', price: 900000 },
      ],
      instructionsVi: 'Nhập Link Profile TikTok cần tăng.',
      instructionsEn: 'Enter TikTok Profile URL.',
      sortOrder: 11,
    },
    {
      slugVi: 'tang-view-tiktok',
      slugEn: 'tiktok-view',
      nameVi: 'Tăng View TikTok',
      nameEn: 'TikTok View Boost',
      gameCode: 'TIKTOK_VIEW',
      image: '',
      inputType: 'LINK_ONLY',
      categoryId: socialCategory.id,
      pricingOptions: [
        { id: 'tv1', name: '1.000 View', price: 1000 },
        { id: 'tv2', name: '10.000 View', price: 9000 },
        { id: 'tv3', name: '1.000.000 View', price: 800000 },
      ],
      instructionsVi: 'Nhập Link Video TikTok.',
      instructionsEn: 'Enter TikTok Video URL.',
      sortOrder: 12,
    },
    // === Boosting Services ===
    {
      slugVi: 'cay-thue-lien-minh',
      slugEn: 'lol-boosting',
      nameVi: 'Cày Thuê Liên Minh',
      nameEn: 'LoL Boosting',
      gameCode: 'LOL_BOOST',
      image: '',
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
      sortOrder: 20,
    },
    {
      slugVi: 'cay-thue-valorant',
      slugEn: 'valorant-boosting',
      nameVi: 'Cày Thuê Valorant',
      nameEn: 'Valorant Boosting',
      gameCode: 'VALORANT_BOOST',
      image: '',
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
      sortOrder: 21,
    },
  ];

  for (const service of topupServices) {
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
        image: '',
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
<p><img src="/images/huong-dan-mua-acc.jpg" alt="Hướng dẫn mua tài khoản game tự động trên DailyAcc247" /></p>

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
<p><img src="/images/huong-dan-mua-acc.jpg" alt="How to buy game accounts automatically on DailyAcc247" /></p>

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
<p><img src="/images/nap-tien-vi-dailyacc247.jpg" alt="Hướng dẫn nạp tiền vào ví DailyAcc247 qua Banking, MoMo, ZaloPay" /></p>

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
<p><img src="/images/nap-tien-vi-dailyacc247.jpg" alt="How to top up DailyAcc247 wallet via Banking, MoMo, ZaloPay" /></p>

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
<p><img src="/images/mua-skin-cs2-dailyacc247.jpg" alt="Mua skin CS2 giá rẻ uy tín tại DailyAcc247 - AK-47, AWP, Dao, Găng tay" /></p>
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
<p><img src="/images/mua-skin-cs2-dailyacc247.jpg" alt="Buy CS2 skins cheap at DailyAcc247 - AK-47, AWP, Knife, Gloves" /></p>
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

  // Create Notifications (skip if already exist to prevent duplicates on re-seed)
  const seedNotifications = [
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
  ];

  for (const notif of seedNotifications) {
    const existing = await prisma.notification.findFirst({
      where: { userId: notif.userId, titleVi: notif.titleVi, type: notif.type },
    });
    if (!existing) {
      await prisma.notification.create({ data: notif });
    }
  }
  console.log('✅ Notifications created (skipped existing)');


  // Create Sample Orders
  // Look up COC product for use in sample orders
  const cocProduct = await prisma.product.findUniqueOrThrow({ where: { sku: 'COC-001' } });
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
          productId: cocProduct.id,
          unitPrice: 200000,
          totalPrice: 200000,
          quantity: 1,
          productName: cocProduct.nameVi,
          productSku: cocProduct.sku,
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
          productId: cocProduct.id,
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
              productId: cocProduct.id,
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
  const lolService = await prisma.gameTopupService.findFirst({ where: { slugEn: 'league-of-legends' } });
  if (lolService) {
    await prisma.topupRequest.upsert({
      where: { requestNumber: 'TR-001' },
      update: {},
      create: {
        userId: user1.id,
        serviceId: lolService.id,
        requestNumber: 'TR-001',
        topupAmount: 100,
        price: 22000,
        status: 'PENDING',
        gameUsername: 'testuser_lol',
        gamePassword: 'password123',
      }
    });
  }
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

  // ─── RELOCATED PRODUCTS: Move misplaced items to correct categories ───
  const relocatedToStreaming = [
    { sku: 'PORNHUB-PREMIUM', slugVi: 'pornhub-premium-cap-san', slugEn: 'pornhub-premium-premade', nameVi: 'Pornhub Premium cấp sẵn', nameEn: 'Pornhub Premium Pre-made', price: 149000, originalPrice: null, planType: 'shared', planNameVi: '12 tháng', planNameEn: '12 Months', features: ['Pornhub Premium', '12 tháng'] },
    { sku: 'GALAXY-VIP', slugVi: 'galaxy-vip-cap-san', slugEn: 'galaxy-vip-premade', nameVi: 'Galaxy VIP cấp sẵn', nameEn: 'Galaxy VIP Pre-made', price: 200000, originalPrice: null, planType: 'shared', planNameVi: '12 tháng', planNameEn: '12 Months', features: ['Galaxy VIP', '12 tháng'] },
  ];
  for (const sp of relocatedToStreaming) {
    await prisma.product.upsert({
      where: { sku: sp.sku },
      update: { categoryId: streamingCategory.id, price: sp.price },
      create: {
        sku: sp.sku, slugVi: sp.slugVi, slugEn: sp.slugEn, nameVi: sp.nameVi, nameEn: sp.nameEn,
        ...generateSEO(sp), price: sp.price, originalPrice: sp.originalPrice, type: 'GAME_ACCOUNT',
        categoryId: streamingCategory.id, status: 'ACTIVE', stockCount: 99,
        thumbnail: '', planType: sp.planType, planNameVi: sp.planNameVi, planNameEn: sp.planNameEn,
        gameInfo: { features: sp.features },
      },
    });
  }
  console.log('✅ Relocated Pornhub, Galaxy VIP → streaming-accounts');

  const relocatedToSoftware = [
    { sku: 'TRADINGVIEW-PREMIUM', slugVi: 'tradingview-premium-chinh-chu', slugEn: 'tradingview-premium-owner', nameVi: 'Tradingview Premium chính chủ (3 gói)', nameEn: 'TradingView Premium Owner (3 tiers)', price: 160000, originalPrice: 180000, planType: 'private', planNameVi: '1T (Essential/Plus)', planNameEn: '1M (Essential/Plus)', features: ['TradingView Premium chính chủ', '3 gói: Essential, Plus, Premium', '1 tháng'] },
  ];
  for (const sw of relocatedToSoftware) {
    await prisma.product.upsert({
      where: { sku: sw.sku },
      update: { categoryId: softwareCategory.id, price: sw.price },
      create: {
        sku: sw.sku, slugVi: sw.slugVi, slugEn: sw.slugEn, nameVi: sw.nameVi, nameEn: sw.nameEn,
        ...generateSEO(sw), price: sw.price, originalPrice: sw.originalPrice, type: 'GAME_ACCOUNT',
        categoryId: softwareCategory.id, status: 'ACTIVE', stockCount: 99,
        thumbnail: '', planType: sw.planType, planNameVi: sw.planNameVi, planNameEn: sw.planNameEn,
        gameInfo: { features: sw.features },
      },
    });
  }
  console.log('✅ Relocated TradingView → software-utilities');

  const relocatedToEducation = [
    { sku: 'CHEGG-CC', slugVi: 'chegg-chinh-chu', slugEn: 'chegg-owner', nameVi: 'Chegg chính chủ', nameEn: 'Chegg Owner', price: 250000, originalPrice: null, planType: 'private', planNameVi: '1 tháng', planNameEn: '1 Month', features: ['Chegg chính chủ', 'Giải bài tập online', '1 tháng'] },
    { sku: 'QUIZIZZ-PREMIUM', slugVi: 'quizizz-premium-chinh-chu', slugEn: 'quizizz-premium-owner', nameVi: 'Quizizz Premium chính chủ', nameEn: 'Quizizz Premium Owner', price: 300000, originalPrice: null, planType: 'private', planNameVi: '12 tháng', planNameEn: '12 Months', features: ['Quizizz Premium chính chủ', '12 tháng'] },
    { sku: 'NOTION-EDU', slugVi: 'notion-edu-chinh-chu', slugEn: 'notion-edu-owner', nameVi: 'Notion Edu chính chủ', nameEn: 'Notion Edu Owner', price: 330000, originalPrice: null, planType: 'private', planNameVi: 'Vĩnh viễn', planNameEn: 'Lifetime', features: ['Notion Edu chính chủ', 'Vĩnh viễn'] },
  ];
  for (const ed of relocatedToEducation) {
    await prisma.product.upsert({
      where: { sku: ed.sku },
      update: { categoryId: educationCategory.id, price: ed.price },
      create: {
        sku: ed.sku, slugVi: ed.slugVi, slugEn: ed.slugEn, nameVi: ed.nameVi, nameEn: ed.nameEn,
        ...generateSEO(ed), price: ed.price, originalPrice: ed.originalPrice, type: 'GAME_ACCOUNT',
        categoryId: educationCategory.id, status: 'ACTIVE', stockCount: 99,
        thumbnail: '', planType: ed.planType, planNameVi: ed.planNameVi, planNameEn: ed.planNameEn,
        gameInfo: { features: ed.features },
      },
    });
  }
  console.log('✅ Relocated Chegg, Quizizz, Notion Edu → education-accounts');

  // ─── GIFTCARD DOMAIN: Deactivated — Steam Wallet moved to SERVICE ───
  const giftcardDomain = await prisma.domainType.upsert({
    where: { code: 'GIFTCARD' },
    update: { isActive: false },
    create: {
      code: 'GIFTCARD',
      slugVi: 'gift-card',
      slugEn: 'gift-cards',
      nameVi: 'Gift Card',
      nameEn: 'Gift Cards',
      description: 'Steam Wallet, Google Play, iTunes, Xbox, PlayStation gift cards - auto delivery',
      icon: '🎁',
      sortOrder: 5,
      isActive: false,
    },
  });
  console.log('✅ GIFTCARD domain deactivated (Steam Wallet moved to SERVICE)');

  // Gift Card Categories
  const giftcardCategoryDefs = [
    { slugVi: 'steam-wallet', slugEn: 'steam-wallet', nameVi: 'Steam Wallet Card', nameEn: 'Steam Wallet Card', descVi: 'Mã nạp ví Steam đa quốc gia — giao code tự động', descEn: 'Multi-region Steam Wallet codes — auto delivery', sortOrder: 1, domainId: serviceDomain.id },
    { slugVi: 'google-play-card', slugEn: 'google-play-card', nameVi: 'Google Play Card', nameEn: 'Google Play Card', descVi: 'Gift card Google Play — nạp app, game, đăng ký', descEn: 'Google Play gift cards — apps, games, subscriptions', sortOrder: 2, domainId: giftcardDomain.id },
    { slugVi: 'itunes-apple-card', slugEn: 'itunes-apple-card', nameVi: 'iTunes / Apple Card', nameEn: 'iTunes / Apple Card', descVi: 'Gift card iTunes/Apple — App Store, Apple Music, iCloud', descEn: 'iTunes/Apple gift cards — App Store, Music, iCloud', sortOrder: 3, domainId: giftcardDomain.id },
    { slugVi: 'xbox-playstation-card', slugEn: 'xbox-playstation-card', nameVi: 'Xbox / PlayStation Card', nameEn: 'Xbox / PlayStation Card', descVi: 'Gift card Xbox Live, PlayStation Store', descEn: 'Xbox Live, PlayStation Store gift cards', sortOrder: 4, domainId: giftcardDomain.id },
    { slugVi: 'garena-card', slugEn: 'garena-card', nameVi: 'Garena Card', nameEn: 'Garena Card', descVi: 'Gift card Garena — Liên Quân, Free Fire', descEn: 'Garena gift cards — AOV, Free Fire', sortOrder: 5, domainId: giftcardDomain.id },
    { slugVi: 'gift-card-khac', slugEn: 'other-gift-cards', nameVi: 'Gift Card Khác', nameEn: 'Other Gift Cards', descVi: 'Roblox, Razer Gold, Nintendo eShop, Amazon...', descEn: 'Roblox, Razer Gold, Nintendo eShop, Amazon...', sortOrder: 6, domainId: giftcardDomain.id },
  ];

  const giftcardCategories: Record<string, any> = {};
  for (const cat of giftcardCategoryDefs) {
    giftcardCategories[cat.slugEn] = await prisma.category.upsert({
      where: { slugVi: cat.slugVi },
      update: { domainTypeId: cat.domainId, nameVi: cat.nameVi, nameEn: cat.nameEn },
      create: {
        slugVi: cat.slugVi, slugEn: cat.slugEn, nameVi: cat.nameVi, nameEn: cat.nameEn,
        descriptionVi: cat.descVi, descriptionEn: cat.descEn,
        sortOrder: cat.sortOrder, domainTypeId: cat.domainId,
      },
    });
  }
  console.log('✅ Gift Card categories created (Steam Wallet → SERVICE, others → hidden GIFTCARD)');

  // ─── Steam Wallet Card Products (from user reference image) ───
  const steamWalletProducts = [
    { sku: 'STEAM-HKD-50', nameVi: 'HKD Steam Wallet Card 50 HKD', nameEn: 'Steam Wallet HKD $50', price: 185000, region: 'HKD' },
    { sku: 'STEAM-HKD-100', nameVi: 'HKD Steam Wallet Card 100 HKD', nameEn: 'Steam Wallet HKD $100', price: 349000, region: 'HKD' },
    { sku: 'STEAM-USD-5', nameVi: 'USD Steam Wallet Card 5$', nameEn: 'Steam Wallet USD $5', price: 139000, region: 'USD' },
    { sku: 'STEAM-USD-10', nameVi: 'USD Steam Wallet Card 10$', nameEn: 'Steam Wallet USD $10', price: 269000, region: 'USD' },
    { sku: 'STEAM-USD-20', nameVi: 'USD Steam Wallet Card Sẵn 20$', nameEn: 'Steam Wallet USD $20', price: 509000, region: 'USD' },
    { sku: 'STEAM-USD-50', nameVi: 'USD Steam Wallet Card 50$', nameEn: 'Steam Wallet USD $50', price: 1269000, region: 'USD' },
    { sku: 'STEAM-EUR-5', nameVi: 'Euro Steam Wallet Gift Card 5€', nameEn: 'Steam Wallet EUR €5', price: 155000, region: 'EUR' },
    { sku: 'STEAM-EUR-10', nameVi: 'Euro Steam Wallet Gift Card 10€', nameEn: 'Steam Wallet EUR €10', price: 289000, region: 'EUR' },
    { sku: 'STEAM-EUR-20', nameVi: 'Euro Steam Wallet Gift Card 20€', nameEn: 'Steam Wallet EUR €20', price: 559000, region: 'EUR' },
    { sku: 'STEAM-EUR-50', nameVi: 'Euro Steam Wallet Gift Card 50€', nameEn: 'Steam Wallet EUR €50', price: 1389000, region: 'EUR' },
    { sku: 'STEAM-VND-100K', nameVi: 'VND Steam Wallet Việt Nam 100K', nameEn: 'Steam Wallet VND 100K', price: 109000, region: 'VND' },
    { sku: 'STEAM-VND-200K', nameVi: 'VND Steam Wallet Việt Nam 200K', nameEn: 'Steam Wallet VND 200K', price: 209000, region: 'VND' },
    { sku: 'STEAM-VND-500K', nameVi: 'VND Steam Wallet Việt Nam 500K', nameEn: 'Steam Wallet VND 500K', price: 519000, region: 'VND' },
    { sku: 'STEAM-THB-100', nameVi: 'THB Steam Wallet Gift Card 100 THB', nameEn: 'Steam Wallet THB ฿100', price: 89000, region: 'THB' },
    { sku: 'STEAM-MYR-10', nameVi: 'MYR Steam Wallet Card 10 MYR', nameEn: 'Steam Wallet MYR RM10', price: 65000, region: 'MYR' },
    { sku: 'STEAM-TWD-150', nameVi: 'TWD Steam Wallet Card 150 TWD', nameEn: 'Steam Wallet TWD NT$150', price: 139000, region: 'TWD' },
    { sku: 'STEAM-JPY-1000', nameVi: 'JPY Steam Wallet Gift Card 1000 ¥', nameEn: 'Steam Wallet JPY ¥1000', price: 189000, region: 'JPY' },
    { sku: 'STEAM-IDR-50K', nameVi: 'IDR Steam Wallet Gift Card 50K', nameEn: 'Steam Wallet IDR 50K', price: 89000, region: 'IDR' },
    { sku: 'STEAM-PHP-100', nameVi: 'PHP Steam Wallet Gift Card 100₱', nameEn: 'Steam Wallet PHP ₱100', price: 55000, region: 'PHP' },
    { sku: 'STEAM-SGD-5', nameVi: 'SGD Steam Wallet Gift Card 5 SGD', nameEn: 'Steam Wallet SGD $5', price: 109000, region: 'SGD' },
    { sku: 'STEAM-KRW-5000', nameVi: 'KRW Steam Wallet Gift Card 5000₩', nameEn: 'Steam Wallet KRW ₩5000', price: 109000, region: 'KRW' },
    { sku: 'STEAM-INR-110', nameVi: 'INR Steam Wallet Gift Card India 110₹', nameEn: 'Steam Wallet INR ₹110', price: 45000, region: 'INR' },
    { sku: 'STEAM-GBP-5', nameVi: 'GBP Steam Wallet Gift Card £5', nameEn: 'Steam Wallet GBP £5', price: 179000, region: 'GBP' },
    { sku: 'STEAM-CAD-5', nameVi: 'CAD Steam Wallet Gift Card C$5', nameEn: 'Steam Wallet CAD C$5', price: 109000, region: 'CAD' },
    { sku: 'STEAM-AUD-5', nameVi: 'AUD Steam Wallet Gift Card A$5', nameEn: 'Steam Wallet AUD A$5', price: 99000, region: 'AUD' },
    { sku: 'STEAM-CHUYEN-VUNG', nameVi: 'Hỗ trợ chuyển vùng tài khoản Steam', nameEn: 'Steam Account Region Transfer', price: 49000, region: 'SERVICE' },
  ];

  for (const sw of steamWalletProducts) {
    const slugVi = sw.nameVi.toLowerCase().replace(/[^a-z0-9\u00C0-\u024F\u1E00-\u1EFF]+/g, '-').replace(/-+$/, '');
    const slugEn = sw.nameEn.toLowerCase().replace(/[^a-z0-9$€£¥₩₹₱฿]+/g, '-').replace(/-+$/, '');
    await prisma.product.upsert({
      where: { sku: sw.sku },
      update: { price: sw.price, categoryId: giftcardCategories['steam-wallet'].id },
      create: {
        sku: sw.sku, slugVi, slugEn, nameVi: sw.nameVi, nameEn: sw.nameEn,
        descriptionVi: `${sw.nameVi} — Giao code tự động. Cần mua gói nào, nhập số lượng tại DailyAcc247.`,
        descriptionEn: `${sw.nameEn} — Auto code delivery. Select quantity at DailyAcc247.`,
        price: sw.price, type: 'GAME_ACCOUNT',
        categoryId: giftcardCategories['steam-wallet'].id, status: 'ACTIVE', stockCount: 99,
        thumbnail: '', planType: 'code', planNameVi: 'Code tự động', planNameEn: 'Auto Code',
        gameInfo: { region: sw.region, features: ['Giao code tự động', 'Có thể sử dụng tải game ngay'] },
      },
    });
  }
  console.log(`✅ ${steamWalletProducts.length} Steam Wallet products created`);

  // ─── DEACTIVATE separate CD Key category (CD Keys are now plans within each game) ───
  await prisma.category.upsert({
    where: { slugVi: 'game-steam-key' },
    update: { isActive: false },
    create: {
      slugVi: 'game-steam-key',
      slugEn: 'game-steam-keys',
      nameVi: 'CD Key Game Steam',
      nameEn: 'Steam Game CD Keys',
      descriptionVi: 'Đã gộp vào từng game — xem trong Tài Khoản Game',
      descriptionEn: 'Merged into individual games — see Game Accounts',
      sortOrder: 99,
      domainTypeId: serviceDomain.id,
      isActive: false,
    },
  });
  console.log('✅ Game Steam Keys category deactivated (merged into game plans)');

  // ─── ADD CD KEY PLAN TO ALL EXISTING STEAM GAMES ───
  // Find all Steam game products (in steam-* categories) that have children but no CD Key plan
  const steamGameParents = await prisma.product.findMany({
    where: {
      parentProductId: null,
      category: { slugVi: { startsWith: 'steam-' } },
      children: { some: {} },
    },
    include: {
      children: { select: { planType: true } },
    },
  });

  let cdkeyCreatedCount = 0;
  for (const parent of steamGameParents) {
    const hasCdkey = parent.children.some(
      (c: any) => c.planType === 'cdkey' || c.planType === 'CDKEY'
    );
    if (hasCdkey) continue;

    // CD Key price = ~1.5x the parent product price (close to Steam original price)
    const cdkeyPrice = Math.round(Number(parent.price) * 1.5 / 1000) * 1000; // Round to nearest 1000 VND
    const parentSlug = parent.slugVi || '';
    const parentSku = parent.sku || '';

    await prisma.product.upsert({
      where: { slugVi: `${parentSlug}-cd-key` },
      update: {
        price: cdkeyPrice,
        planPrice: cdkeyPrice,
        parent: { connect: { id: parent.id } },
        status: 'ACTIVE',
      },
      create: {
        sku: `${parentSku}-CDKEY`,
        slugVi: `${parentSlug}-cd-key`,
        slugEn: `${parent.slugEn || parentSlug}-cd-key`,
        nameVi: `${parent.nameVi} - CD Key Chính Hãng`,
        nameEn: `${parent.nameEn || parent.nameVi} - Official CD Key`,
        descriptionVi: 'Key game Steam chính hãng — tự kích hoạt (redeem) vào tài khoản Steam chính chủ của bạn',
        descriptionEn: 'Genuine Steam CD Key — redeem directly to your own Steam account',
        price: cdkeyPrice,
        planPrice: cdkeyPrice,
        type: 'GAME_ACCOUNT',
        category: { connect: { id: parent.categoryId } },
        status: 'ACTIVE',
        stockCount: 20,
        parent: { connect: { id: parent.id } },
        planType: 'CDKEY',
        planNameVi: 'CD Key (Chính hãng Steam)',
        planNameEn: 'CD Key (Official Steam)',
        thumbnail: parent.thumbnail || '',
      },
    });
    cdkeyCreatedCount++;
  }
  console.log(`✅ ${cdkeyCreatedCount} CD Key plans added to existing Steam games`);

  // ─── SOCIAL MEDIA: Tách categories riêng + Recovery ───
  // Update existing social-services to be Facebook-focused
  await prisma.category.update({
    where: { slugVi: 'dich-vu-mxh' },
    data: {
      nameVi: 'Dịch Vụ Facebook',
      nameEn: 'Facebook Services',
      descriptionVi: 'Tăng Like, Follow, Comment, Share, Member Group. Lấy lại acc, kháng page, rip acc.',
      descriptionEn: 'Boost likes, follows, comments, shares. Account recovery, page appeal, account takedown.',
      domainTypeId: socialServiceDomain.id,
    },
  });

  const tiktokCategory = await prisma.category.upsert({
    where: { slugVi: 'dich-vu-tiktok' },
    update: { domainTypeId: socialServiceDomain.id },
    create: {
      slugVi: 'dich-vu-tiktok',
      slugEn: 'tiktok-services',
      nameVi: 'Dịch Vụ TikTok',
      nameEn: 'TikTok Services',
      descriptionVi: 'Tăng Follow, Like, View, Comment TikTok',
      descriptionEn: 'Boost TikTok follows, likes, views, comments',
      sortOrder: 4,
      domainTypeId: socialServiceDomain.id,
    },
  });

  const instagramCategory = await prisma.category.upsert({
    where: { slugVi: 'dich-vu-instagram' },
    update: { domainTypeId: socialServiceDomain.id },
    create: {
      slugVi: 'dich-vu-instagram',
      slugEn: 'instagram-services',
      nameVi: 'Dịch Vụ Instagram',
      nameEn: 'Instagram Services',
      descriptionVi: 'Tăng Follow, Like, View, Comment Instagram',
      descriptionEn: 'Boost Instagram follows, likes, views, comments',
      sortOrder: 5,
      domainTypeId: socialServiceDomain.id,
    },
  });

  const socialRecoveryCategory = await prisma.category.upsert({
    where: { slugVi: 'khang-tai-khoan-mxh' },
    update: { domainTypeId: socialServiceDomain.id },
    create: {
      slugVi: 'khang-tai-khoan-mxh',
      slugEn: 'social-account-recovery',
      nameVi: 'Kháng & Lấy Lại Tài Khoản',
      nameEn: 'Account Recovery & Appeal',
      descriptionVi: 'Lấy lại acc Facebook, kháng page, rip acc, kháng checkpoint — FB, TikTok, Instagram',
      descriptionEn: 'Facebook account recovery, page appeal, account takedown — FB, TikTok, Instagram',
      sortOrder: 6,
      domainTypeId: socialServiceDomain.id,
    },
  });
  console.log('✅ Social media categories created (FB, TikTok, IG, Recovery)');

  // ─── Social Media Service Products (Facebook) ───
  const fbServices = [
    { sku: 'FB-LIKE-PAGE', nameVi: 'Tăng Like Page Facebook', nameEn: 'Facebook Page Likes', price: 50000, features: ['Tăng Like Page', 'Like thật, profile Việt Nam', 'Số lượng tùy chọn'] },
    { sku: 'FB-FOLLOW', nameVi: 'Tăng Follow Facebook cá nhân', nameEn: 'Facebook Personal Followers', price: 30000, features: ['Tăng Follow profile', 'Follow thật, ổn định'] },
    { sku: 'FB-LIKE-POST', nameVi: 'Tăng Like bài viết Facebook', nameEn: 'Facebook Post Likes', price: 20000, features: ['Like bài viết', 'Like emotion tùy chọn'] },
    { sku: 'FB-COMMENT', nameVi: 'Tăng Comment Facebook', nameEn: 'Facebook Comments', price: 50000, features: ['Comment bài viết', 'Nội dung tùy chỉnh'] },
    { sku: 'FB-SHARE', nameVi: 'Tăng Share bài viết Facebook', nameEn: 'Facebook Post Shares', price: 30000, features: ['Share bài viết', 'Share public'] },
    { sku: 'FB-MEMBER-GROUP', nameVi: 'Tăng Member Group Facebook', nameEn: 'Facebook Group Members', price: 40000, features: ['Thêm member vào group', 'Member thật, Việt Nam'] },
    { sku: 'FB-RECOVERY', nameVi: 'Lấy lại tài khoản Facebook bị khóa', nameEn: 'Facebook Account Recovery', price: 500000, features: ['Lấy lại acc bị khóa/checkpoint', 'Xử lý thủ công chuyên nghiệp'] },
    { sku: 'FB-RIP-ACC', nameVi: 'Rip acc Facebook', nameEn: 'Facebook Account Takedown', price: 300000, features: ['Rip tài khoản Facebook', 'Xử lý bởi chuyên gia'] },
    { sku: 'FB-KHANG-PAGE', nameVi: 'Kháng Page Facebook bị hạn chế', nameEn: 'Facebook Page Appeal', price: 800000, features: ['Kháng page bị hạn chế/vô hiệu', 'Xử lý chuyên nghiệp'] },
  ];

  for (const fb of fbServices) {
    const slugVi = fb.nameVi.toLowerCase().replace(/[^a-z0-9\u00C0-\u024F\u1E00-\u1EFF]+/g, '-').replace(/-+$/, '');
    const slugEn = fb.nameEn.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-+$/, '');
    const catId = ['FB-RECOVERY', 'FB-RIP-ACC', 'FB-KHANG-PAGE'].includes(fb.sku)
      ? socialRecoveryCategory.id
      : socialCategory.id;
    await prisma.product.upsert({
      where: { sku: fb.sku },
      update: { price: fb.price, categoryId: catId },
      create: {
        sku: fb.sku, slugVi, slugEn, nameVi: fb.nameVi, nameEn: fb.nameEn,
        descriptionVi: fb.features.join('. ') + '.',
        descriptionEn: fb.features.join('. ') + '.',
        price: fb.price, type: 'GAME_ACCOUNT',
        categoryId: catId, status: 'ACTIVE', stockCount: 99,
        thumbnail: '', planType: 'service', planNameVi: 'Dịch vụ', planNameEn: 'Service',
        gameInfo: { features: fb.features },
      },
    });
  }

  // TikTok services
  const ttServices = [
    { sku: 'TT-FOLLOW', nameVi: 'Tăng Follow TikTok', nameEn: 'TikTok Followers', price: 30000, features: ['Tăng Follow TikTok', 'Follow thật, ổn định'] },
    { sku: 'TT-LIKE', nameVi: 'Tăng Like TikTok', nameEn: 'TikTok Likes', price: 20000, features: ['Like video TikTok', 'Like thật'] },
    { sku: 'TT-VIEW', nameVi: 'Tăng View TikTok', nameEn: 'TikTok Views', price: 10000, features: ['Tăng view video', 'View thật'] },
    { sku: 'TT-COMMENT', nameVi: 'Tăng Comment TikTok', nameEn: 'TikTok Comments', price: 50000, features: ['Comment video', 'Nội dung tùy chỉnh'] },
  ];
  for (const tt of ttServices) {
    const slugVi = tt.nameVi.toLowerCase().replace(/[^a-z0-9\u00C0-\u024F\u1E00-\u1EFF]+/g, '-').replace(/-+$/, '');
    const slugEn = tt.nameEn.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-+$/, '');
    await prisma.product.upsert({
      where: { sku: tt.sku },
      update: { price: tt.price, categoryId: tiktokCategory.id },
      create: {
        sku: tt.sku, slugVi, slugEn, nameVi: tt.nameVi, nameEn: tt.nameEn,
        descriptionVi: tt.features.join('. ') + '.', descriptionEn: tt.features.join('. ') + '.',
        price: tt.price, type: 'GAME_ACCOUNT',
        categoryId: tiktokCategory.id, status: 'ACTIVE', stockCount: 99,
        thumbnail: '', planType: 'service', planNameVi: 'Dịch vụ', planNameEn: 'Service',
        gameInfo: { features: tt.features },
      },
    });
  }

  // Instagram services
  const igServices = [
    { sku: 'IG-FOLLOW', nameVi: 'Tăng Follow Instagram', nameEn: 'Instagram Followers', price: 30000, features: ['Tăng Follow Instagram', 'Follow thật, ổn định'] },
    { sku: 'IG-LIKE', nameVi: 'Tăng Like Instagram', nameEn: 'Instagram Likes', price: 20000, features: ['Like bài đăng Instagram', 'Like thật'] },
    { sku: 'IG-VIEW', nameVi: 'Tăng View Reels Instagram', nameEn: 'Instagram Reels Views', price: 10000, features: ['Tăng view Reels', 'View thật'] },
    { sku: 'IG-COMMENT', nameVi: 'Tăng Comment Instagram', nameEn: 'Instagram Comments', price: 50000, features: ['Comment bài đăng', 'Nội dung tùy chỉnh'] },
  ];
  for (const ig of igServices) {
    const slugVi = ig.nameVi.toLowerCase().replace(/[^a-z0-9\u00C0-\u024F\u1E00-\u1EFF]+/g, '-').replace(/-+$/, '');
    const slugEn = ig.nameEn.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-+$/, '');
    await prisma.product.upsert({
      where: { sku: ig.sku },
      update: { price: ig.price, categoryId: instagramCategory.id },
      create: {
        sku: ig.sku, slugVi, slugEn, nameVi: ig.nameVi, nameEn: ig.nameEn,
        descriptionVi: ig.features.join('. ') + '.', descriptionEn: ig.features.join('. ') + '.',
        price: ig.price, type: 'GAME_ACCOUNT',
        categoryId: instagramCategory.id, status: 'ACTIVE', stockCount: 99,
        thumbnail: '', planType: 'service', planNameVi: 'Dịch vụ', planNameEn: 'Service',
        gameInfo: { features: ig.features },
      },
    });
  }
  console.log('✅ Social media service products created (FB 9 + TT 4 + IG 4)');

  // ─── CS2 Boosting Services ───
  const cs2BoostingServices = [
    {
      slugVi: 'cay-armory-pass-cs2', slugEn: 'cs2-armory-pass-boost',
      nameVi: 'Cày Armory Pass CS2', nameEn: 'CS2 Armory Pass Boost',
      gameCode: 'CS2-ARMORY', image: '',
      categoryId: boostingCategory.id,
      pricingOptions: [
        { id: 'ap1', name: '10 Stars', price: 100000 },
        { id: 'ap2', name: '25 Stars', price: 200000 },
        { id: 'ap3', name: '50 Stars', price: 350000 },
        { id: 'ap4', name: 'Full Pass', price: 600000 },
      ],
      instructionsVi: 'Nhập tài khoản Steam, mật khẩu, và 3 mã Steam Guard',
      instructionsEn: 'Enter Steam account, password, and 3 Steam Guard codes',
      descriptionVi: 'Dịch vụ cày Armory Pass CS2 chuyên nghiệp. Cày đủ Stars để mở thưởng.',
      descriptionEn: 'Professional CS2 Armory Pass boosting. Earn Stars to unlock rewards.',
    },
    {
      slugVi: 'cay-level-acc-cs2-badge', slugEn: 'cs2-account-level-badge',
      nameVi: 'Cày Level Acc CS2 / Lấy Badge', nameEn: 'CS2 Account Level / Badge Boost',
      gameCode: 'CS2-LEVEL', image: '',
      categoryId: boostingCategory.id,
      pricingOptions: [
        { id: 'lv1', name: 'Lên Level 10', price: 150000 },
        { id: 'lv2', name: 'Lên Level 20', price: 250000 },
        { id: 'lv3', name: 'Lên Level 40', price: 500000 },
        { id: 'lv4', name: 'Lấy Service Medal (Badge)', price: 400000 },
      ],
      instructionsVi: 'Nhập tài khoản Steam, mật khẩu, và 3 mã Steam Guard',
      instructionsEn: 'Enter Steam account, password, and 3 Steam Guard codes',
      descriptionVi: 'Cày level tài khoản CS2, lấy Service Medal và Badge năm.',
      descriptionEn: 'Level up CS2 account, earn Service Medal and yearly Badge.',
    },
    {
      slugVi: 'cay-coin-cs2', slugEn: 'cs2-coin-boost',
      nameVi: 'Cày Coin & Points CS2', nameEn: 'CS2 Coin & Points Boost',
      gameCode: 'CS2-COIN', image: '',
      categoryId: boostingCategory.id,
      pricingOptions: [
        { id: 'c1', name: '5000 Coins', price: 100000 },
        { id: 'c2', name: '10000 Coins', price: 180000 },
        { id: 'c3', name: '25000 Coins', price: 400000 },
      ],
      instructionsVi: 'Nhập tài khoản Steam, mật khẩu, và 3 mã Steam Guard',
      instructionsEn: 'Enter Steam account, password, and 3 Steam Guard codes',
      descriptionVi: 'Cày coin CS2 để mua items và nâng cấp trong Armory.',
      descriptionEn: 'Farm CS2 coins for purchasing items and Armory upgrades.',
    },
  ];

  for (const svc of cs2BoostingServices) {
    await prisma.gameTopupService.upsert({
      where: { slugVi: svc.slugVi },
      update: {
        nameVi: svc.nameVi, nameEn: svc.nameEn,
        pricingOptions: svc.pricingOptions as any,
        categoryId: svc.categoryId,
      },
      create: {
        slugVi: svc.slugVi, slugEn: svc.slugEn,
        nameVi: svc.nameVi, nameEn: svc.nameEn,
        gameCode: svc.gameCode, image: svc.image,
        pricingOptions: svc.pricingOptions as any,
        instructionsVi: svc.instructionsVi, instructionsEn: svc.instructionsEn,
        categoryId: svc.categoryId,
        isActive: true,
      },
    });
  }
  console.log('✅ CS2 Boosting services created (Armory Pass, Level/Badge, Coin)');

  // ─── Chat Quick Reply Templates ───
  console.log('Seeding Chat Quick Reply templates...');
  const quickReplies = [
    // CHÀO HỎI & CHUNG
    {
      title: 'Chào khách',
      category: 'GENERAL',
      content: 'Chào bạn, Dạ mình là nhân viên KeyHay đây ạ. Bạn cần hỗ trợ vấn đề gì cứ nhắn mình nhé!',
    },
    {
      title: 'Xin mã đơn/hình ảnh',
      category: 'GENERAL',
      content: 'Dạ để hỗ trợ nhanh nhất, bạn cho mình xin thêm hình ảnh hoặc mã đơn hàng (nếu có) nhé.',
    },
    {
      title: 'Chờ kiểm tra',
      category: 'GENERAL',
      content: 'Dạ bạn đợi mình 1 lát để mình kiểm tra trên hệ thống cho bạn nhé.',
    },
  
    // ĐƠN HÀNG
    {
      title: 'Đang xử lý đơn',
      category: 'ORDER',
      content: 'Dạ mình đã nhận thông tin đơn hàng của bạn. Đơn đang được xử lý và sẽ hoàn tất trong ít phút ạ.',
    },
    {
      title: 'Hướng dẫn nhận account',
      category: 'ORDER',
      content: 'Dạ đơn hàng của bạn đã hoàn tất. Bạn vào mục "Đơn hàng của tôi" ở góc trên bên phải để lấy thông tin tài khoản nhé. Nếu gặp khó khăn gì cứ báo mình ạ.',
    },
    {
      title: 'Hết hàng (Hủy & Hoàn tiền)',
      category: 'ORDER',
      content: 'Bạn ơi sản phẩm này hiện đang tạm hết hàng. Mình xin phép hủy đơn và hoàn tiền lại vào ví trên web cho bạn nhé. Thành thật xin lỗi bạn vì sự bất tiện này!',
    },
  
    // THANH TOÁN
    {
      title: 'Hướng dẫn nạp tiền',
      category: 'PAYMENT',
      content: 'Dạ để nạp tiền, bạn vào mục Nạp Tiền -> Chọn ngân hàng -> Quét mã QR kèm nội dung chuyển khoản chính xác để hệ thống tự cộng tiền nhé.',
    },
    {
      title: 'Chậm cộng tiền',
      category: 'PAYMENT',
      content: 'Dạ hiện tại hệ thống ngân hàng đang phản hồi hơi chậm. Bạn gửi cho mình hình bill chuyển khoản thành công để mình cộng tiền thủ công cho bạn luôn nhé!',
    },
  
    // KẾT THÚC
    {
      title: 'Cảm ơn',
      category: 'CLOSING',
      content: 'Dạ cảm ơn bạn đã tin tưởng ủng hộ. Chúc bạn một ngày vui vẻ và có trải nghiệm tuyệt vời!',
    },
    {
      title: 'Đóng hỗ trợ',
      category: 'CLOSING',
      content: 'Nếu không còn câu hỏi nào khác, mình xin phép được đóng cuộc trò chuyện nhé. Khi cần hỗ trợ thêm cứ nhắn lại ạ!',
    }
  ];

  await prisma.chatQuickReply.deleteMany({});
  for (const template of quickReplies) {
    await prisma.chatQuickReply.create({
      data: template,
    });
  }
  console.log('✅ 10 Quick Reply templates created successfully');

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