import { ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { RolesGuard } from './roles.guard';

function makeContext(user: { role: string } | undefined): ExecutionContext {
  return {
    getHandler: () => ({}),
    getClass: () => ({}),
    switchToHttp: () => ({
      getRequest: () => ({ user }),
    }),
  } as unknown as ExecutionContext;
}

describe('RolesGuard', () => {
  it('allows the request when the route has no @Roles restriction', () => {
    const reflector = { getAllAndOverride: () => undefined } as unknown as Reflector;
    const guard = new RolesGuard(reflector);

    expect(guard.canActivate(makeContext({ role: 'VIEWER' }))).toBe(true);
  });

  it('allows the request when the user role is in the required list', () => {
    const reflector = {
      getAllAndOverride: () => ['OWNER', 'MEMBER'],
    } as unknown as Reflector;
    const guard = new RolesGuard(reflector);

    expect(guard.canActivate(makeContext({ role: 'MEMBER' }))).toBe(true);
  });

  it('rejects the request when the user role is not in the required list', () => {
    const reflector = {
      getAllAndOverride: () => ['OWNER'],
    } as unknown as Reflector;
    const guard = new RolesGuard(reflector);

    expect(() => guard.canActivate(makeContext({ role: 'VIEWER' }))).toThrow(
      'You do not have permission for this action',
    );
  });

  it('rejects the request when there is no authenticated user', () => {
    const reflector = {
      getAllAndOverride: () => ['OWNER'],
    } as unknown as Reflector;
    const guard = new RolesGuard(reflector);

    expect(() => guard.canActivate(makeContext(undefined))).toThrow();
  });
});
