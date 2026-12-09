import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import type { RequestExt, RequestUser } from '../model';

/** The user that JwtGuard / JwtRefreshGuard put on the request. */
export const CurrentUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): RequestUser =>
    ctx.switchToHttp().getRequest<RequestExt>().user,
);
