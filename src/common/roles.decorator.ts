import { SetMetadata } from '@nestjs/common';
import { Role } from '@prisma/client';

export const ROLES_KEY = 'roles';

/**
 * Restricts a route to the given roles. Used together with RolesGuard.
 * Example: @Roles('OWNER', 'MEMBER')
 */
export const Roles = (...roles: Role[]) => SetMetadata(ROLES_KEY, roles);
