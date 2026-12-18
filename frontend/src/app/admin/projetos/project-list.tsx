import Link from "next/link";
import { redirect } from "next/navigation";
import { ApiError, apiFetch } from "@/lib/api";
import { requireSessionToken } from "@/lib/session";
import type { Project } from "@/lib/types";

const dateFormatter = new Intl.DateTimeFormat("pt-BR", {
  dateStyle: "short",
  timeStyle: "short",
  timeZone: "America/Sao_Paulo",
});

export async function ProjectList() {
  const token = await requireSessionToken();
  let projects: Project[];

  try {
    projects = await apiFetch<Project[]>("/api/admin/projects", { token });
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      redirect("/admin/login");
    }

    throw error;
  }

  if (projects.length === 0) {
    return <p className="text-zinc-400">Nenhum projeto cadastrado ainda.</p>;
  }

  return (
    <table className="w-full text-left">
      <thead className="border-b border-zinc-700 text-sm text-zinc-400">
        <tr>
          <th className="py-2 pr-6">Título</th>
          <th className="py-2 pr-6">Status</th>
          <th className="py-2 pr-6">Atualizado em</th>
          <th className="py-2">Ações</th>
        </tr>
      </thead>
      <tbody>
        {projects.map((project) => (
          <tr key={project.id} className="border-b border-zinc-800">
            <td className="py-2 pr-6">{project.title}</td>
            <td className="py-2 pr-6">
              {project.isPublished ? "Publicado" : "Rascunho"}
            </td>
            <td className="py-2 pr-6">
              {dateFormatter.format(new Date(project.updatedAt))}
            </td>
            <td className="py-2">
              <Link
                href={`/admin/projetos/${project.id}`}
                className="text-blue-400 hover:underline"
              >
                Editar
              </Link>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}