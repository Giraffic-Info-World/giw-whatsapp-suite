import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UserStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import type { AccessTokenPayload, AuthenticatedRequest } from './auth.types';

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly jwtService: JwtService,
    private readonly prisma: PrismaService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const authorization = request.headers.authorization;
    const token =
      typeof authorization === 'string'
        ? authorization.replace(/^Bearer\s+/i, '')
        : '';

    if (!token || token === authorization) {
      throw new UnauthorizedException('A valid access token is required.');
    }

    try {
      const payload = await this.jwtService.verifyAsync<AccessTokenPayload>(token);
      if (!payload.sub || !payload.sid) {
        throw new UnauthorizedException('Invalid access token.');
      }

      const activeSession = await this.prisma.session.findFirst({
        where: {
          id: payload.sid,
          userId: payload.sub,
          revokedAt: null,
          expiresAt: { gt: new Date() },
          user: { status: UserStatus.ACTIVE },
        },
        select: { id: true },
      });

      if (!activeSession) {
        throw new UnauthorizedException('Session is no longer active.');
      }

      request.user = payload;
      return true;
    } catch {
      throw new UnauthorizedException('Access token is invalid, expired, or revoked.');
    }
  }
}
