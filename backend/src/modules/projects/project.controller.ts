import type { Request, Response } from "express";
import type { ProjectService } from "./project.service";

export class ProjectController {
  constructor(private readonly service: ProjectService) {}

  listPublished = async (_req: Request, res: Response) => {
    const projects = await this.service.listPublished();
    res.json(projects);
  };
}