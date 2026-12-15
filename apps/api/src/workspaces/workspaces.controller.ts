import { BadRequestException, ConflictException, Controller, Delete, Get, Param, Post, Body, Req, UseGuards, NotFoundException } from '@nestjs/common';
import { MembershipRole } from '@prisma/client';
import { createHash, randomBytes } from 'node:crypto';
import { CreateInvitationDto } from './dto/create-invitation.dto';
import { PrismaService } from '../prisma/prisma.service';
import type { AuthenticatedRequest } from '../auth/auth.types';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from '../auth/roles.decorator';
import { WorkspaceRolesGuard } from '../auth/workspace-roles.guard';

@Controller('workspaces')
@UseGuards(JwtAuthGuard)
export class WorkspacesController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  async listMine(@Req() request: AuthenticatedRequest) {
    const memberships = await this.prisma.membership.findMany({
      where: {
        userId: request.user.sub,
        isActive: true,
        workspace: { status: 'ACTIVE' },
      },
      select: {
        role: true,
        workspace: {
          select: { id: true, name: true, slug: true, timezone: true, countryCode: true },
        },
      },
      orderBy: { createdAt: 'asc' },
    });
    return memberships.map(({ role, workspace }) => ({ ...workspace, role }));
  }


  @Post(':workspaceId/invitations')
  @Roles(MembershipRole.OWNER, MembershipRole.ADMIN)
  @UseGuards(WorkspaceRolesGuard)
  async createInvitation(
    @Param('workspaceId') workspaceId: string,
    @Body() dto: CreateInvitationDto,
    @Req() request: AuthenticatedRequest,
  ) {
    if (dto.role === MembershipRole.OWNER) {
      throw new BadRequestException('Workspace ownership cannot be assigned by invitation.');
    }

    const email = dto.email.trim().toLowerCase();
    const existingUser = await this.prisma.user.findUnique({
      where: { email },
      select: { id: true },
    });
    if (existingUser) {
      const membership = await this.prisma.membership.findUnique({
        where: {
          workspaceId_userId: { workspaceId, userId: existingUser.id },
        },
        select: { isActive: true },
      });
      if (membership?.isActive) {
        throw new ConflictException('This user is already an active workspace member.');
      }
    }

    const pending = await this.prisma.invitation.findFirst({
      where: {
        workspaceId,
        email,
        status: 'PENDING',
        expiresAt: { gt: new Date() },
      },
      select: { id: true },
    });
    if (pending) {
      throw new ConflictException('A pending invitation already exists for this email.');
    }

    const token = randomBytes(32).toString('base64url');
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    const invitation = await this.prisma.invitation.create({
      data: {
        workspaceId,
        email,
        role: dto.role,
        tokenHash: createHash('sha256').update(token).digest('hex'),
        expiresAt,
        invitedByUserId: request.user.sub,
      },
      select: {
        id: true,
        email: true,
        role: true,
        status: true,
        expiresAt: true,
        createdAt: true,
      },
    });

    const baseUrl = process.env.WEB_APP_URL ? process.env.WEB_APP_URL.replace(/\\/+$/, '') : undefined;
    const invitationUrl = `${baseUrl || ''}/accept-invitation?token=${encodeURIComponent(token)}`;
    return {
      invitation,
      invitationUrl,
      delivery: 'NOT_CONFIGURED',
      message: 'Invitation created. Configure an email provider to deliver this link.',
    };
  }

  @Get(':workspaceId/invitations')
  @Roles(MembershipRole.OWNER, MembershipRole.ADMIN)
  @UseGuards(WorkspaceRolesGuard)
  async listInvitations(@Param('workspaceId') workspaceId: string) {
    return this.prisma.invitation.findMany({
      where: { workspaceId },
      select: {
        id: true,
        email: true,
        role: true,
        status: true,
        expiresAt: true,
        acceptedAt: true,
        createdAt: true,
        invitedBy: { select: { id: true, name: true, email: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  @Delete(':workspaceId/invitations/:invitationId')
  @Roles(MembershipRole.OWNER, MembershipRole.ADMIN)
  @UseGuards(WorkspaceRolesGuard)
  async revokeInvitation(
    @Param('workspaceId') workspaceId: string,
    @Param('invitationId') invitationId: string,
  ) {
    const revoked = await this.prisma.invitation.updateMany({
      where: {
        id: invitationId,
        workspaceId,
        status: 'PENDING',
        expiresAt: { gt: new Date() },
      },
      data: { status: 'REVOKED' },
    });
    if (revoked.count !== 1) {
      throw new NotFoundException('Pending invitation was not found.');
    }
    return { success: true };
  }

  @Get(':workspaceId/members')
  @Roles(MembershipRole.OWNER, MembershipRole.ADMIN)
  @UseGuards(WorkspaceRolesGuard)
  async listMembers(@Param('workspaceId') workspaceId: string) {
    return this.prisma.membership.findMany({
      where: { workspaceId, isActive: true },
      select: {
        id: true,
        role: true,
        createdAt: true,
        user: {
          select: { id: true, name: true, email: true, status: true, lastLoginAt: true },
        },
      },
      orderBy: [{ role: 'asc' }, { createdAt: 'asc' }],
    });
  }
}
), '');
    const invitationUrl = `${baseUrl || ''}/accept-invitation?token=${encodeURIComponent(token)}`;
    return {
      invitation,
      invitationUrl,
      delivery: 'NOT_CONFIGURED',
      message: 'Invitation created. Configure an email provider to deliver this link.',
    };
  }

  @Get(':workspaceId/invitations')
  @Roles(MembershipRole.OWNER, MembershipRole.ADMIN)
  @UseGuards(WorkspaceRolesGuard)
  async listInvitations(@Param('workspaceId') workspaceId: string) {
    return this.prisma.invitation.findMany({
      where: { workspaceId },
      select: {
        id: true,
        email: true,
        role: true,
        status: true,
        expiresAt: true,
        acceptedAt: true,
        createdAt: true,
        invitedBy: { select: { id: true, name: true, email: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  @Delete(':workspaceId/invitations/:invitationId')
  @Roles(MembershipRole.OWNER, MembershipRole.ADMIN)
  @UseGuards(WorkspaceRolesGuard)
  async revokeInvitation(
    @Param('workspaceId') workspaceId: string,
    @Param('invitationId') invitationId: string,
  ) {
    const revoked = await this.prisma.invitation.updateMany({
      where: {
        id: invitationId,
        workspaceId,
        status: 'PENDING',
        expiresAt: { gt: new Date() },
      },
      data: { status: 'REVOKED' },
    });
    if (revoked.count !== 1) {
      throw new NotFoundException('Pending invitation was not found.');
    }
    return { success: true };
  }

  @Get(':workspaceId/members')
  @Roles(MembershipRole.OWNER, MembershipRole.ADMIN)
  @UseGuards(WorkspaceRolesGuard)
  async listMembers(@Param('workspaceId') workspaceId: string) {
    return this.prisma.membership.findMany({
      where: { workspaceId, isActive: true },
      select: {
        id: true,
        role: true,
        createdAt: true,
        user: {
          select: { id: true, name: true, email: true, status: true, lastLoginAt: true },
        },
      },
      orderBy: [{ role: 'asc' }, { createdAt: 'asc' }],
    });
  }
}
