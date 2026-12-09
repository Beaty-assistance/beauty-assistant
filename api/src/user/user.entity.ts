import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  /** Public link id: the master's booking page is `/<slug>`. Random and unique at sign-up, can be changed later. */
  @Column({ unique: true, length: 40 })
  slug: string;

  @Column({ length: 64 })
  firstName: string;

  @Column({ length: 64 })
  lastName: string;

  /** E.164, normalized by the shared phone schema. */
  @Column({ unique: true, length: 16 })
  telephone: string;

  /** Optional, but unique when set (Postgres allows many NULLs in a unique column). */
  @Column({ type: 'varchar', unique: true, nullable: true })
  email: string | null;

  @Column({ type: 'varchar', nullable: true })
  photo: string | null;

  /** Never selected by default: load it explicitly with `addSelect`. */
  @Column({ select: false })
  passwordHash: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
