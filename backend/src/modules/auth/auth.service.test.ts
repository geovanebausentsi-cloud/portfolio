import { beforeAll, describe, expect, it } from "@jest/globals";
import { UnauthorizedError } from "../../shared/errors";
import { hashPassword } from "../../shared/password";
import { hashToken } from "../../shared/token";
import {
  InMemorySessionRepository,
  InMemoryUserRepository,
} from "../../test-utils/auth.fixtures";
import { AuthService } from "./auth.service";

const EMAIL = "admin@exemplo.com";
const PASSWORD = "Senha!Forte123";
const EIGHT_HOURS = 8 * 60 * 60 * 1000;

let passwordHash: string;

beforeAll(async () => {
  passwordHash = await hashPassword(PASSWORD);
});

function setup() {
  let currentTime = new Date("2026-01-01T12:00:00Z");
  const sessions = new InMemorySessionRepository();
  const service = new AuthService(
    new InMemoryUserRepository([{ id: 1, email: EMAIL, passwordHash }]),
    sessions,
    () => currentTime,
  );

  function advanceTime(ms: number) {
    currentTime = new Date(currentTime.getTime() + ms);
  }

  return { service, sessions, advanceTime };
}

describe("AuthService", () => {
  it("faz login e guarda só o hash do token", async () => {
    const { service, sessions } = setup();

    const result = await service.login(EMAIL, PASSWORD);

    expect(result.expiresAt.toISOString()).toBe("2026-01-01T20:00:00.000Z");
    expect(sessions.sessions).toHaveLength(1);
    expect(sessions.sessions[0]?.tokenHash).toBe(hashToken(result.token));
    expect(sessions.sessions[0]?.tokenHash).not.toBe(result.token);
  });

  it("aceita o e-mail com maiúsculas e espaços", async () => {
    const { service } = setup();

    const result = await service.login("  ADMIN@exemplo.com ", PASSWORD);

    expect(result.token).toBeDefined();
  });

  it("recusa senha errada", async () => {
    const { service } = setup();

    await expect(service.login(EMAIL, "senha-errada")).rejects.toThrow(
      UnauthorizedError,
    );
  });

  it("recusa e-mail que não existe", async () => {
    const { service } = setup();

    await expect(
      service.login("ninguem@exemplo.com", PASSWORD),
    ).rejects.toThrow(UnauthorizedError);
  });

  it("autentica um token válido", async () => {
    const { service } = setup();
    const { token } = await service.login(EMAIL, PASSWORD);

    expect(await service.authenticate(token)).toBe(1);
  });

  it("recusa token depois que a sessão expira", async () => {
    const { service, advanceTime } = setup();
    const { token } = await service.login(EMAIL, PASSWORD);

    advanceTime(EIGHT_HOURS + 1);

    await expect(service.authenticate(token)).rejects.toThrow(
      UnauthorizedError,
    );
  });

  it("recusa token depois do logout", async () => {
    const { service } = setup();
    const { token } = await service.login(EMAIL, PASSWORD);

    await service.logout(token);

    await expect(service.authenticate(token)).rejects.toThrow(
      UnauthorizedError,
    );
  });
});