import { beforeAll, describe, expect, it } from "@jest/globals";
import type { Express } from "express";
import request from "supertest";
import { createApp } from "./app";
import { AuthService } from "./modules/auth/auth.service";
import { ProjectService } from "./modules/projects/project.service";
import { hashPassword } from "./shared/password";
import {
  InMemorySessionRepository,
  InMemoryUserRepository,
} from "./test-utils/auth.fixtures";
import {
  InMemoryProjectRepository,
  makeProject,
} from "./test-utils/project.fixtures";

const EMAIL = "admin@exemplo.com";
const PASSWORD = "Senha!Forte123";
const FRONTEND_ORIGIN = "http://localhost:3000";

let passwordHash: string;
let app: Express;
let token: string;

function buildApp(loginAttemptsLimit: number): Express {
  return createApp({
    projectService: new ProjectService(
      new InMemoryProjectRepository([
        makeProject({ id: 1, slug: "portfolio-de-arte", isPublished: true }),
        makeProject({ id: 2, slug: "rascunho", isPublished: false }),
      ]),
    ),
    authService: new AuthService(
      new InMemoryUserRepository([{ id: 1, email: EMAIL, passwordHash }]),
      new InMemorySessionRepository(),
    ),
    corsOrigins: [FRONTEND_ORIGIN],
    loginAttemptsLimit,
  });
}

beforeAll(async () => {
  passwordHash = await hashPassword(PASSWORD);
  app = buildApp(100);

  const response = await request(app)
    .post("/api/auth/login")
    .send({ email: EMAIL, password: PASSWORD });

  token = response.body.token;
});

function auth() {
  return { Authorization: `Bearer ${token}` };
}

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

describe("CORS", () => {
  it("libera a origem do front-end", async () => {
    const response = await request(app)
      .get("/api/projects")
      .set("Origin", FRONTEND_ORIGIN);

    expect(response.headers["access-control-allow-origin"]).toBe(
      FRONTEND_ORIGIN,
    );
  });

  it("não libera outras origens", async () => {
    const response = await request(app)
      .get("/api/projects")
      .set("Origin", "https://site-malicioso.com");

    expect(response.headers["access-control-allow-origin"]).toBeUndefined();
  });

  it("responde ao preflight de PATCH com o token", async () => {
    const response = await request(app)
      .options("/api/projects/1")
      .set("Origin", FRONTEND_ORIGIN)
      .set("Access-Control-Request-Method", "PATCH")
      .set("Access-Control-Request-Headers", "authorization,content-type");

    expect(response.status).toBe(204);
    expect(response.headers["access-control-allow-methods"]).toContain("PATCH");
    expect(response.headers["access-control-allow-headers"]).toContain(
      "Authorization",
    );
  });
});

describe("POST /api/auth/login", () => {
  it("responde 200 com o token quando os dados estão certos", async () => {
    const response = await request(app)
      .post("/api/auth/login")
      .send({ email: EMAIL, password: PASSWORD });

    expect(response.status).toBe(200);
    expect(typeof response.body.token).toBe("string");
    expect(response.body.expiresAt).toBeDefined();
  });

  it("responde 401 com mensagem genérica quando a senha está errada", async () => {
    const response = await request(app)
      .post("/api/auth/login")
      .send({ email: EMAIL, password: "senha-errada" });

    expect(response.status).toBe(401);
    expect(response.body.message).toBe("E-mail ou senha inválidos.");
  });

  it("responde 400 quando faltam dados", async () => {
    const response = await request(app).post("/api/auth/login").send({});

    expect(response.status).toBe(400);
  });

  it("bloqueia com 429 depois de muitas tentativas erradas", async () => {
    const limitedApp = buildApp(2);
    const wrongLogin = () =>
      request(limitedApp)
        .post("/api/auth/login")
        .send({ email: EMAIL, password: "senha-errada" });

    await wrongLogin();
    await wrongLogin();
    const response = await wrongLogin();

    expect(response.status).toBe(429);
  });
});

describe("POST /api/auth/logout", () => {
  it("encerra a sessão e o token para de funcionar", async () => {
    const login = await request(app)
      .post("/api/auth/login")
      .send({ email: EMAIL, password: PASSWORD });
    const sessionToken = login.body.token;

    const logout = await request(app)
      .post("/api/auth/logout")
      .set("Authorization", `Bearer ${sessionToken}`);
    const afterLogout = await request(app)
      .post("/api/projects")
      .set("Authorization", `Bearer ${sessionToken}`)
      .send({
        title: "Depois do logout",
        slug: "depois-do-logout",
        description: "Não deveria ser criado",
      });

    expect(logout.status).toBe(204);
    expect(afterLogout.status).toBe(401);
  });
});

describe("GET /api/projects", () => {
  it("lista os projetos publicados sem precisar de login", async () => {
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

describe("GET /api/admin/projects", () => {
  it("responde 401 sem token", async () => {
    const response = await request(app).get("/api/admin/projects");

    expect(response.status).toBe(401);
  });

  it("lista todos os projetos, inclusive rascunhos", async () => {
    const response = await request(app).get("/api/admin/projects").set(auth());
    const slugs = response.body.map((project: { slug: string }) => project.slug);

    expect(response.status).toBe(200);
    expect(slugs).toContain("portfolio-de-arte");
    expect(slugs).toContain("rascunho");
  });
});

describe("GET /api/admin/projects/:id", () => {
  it("retorna um rascunho pelo id", async () => {
    const response = await request(app)
      .get("/api/admin/projects/2")
      .set(auth());

    expect(response.status).toBe(200);
    expect(response.body.slug).toBe("rascunho");
  });

  it("responde 404 quando o projeto não existe", async () => {
    const response = await request(app)
      .get("/api/admin/projects/999")
      .set(auth());

    expect(response.status).toBe(404);
  });
});

describe("POST /api/projects", () => {
  it("responde 401 sem token", async () => {
    const response = await request(app).post("/api/projects").send({
      title: "Sem login",
      slug: "sem-login",
      description: "Tentando cadastrar sem login",
    });

    expect(response.status).toBe(401);
  });

  it("responde 401 com token inválido", async () => {
    const response = await request(app)
      .post("/api/projects")
      .set("Authorization", "Bearer token-falso")
      .send({
        title: "Token falso",
        slug: "token-falso",
        description: "Tentando com token falso",
      });

    expect(response.status).toBe(401);
  });

  it("cadastra um projeto e responde 201", async () => {
    const response = await request(app)
      .post("/api/projects")
      .set(auth())
      .send({
        title: "Novo projeto",
        slug: "novo-projeto",
        description: "Descrição do novo projeto",
      });

    expect(response.status).toBe(201);
    expect(response.body.slug).toBe("novo-projeto");
    expect(response.body.isPublished).toBe(false);
  });

  it("responde 400 quando os dados são inválidos", async () => {
    const response = await request(app)
      .post("/api/projects")
      .set(auth())
      .send({ title: "Oi", slug: "Slug Inválido" });

    expect(response.status).toBe(400);
    expect(response.body.errors).toHaveProperty("slug");
  });

  it("responde 409 quando o slug já existe", async () => {
    const response = await request(app)
      .post("/api/projects")
      .set(auth())
      .send({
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
      .set(auth())
      .send({ title: "Rascunho editado" });

    expect(response.status).toBe(200);
    expect(response.body.title).toBe("Rascunho editado");
    expect(response.body.slug).toBe("rascunho");
  });

  it("responde 404 quando o projeto não existe", async () => {
    const response = await request(app)
      .patch("/api/projects/999")
      .set(auth())
      .send({ title: "Não existe" });

    expect(response.status).toBe(404);
  });

  it("responde 400 quando o id é inválido", async () => {
    const response = await request(app)
      .patch("/api/projects/abc")
      .set(auth())
      .send({ title: "Id inválido" });

    expect(response.status).toBe(400);
  });

  it("responde 409 ao trocar para um slug que já existe", async () => {
    const response = await request(app)
      .patch("/api/projects/2")
      .set(auth())
      .send({ slug: "portfolio-de-arte" });

    expect(response.status).toBe(409);
  });
});

describe("DELETE /api/projects/:id", () => {
  it("apaga o projeto e responde 204", async () => {
    const created = await request(app)
      .post("/api/projects")
      .set(auth())
      .send({
        title: "Projeto para apagar",
        slug: "projeto-para-apagar",
        description: "Esse projeto será apagado no teste",
      });

    const response = await request(app)
      .delete(`/api/projects/${created.body.id}`)
      .set(auth());

    expect(response.status).toBe(204);
  });

  it("responde 404 quando o projeto não existe", async () => {
    const response = await request(app)
      .delete("/api/projects/999")
      .set(auth());

    expect(response.status).toBe(404);
  });

  it("responde 400 quando o id é inválido", async () => {
    const response = await request(app)
      .delete("/api/projects/abc")
      .set(auth());

    expect(response.status).toBe(400);
  });
});