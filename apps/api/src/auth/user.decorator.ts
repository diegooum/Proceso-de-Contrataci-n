// 1. Asegúrate de que esta línea no esté cortada
import { createParamDecorator, ExecutionContext } from '@nestjs/common';

export const CurrentUser = createParamDecorator(
  // 2. Este era el error: '⇒' cambiado a '=>'
  (data: unknown, ctx: ExecutionContext) => {
    const req = ctx.switchToHttp().getRequest();
    return req.user as { sub: string; email: string };
  },
);