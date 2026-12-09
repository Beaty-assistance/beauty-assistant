import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import type { Request } from 'express';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { UserService } from '../../user/user.service';
import { AuthCookies } from '../cookies';
import { AccessTokenPayload } from '../dto';
import { RequestUser } from '../model';
import { SessionService } from '../session/session.service';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy, 'jwt') {
  constructor(
    config: ConfigService,
    private readonly sessionService: SessionService,
    private readonly userService: UserService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromExtractors([
        JwtStrategy.extractJWTFromCookie,
        ExtractJwt.fromAuthHeaderAsBearerToken(),
      ]),
      ignoreExpiration: false,
      secretOrKey: config.getOrThrow<string>('JWT_SECRET'),
    });
  }

  private static extractJWTFromCookie(this: void, req: Request): string | null {
    const token: unknown = req.cookies?.[AuthCookies.accessToken.name];
    return typeof token === 'string' && token ? token : null;
  }

  async validate(payload: AccessTokenPayload): Promise<RequestUser> {
    const { sub: userId, sId, sKey } = payload;

    const isAccessTokenValid = await this.sessionService.isAuthSessionExist(sId, sKey, userId);
    if (!isAccessTokenValid) {
      throw new UnauthorizedException('Access token is not valid');
    }

    const user = await this.userService.findById(userId);
    if (!user) {
      throw new UnauthorizedException('User of this session does not exist');
    }

    return Object.assign(user, { sId, sKey });
  }
}
