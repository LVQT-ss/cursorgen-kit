import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from './../src/app.module';

describe('Leaderboard Controller (e2e)', () => {
    let app: INestApplication;

    beforeAll(async () => {
        const moduleFixture: TestingModule = await Test.createTestingModule({
            imports: [AppModule],
        }).compile();

        app = moduleFixture.createNestApplication();
        app.setGlobalPrefix('api/v1'); // Align with app configuration
        await app.init();
    });

    afterAll(async () => {
        await app.close();
    });

    describe('/leaderboard/wallet (GET)', () => {
        it('should return top users sorted by wallet balance', async () => {
            const response = await request(app.getHttpServer())
                .get('/api/v1/leaderboard/wallet')
                .expect(200);

            // Expect array
            expect(Array.isArray(response.body)).toBe(true);

            // If data exists, verify structure and sorting
            if (response.body.length > 0) {
                const first = response.body[0];
                expect(first).toHaveProperty('id');
                expect(first).toHaveProperty('walletBalance');
                expect(first).toHaveProperty('fullName');

                // Check sorting (descending)
                if (response.body.length > 1) {
                    const second = response.body[1];
                    expect(first.walletBalance).toBeGreaterThanOrEqual(second.walletBalance);
                }
            }
        });
    });

    describe('/sync/dump (GET)', () => {
        it('should include leaderboard data in update dump', async () => {
            // Note: Sync dump is usually heavy, but we check specific key
            const response = await request(app.getHttpServer())
                .get('/api/v1/sync/dump')
                .expect(200);

            expect(response.body).toHaveProperty('leaderboard');
            expect(response.body.leaderboard).toHaveProperty('wallet');
            expect(response.body.leaderboard).toHaveProperty('spending');
            expect(response.body.leaderboard).toHaveProperty('purchase');

            expect(Array.isArray(response.body.leaderboard.wallet)).toBe(true);
            expect(Array.isArray(response.body.leaderboard.spending)).toBe(true);
            expect(Array.isArray(response.body.leaderboard.purchase)).toBe(true);
        });
    });
});
