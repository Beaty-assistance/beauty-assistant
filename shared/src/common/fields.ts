import { z } from 'zod';

/**
 * Phone in E.164 format: `+380501234567`.
 * Spaces, dashes and parentheses are stripped before the check,
 * so `+38 (050) 123-45-67` is accepted and stored as `+380501234567`.
 */
export const PHONE_REGEX = /^\+[1-9]\d{7,14}$/;

export const phoneSchema = z
  .string()
  .trim()
  .transform((value) => value.replace(/[\s()-]/g, ''))
  .pipe(
    z.string().regex(PHONE_REGEX, {
      message: 'Phone must be in international format, e.g. +380501234567',
    }),
  );

export const nameSchema = z
  .string()
  .trim()
  .min(1, { message: 'Required' })
  .max(64, { message: 'Must be at most 64 characters' });

export const emailSchema = z.string().trim().toLowerCase().pipe(z.email());

/**
 * 8–72 chars (72 is the safe upper bound for most hashers),
 * at least one lowercase letter, one uppercase letter and one digit.
 */
export const passwordSchema = z
  .string()
  .min(8, { message: 'Password must be at least 8 characters' })
  .max(72, { message: 'Password must be at most 72 characters' })
  .regex(/[a-z]/, { message: 'Password must contain a lowercase letter' })
  .regex(/[A-Z]/, { message: 'Password must contain an uppercase letter' })
  .regex(/\d/, { message: 'Password must contain a digit' })
  .refine((value) => !/\s/.test(value), {
    message: 'Password must not contain spaces',
  });

/** Link to an already uploaded photo. */
export const photoUrlSchema = z.url();
