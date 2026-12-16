import type { Repository } from "typeorm";
import type { Project } from "../../entities/Project";
import type { CreateProjectInput } from "./project.schema";

export interface ProjectRepository {
  findPublished(): Promise<Project[]>;
  findBySlug(slug: string): Promise<Project | null>;
  create(input: CreateProjectInput): Promise<Project>;
}

export class TypeOrmProjectRepository implements ProjectRepository {
  constructor(private readonly repository: Repository<Project>) {}

  findPublished(): Promise<Project[]> {
    return this.repository.find({
      where: { isPublished: true },
      order: { createdAt: "DESC" },
    });
  }

  findBySlug(slug: string): Promise<Project | null> {
    return this.repository.findOneBy({ slug });
  }

  create(input: CreateProjectInput): Promise<Project> {
    const project = this.repository.create(input);
    return this.repository.save(project);
  }
}