import { describe, it, expect } from "@jest/globals";
import request from "supertest";
import { createApp } from "./app";
import { ProjectService } from "./modules/projects/project.service";
import {
  InMemoryProjectRepository,
  makeProject,
} from "./test-utils/project.fixtures";

const app = createApp({
  projectService: new ProjectService(
    new InMemoryProjectRepository([
      makeProject({ slug: "portfolio-de-arte", isPublished: true }),
    ]),
  ),
});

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

describe("GET /api/projects", () => {
  it("lista os projetos publicados", async () => {
    const response = await request(app).get("/api/projects");

    expect(response.status).toBe(200);
    expect(response.body).toHaveLength(1);
    expect(response.body[0].slug).toBe("portfolio-de-arte");
  });
});