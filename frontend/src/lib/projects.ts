import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { ApiError, apiFetch } from "@/lib/api";
import type { Project } from "@/lib/types";

/** Etiqueta do cache dos projetos. O admin limpa com updateTag ao salvar/excluir. */
export const PROJECTS_TAG = "projects";

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const SLUG_MAX_LENGTH = 200;

export async function getPublishedProjects(): Promise<Project[]> {
  "use cache";
  cacheTag(PROJECTS_TAG);
  cacheLife("hours");

  return apiFetch<Project[]>("/api/projects");
}

export async function getPublishedProject(slug: string): Promise<Project | null> {
  // Barra entradas estranhas antes de chegar na API ou virar chave de cache.
  if (slug.length > SLUG_MAX_LENGTH || !SLUG_PATTERN.test(slug)) {
    return null;
  }

  return fetchPublishedProject(slug);
}

async function fetchPublishedProject(slug: string): Promise<Project | null> {
  "use cache";
  cacheTag(PROJECTS_TAG);
  cacheLife("hours");

  try {
    return await apiFetch<Project>(`/api/projects/${slug}`);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      return null;
    }

    throw error;
  }
}