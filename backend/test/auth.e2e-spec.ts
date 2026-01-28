import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';

describe('AuthController (e2e)', () => {
    let app: INestApplication;

    beforeAll(async () => {
        const moduleFixture: TestingModule = await Test.createTestingModule({
            imports: [AppModule],
        }).compile();

        app = moduleFixture.createNestApplication();
        app.setGlobalPrefix('api');
        app.useGlobalPipes(new ValidationPipe({
            whitelist: true,
            forbidNonWhitelisted: true,
            transform: true,
        }));
        await app.init();
    });

    afterAll(async () => {
        await app.close();
    });

    describe('/api/auth/register (POST)', () => {
        const uniqueEmail = `testuser_${Date.now()}@example.com`;

        it('should register a new user', () => {
            return request(app.getHttpServer())
                .post('/api/auth/register')
                .send({
                    name: 'Test User',
                    email: uniqueEmail,
                    password: 'password123',
                })
                .expect(201)
                .expect((res) => {
                    expect(res.body).toHaveProperty('access_token');
                    expect(res.body).toHaveProperty('user');
                    expect(res.body.user.email).toBe(uniqueEmail);
                });
        });

        it('should return 400 for invalid data', () => {
            return request(app.getHttpServer())
                .post('/api/auth/register')
                .send({
                    name: 'Test User',
                    email: 'invalid-email',
                    password: '123', // Too short
                })
                .expect(400);
        });

        it('should return 400 for missing required fields', () => {
            return request(app.getHttpServer())
                .post('/api/auth/register')
                .send({
                    email: 'test@example.com',
                    // Missing name and password
                })
                .expect(400);
        });

        it('should return 409 for duplicate email', async () => {
            const email = `duplicate_${Date.now()}@example.com`;

            // First registration should succeed
            await request(app.getHttpServer())
                .post('/api/auth/register')
                .send({
                    name: 'First User',
                    email,
                    password: 'password123',
                })
                .expect(201);

            // Second registration with same email should fail
            return request(app.getHttpServer())
                .post('/api/auth/register')
                .send({
                    name: 'Second User',
                    email,
                    password: 'password123',
                })
                .expect(409);
        });
    });

    describe('/api/auth/login (POST)', () => {
        const email = `login_test_${Date.now()}@example.com`;
        const password = 'password123';

        beforeAll(async () => {
            // Create a user for login tests
            await request(app.getHttpServer())
                .post('/api/auth/register')
                .send({
                    name: 'Login Test User',
                    email,
                    password,
                });
        });

        it('should login with valid credentials', () => {
            return request(app.getHttpServer())
                .post('/api/auth/login')
                .send({ email, password })
                .expect(201)
                .expect((res) => {
                    expect(res.body).toHaveProperty('access_token');
                    expect(res.body).toHaveProperty('user');
                });
        });

        it('should return 401 for invalid password', () => {
            return request(app.getHttpServer())
                .post('/api/auth/login')
                .send({ email, password: 'wrongpassword' })
                .expect(401);
        });

        it('should return 401 for non-existent email', () => {
            return request(app.getHttpServer())
                .post('/api/auth/login')
                .send({ email: 'nonexistent@example.com', password })
                .expect(401);
        });
    });

    describe('/api/auth/me (GET)', () => {
        let accessToken: string;
        const email = `me_test_${Date.now()}@example.com`;

        beforeAll(async () => {
            // Create and login user
            const res = await request(app.getHttpServer())
                .post('/api/auth/register')
                .send({
                    name: 'Me Test User',
                    email,
                    password: 'password123',
                });
            accessToken = res.body.access_token;
        });

        it('should return current user with valid token', () => {
            return request(app.getHttpServer())
                .get('/api/auth/me')
                .set('Authorization', `Bearer ${accessToken}`)
                .expect(200)
                .expect((res) => {
                    expect(res.body.email).toBe(email);
                });
        });

        it('should return 401 without token', () => {
            return request(app.getHttpServer())
                .get('/api/auth/me')
                .expect(401);
        });

        it('should return 401 with invalid token', () => {
            return request(app.getHttpServer())
                .get('/api/auth/me')
                .set('Authorization', 'Bearer invalid-token')
                .expect(401);
        });
    });
});
