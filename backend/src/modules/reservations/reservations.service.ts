import {
    Injectable,
    NotFoundException,
    BadRequestException,
    ConflictException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { ClassesService } from '../classes/classes.service';
import {
    CreateReservationDto,
    UpdatePaymentDto,
    RescheduleReservationDto,
} from './dto/reservation.dto';
import { PaymentStatus, ReservationStatus } from '@prisma/client';

@Injectable()
export class ReservationsService {
    constructor(
        private prisma: PrismaService,
        private classesService: ClassesService,
    ) { }

    async create(userId: string, createReservationDto: CreateReservationDto) {
        const { classId, amountPaid } = createReservationDto;

        // Get class details
        const classSession = await this.classesService.findOne(classId);

        // Validate capacity
        if (classSession.occupied >= classSession.capacity) {
            throw new BadRequestException('Class is full');
        }

        // Validate minimum deposit
        if (amountPaid < classSession.minDeposit) {
            throw new BadRequestException(
                `Minimum deposit is ${classSession.minDeposit} CLP`,
            );
        }

        // Validate amount doesn't exceed price
        if (amountPaid > classSession.price) {
            throw new BadRequestException('Amount paid exceeds class price');
        }

        // Calculate debt and payment status
        const debt = classSession.price - amountPaid;
        const paymentStatus =
            debt === 0 ? PaymentStatus.COMPLETE : PaymentStatus.PARTIAL;

        // Create reservation in a transaction
        const reservation = await this.prisma.$transaction(async (tx) => {
            // Create reservation
            const newReservation = await tx.reservation.create({
                data: {
                    userId,
                    classId,
                    amountPaid,
                    totalPrice: classSession.price,
                    debt,
                    paymentStatus,
                    status: ReservationStatus.CONFIRMED,
                },
                include: {
                    class: true,
                    user: {
                        select: {
                            id: true,
                            name: true,
                            email: true,
                        },
                    },
                },
            });

            // Increment class occupied count
            await tx.class.update({
                where: { id: classId },
                data: {
                    occupied: {
                        increment: 1,
                    },
                },
            });

            return newReservation;
        });

        return reservation;
    }

    async findAll() {
        return this.prisma.reservation.findMany({
            include: {
                class: true,
                user: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                        phone: true,
                    },
                },
            },
            orderBy: {
                createdAt: 'desc',
            },
        });
    }

    async findByUser(userId: string) {
        return this.prisma.reservation.findMany({
            where: { userId },
            include: {
                class: true,
            },
            orderBy: {
                createdAt: 'desc',
            },
        });
    }

    async findOne(id: string) {
        const reservation = await this.prisma.reservation.findUnique({
            where: { id },
            include: {
                class: true,
                user: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                        phone: true,
                    },
                },
            },
        });

        if (!reservation) {
            throw new NotFoundException('Reservation not found');
        }

        return reservation;
    }

    async updatePayment(id: string, updatePaymentDto: UpdatePaymentDto) {
        const reservation = await this.findOne(id);

        const newAmountPaid = reservation.amountPaid + updatePaymentDto.additionalPayment;

        if (newAmountPaid > reservation.totalPrice) {
            throw new BadRequestException('Payment exceeds total price');
        }

        const newDebt = reservation.totalPrice - newAmountPaid;
        const paymentStatus =
            newDebt === 0 ? PaymentStatus.COMPLETE : PaymentStatus.PARTIAL;

        return this.prisma.reservation.update({
            where: { id },
            data: {
                amountPaid: newAmountPaid,
                debt: newDebt,
                paymentStatus,
            },
            include: {
                class: true,
                user: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                    },
                },
            },
        });
    }

    async reschedule(id: string, rescheduleDto: RescheduleReservationDto) {
        const oldReservation = await this.findOne(id);

        // Validate reservation can be rescheduled
        if (oldReservation.status === ReservationStatus.CANCELLED) {
            throw new BadRequestException('Cannot reschedule cancelled reservation');
        }

        // Validate time limit (12 hours before class)
        const classDateTime = new Date(
            `${oldReservation.class.date.toISOString().split('T')[0]}T${oldReservation.class.time}`,
        );
        const now = new Date();
        const hoursUntilClass = (classDateTime.getTime() - now.getTime()) / (1000 * 60 * 60);

        if (hoursUntilClass < 12) {
            throw new BadRequestException(
                'Cannot reschedule less than 12 hours before class',
            );
        }

        // Get new class
        const newClass = await this.classesService.findOne(rescheduleDto.newClassId);

        // Validate new class has capacity
        if (newClass.occupied >= newClass.capacity) {
            throw new BadRequestException('New class is full');
        }

        // Check if price difference needs to be paid
        const priceDifference = newClass.price - oldReservation.totalPrice;
        if (priceDifference > 0) {
            throw new BadRequestException(
                `You need to pay an additional ${priceDifference} CLP for this class`,
            );
        }

        // Perform reschedule in transaction
        const result = await this.prisma.$transaction(async (tx) => {
            // Mark old reservation as rescheduled
            await tx.reservation.update({
                where: { id },
                data: {
                    status: ReservationStatus.RESCHEDULED,
                },
            });

            // Release spot in old class
            await tx.class.update({
                where: { id: oldReservation.classId },
                data: {
                    occupied: {
                        decrement: 1,
                    },
                },
            });

            // Calculate new payment status
            const newDebt = newClass.price - oldReservation.amountPaid;
            const paymentStatus =
                newDebt <= 0 ? PaymentStatus.COMPLETE : PaymentStatus.PARTIAL;

            // Create new reservation
            const newReservation = await tx.reservation.create({
                data: {
                    userId: oldReservation.userId,
                    classId: rescheduleDto.newClassId,
                    amountPaid: oldReservation.amountPaid,
                    totalPrice: newClass.price,
                    debt: Math.max(0, newDebt),
                    paymentStatus,
                    status: ReservationStatus.CONFIRMED,
                },
                include: {
                    class: true,
                    user: {
                        select: {
                            id: true,
                            name: true,
                            email: true,
                        },
                    },
                },
            });

            // Occupy spot in new class
            await tx.class.update({
                where: { id: rescheduleDto.newClassId },
                data: {
                    occupied: {
                        increment: 1,
                    },
                },
            });

            return newReservation;
        });

        return result;
    }

    async cancel(id: string) {
        const reservation = await this.findOne(id);

        if (reservation.status === ReservationStatus.CANCELLED) {
            throw new BadRequestException('Reservation already cancelled');
        }

        // Validate time limit (12 hours before class)
        const classDateTime = new Date(
            `${reservation.class.date.toISOString().split('T')[0]}T${reservation.class.time}`,
        );
        const now = new Date();
        const hoursUntilClass = (classDateTime.getTime() - now.getTime()) / (1000 * 60 * 60);

        if (hoursUntilClass < 12) {
            throw new BadRequestException(
                'Cannot cancel less than 12 hours before class',
            );
        }

        return this.prisma.$transaction(async (tx) => {
            // Mark as cancelled
            const cancelled = await tx.reservation.update({
                where: { id },
                data: {
                    status: ReservationStatus.CANCELLED,
                },
            });

            // Release spot
            await tx.class.update({
                where: { id: reservation.classId },
                data: {
                    occupied: {
                        decrement: 1,
                    },
                },
            });

            return cancelled;
        });
    }

    // Admin only: Get statistics
    async getStatistics() {
        const totalReservations = await this.prisma.reservation.count();

        const totalRevenue = await this.prisma.reservation.aggregate({
            _sum: {
                amountPaid: true,
            },
        });

        const pendingDebt = await this.prisma.reservation.aggregate({
            _sum: {
                debt: true,
            },
            where: {
                paymentStatus: PaymentStatus.PARTIAL,
            },
        });

        const confirmedReservations = await this.prisma.reservation.count({
            where: {
                status: ReservationStatus.CONFIRMED,
            },
        });

        return {
            totalReservations,
            confirmedReservations,
            totalRevenue: totalRevenue._sum.amountPaid || 0,
            pendingDebt: pendingDebt._sum.debt || 0,
            projectedRevenue: (totalRevenue._sum.amountPaid || 0) + (pendingDebt._sum.debt || 0),
        };
    }
}
