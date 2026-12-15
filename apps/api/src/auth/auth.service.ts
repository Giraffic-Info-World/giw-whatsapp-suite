import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { MembershipRole, UserStatus } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import { createHash, randomBytes } from 'node:crypto';
import { PrismaService } from '../prisma/prisma.service';
import type { AccessTokenPayload } from './auth.types';
import type { LoginDto } from './dto/login.dto';
import type { RegisterDto } from './dto/register.dto';
import type { AcceptInvitationDto } from './dto/accept-invitation.dto';

const ACCESS_TOKEN_SECONDS = 15 * 60;
const REFRESH_TOKEN_DAYS = 30;

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  private hashToken(token: string) {
    return createHash('sha256').update(token).digest('hex');
  }

  private createSlug(name: string) {
    const base = name
      .normalize('NFKD')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 48) || 'workspace';
    return `${base}-${randomBytes(3).toString('hex')}`;
  }

  private async issueSession(
    user: { id: string; email: string },
    metadata?: { ipAddress?: string; userAgent?: string },
  ) {
    const refreshToken = randomBytes(48).toString('base64url');
    const expiresAt = new Date(Date.now() + REFRESH_TOKEN_DAYS * 24 * 60 * 60 * 1000);
    const session = await this.prisma.session.create({
      data: {
        userId: user.id,
        refreshTokenHash: this.hashToken(refreshToken),
        expiresAt,
        ipAddress: metadata?.ipAddress,
        userAgent: metadata?.userAgent,
      },
    });

    const payload: AccessTokenPayload = { sub: user.id, email: user.email, sid: session.id };
    const accessToken = await this.jwtService.signAsync(payload, {
      expiresIn: ACCESS_TOKEN_SECONDS,
    });

    return {
      accessToken,
      refreshToken,
      tokenType: 'Bearer',
      expiresIn: ACCESS_TOKEN_SECONDS,
    };
  }

  async register(
    dto: RegisterDto,
    metadata?: { ipAddress?: string; userAgent?: string },
  ) {
    const email = dto.email.trim().toLowerCase();
    const existing = await this.prisma.user.findUnique({ where: { email }, select: { id: true } });
    if (existing) throw new ConflictException('An account with this email already exists.');

    const passwordHash = await bcrypt.hash(dto.password, 12);
    const user = await this.prisma.user.create({
      data: {
        email,
        passwordHash,
        name: dto.name.trim(),
        status: UserStatus.ACTIVE,
        memberships: {
          create: {
            role: MembershipRole.OWNER,
            workspace: {
              create: {
                name: dto.workspaceName.trim(),
                slug: this.createSlug(dto.workspaceName),
                status: 'ACTIVE',
              },
            },
          },
        },
      },
      select: {
        id: true,
        email: true,
        name: true,
        status: true,
        memberships: {
          select: {
            role: true,
            workspace: { select: { id: true, name: true, slug: true, status: true } },
          },
        },
      },
    });

    const tokens = await this.issueSession(user, metadata);
    return { ...tokens, user, workspace: user.memberships[0]?.workspace };
  }

  async login(
    dto: LoginDto,
    metadata?: { ipAddress?: string; userAgent?: string },
  ) {
    const email = dto.email.trim().toLowerCase();
    const user = await this.prisma.user.findUnique({
      where: { email },
      select: { id: true, email: true, name: true, passwordHash: true, status: true },
    });

    if (
      !user ||
      !user.passwordHash ||
      !(await bcrypt.compare(dto.password, user.passwordHash))
    ) {
      throw new UnauthorizedException('Email or password is incorrect.');
    }
    if (user.status !== UserStatus.ACTIVE) {
      throw new UnauthorizedException('This account is not active.');
    }

    await this.prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });
    const tokens = await this.issueSession({ id: user.id, email: user.email }, metadata);
    return {
      ...tokens,
      user: { id: user.id, email: user.email, name: user.name, status: user.status },
    };
  }

  async refresh(
    refreshToken: string,
    metadata?: { ipAddress?: string; userAgent?: string },
  ) {
    const tokenHash = this.hashToken(refreshToken);
    const session = await this.prisma.session.findUnique({
      where: { refreshTokenHash: tokenHash },
      include: { user: { select: { id: true, email: true, status: true } } },
    });

    if (
      !session ||
      session.revokedAt ||
      session.expiresAt <= new Date() ||
      session.user.status !== UserStatus.ACTIVE
    ) {
      throw new UnauthorizedException('Refresh token is invalid or expired.');
    }

    const rotation = await this.prisma.session.updateMany({
      where: { id: session.id, revokedAt: null, expiresAt: { gt: new Date() } },
      data: { revokedAt: new Date() },
    });
    if (rotation.count !== 1) {
      throw new UnauthorizedException('Refresh token has already been used.');
    }

    const tokens = await this.issueSession(session.user, metadata);
    return { ...tokens };
  }

  async logout(sessionId: string) {
    await this.prisma.session.updateMany({
      where: { id: sessionId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
    return { success: true };
  }


  async acceptInvitation(dto: AcceptInvitationDto) {
    const tokenHash = this.hashToken(dto.token);
    const now = new Date();
    const invitation = await this.prisma.invitation.findUnique({
      where: { tokenHash },
      select: {
        id: true,
        email: true,
        role: true,
        workspaceId: true,
        status: true,
        expiresAt: true,
        workspace: { select: { status: true } },
      },
    });

    if (
      !invitation ||
      invitation.status !== 'PENDING' ||
      invitation.expiresAt <= now ||
      invitation.workspace.status !== 'ACTIVE'
    ) {
      throw new UnauthorizedException('Invitation is invalid or expired.');
    }

    const result = await this.prisma.$transaction(async (tx) => {
      const claimed = await tx.invitation.updateMany({
        where: {
          id: invitation.id,
          status: 'PENDING',
          expiresAt: { gt: now },
        },
        data: { status: 'ACCEPTED', acceptedAt: now },
      });
      if (claimed.count !== 1) {
        throw new UnauthorizedException('Invitation is invalid or has already been used.');
      }

      let user = await tx.user.findUnique({
        where: { email: invitation.email },
        select: { id: true, email: true, name: true, status: true },
      });

      if (user && user.status !== UserStatus.ACTIVE) {
        throw new UnauthorizedException('This account is not active.');
      }

      if (!user) {
        if (!dto.password) {
          throw new ConflictException('A password is required to create your account.');
        }
        const passwordHash = await bcrypt.hash(dto.password, 12);
        user = await tx.user.create({
          data: {
            email: invitation.email,
            passwordHash,
            name: dto.name?.trim(),
            status: UserStatus.ACTIVE,
          },
          select: { id: true, email: true, name: true, status: true },
        });
      }

      const existingMembership = await tx.membership.findUnique({
        where: {
          workspaceId_userId: {
            workspaceId: invitation.workspaceId,
            userId: user.id,
          },
        },
        select: { id: true, isActive: true },
      });
      if (existingMembership?.isActive) {
        throw new ConflictException('This user is already a member of the workspace.');
      }

      const membership = await tx.membership.upsert({
        where: {
          workspaceId_userId: {
            workspaceId: invitation.workspaceId,
            userId: user.id,
          },
        },
        create: {
          workspaceId: invitation.workspaceId,
          userId: user.id,
          role: invitation.role,
        },
        update: { role: invitation.role, isActive: true },
        select: { id: true, role: true, workspaceId: true },
      });

      return { user, membership };
    });

    const tokens = await this.issueSession(result.user);
    return { ...tokens, user: result.user, membership: result.membership };
  }

  async getProfile(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        name: true,
        phone: true,
        status: true,
        emailVerifiedAt: true,
        createdAt: true,
        memberships: {
          where: { isActive: true, workspace: { status: 'ACTIVE' } },
          select: {
            role: true,
            workspace: { select: { id: true, name: true, slug: true, timezone: true } },
          },
        },
      },
    });
    if (!user) throw new UnauthorizedException('User account no longer exists.');
    return user;
  }
}
