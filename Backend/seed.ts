
import { NestFactory } from '@nestjs/core';
import { AppModule } from './src/app.module';
import { PrismaService } from './src/prisma/prisma.service';
import * as bcrypt from 'bcrypt';

async function bootstrap() {
    const app = await NestFactory.createApplicationContext(AppModule);
    const prisma = app.get(PrismaService);

    console.log('🌱 Seeding database...');

    // 0. Create Admin User
    const adminEmail = 'admin@dailyacc247.com';
    const passwordHash = await bcrypt.hash('Admin@123', 10);

    await prisma.user.upsert({
        where: { email: adminEmail },
        update: {},
        create: {
            email: adminEmail,
            passwordHash,
            fullName: 'Super Admin',
            role: 'ADMIN',
            status: 'ACTIVE',
        },
    });
    console.log('👤 Admin user created: admin@dailyacc247.com / Admin@123');

    // 1. Create Categories
    const lol = await prisma.category.upsert({
        where: { slug: 'lol' },
        update: {},
        create: { name: 'League of Legends', slug: 'lol', slugVi: 'lien-minh', slugEn: 'lol', nameVi: 'Liên Minh Huyền Thoại', nameEn: 'League of Legends' },
    });

    const valorant = await prisma.category.upsert({
        where: { slug: 'valorant' },
        update: {},
        create: { name: 'Valorant', slug: 'valorant', slugVi: 'valorant', slugEn: 'valorant', nameVi: 'Valorant', nameEn: 'Valorant' },
    });

    const categories = [lol, valorant];

    // 2. Create Products
    for (let i = 1; i <= 20; i++) {
        const category = categories[i % 2];
        const slug = `game-account-${i}`;

        await prisma.product.upsert({
            where: { slug },
            update: {},
            create: {
                slug,
                name: `Game Account Level ${i * 10 + 50}`,
                description: 'Full access, email changeable, instant delivery.',
                price: (i + 1) * 100000,
                originalPrice: (i + 1) * 120000,
                thumbnail: `/images/product-placeholder.png`,
                sku: `SKU-${1000 + i}`,
                stockCount: 1,
                status: 'ACTIVE',
                categoryId: category.id,
            },
        });
    }

    console.log('✅ Seeding complete!');
    await app.close();
}

bootstrap();
