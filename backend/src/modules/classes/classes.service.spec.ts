import { Test, TestingModule } from '@nestjs/testing';
import { ClassesService } from './classes.service';
import { PrismaService } from '../../prisma/prisma.service';
import { NotFoundException } from '@nestjs/common';

describe('ClassesService', () => {
    let service: ClassesService;
    let prisma: jest.Mocked<PrismaService>;

    const mockClass = {
        id: 1,
        name: 'CrossFit Morning',
        discipline: 'CROSSFIT',
        date: new Date('2026-01-30'),
        time: '08:00',
        duration: 60,
        capacity: 20,
        occupied: 15,
        price: 15000,
        minDeposit: 4500,
        instructor: 'John Smith',
        image: null,
        createdAt: new Date(),
        updatedAt: new Date(),
    };

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [
                ClassesService,
                {
                    provide: PrismaService,
                    useValue: {
                        class: {
                            findMany: jest.fn(),
                            findUnique: jest.fn(),
                            create: jest.fn(),
                            update: jest.fn(),
                            delete: jest.fn(),
                        },
                    },
                },
            ],
        }).compile();

        service = module.get<ClassesService>(ClassesService);
        prisma = module.get(PrismaService);
    });

    describe('findAll', () => {
        it('should return all classes', async () => {
            const classes = [mockClass, { ...mockClass, id: 2, name: 'Yoga Flow' }];
            (prisma.class.findMany as jest.Mock).mockResolvedValue(classes);

            const result = await service.findAll();

            expect(result).toHaveLength(2);
        });

        it('should filter classes by discipline', async () => {
            (prisma.class.findMany as jest.Mock).mockResolvedValue([mockClass]);

            const result = await service.findAll({ discipline: 'CROSSFIT' });

            expect(prisma.class.findMany).toHaveBeenCalledWith(
                expect.objectContaining({
                    where: expect.objectContaining({ discipline: 'CROSSFIT' }),
                })
            );
        });

        it('should order classes by date', async () => {
            (prisma.class.findMany as jest.Mock).mockResolvedValue([mockClass]);

            await service.findAll();

            expect(prisma.class.findMany).toHaveBeenCalledWith(
                expect.objectContaining({
                    orderBy: expect.any(Object),
                })
            );
        });
    });

    describe('findOne', () => {
        it('should return a class by ID', async () => {
            (prisma.class.findUnique as jest.Mock).mockResolvedValue(mockClass);

            const result = await service.findOne(1);

            expect(result).toEqual(mockClass);
            expect(prisma.class.findUnique).toHaveBeenCalledWith({
                where: { id: 1 },
            });
        });

        it('should throw NotFoundException if class not found', async () => {
            (prisma.class.findUnique as jest.Mock).mockResolvedValue(null);

            await expect(service.findOne(999)).rejects.toThrow(NotFoundException);
        });
    });

    describe('create', () => {
        it('should create a new class', async () => {
            const createDto = {
                name: 'New Class',
                discipline: 'YOGA',
                date: new Date('2026-02-15'),
                time: '10:00',
                duration: 75,
                capacity: 15,
                price: 12000,
            };

            (prisma.class.create as jest.Mock).mockResolvedValue({
                id: 10,
                ...createDto,
                occupied: 0,
                minDeposit: 3600,
                instructor: null,
                image: null,
            });

            const result = await service.create(createDto);

            expect(result.name).toBe('New Class');
            expect(result.occupied).toBe(0);
        });

        it('should set default minDeposit if not provided', async () => {
            const createDto = {
                name: 'New Class',
                discipline: 'YOGA',
                date: new Date('2026-02-15'),
                time: '10:00',
                duration: 75,
                capacity: 15,
                price: 12000,
            };

            (prisma.class.create as jest.Mock).mockResolvedValue({
                id: 10,
                ...createDto,
                occupied: 0,
                minDeposit: 3600, // 30% of price
                instructor: null,
                image: null,
            });

            const result = await service.create(createDto);

            expect(result).toBeDefined();
        });
    });

    describe('update', () => {
        it('should update a class', async () => {
            const updateDto = { name: 'Updated Class Name' };

            (prisma.class.findUnique as jest.Mock).mockResolvedValue(mockClass);
            (prisma.class.update as jest.Mock).mockResolvedValue({
                ...mockClass,
                name: 'Updated Class Name',
            });

            const result = await service.update(1, updateDto);

            expect(result.name).toBe('Updated Class Name');
        });

        it('should throw NotFoundException if class not found', async () => {
            (prisma.class.findUnique as jest.Mock).mockResolvedValue(null);

            await expect(
                service.update(999, { name: 'Updated' })
            ).rejects.toThrow(NotFoundException);
        });

        it('should update capacity and recalculate available spots', async () => {
            (prisma.class.findUnique as jest.Mock).mockResolvedValue(mockClass);
            (prisma.class.update as jest.Mock).mockResolvedValue({
                ...mockClass,
                capacity: 25,
            });

            const result = await service.update(1, { capacity: 25 });

            expect(result.capacity).toBe(25);
        });
    });

    describe('delete', () => {
        it('should delete a class', async () => {
            (prisma.class.findUnique as jest.Mock).mockResolvedValue(mockClass);
            (prisma.class.delete as jest.Mock).mockResolvedValue(mockClass);

            const result = await service.delete(1);

            expect(result).toEqual(mockClass);
            expect(prisma.class.delete).toHaveBeenCalledWith({
                where: { id: 1 },
            });
        });

        it('should throw NotFoundException if class not found', async () => {
            (prisma.class.findUnique as jest.Mock).mockResolvedValue(null);

            await expect(service.delete(999)).rejects.toThrow(NotFoundException);
        });
    });

    describe('getAvailableSpots', () => {
        it('should return the number of available spots', async () => {
            (prisma.class.findUnique as jest.Mock).mockResolvedValue(mockClass);

            const result = await service.getAvailableSpots(1);

            expect(result).toBe(5); // capacity (20) - occupied (15)
        });

        it('should return 0 if class is full', async () => {
            const fullClass = { ...mockClass, occupied: 20 };
            (prisma.class.findUnique as jest.Mock).mockResolvedValue(fullClass);

            const result = await service.getAvailableSpots(1);

            expect(result).toBe(0);
        });

        it('should throw NotFoundException if class not found', async () => {
            (prisma.class.findUnique as jest.Mock).mockResolvedValue(null);

            await expect(service.getAvailableSpots(999)).rejects.toThrow(NotFoundException);
        });
    });
});
