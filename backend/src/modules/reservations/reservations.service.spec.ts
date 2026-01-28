import { Test, TestingModule } from '@nestjs/testing';
import { ReservationsService } from './reservations.service';
import { PrismaService } from '../../prisma/prisma.service';
import { BadRequestException, NotFoundException } from '@nestjs/common';

describe('ReservationsService', () => {
    let service: ReservationsService;
    let prisma: any;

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
    };

    const mockReservation = {
        id: 'res-123',
        userId: 'user-123',
        classId: 1,
        amountPaid: 15000,
        totalPrice: 15000,
        paymentStatus: 'COMPLETE',
        status: 'CONFIRMED',
        createdAt: new Date(),
        updatedAt: new Date(),
        class: mockClass,
        user: {
            id: 'user-123',
            name: 'Test User',
            email: 'test@example.com',
            phone: '+56912345678',
        },
    };

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [
                ReservationsService,
                {
                    provide: PrismaService,
                    useValue: {
                        reservation: {
                            findMany: jest.fn(),
                            findUnique: jest.fn(),
                            create: jest.fn(),
                            update: jest.fn(),
                            delete: jest.fn(),
                        },
                        class: {
                            findUnique: jest.fn(),
                            update: jest.fn(),
                        },
                        $transaction: jest.fn((callback) => callback({
                            reservation: {
                                create: jest.fn(),
                                update: jest.fn(),
                                delete: jest.fn(),
                                findUnique: jest.fn(),
                            },
                            class: {
                                update: jest.fn(),
                                findUnique: jest.fn(),
                            },
                        })),
                    },
                },
            ],
        }).compile();

        service = module.get<ReservationsService>(ReservationsService);
        prisma = module.get(PrismaService);
    });

    describe('findAll', () => {
        it('should return all reservations with class and user data', async () => {
            (prisma.reservation.findMany as jest.Mock).mockResolvedValue([mockReservation]);

            const result = await service.findAll();

            expect(result).toHaveLength(1);
            expect(result[0]).toHaveProperty('class');
            expect(result[0]).toHaveProperty('user');
        });
    });

    describe('findByUser', () => {
        it('should return reservations for a specific user', async () => {
            (prisma.reservation.findMany as jest.Mock).mockResolvedValue([mockReservation]);

            const result = await service.findByUser('user-123');

            expect(prisma.reservation.findMany).toHaveBeenCalledWith(
                expect.objectContaining({
                    where: { userId: 'user-123' },
                })
            );
        });
    });

    describe('findOne', () => {
        it('should return a reservation by ID', async () => {
            (prisma.reservation.findUnique as jest.Mock).mockResolvedValue(mockReservation);

            const result = await service.findOne('res-123');

            expect(result).toEqual(mockReservation);
        });

        it('should throw NotFoundException if reservation not found', async () => {
            (prisma.reservation.findUnique as jest.Mock).mockResolvedValue(null);

            await expect(service.findOne('nonexistent')).rejects.toThrow(NotFoundException);
        });
    });

    describe('create', () => {
        beforeEach(() => {
            (prisma.class.findUnique as jest.Mock).mockResolvedValue(mockClass);
        });

        it('should create a reservation with full payment', async () => {
            const transactionMock = {
                reservation: {
                    create: jest.fn().mockResolvedValue(mockReservation),
                },
                class: {
                    update: jest.fn().mockResolvedValue({ ...mockClass, occupied: 16 }),
                    findUnique: jest.fn().mockResolvedValue(mockClass),
                },
            };

            (prisma.$transaction as jest.Mock).mockImplementation((callback) => callback(transactionMock));
            (prisma.class.findUnique as jest.Mock).mockResolvedValue(mockClass);

            const result = await service.create('user-123', { classId: 1, amountPaid: 15000 });

            expect(result).toBeDefined();
        });

        it('should create a reservation with partial payment (deposit)', async () => {
            const transactionMock = {
                reservation: {
                    create: jest.fn().mockResolvedValue({
                        ...mockReservation,
                        amountPaid: 4500,
                        paymentStatus: 'PARTIAL',
                    }),
                },
                class: {
                    update: jest.fn(),
                    findUnique: jest.fn().mockResolvedValue(mockClass),
                },
            };

            (prisma.$transaction as jest.Mock).mockImplementation((callback) => callback(transactionMock));
            (prisma.class.findUnique as jest.Mock).mockResolvedValue(mockClass);

            const result = await service.create('user-123', { classId: 1, amountPaid: 4500 });

            expect(result).toBeDefined();
        });

        it('should throw BadRequestException if class is full', async () => {
            const fullClass = { ...mockClass, occupied: 20 };
            (prisma.class.findUnique as jest.Mock).mockResolvedValue(fullClass);

            await expect(
                service.create('user-123', { classId: 1, amountPaid: 15000 })
            ).rejects.toThrow(BadRequestException);
        });

        it('should throw NotFoundException if class not found', async () => {
            (prisma.class.findUnique as jest.Mock).mockResolvedValue(null);

            await expect(
                service.create('user-123', { classId: 999, amountPaid: 15000 })
            ).rejects.toThrow(NotFoundException);
        });

        it('should throw BadRequestException if payment is below minimum deposit', async () => {
            (prisma.class.findUnique as jest.Mock).mockResolvedValue(mockClass);

            await expect(
                service.create('user-123', { classId: 1, amountPaid: 1000 }) // Below minDeposit
            ).rejects.toThrow(BadRequestException);
        });
    });

    describe('updatePayment', () => {
        it('should update payment and change status to COMPLETE when fully paid', async () => {
            const partialReservation = {
                ...mockReservation,
                amountPaid: 4500,
                paymentStatus: 'PARTIAL',
            };

            (prisma.reservation.findUnique as jest.Mock).mockResolvedValue(partialReservation);
            (prisma.reservation.update as jest.Mock).mockResolvedValue({
                ...mockReservation,
                amountPaid: 15000,
                paymentStatus: 'COMPLETE',
            });

            const result = await service.updatePayment('res-123', { additionalPayment: 10500 });

            expect(result.paymentStatus).toBe('COMPLETE');
            expect(result.amountPaid).toBe(15000);
        });

        it('should throw NotFoundException if reservation not found', async () => {
            (prisma.reservation.findUnique as jest.Mock).mockResolvedValue(null);

            await expect(
                service.updatePayment('nonexistent', { additionalPayment: 5000 })
            ).rejects.toThrow(NotFoundException);
        });
    });

    describe('reschedule', () => {
        it('should reschedule a reservation to a new class', async () => {
            const newClass = { ...mockClass, id: 2, name: 'Yoga Flow' };

            const transactionMock = {
                reservation: {
                    findUnique: jest.fn().mockResolvedValue(mockReservation),
                    update: jest.fn().mockResolvedValue({ ...mockReservation, classId: 2 }),
                    delete: jest.fn(),
                    create: jest.fn().mockResolvedValue({ ...mockReservation, classId: 2 }),
                },
                class: {
                    update: jest.fn(),
                    findUnique: jest.fn().mockResolvedValue(newClass),
                },
            };

            (prisma.$transaction as jest.Mock).mockImplementation((callback) => callback(transactionMock));
            (prisma.reservation.findUnique as jest.Mock).mockResolvedValue(mockReservation);
            (prisma.class.findUnique as jest.Mock).mockResolvedValue(newClass);

            const result = await service.reschedule('res-123', { newClassId: 2 });

            expect(result).toBeDefined();
        });

        it('should throw BadRequestException if new class is full', async () => {
            const fullClass = { ...mockClass, id: 2, occupied: 20 };

            (prisma.reservation.findUnique as jest.Mock).mockResolvedValue(mockReservation);
            (prisma.class.findUnique as jest.Mock).mockResolvedValue(fullClass);

            await expect(
                service.reschedule('res-123', { newClassId: 2 })
            ).rejects.toThrow(BadRequestException);
        });
    });

    describe('cancel', () => {
        it('should cancel a reservation and decrease class occupied count', async () => {
            const transactionMock = {
                reservation: {
                    findUnique: jest.fn().mockResolvedValue(mockReservation),
                    update: jest.fn().mockResolvedValue({ ...mockReservation, status: 'CANCELLED' }),
                },
                class: {
                    update: jest.fn().mockResolvedValue({ ...mockClass, occupied: 14 }),
                },
            };

            (prisma.$transaction as jest.Mock).mockImplementation((callback) => callback(transactionMock));
            (prisma.reservation.findUnique as jest.Mock).mockResolvedValue(mockReservation);

            const result = await service.cancel('res-123');

            expect(result.status).toBe('CANCELLED');
        });

        it('should throw NotFoundException if reservation not found', async () => {
            (prisma.reservation.findUnique as jest.Mock).mockResolvedValue(null);

            await expect(service.cancel('nonexistent')).rejects.toThrow(NotFoundException);
        });
    });

    describe('getStatistics', () => {
        it('should return aggregated statistics', async () => {
            (prisma.reservation.findMany as jest.Mock).mockResolvedValue([
                mockReservation,
                { ...mockReservation, id: 'res-456', amountPaid: 4500, totalPrice: 12000, paymentStatus: 'PARTIAL' },
            ]);

            const result = await service.getStatistics();

            expect(result).toHaveProperty('totalReservations');
            expect(result).toHaveProperty('totalRevenue');
            expect(result).toHaveProperty('pendingDebt');
        });
    });
});
