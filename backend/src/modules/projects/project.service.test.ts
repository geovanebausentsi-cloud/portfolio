import { describe, it, expect } from "@jest/globals";
import { ConflictError } from "../../shared/errors";
import {
  InMemoryProjectRepository,
  makeProject,
} from "../../test-utils/project.fixtures";
import { ProjectService } from "./project.service";

describe("ProjectService", () => {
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
});