import { randomBytes } from "node:crypto";
import { UnauthorizedError } from "../../shared/errors";
import { hashPassword, verifyPassword } from "../../shared/password";
import { generateToken, hashToken } from "../../shared/token";
import type { SessionRepository, UserRepository } from "./auth.repository";

const SESSION_DURATION_MS = 8 * 60 * 60 * 1000;

let dummyHash: Promise<string> | undefined;

function getDummyHash(): Promise<string> {
  dummyHash ??= hashPassword(randomBytes(16).toString("hex"));
  return dummyHash;
}

export interface LoginResult {
  token: string;
  expiresAt: Date;
}

export class AuthService {
  constructor(
    private readonly users: UserRepository,
    private readonly sessions: SessionRepository,
    private readonly now: () => Date = () => new Date(),
  ) {}

  async login(email: string, password: string): Promise<LoginResult> {
    const user = await this.users.findByEmail(email.trim().toLowerCase());
    const passwordHash = user?.passwordHash ?? (await getDummyHash());
    const isValid = await verifyPassword(password, passwordHash);

    if (!user || !isValid) {
      throw new UnauthorizedError("E-mail ou senha inválidos.");
    }

    const token = generateToken();
    const expiresAt = new Date(this.now().getTime() + SESSION_DURATION_MS);

    await this.sessions.create({
      userId: user.id,
      tokenHash: hashToken(token),
      expiresAt,
    });

    return { token, expiresAt };
  }

  async authenticate(token: string): Promise<number> {
    const session = await this.sessions.findValid(hashToken(token), this.now());

    if (!session) {
      throw new UnauthorizedError("Sessão inválida ou expirada.");
    }

    return session.userId;
  }

  async logout(token: string): Promise<void> {
    await this.sessions.deleteByTokenHash(hashToken(token));
  }
}