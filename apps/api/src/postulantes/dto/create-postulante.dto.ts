import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsOptional, IsString, IsUrl } from 'class-validator';

export class CreatePostulanteDto {
  @ApiProperty({ example: 'Juan Pérez', description: 'Nombre completo del candidato' })
  @IsString()
  @IsNotEmpty()
  nombre: string;

  @ApiProperty({ example: 'juan@email.com', description: 'Correo de contacto' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: '+56912345678', description: 'Teléfono', required: false })
  @IsOptional()
  @IsString()
  telefono?: string;

  @ApiProperty({ example: 'https://linkedin.com/in/juanperez', required: false })
  @IsOptional()
  @IsUrl()
  linkedin?: string;

  @ApiProperty({ example: 'https://mi-cv.com/cv.pdf', description: 'URL del CV' })
  @IsOptional()
  @IsUrl()
  cvUrl?: string;

  // IMPORTANTE: Cuando creas un postulante, generalmente es porque está postulando a una vacante específica.
  @ApiProperty({ example: 'cuid-de-la-vacante', description: 'ID de la vacante a la que postula' })
  @IsString()
  @IsNotEmpty()
  vacanteId: string;
}