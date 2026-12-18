import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { ApiError, apiFetch } from "@/lib/api";
import { requireSessionToken } from "@/lib/session";
import type { Project } from "@/lib/types";
import { DeleteProjectButton } from "../delete-project-button";
import { deleteProject, updateProject } from "../project-actions";
import { ProjectForm } from "../project-form";
import { toFormValues } from "../project-form-state";

export const metadata: Metadata = {
  title: "Editar projeto | Painel",
  robots: { index: false, follow: false },
};

interface EditProjectPageProps {
  params: Promise<{ id: string }>;
}

export default function EditProjectPage({ params }: EditProjectPageProps) {
  return (
    <main className="mx-auto max-w-2xl p-6">
      <h1 className="mb-6 text-2xl font-bold">Editar projeto</h1>
      <Suspense fallback={<p className="text-zinc-400">Carregando projeto...</p>}>
        <EditProject params={params} />
      </Suspense>
    </main>
  );
}

async function EditProject({ params }: EditProjectPageProps) {
  const { id: rawId } = await params;
  const id = Number(rawId);

  if (!Number.isInteger(id) || id <= 0) {
    notFound();
  }

  const token = await requireSessionToken();
  let project: Project;

  try {
    project = await apiFetch<Project>(`/api/admin/projects/${id}`, { token });
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      redirect("/admin/login");
    }

    if (error instanceof ApiError && error.status === 404) {
      notFound();
    }

    throw error;
  }

  return (
    <>
      <ProjectForm
        action={updateProject.bind(null, id)}
        initialState={{ values: toFormValues(project) }}
        submitLabel="Salvar alterações"
      />

      <section className="mt-10 border-t border-red-900 pt-6">
        <h2 className="mb-3 text-lg font-semibold text-red-400">
          Zona de perigo
        </h2>
        <DeleteProjectButton action={deleteProject.bind(null, id)} />
      </section>
    </>
  );
}