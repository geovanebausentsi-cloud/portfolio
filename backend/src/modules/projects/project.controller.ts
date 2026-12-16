import type { Request, Response } from "express";
import {
  createProjectSchema,
  idParamSchema,
  updateProjectSchema,
} from "./project.schema";
import type { ProjectService } from "./project.service";

export class ProjectController {
  constructor(private readonly service: ProjectService) {}

  listPublished = async (_req: Request, res: Response) => {
    const projects = await this.service.listPublished();
    res.json(projects);
  };

  getBySlug = async (req: Request<{ slug: string }>, res: Response) => {
    const project = await this.service.getPublishedBySlug(req.params.slug);
    res.json(project);
  };

  create = async (req: Request, res: Response) => {
    const input = createProjectSchema.parse(req.body);
    const project = await this.service.create(input);
    res.status(201).json(project);
  };

  update = async (req: Request<{ id: string }>, res: Response) => {
    const { id } = idParamSchema.parse(req.params);
    const input = updateProjectSchema.parse(req.body);
    const project = await this.service.update(id, input);
    res.json(project);
  };

  remove = async (req: Request<{ id: string }>, res: Response) => {
    const { id } = idParamSchema.parse(req.params);
    await this.service.remove(id);
    res.status(204).send();
  };
}