import { Injectable, UnauthorizedException } from '@nestjs/common';
import { UsersService } from '../users/users.service';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma.service';
import type { Role } from '@prisma/client';
import * as crypto from 'crypto';

@Injectable()
export class AuthService {
  constructor(
    private users: UsersService,
    private jwt: JwtService,
    private prisma: PrismaService,
  ) {}

  /**
   * REGISTRO DE NUEVO USUARIO
   */
  async signup(email: string, password: string, name?: string) {
    const user = await this.users.create(email, password, name);
    const tokens = await this.issueTokens(user.id, user.email, user.role);
    return tokens.public;
  }

  /**
   * INICIO DE SESIÓN
   */
  async login(email: string, password: string) {
    const user = await this.users.findByEmail(email);
    if (!user) throw new UnauthorizedException('Credenciales inválidas');

    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) throw new UnauthorizedException('Credenciales inválidas');

    const tokens = await this.issueTokens(user.id, user.email, user.role);
    return tokens.public;
  }

  /**
   * [NUEVO] REFRESCAR TOKENS (ROTACIÓN)
   */
  async refresh(refreshToken: string) {
    let payload: any;
    try {
      payload = await this.jwt.verifyAsync(refreshToken, {
        secret: process.env.JWT_REFRESH_SECRET,
      });
    } catch {
      throw new UnauthorizedException('Refresh token inválido o expirado');
    }

    const rt = await this.prisma.refreshToken.findUnique({
      where: { id: payload.jti },
    });

    if (!rt || rt.revoked || rt.expiresAt < new Date()) {
      throw new UnauthorizedException('Refresh token revocado o expirado');
    }

    const hash = crypto
      .createHash('sha256') // <-- Corregido (era 'sha26')
      .update(refreshToken)
      .digest('hex');
    if (hash !== rt.tokenHash) {
      throw new UnauthorizedException('Refresh token inválido (hash)');
    }

    const user = await this.users.findById(rt.userId);
    if (!user) throw new UnauthorizedException('Usuario no encontrado');

    const tokens = await this.issueTokens(user.id, user.email, user.role);

    await this.prisma.refreshToken.update({
      where: { id: rt.id },
      data: {
        revoked: true,
        replacedByTokenId: tokens.refresh.jti,
      },
    });

    return tokens.public;
  }

  /**
   * [NUEVO] CERRAR SESIÓN
   */
  async logout(refreshToken: string) {
    try {
      const payload = await this.jwt.verifyAsync(refreshToken, {
        secret: process.env.JWT_REFRESH_SECRET,
      });

      await this.prisma.refreshToken.update({
        where: { id: payload.jti },
        data: { revoked: true },
      });
    } catch (e) {
      // No hacemos nada si falla
    }
    return { ok: true };
  }

  /**
   * [NUEVO - PRIVADO] EMISOR DE TOKENS
   */
  private async issueTokens(sub: string, email: string, role: Role) {
    const access_token = this.jwt.sign(
      { sub, email, role },
      {
        expiresIn: Number(process.env.JWT_EXPIRES) ?? 900,
      },
    );

    const rtExpiresInSeconds =
      Number(process.env.JWT_REFRESH_EXPIRES) ?? 1209600;
    const jti = crypto.randomUUID();

    const refresh_token = this.jwt.sign(
      { sub, email, jti },
      {
        secret: process.env.JWT_REFRESH_SECRET,
        expiresIn: rtExpiresInSeconds,
      },
    );

    // 4. Hashear el refresh_token antes de guardarlo en la BD
    // --- ESTA ES LA LÍNEA CORREGIDA ---
    const hash = crypto.createHash('sha256').update(refresh_token).digest('hex');

    // 5. Guardar el token en la Base de Datos
    await this.prisma.refreshToken.create({
      data: {
        id: jti,
        tokenHash: hash,
        userId: sub,
        expiresAt: new Date(Date.now() + 1000 * rtExpiresInSeconds),
      },
    });

    return {
      public: { access_token, refresh_token },
      refresh: { jti },
    };
  }
}