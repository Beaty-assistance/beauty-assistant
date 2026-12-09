import { type ExecutionContext, SetMetadata } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { ConfigService } from '@nestjs/config';
import type { ThrottlerModuleOptions } from '@nestjs/throttler';
import type { Env } from '../../config/env';

const STRICT_RATE_LIMIT = 'strictRateLimit';
const reflector = new Reflector();

/**
 * Applies the stricter `auth` limit (AUTH_THROTTLE_*) to a route on top of the global one.
 * Use on routes that hash passwords or can be used to guess them: sign-up, sign-in.
 */
export const StrictRateLimit = () => SetMetadata(STRICT_RATE_LIMIT, true);

const isStrict = (context: ExecutionContext) =>
  reflector.getAllAndOverride<boolean>(STRICT_RATE_LIMIT, [context.getHandler(), context.getClass()]) ===
  true;

/** Per-IP limits; counters live in memory (fine for a single instance). */
export function rateLimitOptions(config: ConfigService<Env, true>): ThrottlerModuleOptions {
  return {
    errorMessage: 'Too many requests, try again later',
    throttlers: [
      {
        name: 'default',
        ttl: config.get('THROTTLE_TTL_SECONDS', { infer: true }) * 1000,
        limit: config.get('THROTTLE_LIMIT', { infer: true }),
      },
      {
        name: 'auth',
        ttl: config.get('AUTH_THROTTLE_TTL_SECONDS', { infer: true }) * 1000,
        limit: config.get('AUTH_THROTTLE_LIMIT', { infer: true }),
        skipIf: (context) => !isStrict(context),
      },
    ],
  };
}
