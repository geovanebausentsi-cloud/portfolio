import { MoreThan, type Repository } from "typeorm";
import type { Session } from "../../entities/Session";
import type { User } from "../../entities/User";

export interface UserRecord {
  id: number;
  email: string;
  passwordHash: string;
}

export interface SessionRecord {
  userId: number;
  tokenHash: string;
  expiresAt: Date;
}

export interface UserRepository {
  findByEmail(email: string): Promise<UserRecord | null>;
}

export interface SessionRepository {
  create(session: SessionRecord): Promise<void>;
  findValid(tokenHash: string, now: Date): Promise<SessionRecord | null>;
  deleteByTokenHash(tokenHash: string): Promise<void>;
}

export class TypeOrmUserRepository implements UserRepository {
  constructor(private readonly repository: Repository<User>) {}

  findByEmail(email: string): Promise<UserRecord | null> {
    return this.repository.findOneBy({ email });
  }
}

export class TypeOrmSessionRepository implements SessionRepository {
  constructor(private readonly repository: Repository<Session>) {}

  async create(session: SessionRecord): Promise<void> {
    await this.repository.insert(session);
  }

  findValid(tokenHash: string, now: Date): Promise<SessionRecord | null> {
    return this.repository.findOneBy({
      tokenHash,
      expiresAt: MoreThan(now),
    });
  }

  async deleteByTokenHash(tokenHash: string): Promise<void> {
    await this.repository.delete({ tokenHash });
  }
}