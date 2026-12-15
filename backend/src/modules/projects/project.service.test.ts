import { describe, it, expect } from "@jest/globals";
import type { Project } from "../../entities/Project";
import type { ProjectRepository } from "./project.repository";
import { ProjectService } from "./project.service";

function makeProject(overrides: Partial<Project> = {}): Project {
  return {
    id: 1,
    title: "Projeto de teste",
    slug: "projeto-de-teste",
    description: "Descrição de teste",
    repositoryUrl: null,
    liveUrl: null,
    isPublished: true,
    createdAt: new Date("2026-01-01"),
    updatedAt: new Date("2026-01-01"),
    ...overrides,
  };
}

class InMemoryProjectRepository implements ProjectRepository {
  constructor(private readonly projects: Project[]) {}

  async findPublished(): Promise<Project[]> {
    return this.projects.filter((project) => project.isPublished);
  }
}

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
});