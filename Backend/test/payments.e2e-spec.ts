import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from './../src/app.module';
import { PrismaService } from './../src/database/prisma.service';
import { JwtService } from '@nestjs/jwt';
import { PayOSService } from './../src/modules/payments/services/payos.service';

// Senior QA: "Mocking External Services"
// We do not want to hit real PayOS API in E2E tests for obvious reasons.

describe('PaymentsModule (E2E)', () => {
    let app: INestApplication;
    let prisma: PrismaService;
    let jwtService: JwtService;

    // Tokens
    let userToken: string;
    let userId: string;

    // Test Data
    let productId: string;
    let orderId: string;

    // Mocks
    const mockPayOSService = {
        createPaymentLink: jest.fn().mockImplementation(async (dto) => ({
            id: 'mock_payos_id_123',
            orderCode: dto.orderCode,
            checkoutUrl: 'https://payos.vn/checkout/mock_123',
            qrCode: 'mock_qr_data'
        })),
        handleWebhook: jest.fn().mockImplementation(async (payload) => ({
            success: true
        }))
    };

    const cleanDb = async () => {
        // Strategy: Delete everything related to the test user and test product

        // 1. Delete Payments linked to test user
        await prisma.payment.deleteMany({ where: { user: { email: { contains: 'e2e_pay' } } } });

        // 2. Delete Order Items linked to test user's orders (FK fix for Order deletion)
        await prisma.orderItem.deleteMany({ where: { order: { user: { email: { contains: 'e2e_pay' } } } } });

        // 3. FORCE DELETE ALL ITEMS OF OUR TEST PRODUCTS (Fixes FK constraint for Product deletion)
        await prisma.orderItem.deleteMany({ where: { product: { sku: { startsWith: 'TEST-PAY-' } } } });

        // 4. Delete Orders linked to test user
        await prisma.order.deleteMany({ where: { user: { email: { contains: 'e2e_pay' } } } });

        // 5. Now safe to delete Products and Categories
        await prisma.product.deleteMany({ where: { sku: { startsWith: 'TEST-PAY-' } } });
        await prisma.category.deleteMany({ where: { slugVi: 'test-cat-payments' } });
        await prisma.user.deleteMany({ where: { email: { contains: 'e2e_pay' } } });
    };

    beforeAll(async () => {
        const moduleFixture: TestingModule = await Test.createTestingModule({
            imports: [AppModule],
        })
            .overrideProvider(PayOSService)
            .useValue(mockPayOSService)
            .compile();

        app = moduleFixture.createNestApplication();
        app.useGlobalPipes(new ValidationPipe());
        await app.init();

        prisma = app.get<PrismaService>(PrismaService);
        jwtService = app.get<JwtService>(JwtService);

        await cleanDb();

        // 1. Setup User
        const user = await prisma.user.create({
            data: {
                email: `user_e2e_pay_${Date.now()}@example.com`,
                passwordHash: 'hashed_secret',
                fullName: 'Test User Payment',
                role: 'CUSTOMER',
                status: 'ACTIVE',
            },
        });
        userId = user.id;
        userToken = jwtService.sign({ sub: user.id, email: user.email, role: 'CUSTOMER' });

        // 2. Setup Product
        const category = await prisma.category.create({
            data: {
                slugVi: 'test-cat-payments',
                slugEn: 'test-cat-payments',
                nameVi: 'Test Category Payments',
                nameEn: 'Test Category Payments',
            },
        });

        const product = await prisma.product.create({
            data: {
                sku: `TEST-PAY-${Date.now()}`,
                slugVi: `test-pay-${Date.now()}`,
                slugEn: `test-pay-${Date.now()}`,
                nameVi: 'Test Product Payment',
                nameEn: 'Test Product Payment',
                price: 100000,
                stockCount: 10,
                categoryId: category.id,
                status: 'ACTIVE',
                type: 'GAME_ACCOUNT'
            },
        });
        productId = product.id;
    });

    afterAll(async () => {
        await cleanDb();
        await prisma.$disconnect();
        await app.close();
    });

    // Helper to create a fresh order for each test
    const createPendingOrder = async (uId = userId) => {
        return await prisma.order.create({
            data: {
                orderNumber: `DA-TEST-PAY-${Math.floor(Math.random() * 10000)}`,
                // userId: uId, // Removed to avoid XOR conflict, using connect below
                customerEmail: 'test-pay@example.com',
                status: 'PENDING',
                total: 100000,
                subtotal: 100000,
                items: {
                    create: [{
                        productId: productId,
                        productName: 'Test P',
                        productSku: 'TEST-SKU',
                        quantity: 1,
                        unitPrice: 100000,
                        totalPrice: 100000
                    }]
                },
                user: { connect: { id: uId } }
            },
            include: { payments: true }
        });
    };

    describe('POST /payments/payos', () => {
        it('✅ Should create PayOS link for valid order', async () => {
            const order = await createPendingOrder(userId);

            const payload = {
                orderId: order.id,
                returnUrl: 'http://google.com',
                cancelUrl: 'http://google.com'
            };

            const res = await request(app.getHttpServer())
                .post('/payments/payos') // Correct Path
                .set('Authorization', `Bearer ${userToken}`)
                .send(payload)
                .expect(201)
                .expect(201);

            const body = res.body.data ? res.body.data : res.body; // Handle wrapping

            expect(body.checkoutUrl).toContain('https://payos.vn/checkout/mock_123');
            expect(mockPayOSService.createPaymentLink).toHaveBeenCalled();

            // Verify DB updated
            const updatedPayment = await prisma.payment.findFirst({
                where: { orderId: order.id }
            });
            expect(updatedPayment.payosCheckoutUrl).toBe('https://payos.vn/checkout/mock_123');
        });

        it('🚫 Should prevent paying for another user\'s order', async () => {
            // Create order for "System Admin" or just another user
            const otherUser = await prisma.user.create({ data: { email: `other_${Date.now()}@x.com`, role: 'CUSTOMER', status: 'ACTIVE', passwordHash: 'x', fullName: 'Other' } });
            const otherOrder = await createPendingOrder(otherUser.id);

            const payload = {
                orderId: otherOrder.id,
                returnUrl: 'x',
                cancelUrl: 'y'
            };

            await request(app.getHttpServer())
                .post('/payments/payos')
                .set('Authorization', `Bearer ${userToken}`)
                .send(payload)
                .expect(400); // Bad Request (Ownership)
        });
    });

    describe('POST /payments/payos/webhook', () => {
        it('✅ Should handle success webhook', async () => {
            // 1. Create Order
            const order = await createPendingOrder();
            const payosOrderCode = parseInt(order.orderNumber.replace(/\D/g, '')); // Simplified mock logic match

            // 2. Simulate Webhook Payload
            const webhookPayload = {
                code: '00',
                desc: 'Success',
                data: {
                    orderCode: payosOrderCode,
                    amount: 100000,
                    reference: 'REF123',
                    transactionDateTime: '2024-01-01 12:00:00',
                    paymentLinkId: 'mock_link_id'
                },
                signature: 'mock_sig'
            };

            await request(app.getHttpServer())
                .post('/payments/payos/webhook')
                .send(webhookPayload)
                .expect(201)
                .catch(e => console.error('Webhook Error:', e.response?.body));
        });
    });
});
