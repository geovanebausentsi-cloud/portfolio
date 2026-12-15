import type { Project } from "../../entities/Project";
import type { ProjectRepository } from "./project.repository";

export class ProjectService {
  constructor(private readonly projects: ProjectRepository) {}

  listPublished(): Promise<Project[]> {
    return this.projects.findPublished();
  }
}