import type { Project } from "../../entities/Project";
import { ConflictError } from "../../shared/errors";
import type { ProjectRepository } from "./project.repository";
import type { CreateProjectInput } from "./project.schema";

export class ProjectService {
  constructor(private readonly projects: ProjectRepository) {}

  listPublished(): Promise<Project[]> {
    return this.projects.findPublished();
  }

  async create(input: CreateProjectInput): Promise<Project> {
    const existing = await this.projects.findBySlug(input.slug);

    if (existing) {
      throw new ConflictError("Já existe um projeto com esse slug.");
    }

    return this.projects.create(input);
  }
}