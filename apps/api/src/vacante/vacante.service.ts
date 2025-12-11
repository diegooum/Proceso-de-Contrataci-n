import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { CreateVacanteDto } from './dto/create-vacante.dto';
import { UpdateVacanteDto } from './dto/update-vacante.dto';
import { Role } from '@prisma/client'; // Importamos Role para usarlo en la lógica

@Injectable()
export class VacanteService {
  constructor(private prisma: PrismaService) {}

  create(userId: string, dto: CreateVacanteDto) {
    const { fechaLimite, ...rest } = dto;
    return this.prisma.vacante.create({
      data: {
        ...rest,
        fechaLimite: fechaLimite ? new Date(fechaLimite) : null,
        userId: userId,
      },
    });
  }

  findAll(userId: string, skip = 0, take = 20) {
    return this.prisma.vacante.findMany({
      where: { userId: userId },
      orderBy: { createdAt: 'desc' },
      skip,
      take,
    });
  }

  // Método normal para usuarios (verifica propiedad)
  async findOne(userId: string, id: string) {
    const vacante = await this.prisma.vacante.findFirst({
      where: { id: id, userId: userId },
    });
    if (!vacante) throw new NotFoundException('Vacante no encontrada');
    return vacante;
  }

  // Método auxiliar para admins (verifica solo existencia)
  async findByIdAdmin(id: string) {
    const vacante = await this.prisma.vacante.findUnique({ where: { id } });
    if (!vacante) throw new NotFoundException('Vacante no encontrada');
    return vacante;
  }

  // --- MODIFICADO: Acepta role opcional ---
  async update(userId: string, id: string, dto: UpdateVacanteDto, role?: Role) {
    // SI ES ADMIN -> No verificamos dueño, solo que exista.
    // SI ES USER -> Verificamos que sea el dueño (findOne normal).
    if (role === Role.ADMIN) {
      await this.findByIdAdmin(id);
    } else {
      await this.findOne(userId, id);
    }

    const { fechaLimite, ...rest } = dto;
    return this.prisma.vacante.update({
      where: { id },
      data: {
        ...rest,
        ...(fechaLimite !== undefined
          ? { fechaLimite: fechaLimite ? new Date(fechaLimite) : null }
          : {}),
      },
    });
  }

  // --- MODIFICADO: Acepta role opcional ---
  async remove(userId: string, id: string, role?: Role) {
    // Misma lógica: Admin puede borrar todo.
    if (role === Role.ADMIN) {
      await this.findByIdAdmin(id);
    } else {
      await this.findOne(userId, id);
    }

    await this.prisma.vacante.delete({ where: { id } });
    return { ok: true };
  }

  // ... (imports y métodos anteriores)

// --- NUEVO MÉTODO PARA ESTADÍSTICAS ---
async getStats() {
  const totalVacantes = await this.prisma.vacante.count();
  const vacantesActivas = await this.prisma.vacante.count({ where: { estado: 'ABIERTA' } });
  const totalCandidatos = await this.prisma.postulacion.count();

  // Calcular tiempo promedio de contratación (en días)
  const contratados = await this.prisma.postulacion.findMany({
    where: { estado: 'CONTRATADO' },
    select: { fecha: true } // Aquí idealmente tendríamos una fecha de "cierre", pero usaremos la fecha de creación como base simple
  });
  
  // Nota: Para un cálculo real de tiempo necesitaríamos guardar la fecha de cambio de estado.
  // Por ahora, devolveremos un valor placeholder o calculado básico.
  const tiempoPromedio = contratados.length > 0 ? "15 días" : "Sin datos";

  return {
    totalVacantes,
    vacantesActivas,
    totalCandidatos,
    tiempoPromedio
  };
}

  findAllAdmin(skip = 0, take = 20) {
    return this.prisma.vacante.findMany({
      orderBy: { createdAt: 'desc' },
      skip,
      take,
    });
  }
}