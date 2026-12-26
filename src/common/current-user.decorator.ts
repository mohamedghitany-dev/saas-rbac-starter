import { createParamDecorator, ExecutionContext } from '@nestjs/common';

export interface AuthenticatedUser {
  userId: string;
  organizationId: string;
  role: string;
}

/**
 * Pulls the authenticated user (set by JwtStrategy.validate) off the request,
 * so controllers can write `@CurrentUser() user: AuthenticatedUser` instead
 * of reaching into `req.user` by hand.
 */
export const CurrentUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): AuthenticatedUser => {
    const request = ctx.switchToHttp().getRequest();
    return request.user;
  },
);
