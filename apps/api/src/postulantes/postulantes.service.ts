import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { CreatePostulanteDto } from './dto/create-postulante.dto';
import { EstadoPostulacion } from '@prisma/client'; // Importamos el enum

@Injectable()
export class PostulantesService {
  constructor(private prisma: PrismaService) {}

  // Acción: Alguien llena el formulario de postulación
  async create(dto: CreatePostulanteDto) {
    const { vacanteId, ...datosPersonales } = dto;

    // 1. Verificar que la vacante existe
    const vacante = await this.prisma.vacante.findUnique({ where: { id: vacanteId } });
    if (!vacante) throw new NotFoundException('Vacante no encontrada');

    // 2. Buscar si el postulante ya existe por su email (Upsert logic manual)
    let postulante = await this.prisma.postulante.findUnique({
      where: { email: datosPersonales.email },
    });

    // Si no existe, lo creamos
    if (!postulante) {
      postulante = await this.prisma.postulante.create({
        data: datosPersonales,
      });
    } else {
      // Si existe, actualizamos sus datos (ej. subió un CV nuevo)
      postulante = await this.prisma.postulante.update({
        where: { id: postulante.id },
        data: datosPersonales,
      });
    }

    // 3. Verificar si YA postuló a ESTA vacante
    const postulacionExistente = await this.prisma.postulacion.findUnique({
      where: {
        vacanteId_postulanteId: {
          vacanteId,
          postulanteId: postulante.id,
        },
      },
    });

    if (postulacionExistente) {
      throw new ConflictException('Este candidato ya postuló a esta vacante');
    }

    // 4. Crear la Postulación (El vínculo)
    return this.prisma.postulacion.create({
      data: {
        vacanteId,
        postulanteId: postulante.id,
        estado: 'NUEVO', // Estado inicial del Kanban
      },
      include: {
        postulante: true, // Devolvemos los datos del postulante
        vacante: true,    // Y de la vacante
      },
    });
  }

  // Obtener todas las postulaciones de una vacante (Para el Kanban)
  async findByVacante(vacanteId: string) {
    return this.prisma.postulacion.findMany({
      where: { vacanteId },
      include: {
        postulante: true, // Traemos nombre, email, cv, etc.
      },
      orderBy: { fecha: 'desc' },
    });
  }

  // Mover tarjeta en el Kanban (Cambiar estado)
  async changeStatus(postulacionId: string, nuevoEstado: EstadoPostulacion) {
    return this.prisma.postulacion.update({
      where: { id: postulacionId },
      data: { estado: nuevoEstado },
    });
  }
}