import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { CreateEntrevistaDto } from './dto/create-entrevista.dto';

@Injectable()
export class EntrevistasService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreateEntrevistaDto) {
    // 1. Verificar que la postulación existe
    const postulacion = await this.prisma.postulacion.findUnique({
      where: { id: dto.postulacionId },
    });

    if (!postulacion) throw new NotFoundException('Postulación no encontrada');

    // 2. Crear la entrevista
    const entrevista = await this.prisma.entrevista.create({
      data: {
        fecha: new Date(dto.fecha),
        linkReunion: dto.linkReunion,
        notas: dto.notas,
        postulacionId: dto.postulacionId,
      },
    });

    // 3. AUTOMAGIA: Mover al candidato a la columna "ENTREVISTA" en el Kanban
    await this.prisma.postulacion.update({
      where: { id: dto.postulacionId },
      data: { estado: 'ENTREVISTA' },
    });

    return entrevista;
  }

  // Obtener entrevistas de una postulación
  async findByPostulacion(postulacionId: string) {
    return this.prisma.entrevista.findMany({
      where: { postulacionId },
      orderBy: { fecha: 'desc' },
    });
  }

  // Marcar como realizada o agregar feedback
  async update(id: string, notas: string, realizada: boolean) {
    return this.prisma.entrevista.update({
      where: { id },
      data: { notas, realizada },
    });
  }
  
  async remove(id: string) {
    return this.prisma.entrevista.delete({ where: { id } });
  }
}