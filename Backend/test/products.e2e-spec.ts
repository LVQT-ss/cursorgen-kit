import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from './../src/app.module';
import { PrismaService } from './../src/database/prisma.service';
import { JwtService } from '@nestjs/jwt';

// Senior QA: "Using Real PrismaService for Integration Testing"

describe('ProductsModule (E2E)', () => {
    let app: INestApplication;
    let prisma: PrismaService;
    let jwtService: JwtService;

    let adminToken: string;
    let userToken: string;
    let adminId: string;
    let categoryId: string;
    let productId: string;

    // Senior QA: "Cleanup Strategy"
    const cleanDb = async () => {
        // Delete related data first to avoid foreign key constraints
        // Delete all products in our test category
        await prisma.product.deleteMany({ where: { category: { slugVi: 'test-cat-e2e' } } });
        await prisma.category.deleteMany({ where: { slugVi: 'test-cat-e2e' } });
        await prisma.user.deleteMany({ where: { email: { contains: 'e2e' } } });
    };

    beforeAll(async () => {
        const moduleFixture: TestingModule = await Test.createTestingModule({
            imports: [AppModule],
        }).compile();

        app = moduleFixture.createNestApplication();
        app.useGlobalPipes(new ValidationPipe());
        await app.init();

        prisma = app.get<PrismaService>(PrismaService);
        jwtService = app.get<JwtService>(JwtService);

        await cleanDb();

        // 1. Setup Admin & User
        const admin = await prisma.user.create({
            data: {
                email: `admin_e2e_${Date.now()}@example.com`,
                passwordHash: 'hashed_secret',
                fullName: 'Test Admin',
                role: 'SUPER_ADMIN',
                status: 'ACTIVE',
            },
        });
        adminId = admin.id;
        adminToken = jwtService.sign({ sub: admin.id, email: admin.email, role: 'SUPER_ADMIN' });

        const user = await prisma.user.create({
            data: {
                email: `user_e2e_${Date.now()}@example.com`,
                passwordHash: 'hashed_secret',
                fullName: 'Test User',
                role: 'CUSTOMER',
                status: 'ACTIVE',
            },
        });
        userToken = jwtService.sign({ sub: user.id, email: user.email, role: 'CUSTOMER' });

        // 2. Setup Category (Required for Product)
        const category = await prisma.category.create({
            data: {
                slugVi: 'test-cat-e2e',
                slugEn: 'test-cat-e2e',
                nameVi: 'Test Category',
                nameEn: 'Test Category',
            },
        });
        categoryId = category.id;
    });

    afterAll(async () => {
        await cleanDb();
        await prisma.$disconnect();
        await app.close();
    });

    describe('POST /products (Admin)', () => {
        it('✅ Should create product successfully (Admin)', async () => {
            const payload = {
                nameVi: 'Test Product E2E',
                nameEn: 'Test Product E2E',
                descriptionVi: 'Desc VI',
                descriptionEn: 'Desc EN',
                price: 500000,
                categoryId: categoryId,
                thumbnail: 'https://example.com/image.png'
            };

            const res = await request(app.getHttpServer())
                .post('/products')
                .set('Authorization', `Bearer ${adminToken}`)
                .send(payload)
                .expect(201)
                .catch(err => {
                    if (err.response) {
                        console.error('POST /products Failed:', JSON.stringify(err.response.body, null, 2));
                    }
                    throw err;
                });

            const body = res.body;
            expect(body.data.nameVi).toBe(payload.nameVi);
            expect(Number(body.data.price)).toBe(payload.price);
            expect(body.data.stockCount).toBe(0); // Default check

            productId = body.data.id; // Save for later tests

            // Activate product so it appears in GET /products
            await request(app.getHttpServer())
                .patch(`/products/${productId}`)
                .set('Authorization', `Bearer ${adminToken}`)
                .send({ status: 'ACTIVE' })
                .expect(200);
        });

        it('🚫 Should forbid normal user from creating product', async () => {
            const payload = {
                nameVi: 'Hacker Product',
                nameEn: 'Hacker Product',
                price: 100,
                categoryId: categoryId,
            };

            await request(app.getHttpServer())
                .post('/products')
                .set('Authorization', `Bearer ${userToken}`)
                .send(payload)
                .expect(403); // Forbidden
        });

        it('❌ Validation Error: Missing required name', async () => {
            const payload = {
                price: 500000,
                categoryId: categoryId,
            };

            await request(app.getHttpServer())
                .post('/products')
                .set('Authorization', `Bearer ${adminToken}`)
                .send(payload)
                .expect(400);
        });
    });

    describe('GET /products (Public)', () => {
        it('✅ Should list products with pagination', async () => {
            const res = await request(app.getHttpServer())
                .get('/products')
                .query({ page: 1, limit: 10 })
                .expect(200);

            const body = res.body;
            // Handle double wrapping if present (Interceptor logic)
            const list = Array.isArray(body.data) ? body.data : body.data.data;

            if (!Array.isArray(list)) {
                console.error('GET /products unexpected response:', JSON.stringify(body, null, 2));
            }

            expect(Array.isArray(list)).toBe(true);
            expect(body.meta).toBeDefined();
            expect(list.length).toBeGreaterThan(0);

            // Verify our created product is in the list (or at least DB has it)
            const found = list.find((p: any) => p.id === productId);
            expect(found).toBeDefined();
        });

        it('✅ Should get product detail', async () => {
            const res = await request(app.getHttpServer())
                .get(`/products/${productId}`)
                .expect(200);

            expect(res.body.data.id).toBe(productId);
        });
    });

    describe('PATCH /products/:id (Admin)', () => {
        it('✅ Should update product price', async () => {
            const payload = {
                price: 999999,
                nameVi: 'Updated Name',
            };

            const res = await request(app.getHttpServer())
                .patch(`/products/${productId}`)
                .set('Authorization', `Bearer ${adminToken}`)
                .send(payload)
                .expect(200);

            expect(Number(res.body.data.price)).toBe(999999);
            expect(res.body.data.nameVi).toBe('Updated Name');

            // Verify DB persistence
            const productInDb = await prisma.product.findUnique({ where: { id: productId } });
            // Prisma uses Decimal, convert to Number/String for check
            expect(Number(productInDb.price)).toBe(999999);
        });
    });

    describe('DELETE /products/:id (Admin)', () => {
        it('✅ Should delete product (Soft Delete or Hard Delete based on implementation)', async () => {
            await request(app.getHttpServer())
                .delete(`/products/${productId}`)
                .set('Authorization', `Bearer ${adminToken}`)
                .expect(200);

            // Verify it's gone or status changed
            const productInDb = await prisma.product.findUnique({ where: { id: productId } });
            // Assuming Hard Delete based on common NestJS patterns, or Soft Delete check
            // If controller calls remove(), it usually deletes.
            expect(productInDb).toBeNull();
        });
    });
});
