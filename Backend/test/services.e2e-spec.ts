import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from './../src/app.module';
import { PrismaService } from './../src/database/prisma.service';
import { UserRole } from '@prisma/client';
import { CryptoService } from './../src/common/crypto/crypto.service';

const mockCryptoService = {
    encrypt: (text: string) => `mj_${text}`,
    decrypt: (text: string) => text.replace('mj_', ''),
    hashPassword: (pwd: string) => Promise.resolve(`hashed_${pwd}`),
    verifyPassword: (pwd: string, hash: string) => Promise.resolve(hash === `hashed_${pwd}`),
};

describe('Services (Topup & Skins) E2E', () => {
    let app: INestApplication;
    let prisma: PrismaService;

    // Test Data
    const adminUser = {
        email: `admin_services_${Date.now()}@example.com`,
        password: 'password123',
        fullName: 'Admin Services',
    };

    const customerUser = {
        email: `customer_services_${Date.now()}@example.com`,
        password: 'password123',
        fullName: 'Customer Services',
    };

    let adminToken: string;
    let customerToken: string;

    // Topup Data
    let topupServiceId: string;
    let topupRequestId: string;

    // Skin Data
    let skinId: string;
    let tradeRequestId: string;

    beforeAll(async () => {
        process.env.ENCRYPTION_KEY = '12345678901234567890123456789012'; // 32 chars for AES-256

        const moduleFixture: TestingModule = await Test.createTestingModule({
            imports: [AppModule],
        })
            .overrideProvider(CryptoService)
            .useValue(mockCryptoService)
            .compile();

        app = moduleFixture.createNestApplication();
        app.useGlobalPipes(new ValidationPipe());
        await app.init();

        prisma = app.get<PrismaService>(PrismaService);

        // Cleanup
        await prisma.topupRequest.deleteMany();
        await prisma.gameTopupService.deleteMany();
        await prisma.skinTradeRequest.deleteMany();
        await prisma.cs2Skin.deleteMany();
        await prisma.user.deleteMany({
            where: { email: { in: [adminUser.email, customerUser.email] } }
        });

        // 1. Setup Admin & Customer
        await request(app.getHttpServer()).post('/auth/register').send(adminUser);
        await prisma.user.update({ where: { email: adminUser.email }, data: { role: UserRole.ADMIN } });
        const adminRes = await request(app.getHttpServer()).post('/auth/login').send({ email: adminUser.email, password: adminUser.password });
        adminToken = adminRes.body.data.accessToken;

        await request(app.getHttpServer()).post('/auth/register').send(customerUser);
        const custRes = await request(app.getHttpServer()).post('/auth/login').send({ email: customerUser.email, password: customerUser.password });
        customerToken = custRes.body.data.accessToken;

        // 2. Seed Game Service
        const service = await prisma.gameTopupService.create({
            data: {
                slugVi: 'genshin-impact',
                slugEn: 'genshin-impact',
                nameVi: 'Genshin Impact',
                nameEn: 'Genshin Impact',
                gameCode: 'GENSHIN',
                pricingOptions: [{ pack: '60 Genesis Crystals', price: 25000 }],
                isActive: true
            }
        });
        topupServiceId = service.id;
    });

    afterAll(async () => {
        await prisma.topupRequest.deleteMany();
        await prisma.gameTopupService.deleteMany();
        await prisma.skinTradeRequest.deleteMany();
        await prisma.cs2Skin.deleteMany();
        await prisma.user.deleteMany({
            where: { email: { in: [adminUser.email, customerUser.email] } }
        });
        await prisma.$disconnect();
        await app.close();
    });

    // ==========================================
    // 🎮 Module 1: Topup
    // ==========================================
    describe('Topup Module', () => {
        describe('POST /topup', () => {
            it('✅ Should create a topup request', async () => {
                const res = await request(app.getHttpServer())
                    .post('/topup')
                    .set('Authorization', `Bearer ${customerToken}`)
                    .send({
                        serviceId: topupServiceId,
                        gameUsername: 'traveller123',
                        gamePassword: 'secretpassword', // Should be encrypted in DB
                        topupAmount: 60,
                        price: 25000,
                        gameServer: 'Asia'
                    })
                    .expect(201);

                const data = res.body.data ? res.body.data : res.body;
                expect(data).toHaveProperty('id');
                expect(data.status).toBe('PENDING');
                topupRequestId = data.id;
            });
        });

        describe('PATCH /topup/:id/status (Admin)', () => {
            it('🚫 Should prevent Customer from updating status', async () => {
                await request(app.getHttpServer())
                    .patch(`/topup/${topupRequestId}/status`)
                    .set('Authorization', `Bearer ${customerToken}`)
                    .send({ status: 'COMPLETED' })
                    .expect(403);
            });

            it('✅ Should allow Admin to complete order', async () => {
                await request(app.getHttpServer())
                    .patch(`/topup/${topupRequestId}/status`)
                    .set('Authorization', `Bearer ${adminToken}`)
                    .send({ status: 'COMPLETED' })
                    .expect(200); // or 201 depending on standard
            });
        });
    });

    // ==========================================
    // 🔫 Module 2: Skins
    // ==========================================
    describe('Skins Module', () => {
        // Step 1: Admin Create Skin
        describe('POST /skins/inventory (Admin)', () => {
            it('✅ Should create a new Skin', async () => {
                const res = await request(app.getHttpServer())
                    .post('/skins/inventory')
                    .set('Authorization', `Bearer ${adminToken}`)
                    .send({
                        name: 'AWP | Dragon Lore',
                        marketHashName: 'AWP | Dragon Lore (Factory New)',
                        price: 50000000,
                        weapon: 'AWP',
                        skinType: 'Sniper Rifle',
                        exterior: 'Factory New',
                        isAvailable: true
                    })
                    .expect(201);

                const data = res.body.data ? res.body.data : res.body;
                skinId = data.id;
            });
        });

        // Step 2: Public List
        describe('GET /skins (Public)', () => {
            it('✅ Should list available skins', async () => {
                const res = await request(app.getHttpServer())
                    .get('/skins')
                    .expect(200);

                const data = res.body.data ? res.body.data : res.body;
                // Double wrap check handled implicitly if simple
                const list = Array.isArray(data) ? data : data.data;
                expect(list.length).toBeGreaterThan(0);
                expect(list.some(s => s.id === skinId)).toBe(true);
            });
        });

        // Step 3: Create Trade
        describe('POST /skins (Trade Request)', () => {
            it('❌ Should reject invalid Steam Link', async () => {
                await request(app.getHttpServer())
                    .post('/skins')
                    .set('Authorization', `Bearer ${customerToken}`)
                    .send({
                        skinId,
                        steamTradeLink: 'htps://bad-link.com'
                    })
                    .expect(400);
            });

            it('✅ Should create Trade Request with valid Link', async () => {
                const res = await request(app.getHttpServer())
                    .post('/skins')
                    .set('Authorization', `Bearer ${customerToken}`)
                    .send({
                        skinId,
                        steamTradeLink: 'https://steamcommunity.com/tradeoffer/new/?partner=12345678&token=AbCdEfGh'
                    })
                    .expect(201);

                const data = res.body.data ? res.body.data : res.body;
                tradeRequestId = data.id;
            });
        });

        // Step 4: Admin Process
        describe('PATCH /skins/admin/requests/:id', () => {
            it('✅ Should allow Admin to complete trade', async () => {
                await request(app.getHttpServer())
                    .patch(`/skins/admin/requests/${tradeRequestId}`)
                    .set('Authorization', `Bearer ${adminToken}`)
                    .send({ status: 'COMPLETED' })
                    .expect(200);
            });
        });
    });
});
