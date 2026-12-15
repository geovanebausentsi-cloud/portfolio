import express from "express";
import helmet from "helmet";
import { createProjectRouter } from "./modules/projects/project.routes";
import type { ProjectService } from "./modules/projects/project.service";

export interface AppDependencies {
  projectService: ProjectService;
}

export function createApp({ projectService }: AppDependencies) {
  const app = express();

  app.use(helmet());
  app.disable("x-powered-by");
  app.use(express.json());

  app.get("/health", (_req, res) => {
    res.json({ status: "ok" });
  });

  app.use("/api/projects", createProjectRouter(projectService));

  return app;
}