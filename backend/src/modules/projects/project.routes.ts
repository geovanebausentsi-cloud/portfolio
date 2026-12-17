import { type RequestHandler, Router } from "express";
import { ProjectController } from "./project.controller";
import type { ProjectService } from "./project.service";

export function createProjectRouter(
  service: ProjectService,
  requireAuth: RequestHandler,
): Router {
  const router = Router();
  const controller = new ProjectController(service);

  router.get("/", controller.listPublished);
  router.get("/:slug", controller.getBySlug);
  router.post("/", requireAuth, controller.create);
  router.patch("/:id", requireAuth, controller.update);
  router.delete("/:id", requireAuth, controller.remove);

  return router;
}

export function createAdminProjectRouter(
  service: ProjectService,
  requireAuth: RequestHandler,
): Router {
  const router = Router();
  const controller = new ProjectController(service);

  router.use(requireAuth);

  router.get("/", controller.listAll);
  router.get("/:id", controller.getById);

  return router;
}