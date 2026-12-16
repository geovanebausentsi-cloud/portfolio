import type { Project } from "../../entities/Project";
import { ConflictError, NotFoundError } from "../../shared/errors";
import type { ProjectRepository } from "./project.repository";
import type { CreateProjectInput } from "./project.schema";

export class ProjectService {
  constructor(private readonly projects: ProjectRepository) {}

  listPublished(): Promise<Project[]> {
    return this.projects.findPublished();
  }

  async getPublishedBySlug(slug: string): Promise<Project> {
    const project = await this.projects.findBySlug(slug);

    if (!project || !project.isPublished) {
      throw new NotFoundError("Projeto não encontrado.");
    }

    return project;
  }

  async create(input: CreateProjectInput): Promise<Project> {
    const existing = await this.projects.findBySlug(input.slug);

    if (existing) {
      throw new ConflictError("Já existe um projeto com esse slug.");
    }

    return this.projects.create(input);
  }
}