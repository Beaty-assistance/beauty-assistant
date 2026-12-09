import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { randomUUID } from 'node:crypto';
import type { RequestMeta } from '../../common/request-meta';
import { User } from '../../user/user.entity';
import {
  ACCESS_TOKEN_TTL_MS,
  AccessTokenPayload,
  AuthSessionTokenDto,
  AuthSessionTokens,
  JwtPayload,
  REFRESH_TOKEN_TTL_MS,
} from '../dto';
import { SessionRepository } from './session.repository';

@Injectable()
export class SessionService {
  private readonly logger = new Logger(SessionService.name);

  constructor(
    private readonly config: ConfigService,
    private readonly jwt: JwtService,
    private readonly sessionRepository: SessionRepository,
  ) {}

  /**
   * Signs a new token pair and stores the session.
   * Pass `sKey` to refresh an existing session: its sId is rotated, so the old refresh token stops working.
   */
  async createAuthSession(
    user: User,
    meta: RequestMeta,
    sKey?: string,
  ): Promise<AuthSessionTokens> {
    const sId = randomUUID();
    const sKeyNow = sKey ?? randomUUID();

    const tokens = await this.createAuthSessionTokens(user, sKeyNow, sId);

    await this.sessionRepository.upsertSession({
      userId: user.id,
      sessionKey: sKeyNow,
      sessionId: sId,
      expiresAt: tokens.refreshToken.expirationDate,
      meta,
    });

    if (!sKey) {
      void this.sessionRepository.deleteExpired(user.id).catch((error: unknown) => {
        this.logger.warn(`Failed to clean up expired sessions of ${user.id}`, error);
      });
    }

    this.logger.log(`${sKey ? 'Refreshed' : 'Created'} auth session`, { userId: user.id, sKey: sKeyNow, sId });

    return tokens;
  }

  isAuthSessionExist(sId: string, sKey: string, userId: string): Promise<boolean> {
    return this.sessionRepository.isSessionActive(userId, sKey, sId);
  }

  async logOutSingle(userId: string, sKey: string): Promise<void> {
    await this.sessionRepository.deleteSession(userId, sKey);
    this.logger.log(`User ${userId} logged out from session ${sKey}`);
  }

  async logOutAll(userId: string, sKey: string): Promise<void> {
    await this.sessionRepository.deleteAllExcept(userId, sKey);
    this.logger.log(`User ${userId} logged out from all sessions except ${sKey}`);
  }

  private async createAuthSessionTokens(
    user: User,
    sKey: string,
    sId: string,
  ): Promise<AuthSessionTokens> {
    const payload: AccessTokenPayload = { sub: user.id, sId, sKey };
    const refreshPayload: JwtPayload = { sub: user.id, sId, sKey };

    const [accessToken, refreshToken] = await Promise.all([
      this.signToken(payload, this.config.getOrThrow<string>('JWT_SECRET'), ACCESS_TOKEN_TTL_MS),
      this.signToken(
        refreshPayload,
        this.config.getOrThrow<string>('JWT_REFRESH_SECRET'),
        REFRESH_TOKEN_TTL_MS,
      ),
    ]);

    return { accessToken, refreshToken };
  }

  private async signToken(
    payload: JwtPayload,
    secret: string,
    ttlMs: number,
  ): Promise<AuthSessionTokenDto> {
    const token = await this.jwt.signAsync(payload, {
      secret,
      expiresIn: Math.floor(ttlMs / 1000),
    });

    return { token, expirationDate: new Date(Date.now() + ttlMs) };
  }
}
