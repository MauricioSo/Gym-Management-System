import { IsInt, IsNumber, Min } from 'class-validator';

export class CreateReservationDto {
    @IsInt()
    classId: number;

    @IsNumber()
    @Min(0)
    amountPaid: number;
}

export class UpdatePaymentDto {
    @IsNumber()
    @Min(0)
    additionalPayment: number;
}

export class RescheduleReservationDto {
    @IsInt()
    newClassId: number;
}
