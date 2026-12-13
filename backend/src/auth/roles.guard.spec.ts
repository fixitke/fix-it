import { ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Role } from '@prisma/client';
import { RolesGuard } from './roles.guard';

function contextWith(user: unknown): ExecutionContext {
  return {
    getHandler: () => undefined,
    getClass: () => undefined,
    switchToHttp: () => ({ getRequest: () => ({ user }) }),
  } as unknown as ExecutionContext;
}

describe('RolesGuard', () => {
  function guardRequiring(roles: Role[] | undefined) {
    const reflector = { getAllAndOverride: jest.fn().mockReturnValue(roles) } as unknown as Reflector;
    return new RolesGuard(reflector);
  }

  it('lets everyone through when the route requires no role', () => {
    expect(guardRequiring(undefined).canActivate(contextWith(undefined))).toBe(true);
    expect(guardRequiring([]).canActivate(contextWith(undefined))).toBe(true);
  });

  it('lets an admin through an admin-only route', () => {
    const guard = guardRequiring([Role.ADMIN]);

    expect(guard.canActivate(contextWith({ id: 1, role: Role.ADMIN }))).toBe(true);
  });

  it('blocks a user whose role is not allowed', () => {
    const guard = guardRequiring([Role.ADMIN]);

    expect(() => guard.canActivate(contextWith({ id: 2, role: 'CITIZEN' }))).toThrow(
      ForbiddenException,
    );
  });

  it('blocks a request with no user at all', () => {
    const guard = guardRequiring([Role.ADMIN]);

    expect(() => guard.canActivate(contextWith(undefined))).toThrow(ForbiddenException);
  });
});
