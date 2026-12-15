import { Controller, Get, Req, UseGuards } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import type { AuthenticatedRequest } from '../auth/auth.types';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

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
}
