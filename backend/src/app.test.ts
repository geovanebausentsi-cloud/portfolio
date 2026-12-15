import { describe, it, expect } from "@jest/globals";
import request from "supertest";
import app from "./app";

describe("GET /health", () => {
  it("responde com status ok", async () => {
    const response = await request(app).get("/health");

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ status: "ok" });
  });
});

describe("Cabeçalhos de segurança", () => {
  it("não expõe que o servidor usa Express", async () => {
    const response = await request(app).get("/health");

    expect(response.headers["x-powered-by"]).toBeUndefined();
  });

  it("impede o navegador de adivinhar o tipo do conteúdo", async () => {
    const response = await request(app).get("/health");

    expect(response.headers["x-content-type-options"]).toBe("nosniff");
  });
});