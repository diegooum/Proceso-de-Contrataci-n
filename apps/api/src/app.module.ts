import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './prisma.module';
import { UsersModule } from './users/users.module';
import { AuthModule } from './auth/auth.module';
import { VacanteModule } from './vacante/vacante.module';
import { PostulantesModule } from './postulantes/postulantes.module';
// Importamos el nuevo módulo de entrevistas
import { EntrevistasModule } from './entrevistas/entrevistas.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    UsersModule,
    AuthModule,
    VacanteModule,
    PostulantesModule,
    EntrevistasModule, // <-- ¡Agregado!
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}