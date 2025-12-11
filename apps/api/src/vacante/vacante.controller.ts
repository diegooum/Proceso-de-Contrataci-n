import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { VacanteService } from './vacante.service';
import { CreateVacanteDto } from './dto/create-vacante.dto';
import { UpdateVacanteDto } from './dto/update-vacante.dto';
import { JwtAuthGuard } from '../auth/jwt.guard';
import { CurrentUser } from '../auth/user.decorator';

// --- IMPORTACIONES PARA ROLES Y GUARDS ---
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { Role } from '@prisma/client'; // Importar Role directamente

// Define el tipo de usuario que viene del JWT
type JwtUser = { sub: string; email: string; role: Role };

@ApiTags('vacantes')
@UseGuards(JwtAuthGuard) // Protege TODAS las rutas de este controlador
@ApiBearerAuth() // Indica a Swagger que TODAS las rutas requieren token
@Controller('vacantes')
export class VacanteController {
  constructor(private readonly vacanteService: VacanteService) {}

  @Post()
  create(@CurrentUser() user: JwtUser, @Body() dto: CreateVacanteDto) {
    // Pasa el ID del usuario (user.sub) al servicio
    return this.vacanteService.create(user.sub, dto);
  }

  @Get()
  findAll(
    @CurrentUser() user: JwtUser, // Pide el usuario
    @Query('skip') skip = '0',
    @Query('take') take = '20',
  ) {
    // Pasa el ID del usuario para filtrar solo sus vacantes
    return this.vacanteService.findAll(user.sub, Number(skip), Number(take));
  }

  @Get(':id')
  findOne(@CurrentUser() user: JwtUser, @Param('id') id: string) {
    // Pasa el ID del usuario
    return this.vacanteService.findOne(user.sub, id);
  }

  @Patch(':id')
  update(
    @CurrentUser() user: JwtUser, // Pide el usuario
    @Param('id') id: string,
    @Body() dto: UpdateVacanteDto,
  ) {
    // Pasa el ID del usuario y el rol, para permitir que admin edite cualquier vacante
    return this.vacanteService.update(user.sub, id, dto, user.role);
  }

  @Delete(':id')
  remove(@CurrentUser() user: JwtUser, @Param('id') id: string) {
    // Pasa el ID del usuario y el rol, para permitir que admin elimine cualquier vacante
    return this.vacanteService.remove(user.sub, id, user.role);
  }

  // --- RUTA SOLO PARA ADMIN ---
  /**
   * [NUEVO] Endpoint protegido solo para ADMINS.
   * Obtiene TODAS las vacantes sin filtrar por usuario.
   */
  @Get('admin/all')
  @UseGuards(JwtAuthGuard, RolesGuard) // Aplicar AMBOS guards
  @Roles(Role.ADMIN) // Usar el decorador @Roles con el enum Role
  findAllAsAdmin(
    @Query('skip') skip = '0',
    @Query('take') take = '20',
  ) {
    // Llamar al método específico del servicio para admins
    return this.vacanteService.findAllAdmin(Number(skip), Number(take));
  }

  // --- NUEVO ENDPOINT PARA ESTADÍSTICAS ---
  @Get('stats/general') 
  @UseGuards(JwtAuthGuard)
  getStats() {
    return this.vacanteService.getStats();
  }
}