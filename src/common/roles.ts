import { SetMetadata, Injectable, CanActivate,
  ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { UserRole } from '../users/entities/user.entity.js';

export const Roles = (...roles: UserRole[]) => SetMetadata('roles', roles);

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}
  canActivate(ctx: ExecutionContext) {
    const roles = this.reflector.getAllAndOverride<UserRole[]>('roles', [
      ctx.getHandler(), ctx.getClass()]);
    return !roles?.length || roles.includes(ctx.switchToHttp().getRequest()
      .user?.role);
  }
}