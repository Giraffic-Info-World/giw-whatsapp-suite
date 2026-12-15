import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { JwtAuthGuard } from './jwt-auth.guard';
import { WorkspaceRolesGuard } from './workspace-roles.guard';

@Module({
  imports: [
    JwtModule.register({
      secret: process.env.AUTH_SESSION_SECRET,
      signOptions: { expiresIn: 900 },
      verifyOptions: { algorithms: ['HS256'] },
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, JwtAuthGuard, WorkspaceRolesGuard],
  exports: [JwtAuthGuard, WorkspaceRolesGuard],
})
export class AuthModule {}
