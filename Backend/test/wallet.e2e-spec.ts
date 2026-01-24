import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from './../src/app.module';
import { PrismaService } from './../src/database/prisma.service';
import { UserRole } from '@prisma/client';

describe('WalletModule (E2E)', () => {
    let app: INestApplication;
    let prisma: PrismaService;

    // Test Data
    const adminUser = {
        email: `admin_wallet_${Date.now()}@example.com`,
        password: 'password123',
        fullName: 'Admin User',
    };

    const richUser = {
        email: `rich_user_${Date.now()}@example.com`,
        password: 'password123',
        fullName: 'Rich User',
        initialBalance: 1000000, // 1M VND
    };

    let adminToken: string;
    let userToken: string;
    let userId: string;
    let withdrawRequestId: string;

    beforeAll(async () => {
        const moduleFixture: TestingModule = await Test.createTestingModule({
            imports: [AppModule],
        }).compile();

        app = moduleFixture.createNestApplication();
        app.useGlobalPipes(new ValidationPipe());
        await app.init();

        prisma = app.get<PrismaService>(PrismaService);

        // Cleanup
        await prisma.walletTransaction.deleteMany();
        await prisma.withdrawRequest.deleteMany();
        await prisma.user.deleteMany({
            where: { email: { in: [adminUser.email, richUser.email] } }
        });

        // 1. Create Admin
        await request(app.getHttpServer()).post('/auth/register').send(adminUser);
        await prisma.user.update({
            where: { email: adminUser.email },
            data: { role: UserRole.ADMIN }
        });
        const adminRes = await request(app.getHttpServer())
            .post('/auth/login')
            .send({ email: adminUser.email, password: adminUser.password });
        adminToken = adminRes.body.data.accessToken;

        // 2. Create User & Seed Balance
        // We register via API to get token, then update balance via Prisma
        await request(app.getHttpServer()).post('/auth/register').send(richUser);
        const userRes = await request(app.getHttpServer())
            .post('/auth/login')
            .send({ email: richUser.email, password: richUser.password });
        userToken = userRes.body.data.accessToken;

        // Update Balance directly
        const user = await prisma.user.update({
            where: { email: richUser.email },
            data: { walletBalance: richUser.initialBalance }
        });
        userId = user.id;
    });

    afterAll(async () => {
        await prisma.walletTransaction.deleteMany();
        await prisma.withdrawRequest.deleteMany();
        await prisma.user.deleteMany({
            where: { email: { in: [adminUser.email, richUser.email] } }
        });
        await prisma.$disconnect();
        await app.close();
    });

    describe('GET /wallet', () => {
        it('✅ Should return correct initial balance', async () => {
            const res = await request(app.getHttpServer())
                .get('/wallet')
                .set('Authorization', `Bearer ${userToken}`)
                .expect(200);

            // Handle potential Response Interceptor
            const data = res.body.data ? res.body.data : res.body;
            expect(Number(data.balance)).toBe(richUser.initialBalance);
        });
    });

    describe('POST /withdraw (Request)', () => {
        const withdrawAmount = 100000;

        it('✅ Should create withdraw request successfully', async () => {
            const res = await request(app.getHttpServer())
                .post('/withdraw')
                .set('Authorization', `Bearer ${userToken}`)
                .send({
                    amount: withdrawAmount,
                    bankName: 'Vietcombank',
                    bankAccount: '999888777',
                    bankHolder: 'NGUYEN VAN A'
                })
                .expect(201);

            const data = res.body.data ? res.body.data : res.body;
            expect(data).toHaveProperty('id');
            expect(data.status).toBe('PENDING');
            withdrawRequestId = data.id;
        });

        it('🚫 Should prevent multiple pending requests', async () => {
            // Service analysis showed withdrawableAmount = 50%
            // Balance 1M -> Withdrawable 500k. Request 600k should fail? 
            // Or maybe bad request. Let's verify finding in wallet.service.ts line 30
            await request(app.getHttpServer())
                .post('/withdraw')
                .set('Authorization', `Bearer ${userToken}`)
                .send({
                    amount: 600000,
                    bankName: 'VCB',
                    bankAccount: '123',
                    bankHolder: 'A'
                })
                .expect(409); // Conflict: Pending request exists
        });
    });

    describe('POST /withdraw (Overdraft/Limit Check)', () => {
        // Create a fresh user to test limits without conflict
        const greedyUser = {
            email: `greedy_${Date.now()}@example.com`,
            password: 'password123',
            fullName: 'Greedy User',
            initialBalance: 1000000
        };
        let greedyToken: string;

        beforeAll(async () => {
            await request(app.getHttpServer()).post('/auth/register').send(greedyUser);
            const res = await request(app.getHttpServer()).post('/auth/login').send({ email: greedyUser.email, password: greedyUser.password });
            greedyToken = res.body.data.accessToken;
            // Update balance
            await prisma.user.update({ where: { email: greedyUser.email }, data: { walletBalance: greedyUser.initialBalance } });
        });

        it('🚫 Should reject if amount > 50% of balance', async () => {
            // Balance 1M -> Max withdraw 500k. Try 600k.
            await request(app.getHttpServer())
                .post('/withdraw')
                .set('Authorization', `Bearer ${greedyToken}`)
                .send({
                    amount: 600000,
                    bankName: 'VCB',
                    bankAccount: '123',
                    bankHolder: 'A'
                })
                .expect(400); // Bad Request (Insufficient withdrawable balance)
        });
    });

    describe('POST /withdraw/admin/:id/approve', () => {
        it('🚫 Should prevent Customer from approving', async () => {
            await request(app.getHttpServer())
                .post(`/withdraw/admin/${withdrawRequestId}/approve`)
                .set('Authorization', `Bearer ${userToken}`)
                .expect(403);
        });

        it('✅ Should allow Admin to approve request', async () => {
            await request(app.getHttpServer())
                .post(`/withdraw/admin/${withdrawRequestId}/approve`)
                .set('Authorization', `Bearer ${adminToken}`)
                .send({ adminNote: 'Approved via E2E' })
                .expect(201);
        });
    });

    describe('Verify Deduction', () => {
        it('✅ Balance should decrease by withdrawn amount', async () => {
            const res = await request(app.getHttpServer())
                .get('/wallet')
                .set('Authorization', `Bearer ${userToken}`)
                .expect(200);

            const data = res.body.data ? res.body.data : res.body;
            // 1,000,000 - 100,000 = 900,000
            expect(Number(data.balance)).toBe(900000);
        });
    });
});
