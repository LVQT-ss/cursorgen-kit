import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from './../src/app.module';
import { PrismaService } from './../src/database/prisma.service';

describe('AuthModule (E2E)', () => {
    let app: INestApplication;
    let prisma: PrismaService;

    // Test Data
    const validUser = {
        email: `test_auth_${Date.now()}@example.com`,
        password: 'password123',
        fullName: 'Test Auth User',
    };

    let userToken: string;
    let userId: string;

    beforeAll(async () => {
        const moduleFixture: TestingModule = await Test.createTestingModule({
            imports: [AppModule],
        }).compile();

        app = moduleFixture.createNestApplication();
        app.useGlobalPipes(new ValidationPipe()); // Enable validation
        await app.init();

        prisma = app.get<PrismaService>(PrismaService);

        // Clean DB before starting (ensure no conflict)
        await prisma.user.deleteMany({ where: { email: validUser.email } });
    });

    afterAll(async () => {
        // Clean DB after tests
        await prisma.user.deleteMany({ where: { email: validUser.email } });
        await prisma.$disconnect();
        await app.close();
    });

    describe('POST /auth/register', () => {
        it('✅ Should register a new user successfully', async () => {
            const res = await request(app.getHttpServer())
                .post('/auth/register')
                .send(validUser)
                .expect(201); // Created

            const data = res.body.data;
            expect(data.user).toHaveProperty('id');
            expect(data.user).toHaveProperty('email', validUser.email);
            expect(data.user).toHaveProperty('role', 'CUSTOMER'); // Default role

            userId = data.user.id; // Save for later if needed
        });

        it('🚫 Should fail to register with existing email', async () => {
            await request(app.getHttpServer())
                .post('/auth/register')
                .send(validUser)
                .expect(409); // Conflict
        });

        it('🚫 Should fail validation with invalid email', async () => {
            await request(app.getHttpServer())
                .post('/auth/register')
                .send({ ...validUser, email: 'invalid-email' })
                .expect(400); // Bad Request
        });
    });

    describe('POST /auth/login', () => {
        it('✅ Should login successfully and return tokens', async () => {
            const res = await request(app.getHttpServer())
                .post('/auth/login')
                .send({
                    email: validUser.email,
                    password: validUser.password,
                })
                .expect(200);

            const data = res.body.data;

            expect(data).toHaveProperty('accessToken');
            expect(data).toHaveProperty('refreshToken');
            expect(data.user).toHaveProperty('email', validUser.email);

            userToken = data.accessToken; // Save token for protected routes
        });

        it('🚫 Should fail login with wrong password', async () => {
            await request(app.getHttpServer())
                .post('/auth/login')
                .send({
                    email: validUser.email,
                    password: 'wrongpassword',
                })
                .expect(401); // Unauthorized
        });

        it('🚫 Should fail login with non-existent user', async () => {
            await request(app.getHttpServer())
                .post('/auth/login')
                .send({
                    email: `nonexistent_${Date.now()}@example.com`,
                    password: 'password123',
                })
                .expect(401); // Unauthorized
        });
    });

    describe('GET /auth/me (Protected Route)', () => {
        it('✅ Should access profile with valid token', async () => {
            const res = await request(app.getHttpServer())
                .get('/auth/me')
                .set('Authorization', `Bearer ${userToken}`)
                .expect(200);

            const data = res.body.data;
            expect(data).toHaveProperty('id');
            expect(data.email).toBe(validUser.email);
        });

        it('🚫 Should block access without token', async () => {
            await request(app.getHttpServer())
                .get('/auth/me')
                .expect(401); // Unauthorized
        });

        it('🚫 Should block access with invalid token', async () => {
            await request(app.getHttpServer())
                .get('/auth/me')
                .set('Authorization', 'Bearer invalid_token_123')
                .expect(401); // Unauthorized
        });
    });
});
