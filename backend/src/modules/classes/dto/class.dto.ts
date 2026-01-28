import {
    IsString,
    IsDateString,
    IsInt,
    IsNumber,
    IsEnum,
    IsOptional,
    Min,
    Max,
} from 'class-validator';
import { Discipline } from '@prisma/client';
import { PartialType } from '@nestjs/mapped-types';
import { Type } from 'class-transformer';

export class CreateClassDto {
    @IsString()
    name: string;

    @IsString()
    instructor: string;

    @IsDateString()
    date: string;

    @IsString()
    time: string;

    @IsOptional()
    @IsInt()
    @Min(30)
    @Max(180)
    duration?: number;

    @IsInt()
    @Min(1)
    capacity: number;

    @IsNumber()
    @Min(0)
    price: number;

    @IsNumber()
    @Min(0)
    minDeposit: number;

    @IsEnum(Discipline)
    discipline: Discipline;

    @IsOptional()
    @IsString()
    image?: string;
}

export class UpdateClassDto extends PartialType(CreateClassDto) { }

export class FilterClassDto {
    @IsOptional()
    @IsEnum(Discipline)
    discipline?: Discipline;

    @IsOptional()
    @IsString()
    instructor?: string;

    @IsOptional()
    @IsDateString()
    date?: string;
}
