import type { ErrorRequestHandler } from "express";
import { z } from "zod";
import { AppError } from "./errors";

export const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  if (error instanceof z.ZodError) {
    res.status(400).json({
      message: "Dados inválidos.",
      errors: z.flattenError(error).fieldErrors,
    });
    return;
  }

  if (error instanceof SyntaxError) {
    res.status(400).json({ message: "JSON inválido." });
    return;
  }

  if (error instanceof AppError) {
    res.status(error.statusCode).json({ message: error.message });
    return;
  }

  console.error(error);
  res.status(500).json({ message: "Erro interno do servidor." });
};