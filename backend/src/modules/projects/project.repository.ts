import type { Repository } from "typeorm";
import type { Project } from "../../entities/Project";

export interface ProjectRepository {
  findPublished(): Promise<Project[]>;
}

export class TypeOrmProjectRepository implements ProjectRepository {
  constructor(private readonly repository: Repository<Project>) {}

  findPublished(): Promise<Project[]> {
    return this.repository.find({
      where: { isPublished: true },
      order: { createdAt: "DESC" },
    });
  }
}

