import type { Project } from "../entities/Project";
import type { ProjectRepository } from "../modules/projects/project.repository";
import type { CreateProjectInput } from "../modules/projects/project.schema";

export function makeProject(overrides: Partial<Project> = {}): Project {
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

export class InMemoryProjectRepository implements ProjectRepository {
  constructor(private readonly projects: Project[] = []) {}

  async findPublished(): Promise<Project[]> {
    return this.projects.filter((project) => project.isPublished);
  }

  async findBySlug(slug: string): Promise<Project | null> {
    return this.projects.find((project) => project.slug === slug) ?? null;
  }

  async create(input: CreateProjectInput): Promise<Project> {
    const project = makeProject({ ...input, id: this.projects.length + 1 });
    this.projects.push(project);
    return project;
  }
}