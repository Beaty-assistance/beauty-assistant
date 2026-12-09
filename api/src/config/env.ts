import { z } from 'zod';

/** An empty value (`FOO=`) counts as not set, so the default applies. */
const emptyAsUnset = (v: unknown) => (v === '' ? undefined : v);
/** Positive integer from an env string, with a default. */
const envPositiveInt = (fallback: number) =>
  z.preprocess(emptyAsUnset, z.coerce.number().int().positive().default(fallback));

const envSchema = z.object({
  DATABASE_URL: z.string().min(1),
  // HS256 keys: at least 32 bytes. Generate with `openssl rand -base64 32`.
  JWT_SECRET: z.string().min(32, 'JWT_SECRET must be at least 32 characters'),
  JWT_REFRESH_SECRET: z.string().min(32, 'JWT_REFRESH_SECRET must be at least 32 characters'),

  // Rate limiting (per IP). Optional: the defaults below apply when a variable is not set.
  THROTTLE_TTL_SECONDS: envPositiveInt(60),
  THROTTLE_LIMIT: envPositiveInt(100),
  // Stricter limit for sign-up / sign-in (password hashing is CPU-heavy, and it slows password guessing).
  AUTH_THROTTLE_TTL_SECONDS: envPositiveInt(60),
  AUTH_THROTTLE_LIMIT: envPositiveInt(5),
  // Number of proxies in front of the app (Railway: 1), so the real client IP is used.
  // Defaults to 1 in production, 0 otherwise.
  TRUST_PROXY: z.preprocess(emptyAsUnset, z.coerce.number().int().min(0).optional()),
});

export type Env = z.infer<typeof envSchema>;

/** Stops the app at startup when a required variable is missing or too weak. */
export function validateEnv(config: Record<string, unknown>) {
  const result = envSchema.safeParse(config);
  if (!result.success) {
    const issues = result.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('\n  ');
    throw new Error(`Invalid environment:\n  ${issues}`);
  }
  return { ...config, ...result.data };
}
