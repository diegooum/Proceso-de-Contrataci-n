import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor() {
    // 1. Obtén la variable de entorno
    const secret = process.env.JWT_SECRET;

    // 2. Verifica si existe. Si no, lanza un error claro.
    if (!secret) {
      throw new Error('La variable de entorno JWT_SECRET no está definida.');
    }

    // 3. Pasa la variable 'secret' (que ahora se sabe que es string)
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      secretOrKey: secret,
      ignoreExpiration: false,
    });
  }

  async validate(payload: any) {
    return payload;
  }
}