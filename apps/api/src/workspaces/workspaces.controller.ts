import { Controller, Get, Param, Req, UseGuards } from '@nestjs/common';
import { MembershipRole } from '@prisma/client';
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
