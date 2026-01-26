import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe, Module } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from './../src/app.module';
import { PrismaService } from './../src/database/prisma.service';
import { JwtService } from '@nestjs/jwt';
import { ThrottlerGuard } from '@nestjs/throttler';
import { JobsModule } from '../src/jobs/jobs.module';
import { OrderQueueService } from '../src/jobs/queues/order.queue';
import { PayOSService } from '../src/modules/payments/services/payos.service';

// Mock JobsModule to bypass Redis/BullMQ in tests
@Module({
    providers: [{
        provide: OrderQueueService,
        useValue: { addDeliveryJob: jest.fn().mockResolvedValue(true) }
    }],
    exports: [OrderQueueService],
})
class MockJobsModule { }

const mockPayOSService = {
    createPaymentLink: jest.fn().mockResolvedValue({
        checkoutUrl: 'http://mock-checkout-url',
        paymentLinkId: 'mock-payment-link-id',
        orderCode: '123456'
    }),
    getPaymentLinkInformation: jest.fn().mockResolvedValue({
        status: 'PAID',
        amount: 50000
    })
};

describe('Phase 6: Admin Workflows (E2E)', () => {
    let app: INestApplication;
    let prisma: PrismaService;
    let jwtService: JwtService;

    let adminToken: string;
    let customerToken: string;
    let customerId: string;
    let adminId: string;

    let categoryId: string;
    let blogCategoryId: string;
    let topupServiceId: string;
    let productId: string;

    const cleanDb = async () => {
        try {
            await prisma.deliveryLog.deleteMany();
            await prisma.refundReport.deleteMany();
            await prisma.adminActivityLog.deleteMany();
            await prisma.notification.deleteMany();
            await prisma.walletTransaction.deleteMany();
            await prisma.skinTradeRequest.deleteMany();
            await prisma.topupRequest.deleteMany();
            await prisma.chatMessage.deleteMany();
            await prisma.chatConversation.deleteMany();
            await prisma.withdrawRequest.deleteMany();
            await prisma.payment.deleteMany();
            await prisma.orderItem.deleteMany();
            await prisma.productAccount.deleteMany();
            await prisma.order.deleteMany();
            await prisma.product.deleteMany();
            await prisma.category.deleteMany();
            await prisma.cs2Skin.deleteMany();
            await prisma.gameTopupService.deleteMany();
            await prisma.blogPost.deleteMany();
            await prisma.blogCategory.deleteMany();
            await prisma.refreshToken.deleteMany();
            await prisma.leaderboard.deleteMany();
            await prisma.user.deleteMany();
        } catch (e) {
            console.error('Cleanup Warning:', e.message);
        }
    };

    beforeAll(async () => {
        const moduleFixture: TestingModule = await Test.createTestingModule({
            imports: [AppModule],
        })
            .overrideModule(JobsModule)
            .useModule(MockJobsModule)
            .overrideProvider(PayOSService)
            .useValue(mockPayOSService)
            .compile();

        app = moduleFixture.createNestApplication();
        app.useGlobalPipes(new ValidationPipe());
        await app.init();

        prisma = app.get<PrismaService>(PrismaService);
        jwtService = app.get<JwtService>(JwtService);

        await cleanDb();

        // 1. Setup Admin & Customer
        const admin = await prisma.user.create({
            data: {
                email: 'admin@dailyacc247.com',
                passwordHash: 'secret',
                fullName: 'Super Admin',
                role: 'ADMIN',
                status: 'ACTIVE'
            }
        });
        adminId = admin.id;
        adminToken = jwtService.sign({ sub: admin.id, email: admin.email, role: 'ADMIN' });

        const customer = await prisma.user.create({
            data: {
                email: 'customer@dailyacc247.com',
                passwordHash: 'secret',
                fullName: 'Normal Customer',
                role: 'CUSTOMER',
                status: 'ACTIVE',
                walletBalance: 500000
            }
        });
        customerId = customer.id;
        customerToken = jwtService.sign({ sub: customer.id, email: customer.email, role: 'CUSTOMER' });

        // 2. Setup Category & Product
        const cat = await prisma.category.create({
            data: { slugVi: 'cat-test', slugEn: 'cat-test', nameVi: 'Test', nameEn: 'Test' }
        });
        categoryId = cat.id;

        const prod = await prisma.product.create({
            data: {
                sku: 'SKU-TEST-1',
                slugVi: 'test-prod', slugEn: 'test-prod',
                nameVi: 'Test', nameEn: 'Test',
                price: 50000,
                type: 'GAME_ACCOUNT',
                stockCount: 1,
                status: 'ACTIVE',
                categoryId: cat.id
            }
        });
        productId = prod.id;

        // 3. Setup Blog Category
        const blogCat = await prisma.blogCategory.create({
            data: { slugVi: 'news', slugEn: 'news', nameVi: 'Tin tuc', nameEn: 'News' }
        });
        blogCategoryId = blogCat.id;

        // 4. Setup Topup Service
        const svc = await prisma.gameTopupService.create({
            data: {
                slugVi: 'nap-game', slugEn: 'topup-game', nameVi: 'Nap Game', nameEn: 'Topup Game',
                gameCode: 'GAME',
                pricingOptions: [{ amount: 100, price: 20000 }]
            }
        });
        topupServiceId = svc.id;
    });

    afterAll(async () => {
        await cleanDb();
        await prisma.$disconnect();
        await app.close();
    });

    // --- 1. Topup Management ---
    describe('Topup Management', () => {
        let requestId: string;

        it('Customer: Create Topup Request', async () => {
            const res = await request(app.getHttpServer())
                .post('/topup')
                .set('Authorization', `Bearer ${customerToken}`)
                .send({
                    serviceId: topupServiceId,
                    gameUsername: 'gamer123',
                    gamePassword: 'password123',
                    topupAmount: 100,
                    price: 20000
                })
                .expect(201);
            requestId = res.body.data.id;
        });

        it('Admin: Get Pending Requests', async () => {
            const res = await request(app.getHttpServer())
                .get('/topup/admin/pending')
                .set('Authorization', `Bearer ${adminToken}`)
                .expect(200);

            expect(res.body.data.length).toBeGreaterThan(0);
            expect(res.body.data[0].id).toBe(requestId);
        });

        it('Admin: View Credentials', async () => {
            const res = await request(app.getHttpServer())
                .get(`/topup/admin/${requestId}/credentials`)
                .set('Authorization', `Bearer ${adminToken}`)
                .expect(200);
            expect(res.body.data.username).toBe('gamer123'); // Decrypted
        });

        it('Admin: Reject Request', async () => {
            await request(app.getHttpServer())
                .patch(`/topup/${requestId}/status`)
                .set('Authorization', `Bearer ${adminToken}`)
                .send({ status: 'FAILED', adminNote: 'Wrong password' })
                .expect(200);

            const updated = await prisma.topupRequest.findUnique({ where: { id: requestId } });
            expect(updated.status).toBe('FAILED');
        });
    });

    // --- 2. Withdrawal Management ---
    describe('Withdrawal Management', () => {
        let withdrawId: string;

        it('Customer: Create Withdraw Request', async () => {
            const res = await request(app.getHttpServer())
                .post('/withdraw')
                .set('Authorization', `Bearer ${customerToken}`)
                .send({
                    amount: 100000,
                    bankName: 'VCB',
                    bankAccount: '123456',
                    bankHolder: 'Customer A'
                })
                .expect(201);
            withdrawId = res.body.data.id;
        });

        it('Admin: Approve Request', async () => {
            await request(app.getHttpServer())
                .post(`/withdraw/admin/${withdrawId}/approve`)
                .set('Authorization', `Bearer ${adminToken}`)
                .expect(201); // Created or 200

            const updated = await prisma.withdrawRequest.findUnique({ where: { id: withdrawId } });
            expect(updated.status).toBe('APPROVED');
        });

        it('Admin: Complete Request', async () => {
            await request(app.getHttpServer())
                .post(`/withdraw/admin/${withdrawId}/complete`)
                .set('Authorization', `Bearer ${adminToken}`)
                .expect(201);

            const updated = await prisma.withdrawRequest.findUnique({ where: { id: withdrawId } });
            expect(updated.status).toBe('COMPLETED');
        });
    });



    // --- 4. Order Management ---
    describe('Order Management', () => {
        let orderId: string;
        it('Customer: Create Order', async () => {
            const res = await request(app.getHttpServer())
                .post('/orders')
                .set('Authorization', `Bearer ${customerToken}`)
                .send({
                    items: [{ productId, quantity: 1, productName: 'Test', productSku: 'SKU', unitPrice: 50000, totalPrice: 50000 }],
                    paymentMethod: 'PAYOS',
                    subtotal: 50000, total: 50000
                })
                .expect(201);
            orderId = res.body.data.order.id;
        });

        it('Admin: Manual Status Update', async () => {
            await request(app.getHttpServer())
                .patch(`/orders/admin/${orderId}/status`)
                .set('Authorization', `Bearer ${adminToken}`)
                .send({ status: 'REFUNDED', adminNote: 'Faulty' })
                .expect(200);
            const order = await prisma.order.findUnique({ where: { id: orderId } });
            expect(order.status).toBe('REFUNDED');
        })
    });

    // --- 5. Blog Management ---
    describe('Blog Management', () => {
        let postId: string;
        it('Admin: Create Post', async () => {
            const res = await request(app.getHttpServer())
                .post('/blog/admin/posts')
                .set('Authorization', `Bearer ${adminToken}`)
                .send({
                    titleVi: 'Tin tuc', slugVi: 'tin-tuc',
                    contentVi: '...', isPublished: true,
                    categoryId: blogCategoryId // Use real ID
                })
                .expect(201);
            postId = res.body.data.id;
        });
        it('Admin: List Posts', async () => {
            await request(app.getHttpServer())
                .get('/blog/admin/posts')
                .set('Authorization', `Bearer ${adminToken}`)
                .expect(200);
        });
        it('Admin: Delete Post', async () => {
            await request(app.getHttpServer())
                .delete(`/blog/admin/posts/${postId}`)
                .set('Authorization', `Bearer ${adminToken}`)
                .expect(200);
            const post = await prisma.blogPost.findUnique({ where: { id: postId } });
            expect(post).toBeNull();
        });
    });

    // --- 6. User Management (Moved to end to prevent banning affecting other tests) ---
    describe('User Management', () => {
        it('Admin: List Users', async () => {
            const res = await request(app.getHttpServer())
                .get('/users/admin/list')
                .set('Authorization', `Bearer ${adminToken}`)
                .query({ page: 1, limit: 10 })
                .expect(200);

            expect(res.body.data).toBeDefined();
            // Users list returns { data: [...], meta: ... } inside res.body.data
            expect(res.body.data.data.length).toBeGreaterThanOrEqual(1);
        });

        it('Admin: Ban User', async () => {
            await request(app.getHttpServer())
                .patch(`/users/admin/${customerId}/status`)
                .set('Authorization', `Bearer ${adminToken}`)
                .send({ status: 'BANNED' })
                .expect(200);

            const user = await prisma.user.findUnique({ where: { id: customerId } });
            expect(user.status).toBe('BANNED');
        });
    });

});
