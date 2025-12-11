import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards } from '@nestjs/common';
import { EntrevistasService } from './entrevistas.service';
import { CreateEntrevistaDto } from './dto/create-entrevista.dto';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt.guard';

@ApiTags('entrevistas')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard) // Todo este módulo requiere login
@Controller('entrevistas')
export class EntrevistasController {
  constructor(private readonly service: EntrevistasService) {}

  @Post()
  @ApiOperation({ summary: 'Agendar una entrevista y mover candidato a estado ENTREVISTA' })
  create(@Body() dto: CreateEntrevistaDto) {
    return this.service.create(dto);
  }

  @Get('postulacion/:id')
  @ApiOperation({ summary: 'Listar entrevistas de un candidato' })
  findByPostulacion(@Param('id') id: string) {
    return this.service.findByPostulacion(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Actualizar notas o marcar como realizada' })
  update(
    @Param('id') id: string,
    @Body('notas') notas: string,
    @Body('realizada') realizada: boolean,
  ) {
    return this.service.update(id, notas, realizada);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}