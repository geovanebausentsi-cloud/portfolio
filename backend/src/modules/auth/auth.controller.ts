import type { Request, Response } from "express";
import { getBearerToken } from "./auth.middleware";
import { loginSchema } from "./auth.schema";
import type { AuthService } from "./auth.service";

export class AuthController {
  constructor(private readonly service: AuthService) {}

  login = async (req: Request, res: Response) => {
    const { email, password } = loginSchema.parse(req.body);
    const result = await this.service.login(email, password);
    res.json(result);
  };

  logout = async (req: Request, res: Response) => {
    const token = getBearerToken(req);
    await this.service.logout(token);
    res.status(204).send();
  };
}