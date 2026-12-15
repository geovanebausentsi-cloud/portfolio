import { describe, it, expect } from "@jest/globals";
import request from "supertest";
import { createApp } from "./app";
import type { Project } from "./entities/Project";
import { ProjectService } from "./modules/projects/project.service";

const publishedProject: Project = {
  id: 1,
  title: "Portfólio de arte",
  slug: "portfolio-de-arte",
  description: "Site de portfólio para uma artista",
  repositoryUrl: null,
  liveUrl: null,
  isPublished: true,
  createdAt: new Date("2026-01-01"),
  updatedAt: new Date("2026-01-01"),
};

const app = createApp({
  projectService: new ProjectService({
    findPublished: async () => [publishedProject],
  }),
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