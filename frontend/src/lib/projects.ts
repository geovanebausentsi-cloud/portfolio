import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { ApiError, apiFetch } from "@/lib/api";
import type { Project } from "@/lib/types";

/** Etiqueta do cache dos projetos. O admin limpa com updateTag ao salvar/excluir. */
export const PROJECTS_TAG = "projects";

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const SLUG_MAX_LENGTH = 200;

/**
 * stale: 30 s     → tempo máximo que o NAVEGADOR usa a página guardada (mínimo do Next).
 * revalidate: 1 h → o servidor atualiza em segundo plano.
 * expire: 1 dia   → depois disso sem visitas, busca de novo antes de responder.
 * Ao salvar no admin, o updateTag limpa o cache do servidor na hora.
 */
const PROJECTS_CACHE = { stale: 30, revalidate: 3600, expire: 86400 };

export async function getPublishedProjects(): Promise<Project[]> {
  "use cache";
  cacheTag(PROJECTS_TAG);
  cacheLife(PROJECTS_CACHE);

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
  cacheLife(PROJECTS_CACHE);

  try {
    return await apiFetch<Project>(`/api/projects/${slug}`);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      return null;
    }

    throw error;
  }
}