import type {
  SessionRecord,
  SessionRepository,
  UserRecord,
  UserRepository,
} from "../modules/auth/auth.repository";

export class InMemoryUserRepository implements UserRepository {
  constructor(private readonly users: UserRecord[] = []) {}

  async findByEmail(email: string): Promise<UserRecord | null> {
    return this.users.find((user) => user.email === email) ?? null;
  }
}

export class InMemorySessionRepository implements SessionRepository {
  readonly sessions: SessionRecord[] = [];

  async create(session: SessionRecord): Promise<void> {
    this.sessions.push(session);
  }

  async findValid(tokenHash: string, now: Date): Promise<SessionRecord | null> {
    return (
      this.sessions.find(
        (session) =>
          session.tokenHash === tokenHash &&
          session.expiresAt.getTime() > now.getTime(),
      ) ?? null
    );
  }

  async deleteByTokenHash(tokenHash: string): Promise<void> {
    const index = this.sessions.findIndex(
      (session) => session.tokenHash === tokenHash,
    );

    if (index >= 0) {
      this.sessions.splice(index, 1);
    }
  }
}