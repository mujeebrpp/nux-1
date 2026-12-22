import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import type { AuthUser } from './auth.decorators';

export const CurrentUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): AuthUser | null => {
    const request = ctx.switchToHttp().getRequest();
    const user = request.user as AuthUser | undefined;
    return user ?? null;
  },
);
