import { ApiProperty } from '@nestjs/swagger';
import { IsDateString, IsNotEmpty, IsOptional, IsString, IsUrl } from 'class-validator';

export class CreateEntrevistaDto {
  @ApiProperty({ example: '2023-12-25T10:00:00Z', description: 'Fecha y hora de la entrevista (ISO 8601)' })
  @IsDateString()
  @IsNotEmpty()
  fecha: string;

  @ApiProperty({ example: 'https://meet.google.com/abc-defg-hij', required: false })
  @IsOptional()
  @IsUrl()
  linkReunion?: string;

  @ApiProperty({ example: 'Entrevista técnica con el líder de equipo', required: false })
  @IsOptional()
  @IsString()
  notas?: string;

  @ApiProperty({ description: 'ID de la postulación a la que pertenece esta entrevista' })
  @IsString()
  @IsNotEmpty()
  postulacionId: string;
}