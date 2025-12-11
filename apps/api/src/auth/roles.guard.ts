import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from './roles.decorator';
import { Role } from '@prisma/client'; // Importamos el Enum para tipado

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(ctx: ExecutionContext): boolean {
    // 1. Obtener los roles (de tipo Role[]) requeridos por el decorador @Roles()
    //    Ej: [Role.ADMIN]
    const requiredRoles = this.reflector.getAllAndOverride<Role[]>(ROLES_KEY, [
      ctx.getHandler(), // Revisa el decorador en el método
      ctx.getClass(), // Revisa el decorador en la clase (controlador)
    ]);

    // 2. Si el endpoint NO tiene el decorador @Roles(...),
    //    significa que es público (en términos de rol). Permitir acceso.
    if (!requiredRoles || requiredRoles.length === 0) {
      return true;
    }

    // 3. Si se requieren roles, obtener el objeto 'user' del request.
    //    Este 'user' fue decodificado y adjuntado ANTES por el JwtAuthGuard.
    const { user } = ctx.switchToHttp().getRequest() as {
      user?: { role?: Role };
    };

    // 4. Lógica de autorización:
    //    a) '!!user?.role': ¿El usuario tiene un rol? (convierte a true/false)
    //    b) 'requiredRoles.includes(user.role)': ¿El rol del usuario está en la lista de roles permitidos?
    return !!user?.role && requiredRoles.includes(user.role);
  }
}