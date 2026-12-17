import type { Metadata } from "next";
import { createProject } from "../project-actions";
import { ProjectForm } from "../project-form";
import { toFormValues } from "../project-form-state";

export const metadata: Metadata = {
  title: "Novo projeto | Painel",
  robots: { index: false, follow: false },
};

export default function NewProjectPage() {
  return (
    <main className="mx-auto max-w-2xl p-6">
      <h1 className="mb-6 text-2xl font-bold">Novo projeto</h1>
      <ProjectForm
        action={createProject}
        initialState={{ values: toFormValues() }}
        submitLabel="Cadastrar"
      />
    </main>
  );
}