import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from './../src/app.module';
import { PrismaService } from './../src/database/prisma.service';
import { UserRole } from '@prisma/client';
import { CryptoService } from './../src/common/crypto/crypto.service';
import { ChatGateway } from './../src/modules/chat/chat.gateway';
import { NotificationService } from './../src/modules/notification/notification.service';

const mockCryptoService = {
    encrypt: (text: string) => `mj_${text}`,
    decrypt: (text: string) => text.replace('mj_', ''),
    hashPassword: (pwd: string) => Promise.resolve(`hashed_${pwd}`),
    verifyPassword: (pwd: string, hash: string) => Promise.resolve(hash === `hashed_${pwd}`),
};

const mockChatGateway = {
    sendNotificationToUser: jest.fn(),
    sendMessageToRoom: jest.fn(),
    server: {
        to: jest.fn().mockReturnThis(),
        emit: jest.fn(),
    }
};

describe('Support (Chat & Notification) E2E', () => {
    let app: INestApplication;
    let prisma: PrismaService;
    let notificationService: NotificationService;

    const adminUser = {
        email: `admin_support_${Date.now()}@example.com`,
        password: 'password123',
        fullName: 'Admin Support',
    };

    const customerUser = {
        email: `customer_support_${Date.now()}@example.com`,
        password: 'password123',
        fullName: 'Customer Support',
    };

    let adminToken: string;
    let customerToken: string;
    let customerId: string;
    let conversationId: string;
    let notificationId: string;

    beforeAll(async () => {
        const moduleFixture: TestingModule = await Test.createTestingModule({
            imports: [AppModule],
        })
            .overrideProvider(CryptoService)
            .useValue(mockCryptoService)
            .overrideProvider(ChatGateway)
            .useValue(mockChatGateway)
            .compile();

        app = moduleFixture.createNestApplication();
        app.useGlobalPipes(new ValidationPipe());
        await app.init();

        prisma = app.get<PrismaService>(PrismaService);
        notificationService = app.get<NotificationService>(NotificationService);

        // Cleanup
        await prisma.chatMessage.deleteMany();
        await prisma.chatConversation.deleteMany();
        await prisma.notification.deleteMany();
        await prisma.user.deleteMany({
            where: { email: { in: [adminUser.email, customerUser.email] } }
        });

        // Setup Users
        await request(app.getHttpServer()).post('/auth/register').send(adminUser);
        await prisma.user.update({ where: { email: adminUser.email }, data: { role: UserRole.ADMIN } });
        const adminRes = await request(app.getHttpServer()).post('/auth/login').send({ email: adminUser.email, password: adminUser.password });
        adminToken = adminRes.body.data.accessToken;

        await request(app.getHttpServer()).post('/auth/register').send(customerUser);
        const custRes = await request(app.getHttpServer()).post('/auth/login').send({ email: customerUser.email, password: customerUser.password });
        customerToken = custRes.body.data.accessToken;
        const user = await prisma.user.findUnique({ where: { email: customerUser.email } });
        customerId = user.id;
    });

    afterAll(async () => {
        await prisma.chatMessage.deleteMany();
        await prisma.chatConversation.deleteMany();
        await prisma.notification.deleteMany();
        await prisma.user.deleteMany({
            where: { email: { in: [adminUser.email, customerUser.email] } }
        });
        await prisma.$disconnect();
        await app.close();
    });

    // ==========================================
    // 💬 Module: Chat
    // ==========================================
    describe('Chat Module', () => {
        it('✅ Should create a conversation', async () => {
            const res = await request(app.getHttpServer())
                .post('/chat/conversations')
                .set('Authorization', `Bearer ${customerToken}`)
                .expect(201);

            const data = res.body.data ? res.body.data : res.body;
            expect(data).toHaveProperty('id');
            conversationId = data.id;
        });

        it('✅ Should send a message', async () => {
            await request(app.getHttpServer())
                .post('/chat/messages')
                .set('Authorization', `Bearer ${customerToken}`)
                .send({
                    conversationId,
                    content: 'Hello Support!'
                })
                .expect(201);
        });

        it('✅ Should retrieve messages', async () => {
            const res = await request(app.getHttpServer())
                .get(`/chat/conversations/${conversationId}/messages`)
                .set('Authorization', `Bearer ${customerToken}`)
                .expect(200);

            const data = res.body.data ? res.body.data : res.body;
            const messages = Array.isArray(data) ? data : data.data || data; // Handle pagination wrapper
            // Assuming returns array/list
            expect(messages.length).toBeGreaterThan(0);
            expect(messages[0].content).toBe('Hello Support!');
        });

        it('✅ Admin should see conversation', async () => {
            const res = await request(app.getHttpServer())
                .get('/chat/admin/conversations')
                .set('Authorization', `Bearer ${adminToken}`)
                .expect(200);

            const data = res.body.data ? res.body.data : res.body;
            // Check if list contains our conversation
            expect(data.some(c => c.id === conversationId)).toBe(true);
        });
    });

    // ==========================================
    // 🔔 Module: Notification
    // ==========================================
    describe('Notification Module', () => {
        beforeAll(async () => {
            // Seed a notification manually using service
            const notif = await notificationService.create(customerId, {
                titleVi: 'Test Title',
                titleEn: 'Test Title',
                messageVi: 'Test Message',
                messageEn: 'Test Message',
                type: 'SYSTEM',
                data: { foo: 'bar' }
            });
            notificationId = notif.id;
        });

        it('✅ Should list notifications', async () => {
            const res = await request(app.getHttpServer())
                .get('/notifications')
                .set('Authorization', `Bearer ${customerToken}`)
                .expect(200);

            const data = res.body.data ? res.body.data : res.body;
            const list = data.data || data;
            expect(list.length).toBeGreaterThan(0);
            expect(list[0].id).toBe(notificationId);
        });

        it('✅ Should return correct unread count', async () => {
            const res = await request(app.getHttpServer())
                .get('/notifications/unread-count')
                .set('Authorization', `Bearer ${customerToken}`)
                .expect(200);

            // Handle either { count: N } or { data: { count: N } }
            const count = (res.body.data && res.body.data.count !== undefined) ? res.body.data.count : res.body.count;

            expect(count).toBeGreaterThanOrEqual(1);
        });

        it('✅ Should mark all as read', async () => {
            await request(app.getHttpServer())
                .patch('/notifications/read-all')
                .set('Authorization', `Bearer ${customerToken}`)
                .expect(200);

            // Verify count is 0
            const res = await request(app.getHttpServer())
                .get('/notifications/unread-count')
                .set('Authorization', `Bearer ${customerToken}`)
                .expect(200);

            const count = (res.body.data && res.body.data.count !== undefined) ? res.body.data.count : res.body.count;
            expect(count).toBe(0);
        });
    });
});
