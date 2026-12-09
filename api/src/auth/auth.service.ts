import type { AuthResponse, SignInDto, SignUpDto } from '@beauty/shared';
import { Injectable } from '@nestjs/common';
import type { RequestMeta } from '../common/request-meta';
import { toUserDto } from '../user/dto/user.dto';
import { User } from '../user/user.entity';
import { UserService } from '../user/user.service';
import { RequestUser } from './model';
import { SessionService } from './session/session.service';

@Injectable()
export class AuthService {
  constructor(
    private readonly sessionService: SessionService,
    private readonly userService: UserService,
  ) {}

  async registerUser(data: SignUpDto, meta: RequestMeta): Promise<AuthResponse> {
    const user = await this.userService.createUser(data);
    return this.signIn(user, meta);
  }

  async login(body: SignInDto, meta: RequestMeta): Promise<AuthResponse> {
    const user = await this.userService.authenticate(body.telephone, body.password);
    return this.signIn(user, meta);
  }

  async refresh(user: RequestUser, meta: RequestMeta): Promise<AuthResponse> {
    const tokens = await this.sessionService.createAuthSession(user, meta, user.sKey);
    return { ...tokens, user: toUserDto(user) };
  }

  logout(user: RequestUser): Promise<void> {
    return this.sessionService.logOutSingle(user.id, user.sKey);
  }

  logoutAll(user: RequestUser): Promise<void> {
    return this.sessionService.logOutAll(user.id, user.sKey);
  }

  private async signIn(user: User, meta: RequestMeta): Promise<AuthResponse> {
    const tokens = await this.sessionService.createAuthSession(user, meta);
    return { ...tokens, user: toUserDto(user) };
  }
}
