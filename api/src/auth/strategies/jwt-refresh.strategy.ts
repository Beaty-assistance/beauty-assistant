import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import type { Request } from 'express';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { UserService } from '../../user/user.service';
import { AuthCookies } from '../cookies';
import { JwtPayload } from '../dto';
import { RequestUser } from '../model';
import { SessionService } from '../session/session.service';

export const REFRESH_TOKEN_HEADER = 'refresh-token';

@Injectable()
export class JwtRefreshStrategy extends PassportStrategy(Strategy, 'jwt-refresh') {
  constructor(
    config: ConfigService,
    private readonly sessionService: SessionService,
    private readonly userService: UserService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromExtractors([
        JwtRefreshStrategy.extractJWTFromCookie,
        JwtRefreshStrategy.extractJWTFromHeader,
      ]),
      ignoreExpiration: false,
      // Separate secret: a refresh token can never pass as an access token and vice versa.
      secretOrKey: config.getOrThrow<string>('JWT_REFRESH_SECRET'),
    });
  }

  private static extractJWTFromCookie(this: void, req: Request): string | null {
    const token: unknown = req.cookies?.[AuthCookies.refreshToken.name];
    return typeof token === 'string' && token ? token : null;
  }

  private static extractJWTFromHeader(this: void, req: Request): string | null {
    const token = req.headers[REFRESH_TOKEN_HEADER];
    return typeof token === 'string' && token ? token : null;
  }

  async validate(payload: JwtPayload): Promise<RequestUser> {
    const { sub: userId, sId, sKey } = payload;

    const isRefreshTokenValid = await this.sessionService.isAuthSessionExist(sId, sKey, userId);
    if (!isRefreshTokenValid) {
      throw new UnauthorizedException('Refresh token is not valid');
    }

    const user = await this.userService.findById(userId);
    if (!user) {
      throw new UnauthorizedException('User of this session does not exist');
    }

    return Object.assign(user, { sId, sKey });
  }
}
