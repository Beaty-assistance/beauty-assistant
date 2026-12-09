import type { PublicUser as PublicUserDto, User as UserDto } from '@beauty/shared';
import { User } from '../user.entity';

export type { PublicUserDto, UserDto };

/** Maps the entity to the user's own profile from `@beauty/shared`, dropping private columns. */
export function toUserDto(user: User): UserDto {
  return {
    id: user.id,
    slug: user.slug,
    firstName: user.firstName,
    lastName: user.lastName,
    telephone: user.telephone,
    email: user.email,
    photo: user.photo,
    createdAt: user.createdAt,
  };
}

/** What a client sees on the master's public page. */
export function toPublicUserDto(user: User): PublicUserDto {
  return {
    slug: user.slug,
    firstName: user.firstName,
    lastName: user.lastName,
    photo: user.photo,
  };
}
