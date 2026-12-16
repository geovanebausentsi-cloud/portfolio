import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import { AuthController } from "./auth.controller";
import type { AuthService } from "./auth.service";

export interface AuthRouterOptions {
  loginAttemptsLimit: number;
}

export function createAuthRouter(
  service: AuthService,
  { loginAttemptsLimit }: AuthRouterOptions,
): Router {
  const router = Router();
  const controller = new AuthController(service);

  const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: loginAttemptsLimit,
    skipSuccessfulRequests: true,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: { message: "Muitas tentativas de login. Tente de novo em 15 minutos." },
  });

  router.post("/login", loginLimiter, controller.login);
  router.post("/logout", controller.logout);

  return router;
}