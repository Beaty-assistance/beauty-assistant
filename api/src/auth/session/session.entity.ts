import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { User } from '../../user/user.entity';

/**
 * One row per signed-in device. Replaces the Redis `auth-session:<userId>:<sKey>:<sId>` keys
 * from opduel: a token is valid only while its (userId, sKey, sId) row exists and hasn't expired.
 */
@Entity('user_sessions')
export class UserSession {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Index()
  @Column('uuid')
  userId: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  user: User;

  /** Stable per session, survives refresh. */
  @Column({ unique: true })
  sessionKey: string;

  /** Rotated on every refresh. */
  @Column()
  sessionId: string;

  @Column({ type: 'varchar', nullable: true })
  ip: string | null;

  @Column({ type: 'varchar', nullable: true })
  userAgent: string | null;

  @Column({ type: 'timestamptz' })
  expiresAt: Date;

  @Column({ type: 'timestamptz' })
  lastActivity: Date;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;
}
