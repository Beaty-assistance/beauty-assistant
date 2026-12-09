import { z } from 'zod';

export const SLUG_MIN_LENGTH = 3;
export const SLUG_MAX_LENGTH = 40;
export const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/**
 * Slugs that would clash with web routes or look official.
 * The master's page lives at `/<slug>`, so every top-level route of the web app belongs here.
 */
export const RESERVED_SLUGS: readonly string[] = [
  'admin',
  'api',
  'app',
  'auth',
  'booking',
  'dashboard',
  'help',
  'login',
  'logout',
  'masters',
  'me',
  'profile',
  'register',
  'settings',
  'sign-in',
  'sign-up',
  'support',
  'user',
  'users',
];

/** Public link id of a master: lowercase latin letters, digits and single dashes. */
export const slugSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(SLUG_MIN_LENGTH, { message: `Must be at least ${SLUG_MIN_LENGTH} characters` })
  .max(SLUG_MAX_LENGTH, { message: `Must be at most ${SLUG_MAX_LENGTH} characters` })
  .regex(SLUG_REGEX, {
    message: 'Only latin letters, digits and single dashes, not at the start or end',
  })
  .refine((value) => !RESERVED_SLUGS.includes(value), { message: 'This link is reserved' });

/** PATCH /user/me/slug */
export const updateSlugSchema = z.object({ slug: slugSchema });

export type UpdateSlugInput = z.input<typeof updateSlugSchema>;
export type UpdateSlugDto = z.output<typeof updateSlugSchema>;
