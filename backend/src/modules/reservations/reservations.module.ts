import { Module } from '@nestjs/common';
import { ReservationsService } from './reservations.service';
import { ReservationsController } from './reservations.controller';
import { ClassesModule } from '../classes/classes.module';

@Module({
    imports: [ClassesModule],
    controllers: [ReservationsController],
    providers: [ReservationsService],
})
export class ReservationsModule { }
