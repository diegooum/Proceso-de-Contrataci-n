import { SetMetadata } from '@nestjs/common';
// Importamos tu enum 'Role' de Prisma para tener tipado estricto
import { Role } from '@prisma/client';

export const ROLES_KEY = 'roles';
/**
 * Decorador personalizado para asignar roles a un endpoint.
 * @param roles Lista de roles permitidos (ej. Role.ADMIN, Role.USER)
 */
export const Roles = (...roles: Role[]) => SetMetadata(ROLES_KEY, roles);