import { Module } from '@nestjs/common';
import { UsersService } from './users.service';
// Probablemente también tengas un 'users.controller.ts'
// import { UsersController } from './users.controller';

@Module({
  // controllers: [UsersController], // Descomenta si tienes un controlador
  providers: [UsersService],
  // Exporta el servicio para que AuthModule pueda usarlo
  exports: [UsersService], 
})
export class UsersModule {}