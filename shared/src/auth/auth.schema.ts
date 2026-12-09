import { z } from 'zod';
import {
  emailSchema,
  nameSchema,
  passwordSchema,
  phoneSchema,
  photoUrlSchema,
} from '../common/fields.js';
import { userSchema } from '../user/user.schema.js';

/** POST /auth/sign-up */
export const signUpSchema = z.object({
  firstName: nameSchema,
  lastName: nameSchema,
  telephone: phoneSchema,
  password: passwordSchema,
  email: emailSchema.optional(),
  photo: photoUrlSchema.optional(),
});

/** Shape of the form values on the client (before transforms). */
export type SignUpInput = z.input<typeof signUpSchema>;
/** Shape the api receives after validation (normalized phone, lowercased email). */
export type SignUpDto = z.output<typeof signUpSchema>;

/** POST /auth/sign-in */
export const signInSchema = z.object({
  telephone: phoneSchema,
  // No strength rules on sign-in: only check that something was sent.
  password: z.string().min(1, { message: 'Required' }),
});

export type SignInInput = z.input<typeof signInSchema>;
export type SignInDto = z.output<typeof signInSchema>;

export const authTokenSchema = z.object({
  token: z.string(),
  expirationDate: z.coerce.date(),
});

export type AuthToken = z.infer<typeof authTokenSchema>;

export const authTokensSchema = z.object({
  accessToken: authTokenSchema,
  refreshToken: authTokenSchema,
});

export type AuthTokens = z.infer<typeof authTokensSchema>;

/** Response of sign-up, sign-in and refresh. */
export const authResponseSchema = authTokensSchema.extend({
  user: userSchema,
});

export type AuthResponse = z.infer<typeof authResponseSchema>;
