"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { ApiError, apiFetch } from "@/lib/api";
import { PROJECTS_TAG } from "@/lib/projects";
import { requireSessionToken } from "@/lib/session";
import { slugify } from "@/lib/slugify";
import type { Project } from "@/lib/types";
import type {
  ProjectFormErrors,
  ProjectFormState,
  ProjectFormValues,
} from "./project-form-state";

function readValues(formData: FormData): ProjectFormValues {
  const text = (name: string) => {
    const value = formData.get(name);
    return typeof value === "string" ? value.trim() : "";
  };

  const title = text("title");

  return {
    title,
    slug: text("slug") || slugify(title),
    description: text("description"),
    repositoryUrl: text("repositoryUrl"),
    liveUrl: text("liveUrl"),
    isPublished: formData.get("isPublished") === "on",
  };
}

function toPayload(values: ProjectFormValues) {
  return {
    ...values,
    repositoryUrl: values.repositoryUrl || null,
    liveUrl: values.liveUrl || null,
  };
}

function extractFieldErrors(body: unknown): ProjectFormErrors {
  if (
    typeof body === "object" &&
    body !== null &&
    "errors" in body &&
    typeof body.errors === "object" &&
    body.errors !== null
  ) {
    return body.errors as ProjectFormErrors;
  }

  return {};
}

function isValidId(id: number): boolean {
  return Number.isInteger(id) && id > 0;
}

async function saveProject(
  values: ProjectFormValues,
  send: (token: string) => Promise<Project>,
): Promise<ProjectFormState> {
  const token = await requireSessionToken();

  try {
    await send(token);
  } catch (error) {
    if (error instanceof ApiError) {
      if (error.status === 401) {
        redirect("/admin/login");
      }

      if (error.status === 400) {
        return {
          values,
          message: "Confira os campos destacados.",
          errors: extractFieldErrors(error.body),
        };
      }

      if (error.status === 409) {
        return { values, errors: { slug: [error.message] } };
      }

      if (error.status === 404) {
        return { values, message: error.message };
      }
    }

    return { values, message: "Não foi possível salvar agora. Tente novamente." };
  }

  // Limpa o cache público: a mudança aparece no site na hora.
  updateTag(PROJECTS_TAG);
  redirect("/admin/projetos");
}

export async function createProject(
  _previousState: ProjectFormState,
  formData: FormData,
): Promise<ProjectFormState> {
  const values = readValues(formData);

  return saveProject(values, (token) =>
    apiFetch<Project>("/api/projects", {
      method: "POST",
      token,
      body: toPayload(values),
    }),
  );
}

export async function updateProject(
  id: number,
  _previousState: ProjectFormState,
  formData: FormData,
): Promise<ProjectFormState> {
  const values = readValues(formData);

  if (!isValidId(id)) {
    return { values, message: "Projeto inválido." };
  }

  return saveProject(values, (token) =>
    apiFetch<Project>(`/api/projects/${id}`, {
      method: "PATCH",
      token,
      body: toPayload(values),
    }),
  );
}

export async function deleteProject(id: number): Promise<void> {
  if (!isValidId(id)) {
    redirect("/admin/projetos");
  }

  const token = await requireSessionToken();

  try {
    await apiFetch<void>(`/api/projects/${id}`, { method: "DELETE", token });
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      redirect("/admin/login");
    }

    if (!(error instanceof ApiError && error.status === 404)) {
      throw error;
    }
  }

  // Limpa o cache público: o projeto some do site na hora.
  updateTag(PROJECTS_TAG);
  redirect("/admin/projetos");
}