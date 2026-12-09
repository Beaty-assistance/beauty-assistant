import { randomBytes } from 'node:crypto';
import { QueryFailedError } from 'typeorm';

// Lowercase latin + digits without look-alikes (0/o, 1/l), so a link is easy to read and dictate.
const SLUG_ALPHABET = 'abcdefghijkmnpqrstuvwxyz23456789';
const SLUG_LENGTH = 8;

export class UserUtils {
  /**
   * Random public link id for a new user, e.g. `k7m2qx9p`. Doesn't depend on the name.
   * 32^8 ≈ 10^12 combinations, so a clash is rare; the caller still checks uniqueness.
   */
  static generateSlug(): string {
    const bytes = randomBytes(SLUG_LENGTH);
    // 256 is a multiple of 32, so `byte % 32` has no bias.
    return Array.from(bytes, (byte) => SLUG_ALPHABET[byte % SLUG_ALPHABET.length]).join('');
  }

  /** Postgres unique_violation, e.g. two requests taking the same slug at once. */
  static isUniqueViolation(error: unknown): boolean {
    return (
      error instanceof QueryFailedError &&
      (error.driverError as { code?: string } | undefined)?.code === '23505'
    );
  }
}
