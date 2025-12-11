import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { UsersModule } from '../users/users.module';
import { JwtStrategy } from './jwt.strategy';
// --- INICIO DE CAMBIOS ---
// 1. Importar el RolesGuard
import { RolesGuard } from './roles.guard';
// --- FIN DE CAMBIOS ---

@Module({
  imports: [
    UsersModule,
    JwtModule.register({
      secret: process.env.JWT_SECRET,
      signOptions: {
        // Tu 'auth.service' ahora maneja la expiración en 'issueTokens',
        // pero establecemos el default del access token aquí.
        expiresIn: Number(process.env.JWT_EXPIRES) ?? 900, // 900s = 15 min
      },
    }),
  ],
  // --- INICIO DE CAMBIOS ---
  // 2. Añadir RolesGuard a la lista de 'providers'
  providers: [AuthService, JwtStrategy, RolesGuard],
  // --- FIN DE CAMBIOS ---
  controllers: [AuthController],
  // --- INICIO DE CAMBIOS ---
  // 3. Exportar RolesGuard para que otros módulos (como VacanteModule)
  //    puedan usarlo cuando importen AuthModule.
  exports: [RolesGuard],
  // --- FIN DE CAMBIOS ---
})
export class AuthModule {}