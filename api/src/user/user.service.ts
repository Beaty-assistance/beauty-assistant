import type { SignUpDto } from '@beauty/shared';
import {
  ConflictException,
  Injectable,
  InternalServerErrorException,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { hashPassword, verifyPassword } from '../common/password';
import { User } from './user.entity';
import { UserUtils } from './user.utils';

const MAX_SLUG_ATTEMPTS = 10;

@Injectable()
export class UserService {
  private readonly dummyHash = hashPassword('dummy-password-for-timing');

  constructor(@InjectRepository(User) private readonly users: Repository<User>) {}

  findById(id: string): Promise<User | null> {
    return this.users.findOneBy({ id });
  }

  findBySlug(slug: string): Promise<User | null> {
    return this.users.findOneBy({ slug: slug.toLowerCase() });
  }

  async createUser(data: SignUpDto): Promise<User> {
    await this.assertContactsAreFree(data);

    const passwordHash = await hashPassword(data.password);

    for (let attempt = 0; attempt < MAX_SLUG_ATTEMPTS; attempt++) {
      const slug = UserUtils.generateSlug();
      if (await this.users.existsBy({ slug })) {
        continue;
      }

      try {
        return await this.users.save(
          this.users.create({
            slug,
            firstName: data.firstName,
            lastName: data.lastName,
            telephone: data.telephone,
            email: data.email ?? null,
            photo: data.photo ?? null,
            passwordHash,
          }),
        );
      } catch (error) {
        if (!UserUtils.isUniqueViolation(error)) {
          throw error;
        }
        // Someone took this telephone/email or slug between the check and the insert.
        await this.assertContactsAreFree(data);
      }
    }

    throw new InternalServerErrorException('Could not generate a unique slug');
  }

  /** Changes the master's public link. 409 when another user already has it. */
  async updateSlug(userId: string, slug: string): Promise<User> {
    const owner = await this.users.findOneBy({ slug });
    if (owner && owner.id !== userId) {
      throw new ConflictException('This link is already taken');
    }

    try {
      await this.users.update({ id: userId }, { slug });
    } catch (error) {
      if (UserUtils.isUniqueViolation(error)) {
        throw new ConflictException('This link is already taken');
      }
      throw error;
    }

    return this.users.findOneByOrFail({ id: userId });
  }

  private async assertContactsAreFree(data: Pick<SignUpDto, 'telephone' | 'email'>): Promise<void> {
    const existing = await this.users.findOne({
      where: [
        { telephone: data.telephone },
        ...(data.email ? [{ email: data.email }] : []),
      ],
    });

    if (existing) {
      throw new ConflictException(
        existing.telephone === data.telephone
          ? 'User with this telephone already exists'
          : 'User with this email already exists',
      );
    }
  }

  /** Returns the user for a valid telephone + password pair, otherwise throws 401. */
  async authenticate(telephone: string, password: string): Promise<User> {
    const user = await this.users
      .createQueryBuilder('user')
      .addSelect('user.passwordHash')
      .where('user.telephone = :telephone', { telephone })
      .getOne();

    // Always run the hash check (against a dummy hash for an unknown phone) and answer with the
    // same message, so neither the timing nor the text reveals which phones are registered.
    const isValid = await verifyPassword(password, user?.passwordHash ?? (await this.dummyHash));
    if (!user || !isValid) {
      throw new UnauthorizedException('Invalid telephone or password');
    }

    return user;
  }
}
