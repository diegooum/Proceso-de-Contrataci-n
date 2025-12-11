import { ApiProperty } from '@nestjs/swagger';
import { IsString,IsNotEmpty, IsOptional, IsEnum, IsDateString } from 'class-validator';
import { PrioridadValues } from './prioridad';
import type { Prioridad } from './prioridad';



export class CreateVacanteDto {
    
    @ApiProperty() @IsString() @IsNotEmpty() titulo!: string;
    @ApiProperty({ required: false }) @IsOptional() @IsString() descripcion?: string;
    @ApiProperty({ enum: PrioridadValues, default: 'MEDIA' })
    @IsOptional()
    @IsEnum(PrioridadValues)
    prioridad?: Prioridad = 'MEDIA';
    @ApiProperty({ required: false }) @IsOptional() @IsDateString() fechaLimite?: string;


}
