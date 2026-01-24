import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from './../src/app.module';
import { PrismaService } from './../src/database/prisma.service';
import { JwtService } from '@nestjs/jwt';
import { Decimal } from '@prisma/client/runtime/library';

// Senior QA: "Using Real PrismaService for Integration Testing"

describe('OrdersModule (E2E)', () => {
    let app: INestApplication;
    let prisma: PrismaService;
    let jwtService: JwtService;

    let userToken: string;
    let userId: string;
    let productId: string;

    // Senior QA: "Cleanup Strategy"
    const cleanDb = async () => {
        await prisma.orderItem.deleteMany();
        await prisma.payment.deleteMany();
        await prisma.order.deleteMany();
        // Do not delete Product/User if reused, or delete specific ones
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

        // 1. Setup Dummy User
        const user = await prisma.user.create({
            data: {
                email: `test_order_${Date.now()}@example.com`,
                passwordHash: 'hashed_secret',
                fullName: 'Test Buyer',
            },
        });
        userId = user.id;

        // 2. Generate Real JWT
        userToken = jwtService.sign({ sub: user.id, email: user.email, role: 'CUSTOMER' });

        // 3. Setup Dummy Product
        const category = await prisma.category.findFirst() || await prisma.category.create({
            data: {
                slugVi: 'test-cat', slugEn: 'test-cat', nameVi: 'Test', nameEn: 'Test',
            }
        });

        const product = await prisma.product.create({
            data: {
                sku: `TEST-PROD-${Date.now()}`,
                slugVi: `test-prod-${Date.now()}`,
                slugEn: `test-prod-${Date.now()}`,
                nameVi: 'Test Product',
                nameEn: 'Test Product',
                price: 100000, // 100k VND
                type: 'GAME_ACCOUNT',
                categoryId: category.id,
                stockCount: 0, // Senior QA: "Test No Stock Check Logic"
                status: 'ACTIVE',
            },
        });
        productId = product.id;
    });

    afterAll(async () => {
        await cleanDb();
        // Cleaning up the user/product we created
        await prisma.product.delete({ where: { id: productId } });
        await prisma.user.delete({ where: { id: userId } });

        await prisma.$disconnect();
        await app.close();
    });

    describe('POST /orders', () => {
        it('✅ Should create order successfully even with 0 stock (Spec Flow 1)', async () => {
            // Senior QA: "Business Logic Verification"
            const payload = {
                items: [
                    {
                        productId,
                        quantity: 2,
                        productName: 'Test Product',
                        productSku: 'TEST-SKU', // We need to match this if strictly checked, but DTO just says IsString
                        unitPrice: 100000,
                        totalPrice: 200000
                    }
                ],
                paymentMethod: 'PAYOS',
                returnUrl: 'http://localhost/return',
                cancelUrl: 'http://localhost/cancel',
                subtotal: 200000,
                total: 200000
            };
            const res = await request(app.getHttpServer())
                .post('/orders') // Assuming prefix
                .set('Authorization', `Bearer ${userToken}`)
                .send(payload)
                .expect(201);

            const body = res.body;
            expect(body.data).toBeDefined();
            expect(body.data.order).toBeDefined();
            expect(body.data.order.status).toBe('PENDING');

            // Verification: Total price logic
            // 2 items * 100,000 = 200,000
            expect(Number(body.data.order.total)).toBe(200000);

            // Database Verification
            const orderInDb = await prisma.order.findUnique({
                where: { id: body.data.order.id },
                include: { items: true }
            });
            expect(orderInDb).toBeDefined();
            expect(orderInDb.items.length).toBe(1);
        });

        it('⚠️ Data Integrity: Order Item price should match Product price at creation', async () => {
            // Senior QA: "Historical Snapshots"
            // If we change product price NOW, the previous order should NOT change

            // 1. Create Order
            const payload = {
                items: [{
                    productId,
                    quantity: 1,
                    productName: 'Test Product',
                    productSku: 'TEST-SKU',
                    unitPrice: 100000,
                    totalPrice: 100000
                }],
                paymentMethod: 'PAYOS',
                returnUrl: 'x',
                cancelUrl: 'y',
                subtotal: 100000,
                total: 100000
            };
            const res = await request(app.getHttpServer())
                .post('/orders')
                .set('Authorization', `Bearer ${userToken}`)
                .send(payload)
                .expect(201);

            const orderId = res.body.data.order.id;

            // 2. Change Product Price
            await prisma.product.update({
                where: { id: productId },
                data: { price: 200000 } // Double the price
            });

            // 3. Verify Order Item Price is still Old Price (100,000)
            const orderItem = await prisma.orderItem.findFirst({ where: { orderId } });
            const storedPrice = Number(orderItem.unitPrice);

            expect(storedPrice).toBe(100000);
            expect(storedPrice).not.toBe(200000); // Ensuring snapshot behavior
        });

        it('🏎️ Race Condition: Should handle parallel requests', async () => {
            // Senior QA: "Concurrency Testing"
            const payload = {
                items: [{
                    productId,
                    quantity: 1,
                    productName: 'Test Product',
                    productSku: 'TEST-SKU',
                    unitPrice: 100000,
                    totalPrice: 100000
                }],
                paymentMethod: 'PAYOS',
                returnUrl: 'x',
                cancelUrl: 'y',
                subtotal: 100000,
                total: 100000
            };

            // Fire 3 requests at once
            const reqs = [
                request(app.getHttpServer()).post('/orders').set('Authorization', `Bearer ${userToken}`).send(payload),
                request(app.getHttpServer()).post('/orders').set('Authorization', `Bearer ${userToken}`).send(payload),
                request(app.getHttpServer()).post('/orders').set('Authorization', `Bearer ${userToken}`).send(payload),
            ];

            const results = await Promise.all(reqs);

            // All should succeed (201) because creating PENDING orders is allowed indefinitely until payment
            results.forEach(res => {
                expect(res.status).toBe(201);
            });

            // Verify 3 orders created
            const count = await prisma.order.count({ where: { userId } });
            expect(count).toBeGreaterThanOrEqual(3);
        });

        it('❌ Validation Error: Should reject negative quantity', async () => {
            const payload = {
                items: [{
                    productId,
                    quantity: -5,
                    productName: 'Test Product',
                    productSku: 'TEST-SKU',
                    unitPrice: 100000,
                    totalPrice: -500000
                }],
                paymentMethod: 'PAYOS',
                returnUrl: 'x',
                cancelUrl: 'y',
                subtotal: -500000,
                total: -500000
            };
            await request(app.getHttpServer())
                .post('/orders')
                .set('Authorization', `Bearer ${userToken}`)
                .send(payload)
                .expect(400); // Bad Request
        });
    });
});
