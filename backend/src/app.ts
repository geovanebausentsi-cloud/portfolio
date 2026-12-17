import cors from "cors";
import express, { type Express } from "express";
import helmet from "helmet";
import { createAuthMiddleware } from "./modules/auth/auth.middleware";
import { createAuthRouter } from "./modules/auth/auth.routes";
import type { AuthService } from "./modules/auth/auth.service";
import {
  createAdminProjectRouter,
  createProjectRouter,
} from "./modules/projects/project.routes";
import type { ProjectService } from "./modules/projects/project.service";
import { errorHandler } from "./shared/error-handler";

export interface AppDependencies {
  projectService: ProjectService;
  authService: AuthService;
  corsOrigins: string[];
  loginAttemptsLimit?: number;
}

export function createApp({
  projectService,
  authService,
  corsOrigins,
  loginAttemptsLimit = 5,
}: AppDependencies): Express {
  const app = express();

  app.use(helmet());
  app.disable("x-powered-by");
  app.use(
    cors({
      origin: corsOrigins,
      methods: ["GET", "POST", "PATCH", "DELETE"],
      allowedHeaders: ["Content-Type", "Authorization"],
      maxAge: 600,
    }),
  );
  app.use(express.json());

  app.get("/health", (_req, res) => {
    res.json({ status: "ok" });
  });

  const requireAuth = createAuthMiddleware(authService);

  app.use("/api/auth", createAuthRouter(authService, { loginAttemptsLimit }));
  app.use("/api/projects", createProjectRouter(projectService, requireAuth));
  app.use(
    "/api/admin/projects",
    createAdminProjectRouter(projectService, requireAuth),
  );

  app.use(errorHandler);

  return app;
}