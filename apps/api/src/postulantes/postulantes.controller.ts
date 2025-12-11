import { Controller, Post, Body, Get, Param, Patch, UseGuards } from '@nestjs/common';
import { PostulantesService } from './postulantes.service';
import { CreatePostulanteDto } from './dto/create-postulante.dto';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { EstadoPostulacion } from '@prisma/client';
import { JwtAuthGuard } from '../auth/jwt.guard';

@ApiTags('postulantes')
@Controller('postulantes')
export class PostulantesController {
  constructor(private readonly service: PostulantesService) {}

  // 1. Endpoint PÚBLICO para que la gente postule (No requiere JWT)
  // Cualquier persona con el link puede enviar sus datos
  @Post()
  @ApiOperation({ summary: 'Registrar una nueva postulación (Público)' })
  create(@Body() dto: CreatePostulanteDto) {
    return this.service.create(dto);
  }

  // 2. Endpoint PROTEGIDO para ver candidatos de una vacante (Kanban)
  @UseGuards(JwtAuthGuard)
  @Get('vacante/:id')
  @ApiOperation({ summary: 'Ver postulantes de una vacante específica' })
  getByVacante(@Param('id') vacanteId: string) {
    return this.service.findByVacante(vacanteId);
  }

  // 3. Endpoint PROTEGIDO para mover tarjeta en Kanban
  @UseGuards(JwtAuthGuard)
  @Patch(':id/estado')
  @ApiOperation({ summary: 'Cambiar estado de una postulación (Mover en Kanban)' })
  changeStatus(
    @Param('id') id: string, 
    @Body('estado') estado: EstadoPostulacion
  ) {
    return this.service.changeStatus(id, estado);
  }
}