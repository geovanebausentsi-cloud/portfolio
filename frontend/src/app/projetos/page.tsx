import type { Metadata } from "next";
import { Suspense } from "react";
import { ProjectsMenu } from "@/components/projects-menu";
import { ScreenShell } from "@/components/screen-shell";
import { getPublishedProjects } from "@/lib/projects";

export const metadata: Metadata = {
  title: "Projetos",
  description: "Sites e sistemas desenvolvidos por Geovane B. Bausen.",
};

export default function ProjectsPage() {
  return (
    <ScreenShell title="Projetos">
      <Suspense fallback={<p className="text-slate-400">Carregando projetos…</p>}>
        <ProjectsContent />
      </Suspense>
    </ScreenShell>
  );
}

async function ProjectsContent() {
  const projects = await getPublishedProjects();

  if (projects.length === 0) {
    return <p>Nenhum projeto publicado ainda. Volte em breve.</p>;
  }

  return <ProjectsMenu projects={projects} />;
}