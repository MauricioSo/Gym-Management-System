import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateClassDto, UpdateClassDto, FilterClassDto } from './dto/class.dto';

@Injectable()
export class ClassesService {
    constructor(private prisma: PrismaService) { }

    async create(createClassDto: CreateClassDto) {
        return this.prisma.class.create({
            data: createClassDto,
        });
    }

    async findAll(filters?: FilterClassDto) {
        const where: any = {};

        if (filters?.discipline) {
            where.discipline = filters.discipline;
        }

        if (filters?.instructor) {
            where.instructor = {
                contains: filters.instructor,
                mode: 'insensitive',
            };
        }

        if (filters?.date) {
            const startDate = new Date(filters.date);
            const endDate = new Date(filters.date);
            endDate.setDate(endDate.getDate() + 1);

            where.date = {
                gte: startDate,
                lt: endDate,
            };
        }

        return this.prisma.class.findMany({
            where,
            orderBy: [
                { date: 'asc' },
                { time: 'asc' },
            ],
            include: {
                _count: {
                    select: { reservations: true },
                },
            },
        });
    }

    async findOne(id: number) {
        const classSession = await this.prisma.class.findUnique({
            where: { id },
            include: {
                reservations: {
                    include: {
                        user: {
                            select: {
                                id: true,
                                name: true,
                                email: true,
                                phone: true,
                            },
                        },
                    },
                },
            },
        });

        if (!classSession) {
            throw new NotFoundException('Class not found');
        }

        return classSession;
    }

    async update(id: number, updateClassDto: UpdateClassDto) {
        await this.findOne(id);

        return this.prisma.class.update({
            where: { id },
            data: updateClassDto,
        });
    }

    async remove(id: number) {
        const classSession = await this.findOne(id);

        if (classSession.occupied > 0) {
            throw new BadRequestException(
                'Cannot delete class with active reservations',
            );
        }

        return this.prisma.class.delete({
            where: { id },
        });
    }

    async getAvailableSpots(id: number): Promise<number> {
        const classSession = await this.findOne(id);
        return classSession.capacity - classSession.occupied;
    }

    async incrementOccupied(id: number) {
        const classSession = await this.findOne(id);

        if (classSession.occupied >= classSession.capacity) {
            throw new BadRequestException('Class is full');
        }

        return this.prisma.class.update({
            where: { id },
            data: {
                occupied: {
                    increment: 1,
                },
            },
        });
    }

    async decrementOccupied(id: number) {
        return this.prisma.class.update({
            where: { id },
            data: {
                occupied: {
                    decrement: 1,
                },
            },
        });
    }
}
