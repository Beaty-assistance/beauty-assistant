import { z } from 'zod';

const envSchema = z.object({
  DATABASE_URL: z.string().min(1),
  // HS256 keys: at least 32 bytes. Generate with `openssl rand -base64 32`.
  JWT_SECRET: z.string().min(32, 'JWT_SECRET must be at least 32 characters'),
  JWT_REFRESH_SECRET: z.string().min(32, 'JWT_REFRESH_SECRET must be at least 32 characters'),
});

/** Stops the app at startup when a required variable is missing or too weak. */
export function validateEnv(config: Record<string, unknown>) {
  const result = envSchema.safeParse(config);
  if (!result.success) {
    const issues = result.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('\n  ');
    throw new Error(`Invalid environment:\n  ${issues}`);
  }
  return { ...config, ...result.data };
}
