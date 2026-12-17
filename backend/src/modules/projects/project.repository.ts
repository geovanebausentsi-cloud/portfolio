import type { Repository } from "typeorm";
import type { Project } from "../../entities/Project";
import type { CreateProjectInput } from "./project.schema";

export interface ProjectRepository {
  findAll(): Promise<Project[]>;
  findPublished(): Promise<Project[]>;
  findById(id: number): Promise<Project | null>;
  findBySlug(slug: string): Promise<Project | null>;
  create(input: CreateProjectInput): Promise<Project>;
  save(project: Project): Promise<Project>;
  remove(project: Project): Promise<void>;
}

export class TypeOrmProjectRepository implements ProjectRepository {
  constructor(private readonly repository: Repository<Project>) {}

  findAll(): Promise<Project[]> {
    return this.repository.find({ order: { updatedAt: "DESC" } });
  }

  findPublished(): Promise<Project[]> {
    return this.repository.find({
      where: { isPublished: true },
      order: { createdAt: "DESC" },
    });
  }

  findById(id: number): Promise<Project | null> {
    return this.repository.findOneBy({ id });
  }

  findBySlug(slug: string): Promise<Project | null> {
    return this.repository.findOneBy({ slug });
  }

  create(input: CreateProjectInput): Promise<Project> {
    const project = this.repository.create(input);
    return this.repository.save(project);
  }

  save(project: Project): Promise<Project> {
    return this.repository.save(project);
  }

  async remove(project: Project): Promise<void> {
    await this.repository.remove(project);
  }
}