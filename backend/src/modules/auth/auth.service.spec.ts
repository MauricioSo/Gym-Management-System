import { Test, TestingModule } from '@nestjs/testing';
import { AuthService } from './auth.service';
import { UsersService } from '../users/users.service';
import { JwtService } from '@nestjs/jwt';
import { UnauthorizedException, ConflictException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';

describe('AuthService', () => {
    let service: AuthService;
    let usersService: jest.Mocked<UsersService>;
    let jwtService: jest.Mocked<JwtService>;

    const mockUser = {
        id: 'user-123',
        email: 'test@example.com',
        password: '$2b$10$hashedpassword',
        name: 'Test User',
        role: 'CLIENT',
        phone: null,
        rut: null,
        createdAt: new Date(),
        updatedAt: new Date(),
    };

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [
                AuthService,
                {
                    provide: UsersService,
                    useValue: {
                        findByEmail: jest.fn(),
                        create: jest.fn(),
                    },
                },
                {
                    provide: JwtService,
                    useValue: {
                        sign: jest.fn(),
                    },
                },
            ],
        }).compile();

        service = module.get<AuthService>(AuthService);
        usersService = module.get(UsersService);
        jwtService = module.get(JwtService);
    });

    describe('validateUser', () => {
        it('should return user without password if credentials are valid', async () => {
            const plainPassword = 'password123';
            const hashedPassword = await bcrypt.hash(plainPassword, 10);
            const userWithHash = { ...mockUser, password: hashedPassword };

            usersService.findByEmail.mockResolvedValue(userWithHash);

            const result = await service.validateUser('test@example.com', plainPassword);

            expect(result).toBeDefined();
            expect(result.email).toBe('test@example.com');
            expect(result).not.toHaveProperty('password');
        });

        it('should throw UnauthorizedException if user not found', async () => {
            usersService.findByEmail.mockResolvedValue(null);

            await expect(
                service.validateUser('nonexistent@example.com', 'password')
            ).rejects.toThrow(UnauthorizedException);
        });

        it('should throw UnauthorizedException if password is incorrect', async () => {
            usersService.findByEmail.mockResolvedValue(mockUser);

            await expect(
                service.validateUser('test@example.com', 'wrongpassword')
            ).rejects.toThrow(UnauthorizedException);
        });
    });

    describe('login', () => {
        it('should return access_token and user data', async () => {
            const user = {
                id: 'user-123',
                email: 'test@example.com',
                name: 'Test User',
                role: 'CLIENT',
            };

            jwtService.sign.mockReturnValue('mock-jwt-token');

            const result = await service.login(user);

            expect(result).toHaveProperty('access_token', 'mock-jwt-token');
            expect(result).toHaveProperty('user');
            expect(result.user.email).toBe('test@example.com');
        });

        it('should sign JWT with correct payload', async () => {
            const user = {
                id: 'user-123',
                email: 'test@example.com',
                name: 'Test User',
                role: 'CLIENT',
            };

            jwtService.sign.mockReturnValue('mock-jwt-token');

            await service.login(user);

            expect(jwtService.sign).toHaveBeenCalledWith({
                email: 'test@example.com',
                sub: 'user-123',
                role: 'CLIENT',
            });
        });
    });

    describe('register', () => {
        it('should create a new user and return access_token', async () => {
            const registerDto = {
                name: 'New User',
                email: 'new@example.com',
                password: 'password123',
            };

            usersService.create.mockResolvedValue({
                ...mockUser,
                id: 'new-user-123',
                email: 'new@example.com',
                name: 'New User',
            });

            jwtService.sign.mockReturnValue('mock-jwt-token');

            const result = await service.register(registerDto);

            expect(result).toHaveProperty('access_token', 'mock-jwt-token');
            expect(result).toHaveProperty('user');
            expect(result.user.email).toBe('new@example.com');
        });

        it('should hash the password before creating user', async () => {
            const registerDto = {
                name: 'New User',
                email: 'new@example.com',
                password: 'password123',
            };

            usersService.create.mockResolvedValue({
                ...mockUser,
                id: 'new-user-123',
            });

            jwtService.sign.mockReturnValue('mock-jwt-token');

            await service.register(registerDto);

            expect(usersService.create).toHaveBeenCalled();
            const createCall = usersService.create.mock.calls[0][0];
            expect(createCall.password).not.toBe('password123');
            expect(createCall.password).toMatch(/^\$2b\$10\$/); // bcrypt hash pattern
        });

        it('should include optional rut and phone if provided', async () => {
            const registerDto = {
                name: 'New User',
                email: 'new@example.com',
                password: 'password123',
                rut: '12.345.678-9',
                phone: '+56912345678',
            };

            usersService.create.mockResolvedValue({
                ...mockUser,
                id: 'new-user-123',
                rut: '12.345.678-9',
                phone: '+56912345678',
            });

            jwtService.sign.mockReturnValue('mock-jwt-token');

            await service.register(registerDto);

            const createCall = usersService.create.mock.calls[0][0];
            expect(createCall.rut).toBe('12.345.678-9');
            expect(createCall.phone).toBe('+56912345678');
        });

        it('should throw if email already exists', async () => {
            const registerDto = {
                name: 'New User',
                email: 'existing@example.com',
                password: 'password123',
            };

            usersService.create.mockRejectedValue(new ConflictException('Email already exists'));

            await expect(service.register(registerDto)).rejects.toThrow(ConflictException);
        });
    });
});
