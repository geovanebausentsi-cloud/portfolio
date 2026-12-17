import type { Project } from "../../entities/Project";
import { ConflictError, NotFoundError } from "../../shared/errors";
import type { ProjectRepository } from "./project.repository";
import type {
  CreateProjectInput,
  UpdateProjectInput,
} from "./project.schema";

export class ProjectService {
  constructor(private readonly projects: ProjectRepository) {}

  listAll(): Promise<Project[]> {
    return this.projects.findAll();
  }

  listPublished(): Promise<Project[]> {
    return this.projects.findPublished();
  }

  getById(id: number): Promise<Project> {
    return this.findByIdOrFail(id);
  }

  async getPublishedBySlug(slug: string): Promise<Project> {
    const project = await this.projects.findBySlug(slug);

    if (!project || !project.isPublished) {
      throw new NotFoundError("Projeto não encontrado.");
    }

    return project;
  }

  async create(input: CreateProjectInput): Promise<Project> {
    await this.ensureSlugIsAvailable(input.slug);

    return this.projects.create(input);
  }

  async update(id: number, input: UpdateProjectInput): Promise<Project> {
    const project = await this.findByIdOrFail(id);

    if (input.slug && input.slug !== project.slug) {
      await this.ensureSlugIsAvailable(input.slug);
    }

    Object.assign(project, input);

    return this.projects.save(project);
  }

  async remove(id: number): Promise<void> {
    const project = await this.findByIdOrFail(id);

    await this.projects.remove(project);
  }

  private async findByIdOrFail(id: number): Promise<Project> {
    const project = await this.projects.findById(id);

    if (!project) {
      throw new NotFoundError("Projeto não encontrado.");
    }

    return project;
  }

  private async ensureSlugIsAvailable(slug: string): Promise<void> {
    const existing = await this.projects.findBySlug(slug);

    if (existing) {
      throw new ConflictError("Já existe um projeto com esse slug.");
    }
  }
}