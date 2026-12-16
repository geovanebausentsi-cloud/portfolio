import type { Request, RequestHandler } from "express";
import { UnauthorizedError } from "../../shared/errors";
import type { AuthService } from "./auth.service";

const BEARER_PREFIX = "Bearer ";

export function getBearerToken(req: Request): string {
  const header = req.headers.authorization;

  if (!header?.startsWith(BEARER_PREFIX)) {
    throw new UnauthorizedError("Faça login para continuar.");
  }

  const token = header.slice(BEARER_PREFIX.length).trim();

  if (!token) {
    throw new UnauthorizedError("Faça login para continuar.");
  }

  return token;
}

export function createAuthMiddleware(authService: AuthService): RequestHandler {
  return async (req, res, next) => {
    const token = getBearerToken(req);
    res.locals.userId = await authService.authenticate(token);
    next();
  };
}