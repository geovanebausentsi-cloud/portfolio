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

  async findAll(): Promise<Project[]> {
    return [...this.projects].sort(
      (a, b) => b.updatedAt.getTime() - a.updatedAt.getTime(),
    );
  }

  async findPublished(): Promise<Project[]> {
    return this.projects.filter((project) => project.isPublished);
  }

  async findById(id: number): Promise<Project | null> {
    return this.projects.find((project) => project.id === id) ?? null;
  }

  async findBySlug(slug: string): Promise<Project | null> {
    return this.projects.find((project) => project.slug === slug) ?? null;
  }

  async create(input: CreateProjectInput): Promise<Project> {
    const project = makeProject({ ...input, id: this.nextId() });
    this.projects.push(project);
    return project;
  }

  async save(project: Project): Promise<Project> {
    const index = this.projects.findIndex((item) => item.id === project.id);

    if (index >= 0) {
      this.projects[index] = project;
    } else {
      this.projects.push(project);
    }

    return project;
  }

  async remove(project: Project): Promise<void> {
    const index = this.projects.findIndex((item) => item.id === project.id);

    if (index >= 0) {
      this.projects.splice(index, 1);
    }
  }

  private nextId(): number {
    const ids = this.projects.map((project) => project.id);
    return Math.max(0, ...ids) + 1;
  }
}