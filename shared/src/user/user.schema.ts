import { z } from 'zod';

/** The signed-in user's own profile, as the api returns it. Never contains the password hash. */
export const userSchema = z.object({
  id: z.string(),
  /** Public link id: the master's page is `/<slug>`. */
  slug: z.string(),
  firstName: z.string(),
  lastName: z.string(),
  telephone: z.string(),
  email: z.string().nullable(),
  photo: z.string().nullable(),
  createdAt: z.coerce.date(),
});

export type User = z.infer<typeof userSchema>;

/** What anyone can see on a master's public page (GET /masters/:slug). No contacts. */
export const publicUserSchema = userSchema.pick({
  slug: true,
  firstName: true,
  lastName: true,
  photo: true,
});

export type PublicUser = z.infer<typeof publicUserSchema>;
