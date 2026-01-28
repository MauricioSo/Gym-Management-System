import { Test, TestingModule } from '@nestjs/testing';
import { UsersService } from './users.service';
import { PrismaService } from '../../prisma/prisma.service';
import { ConflictException, NotFoundException } from '@nestjs/common';

describe('UsersService', () => {
    let service: UsersService;
    let prisma: jest.Mocked<PrismaService>;

    const mockUser = {
        id: 'user-123',
        email: 'test@example.com',
        password: '$2b$10$hashedpassword',
        name: 'Test User',
        role: 'CLIENT',
        phone: '+56912345678',
        rut: '12.345.678-9',
        createdAt: new Date(),
        updatedAt: new Date(),
    };

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [
                UsersService,
                {
                    provide: PrismaService,
                    useValue: {
                        user: {
                            findUnique: jest.fn(),
                            findMany: jest.fn(),
                            create: jest.fn(),
                            update: jest.fn(),
                            delete: jest.fn(),
                        },
                    },
                },
            ],
        }).compile();

        service = module.get<UsersService>(UsersService);
        prisma = module.get(PrismaService);
    });

    describe('findByEmail', () => {
        it('should return user if found', async () => {
            (prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);

            const result = await service.findByEmail('test@example.com');

            expect(result).toEqual(mockUser);
            expect(prisma.user.findUnique).toHaveBeenCalledWith({
                where: { email: 'test@example.com' },
            });
        });

        it('should return null if user not found', async () => {
            (prisma.user.findUnique as jest.Mock).mockResolvedValue(null);

            const result = await service.findByEmail('nonexistent@example.com');

            expect(result).toBeNull();
        });
    });

    describe('findById', () => {
        it('should return user if found', async () => {
            (prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);

            const result = await service.findById('user-123');

            expect(result).toEqual(mockUser);
        });

        it('should throw NotFoundException if user not found', async () => {
            (prisma.user.findUnique as jest.Mock).mockResolvedValue(null);

            await expect(service.findById('nonexistent')).rejects.toThrow(NotFoundException);
        });
    });

    describe('create', () => {
        it('should create and return a new user', async () => {
            const createData = {
                email: 'new@example.com',
                password: 'hashedpassword',
                name: 'New User',
            };

            (prisma.user.findUnique as jest.Mock).mockResolvedValue(null);
            (prisma.user.create as jest.Mock).mockResolvedValue({
                ...mockUser,
                ...createData,
                id: 'new-user-123',
            });

            const result = await service.create(createData);

            expect(result.email).toBe('new@example.com');
            expect(prisma.user.create).toHaveBeenCalled();
        });

        it('should throw ConflictException if email already exists', async () => {
            const createData = {
                email: 'existing@example.com',
                password: 'hashedpassword',
                name: 'New User',
            };

            (prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);

            await expect(service.create(createData)).rejects.toThrow(ConflictException);
        });

        it('should throw ConflictException if RUT already exists', async () => {
            const createData = {
                email: 'new@example.com',
                password: 'hashedpassword',
                name: 'New User',
                rut: '12.345.678-9',
            };

            // First call for email check returns null
            // Second call for RUT check returns existing user
            (prisma.user.findUnique as jest.Mock)
                .mockResolvedValueOnce(null)
                .mockResolvedValueOnce(mockUser);

            await expect(service.create(createData)).rejects.toThrow(ConflictException);
        });
    });

    describe('update', () => {
        it('should update and return the user', async () => {
            const updateData = { name: 'Updated Name' };

            (prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);
            (prisma.user.update as jest.Mock).mockResolvedValue({
                ...mockUser,
                ...updateData,
            });

            const result = await service.update('user-123', updateData);

            expect(result.name).toBe('Updated Name');
        });

        it('should throw NotFoundException if user not found', async () => {
            (prisma.user.findUnique as jest.Mock).mockResolvedValue(null);

            await expect(
                service.update('nonexistent', { name: 'Updated' })
            ).rejects.toThrow(NotFoundException);
        });
    });

    describe('delete', () => {
        it('should delete the user', async () => {
            (prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);
            (prisma.user.delete as jest.Mock).mockResolvedValue(mockUser);

            const result = await service.delete('user-123');

            expect(result).toEqual(mockUser);
            expect(prisma.user.delete).toHaveBeenCalledWith({
                where: { id: 'user-123' },
            });
        });

        it('should throw NotFoundException if user not found', async () => {
            (prisma.user.findUnique as jest.Mock).mockResolvedValue(null);

            await expect(service.delete('nonexistent')).rejects.toThrow(NotFoundException);
        });
    });

    describe('findAll', () => {
        it('should return all users', async () => {
            const users = [mockUser, { ...mockUser, id: 'user-456', email: 'other@example.com' }];
            (prisma.user.findMany as jest.Mock).mockResolvedValue(users);

            const result = await service.findAll();

            expect(result).toHaveLength(2);
        });
    });
});
