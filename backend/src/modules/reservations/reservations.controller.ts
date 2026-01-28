import {
    Controller,
    Get,
    Post,
    Body,
    Patch,
    Param,
    Delete,
    UseGuards,
    Request,
} from '@nestjs/common';
import { ReservationsService } from './reservations.service';
import {
    CreateReservationDto,
    UpdatePaymentDto,
    RescheduleReservationDto,
} from './dto/reservation.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '@prisma/client';

@Controller('reservations')
@UseGuards(JwtAuthGuard)
export class ReservationsController {
    constructor(private readonly reservationsService: ReservationsService) { }

    @Post()
    create(@Request() req, @Body() createReservationDto: CreateReservationDto) {
        return this.reservationsService.create(req.user.id, createReservationDto);
    }

    @Get()
    @UseGuards(RolesGuard)
    @Roles(UserRole.ADMIN)
    findAll() {
        return this.reservationsService.findAll();
    }

    @Get('my-reservations')
    findMyReservations(@Request() req) {
        return this.reservationsService.findByUser(req.user.id);
    }

    @Get('statistics')
    @UseGuards(RolesGuard)
    @Roles(UserRole.ADMIN)
    getStatistics() {
        return this.reservationsService.getStatistics();
    }

    @Get(':id')
    findOne(@Param('id') id: string) {
        return this.reservationsService.findOne(id);
    }

    @Patch(':id/payment')
    @UseGuards(RolesGuard)
    @Roles(UserRole.ADMIN)
    updatePayment(
        @Param('id') id: string,
        @Body() updatePaymentDto: UpdatePaymentDto,
    ) {
        return this.reservationsService.updatePayment(id, updatePaymentDto);
    }

    @Patch(':id/reschedule')
    reschedule(
        @Param('id') id: string,
        @Body() rescheduleDto: RescheduleReservationDto,
    ) {
        return this.reservationsService.reschedule(id, rescheduleDto);
    }

    @Delete(':id')
    cancel(@Param('id') id: string) {
        return this.reservationsService.cancel(id);
    }
}
