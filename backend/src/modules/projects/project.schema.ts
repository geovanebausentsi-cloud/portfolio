import { z } from "zod";

const safeUrl = z.url({ protocol: /^https?$/ }).max(255);

const projectFields = {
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
  repositoryUrl: safeUrl.nullable(),
  liveUrl: safeUrl.nullable(),
  isPublished: z.boolean(),
};

export const createProjectSchema = z.object({
  ...projectFields,
  repositoryUrl: projectFields.repositoryUrl.default(null),
  liveUrl: projectFields.liveUrl.default(null),
  isPublished: projectFields.isPublished.default(false),
});

export const updateProjectSchema = z.object(projectFields).partial();

export const idParamSchema = z.object({
  id: z.coerce.number().int().positive(),
});

export type CreateProjectInput = z.infer<typeof createProjectSchema>;
export type UpdateProjectInput = z.infer<typeof updateProjectSchema>;