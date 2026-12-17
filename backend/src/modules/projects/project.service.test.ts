import { describe, it, expect } from "@jest/globals";
import { ConflictError, NotFoundError } from "../../shared/errors";
import {
  InMemoryProjectRepository,
  makeProject,
} from "../../test-utils/project.fixtures";
import { ProjectService } from "./project.service";

describe("ProjectService", () => {
  it("lista todos os projetos, do mais recente ao mais antigo", async () => {
    const repository = new InMemoryProjectRepository([
      makeProject({
        id: 1,
        slug: "antigo",
        isPublished: true,
        updatedAt: new Date("2026-01-01"),
      }),
      makeProject({
        id: 2,
        slug: "recente",
        isPublished: false,
        updatedAt: new Date("2026-06-01"),
      }),
    ]);
    const service = new ProjectService(repository);

    const projects = await service.listAll();

    expect(projects.map((project) => project.slug)).toEqual([
      "recente",
      "antigo",
    ]);
  });

  it("lista apenas os projetos publicados", async () => {
    const repository = new InMemoryProjectRepository([
      makeProject({ id: 1, slug: "publicado", isPublished: true }),
      makeProject({ id: 2, slug: "rascunho", isPublished: false }),
    ]);
    const service = new ProjectService(repository);

    const projects = await service.listPublished();

    expect(projects).toHaveLength(1);
    expect(projects[0]?.slug).toBe("publicado");
  });

  it("busca um projeto pelo id, mesmo sendo rascunho", async () => {
    const repository = new InMemoryProjectRepository([
      makeProject({ id: 7, slug: "rascunho", isPublished: false }),
    ]);
    const service = new ProjectService(repository);

    const project = await service.getById(7);

    expect(project.slug).toBe("rascunho");
  });

  it("não encontra projeto com id inexistente", async () => {
    const service = new ProjectService(new InMemoryProjectRepository());

    await expect(service.getById(99)).rejects.toThrow(NotFoundError);
  });

  it("busca um projeto publicado pelo slug", async () => {
    const repository = new InMemoryProjectRepository([
      makeProject({ slug: "portfolio-de-arte", isPublished: true }),
    ]);
    const service = new ProjectService(repository);

    const project = await service.getPublishedBySlug("portfolio-de-arte");

    expect(project.slug).toBe("portfolio-de-arte");
  });

  it("não retorna rascunhos na busca pelo slug", async () => {
    const repository = new InMemoryProjectRepository([
      makeProject({ slug: "rascunho", isPublished: false }),
    ]);
    const service = new ProjectService(repository);

    await expect(service.getPublishedBySlug("rascunho")).rejects.toThrow(
      NotFoundError,
    );
  });

  it("cadastra um projeto novo", async () => {
    const service = new ProjectService(new InMemoryProjectRepository());

    const project = await service.create({
      title: "Portfólio de arte",
      slug: "portfolio-de-arte",
      description: "Site de portfólio para uma artista",
      repositoryUrl: null,
      liveUrl: null,
      isPublished: false,
    });

    expect(project.id).toBe(1);
    expect(project.slug).toBe("portfolio-de-arte");
  });

  it("não cadastra projeto com slug repetido", async () => {
    const repository = new InMemoryProjectRepository([
      makeProject({ slug: "portfolio-de-arte" }),
    ]);
    const service = new ProjectService(repository);

    await expect(
      service.create({
        title: "Outro projeto",
        slug: "portfolio-de-arte",
        description: "Tentando usar o mesmo slug",
        repositoryUrl: null,
        liveUrl: null,
        isPublished: false,
      }),
    ).rejects.toThrow(ConflictError);
  });

  it("edita só os campos enviados", async () => {
    const repository = new InMemoryProjectRepository([
      makeProject({
        id: 1,
        title: "Título antigo",
        liveUrl: "https://exemplo.com",
        isPublished: true,
      }),
    ]);
    const service = new ProjectService(repository);

    const project = await service.update(1, { title: "Título novo" });

    expect(project.title).toBe("Título novo");
    expect(project.liveUrl).toBe("https://exemplo.com");
    expect(project.isPublished).toBe(true);
  });

  it("não edita projeto que não existe", async () => {
    const service = new ProjectService(new InMemoryProjectRepository());

    await expect(service.update(99, { title: "Qualquer" })).rejects.toThrow(
      NotFoundError,
    );
  });

  it("não deixa trocar para um slug que já existe", async () => {
    const repository = new InMemoryProjectRepository([
      makeProject({ id: 1, slug: "projeto-um" }),
      makeProject({ id: 2, slug: "projeto-dois" }),
    ]);
    const service = new ProjectService(repository);

    await expect(service.update(2, { slug: "projeto-um" })).rejects.toThrow(
      ConflictError,
    );
  });

  it("apaga um projeto existente", async () => {
    const repository = new InMemoryProjectRepository([makeProject({ id: 1 })]);
    const service = new ProjectService(repository);

    await service.remove(1);

    expect(await repository.findById(1)).toBeNull();
  });

  it("não apaga projeto que não existe", async () => {
    const service = new ProjectService(new InMemoryProjectRepository());

    await expect(service.remove(99)).rejects.toThrow(NotFoundError);
  });
});