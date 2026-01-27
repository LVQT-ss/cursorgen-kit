import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { PrismaService } from './../src/database/prisma.service';
import { JwtService } from '@nestjs/jwt';
import { AppModule } from './../src/app.module';

describe('Phase 6: Admin Blog (E2E)', () => {
    let app: INestApplication;
    let prisma: PrismaService;
    let jwtService: JwtService;

    let adminToken: string;
    let adminId: string;
    let blogCategoryId: string;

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
        }).compile();

        app = moduleFixture.createNestApplication();
        app.useGlobalPipes(new ValidationPipe());
        await app.init();

        prisma = app.get<PrismaService>(PrismaService);
        jwtService = app.get<JwtService>(JwtService);

        await cleanDb();

        const admin = await prisma.user.create({
            data: {
                email: 'admin-blog@dailyacc247.com',
                passwordHash: 'secret',
                fullName: 'Super Admin',
                role: 'ADMIN',
                status: 'ACTIVE'
            }
        });
        adminId = admin.id;
        adminToken = jwtService.sign({ sub: admin.id, email: admin.email, role: 'ADMIN' });

        const blogCat = await prisma.blogCategory.create({
            data: { slugVi: 'news', slugEn: 'news', nameVi: 'Tin tuc', nameEn: 'News' }
        });
        blogCategoryId = blogCat.id;
    });

    afterAll(async () => {
        await cleanDb();
        await prisma.$disconnect();
        await app.close();
    });

    describe('Blog Management', () => {
        let postId: string;
        it('Admin: Create Post', async () => {
            const res = await request(app.getHttpServer())
                .post('/blog/admin/posts')
                .set('Authorization', `Bearer ${adminToken}`)
                .send({
                    titleVi: 'Tin tuc', slugVi: 'tin-tuc',
                    titleEn: 'News', slugEn: 'news', // Required fields
                    contentVi: '...', contentEn: '...', // Required fields
                    status: 'PUBLISHED',
                    categoryId: blogCategoryId
                })
                .expect(201);
            postId = res.body.data.id;
        });

        it('Admin: List Posts', async () => {
            const res = await request(app.getHttpServer())
                .get('/blog/admin/posts')
                .set('Authorization', `Bearer ${adminToken}`)
                .expect(200);
            expect(res.body.data.data.length).toBeGreaterThan(0);
        });

        it('Admin: Update Post', async () => {
            await request(app.getHttpServer())
                .put(`/blog/admin/posts/${postId}`) // My code used PUT or PATCH? I used PUT in controller
                .set('Authorization', `Bearer ${adminToken}`)
                .send({ titleVi: 'Tin tuc Updated' })
                .expect(200);

            const post = await prisma.blogPost.findUnique({ where: { id: postId } });
            expect(post.titleVi).toBe('Tin tuc Updated');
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

});
