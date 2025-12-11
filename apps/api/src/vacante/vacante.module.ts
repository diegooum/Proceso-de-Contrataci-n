import { Module } from '@nestjs/common';
import { VacanteService } from './vacante.service';
import { VacanteController } from './vacante.controller';
// --- INICIO DE CAMBIOS ---
// 1. Importar AuthModule
import { AuthModule } from '../auth/auth.module';
// --- FIN DE CAMBIOS ---

@Module({
  // --- INICIO DE CAMBIOS ---
  // 2. Añadir AuthModule a la lista de 'imports'
  //    Esto le da a VacanteModule acceso a los guards (JwtAuthGuard, RolesGuard)
  //    exportados por AuthModule.
  imports: [AuthModule],
  // --- FIN DE CAMBIOS ---
  controllers: [VacanteController],
  providers: [VacanteService],
})
export class VacanteModule {}