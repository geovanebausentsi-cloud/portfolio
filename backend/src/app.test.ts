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
      makeProject({ id: 1, slug: "portfolio-de-arte", isPublished: true }),
      makeProject({ id: 2, slug: "rascunho", isPublished: false }),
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

describe("GET /api/projects/:slug", () => {
  it("retorna o projeto publicado", async () => {
    const response = await request(app).get("/api/projects/portfolio-de-arte");

    expect(response.status).toBe(200);
    expect(response.body.slug).toBe("portfolio-de-arte");
  });

  it("responde 404 para rascunhos", async () => {
    const response = await request(app).get("/api/projects/rascunho");

    expect(response.status).toBe(404);
  });

  it("responde 404 para slug que não existe", async () => {
    const response = await request(app).get("/api/projects/nao-existe");

    expect(response.status).toBe(404);
  });
});

describe("POST /api/projects", () => {
  it("cadastra um projeto e responde 201", async () => {
    const response = await request(app).post("/api/projects").send({
      title: "Novo projeto",
      slug: "novo-projeto",
      description: "Descrição do novo projeto",
    });

    expect(response.status).toBe(201);
    expect(response.body.slug).toBe("novo-projeto");
    expect(response.body.isPublished).toBe(false);
  });

  it("responde 400 quando os dados são inválidos", async () => {
    const response = await request(app).post("/api/projects").send({
      title: "Oi",
      slug: "Slug Inválido",
    });

    expect(response.status).toBe(400);
    expect(response.body.errors).toHaveProperty("slug");
  });

  it("responde 409 quando o slug já existe", async () => {
    const response = await request(app).post("/api/projects").send({
      title: "Outro portfólio",
      slug: "portfolio-de-arte",
      description: "Tentando repetir o slug",
    });

    expect(response.status).toBe(409);
  });
});

describe("PATCH /api/projects/:id", () => {
  it("edita o projeto e responde 200", async () => {
    const response = await request(app)
      .patch("/api/projects/2")
      .send({ title: "Rascunho editado" });

    expect(response.status).toBe(200);
    expect(response.body.title).toBe("Rascunho editado");
    expect(response.body.slug).toBe("rascunho");
  });

  it("responde 404 quando o projeto não existe", async () => {
    const response = await request(app)
      .patch("/api/projects/999")
      .send({ title: "Não existe" });

    expect(response.status).toBe(404);
  });

  it("responde 400 quando o id é inválido", async () => {
    const response = await request(app)
      .patch("/api/projects/abc")
      .send({ title: "Id inválido" });

    expect(response.status).toBe(400);
  });

  it("responde 409 ao trocar para um slug que já existe", async () => {
    const response = await request(app)
      .patch("/api/projects/2")
      .send({ slug: "portfolio-de-arte" });

    expect(response.status).toBe(409);
  });
});

describe("DELETE /api/projects/:id", () => {
  it("apaga o projeto e responde 204", async () => {
    const created = await request(app).post("/api/projects").send({
      title: "Projeto para apagar",
      slug: "projeto-para-apagar",
      description: "Esse projeto será apagado no teste",
    });

    const response = await request(app).delete(
      `/api/projects/${created.body.id}`,
    );

    expect(response.status).toBe(204);
  });

  it("responde 404 quando o projeto não existe", async () => {
    const response = await request(app).delete("/api/projects/999");

    expect(response.status).toBe(404);
  });

  it("responde 400 quando o id é inválido", async () => {
    const response = await request(app).delete("/api/projects/abc");

    expect(response.status).toBe(400);
  });
});