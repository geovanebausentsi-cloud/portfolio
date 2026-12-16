import { Router } from "express";
import { ProjectController } from "./project.controller";
import type { ProjectService } from "./project.service";

export function createProjectRouter(service: ProjectService): Router {
  const router = Router();
  const controller = new ProjectController(service);

  router.get("/", controller.listPublished);
  router.get("/:slug", controller.getBySlug);
  router.post("/", controller.create);
  router.patch("/:id", controller.update);
  router.delete("/:id", controller.remove);

  return router;
}