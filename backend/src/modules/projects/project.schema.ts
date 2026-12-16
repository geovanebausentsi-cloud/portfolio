import { z } from "zod";

const safeUrl = z.url({ protocol: /^https?$/ }).max(255);

export const createProjectSchema = z.object({
  title: z.string().trim().min(3).max(120),
  slug: z
    .string()
    .trim()
    .min(3)
    .max(140)
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      "Use só letras minúsculas, números e hífens (ex: meu-projeto).",
    ),
  description: z.string().trim().min(10),
  repositoryUrl: safeUrl.nullable().default(null),
  liveUrl: safeUrl.nullable().default(null),
  isPublished: z.boolean().default(false),
});

export type CreateProjectInput = z.infer<typeof createProjectSchema>;