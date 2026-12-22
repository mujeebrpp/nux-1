import { SetMetadata } from '@nestjs/common';
import type { ErrorCode } from '../exceptions/app-error';

export const RequirePermissions = (...permissions: string[]) =>
  SetMetadata('permissions', permissions);

export const RequireRoles = (...roles: string[]) => SetMetadata('roles', roles);

export const RequireLocation = () => SetMetadata('locationScope', true);

export const Public = () => SetMetadata('isPublic', true);

export interface AuthUser {
  sub: string;
  email: string;
  role: string;
}
