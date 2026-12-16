import { describe, it, expect } from "@jest/globals";
import { hashPassword, verifyPassword } from "./password";

describe("password", () => {
  it("não guarda a senha em texto puro", async () => {
    const hash = await hashPassword("Senha!Forte123");

    expect(hash).not.toContain("Senha!Forte123");
    expect(hash.startsWith("argon2id$")).toBe(true);
  });

  it("gera hashes diferentes para a mesma senha", async () => {
    const first = await hashPassword("Senha!Forte123");
    const second = await hashPassword("Senha!Forte123");

    expect(first).not.toBe(second);
  });

  it("aceita a senha correta", async () => {
    const hash = await hashPassword("Senha!Forte123");

    expect(await verifyPassword("Senha!Forte123", hash)).toBe(true);
  });

  it("recusa a senha errada", async () => {
    const hash = await hashPassword("Senha!Forte123");

    expect(await verifyPassword("senha-errada", hash)).toBe(false);
  });

  it("recusa um hash em formato inválido", async () => {
    expect(await verifyPassword("Senha!Forte123", "texto-qualquer")).toBe(
      false,
    );
  });
});