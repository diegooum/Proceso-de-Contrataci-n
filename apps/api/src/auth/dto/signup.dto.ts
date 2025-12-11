import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsString, MinLength, IsOptional } from 'class-validator';

export class SignUpDto {
  @ApiProperty({
    description: 'El correo electrónico del usuario',
    example: 'usuario@ejemplo.com',
  })
  @IsEmail({}, { message: 'El email debe ser un correo válido' })
  email: string;

  @ApiProperty({
    description: 'La contraseña del usuario (mínimo 8 caracteres)',
    example: 'password123',
  })
  @IsString()
  @MinLength(8, { message: 'La contraseña debe tener al menos 8 caracteres' })
  password: string;

  @ApiProperty({
    description: 'El nombre (opcional) del usuario',
    example: 'Juan Perez',
    required: false, // Indica a Swagger que es opcional
  })
  @IsOptional() // Indica a class-validator que es opcional
  @IsString()
  name?: string;
}