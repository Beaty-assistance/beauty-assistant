import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { LessThan, MoreThan, Not, Repository } from 'typeorm';
import type { RequestMeta } from '../../common/request-meta';
import { UserSession } from './session.entity';

@Injectable()
export class SessionRepository {
  constructor(
    @InjectRepository(UserSession) private readonly sessions: Repository<UserSession>,
  ) {}

  /** Creates the session, or rotates sessionId of an existing one (refresh). */
  async upsertSession(data: {
    userId: string;
    sessionKey: string;
    sessionId: string;
    expiresAt: Date;
    meta: RequestMeta;
  }): Promise<void> {
    await this.sessions.upsert(
      {
        userId: data.userId,
        sessionKey: data.sessionKey,
        sessionId: data.sessionId,
        expiresAt: data.expiresAt,
        lastActivity: new Date(),
        ip: data.meta.ip,
        userAgent: data.meta.userAgent,
      },
      ['sessionKey'],
    );
  }

  isSessionActive(userId: string, sessionKey: string, sessionId: string): Promise<boolean> {
    return this.sessions.exists({
      where: { userId, sessionKey, sessionId, expiresAt: MoreThan(new Date()) },
    });
  }

  async deleteSession(userId: string, sessionKey: string): Promise<void> {
    await this.sessions.delete({ userId, sessionKey });
  }

  async deleteAllExcept(userId: string, sessionKey: string): Promise<void> {
    await this.sessions.delete({ userId, sessionKey: Not(sessionKey) });
  }

  async deleteExpired(userId: string): Promise<void> {
    await this.sessions.delete({ userId, expiresAt: LessThan(new Date()) });
  }
}
