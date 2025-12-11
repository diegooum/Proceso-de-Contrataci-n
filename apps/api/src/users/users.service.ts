// 1. Importa ConflictException
import { Injectable, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
// 1. Importar '$Enums' para acceder a los roles (ej. Role.USER)
import { $Enums } from '@prisma/client';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async create(email: string, password: string, name?: string) {
    const exists = await this.prisma.user.findUnique({ where: { email } });
    if (exists) throw new ConflictException('Email ya está en uso');

    const passwordHash = await bcrypt.hash(password, 10);

    // 2. Añadir 'role: $Enums.Role.USER' al crear el usuario.
    //    Esto es CRUCIAL para que el auth.service pueda leer el rol
    //    inmediatamente y ponerlo en el JWT.
    return this.prisma.user.create({
      data: { email, passwordHash, name, role: $Enums.Role.USER },
    });
  }

  /**
   * Método requerido por AuthService (para login)
   */
  findByEmail(email: string) {
    return this.prisma.user.findUnique({ where: { email } });
  }

  /**
   * Método requerido por AuthService (para refresh)
   */
  findById(id: string) {
    return this.prisma.user.findUnique({ where: { id } });
  }
}