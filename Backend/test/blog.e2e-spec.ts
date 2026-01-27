import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from './../src/app.module';
import { PrismaService } from './../src/database/prisma.service';
import { UserRole } from '@prisma/client';

describe('BlogModule (E2E)', () => {
    let app: INestApplication;
    let prisma: PrismaService;

    // Test Data
    const adminUser = {
        email: `admin_blog_${Date.now()}@example.com`,
        password: 'password123',
        fullName: 'Admin User',
    };

    const customerUser = {
        email: `customer_blog_${Date.now()}@example.com`,
        password: 'password123',
        fullName: 'Customer User',
    };

    let adminToken: string;
    let customerToken: string;
    let categoryId: string;
    let createdPostSlug: string;

    beforeAll(async () => {
        const moduleFixture: TestingModule = await Test.createTestingModule({
            imports: [AppModule],
        }).compile();

        app = moduleFixture.createNestApplication();
        app.useGlobalPipes(new ValidationPipe());
        await app.init();

        prisma = app.get<PrismaService>(PrismaService);

        // Cleanup
        await prisma.blogPost.deleteMany();
        await prisma.blogCategory.deleteMany();
        await prisma.user.deleteMany({
            where: { email: { in: [adminUser.email, customerUser.email] } }
        });

        // Setup Category
        const category = await prisma.blogCategory.create({
            data: {
                nameVi: 'Tin Tức',
                nameEn: 'News',
                slugVi: 'tin-tuc-test',
                slugEn: 'news-test',
            }
        });
        categoryId = category.id;

        // Create Admin
        await request(app.getHttpServer())
            .post('/auth/register')
            .send(adminUser);

        // Elevate to Admin directly in DB
        await prisma.user.update({
            where: { email: adminUser.email },
            data: { role: UserRole.ADMIN }
        });

        // Login Admin
        const adminRes = await request(app.getHttpServer())
            .post('/auth/login')
            .send({ email: adminUser.email, password: adminUser.password });
        adminToken = adminRes.body.data.accessToken;

        // Create Customer & Login
        await request(app.getHttpServer())
            .post('/auth/register')
            .send(customerUser);
        const custRes = await request(app.getHttpServer())
            .post('/auth/login')
            .send({ email: customerUser.email, password: customerUser.password });
        customerToken = custRes.body.data.accessToken;
    });

    afterAll(async () => {
        await prisma.blogPost.deleteMany();
        await prisma.blogCategory.deleteMany();
        await prisma.user.deleteMany({
            where: { email: { in: [adminUser.email, customerUser.email] } }
        });
        await prisma.$disconnect();
        await app.close();
    });

    describe('POST /blog/admin/posts', () => {
        const newPost = {
            titleVi: 'Bài viết mới',
            titleEn: 'New Post',
            slugVi: 'bai-viet-moi', // Explicitly testing unique slug
            slugEn: 'new-post',
            contentVi: '<p>Nội dung</p>',
            contentEn: '<p>Content</p>',
            status: 'PUBLISHED',
        };

        it('✅ Should allow Admin to create a post', async () => {
            const res = await request(app.getHttpServer())
                .post('/blog/admin/posts')
                .set('Authorization', `Bearer ${adminToken}`)
                .send({ ...newPost, categoryId })
                .expect(201);

            // Check response keys (structure might vary, assuming body directly or wrapped)
            // Based on Controller: returns service.createPost -> prisma.create -> returns Object
            // Nest Interceptor might wrap in data.
            const data = res.body.data ? res.body.data : res.body;

            expect(data).toHaveProperty('id');
            expect(data.slugVi).toBe(newPost.slugVi);
            createdPostSlug = data.slugVi;
        });

        it('🚫 Should prevent Customer from creating a post', async () => {
            await request(app.getHttpServer())
                .post('/blog/admin/posts')
                .set('Authorization', `Bearer ${customerToken}`)
                .send({ ...newPost, slugVi: 'fail-slug', slugEn: 'fail-slug', categoryId })
                .expect(403); // Forbidden
        });
    });

    describe('GET /blog/posts', () => {
        it('✅ Should return list of published posts (Public)', async () => {
            const res = await request(app.getHttpServer())
                .get('/blog/posts')
                .expect(200);

            const data = res.body.data; // This is the wrapper { data: [], meta: {} }
            // Verify structure
            expect(data).toHaveProperty('data');
            expect(data).toHaveProperty('meta');

            const posts = data.data;
            expect(Array.isArray(posts)).toBe(true);
            expect(posts.length).toBeGreaterThan(0);
            expect(posts[0].slugVi).toBe(createdPostSlug);
        });
    });

    describe('GET /blog/posts/:slug', () => {
        it('✅ Should return post details by Slug', async () => {
            const res = await request(app.getHttpServer())
                .get(`/blog/posts/${createdPostSlug}`)
                .expect(200);

            const data = res.body.data ? res.body.data : res.body;
            expect(data.titleVi).toBe('Bài viết mới');
        });

        it('🚫 Should return 404 for non-existent slug', async () => {
            await request(app.getHttpServer())
                .get('/blog/posts/non-existent-slug-12345')
                .expect(404);
        });
    });
});
