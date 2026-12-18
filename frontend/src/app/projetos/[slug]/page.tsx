import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ScreenShell } from "@/components/screen-shell";
import { getPublishedProject } from "@/lib/projects";
import { toSafeExternalUrl } from "@/lib/safe-url";

interface ProjectPageProps {
  params: Promise<{ slug: string }>;
}

const dateFormatter = new Intl.DateTimeFormat("pt-BR", {
  dateStyle: "long",
  timeZone: "America/Sao_Paulo",
});

const linkClassName =
  "border border-sky-400/50 px-5 py-3 font-display text-xs uppercase tracking-[0.25em] text-sky-200 transition-colors hover:border-sky-300 hover:bg-sky-400/10";

export async function generateMetadata({ params }: ProjectPageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = await getPublishedProject(slug);

  if (!project) {
    return { title: "Projeto não encontrado" };
  }

  return {
    title: project.title,
    description: project.description.slice(0, 160),
  };
}

export default function ProjectPage({ params }: ProjectPageProps) {
  return (
    <Suspense
      fallback={
        <ScreenShell title="Projeto" backHref="/projetos" backLabel="Projetos">
          <p className="text-slate-400">Carregando…</p>
        </ScreenShell>
      }
    >
      <ProjectDetail params={params} />
    </Suspense>
  );
}

async function ProjectDetail({ params }: ProjectPageProps) {
  const { slug } = await params;
  const project = await getPublishedProject(slug);

  if (!project) {
    notFound();
  }

  const liveUrl = toSafeExternalUrl(project.liveUrl);
  const repositoryUrl = toSafeExternalUrl(project.repositoryUrl);

  return (
    <ScreenShell title={project.title} backHref="/projetos" backLabel="Projetos">
      <article className="max-w-3xl">
        <p className="text-xs uppercase tracking-widest text-slate-500">
          Publicado em {dateFormatter.format(new Date(project.createdAt))}
        </p>

        <p className="mt-6 whitespace-pre-line leading-relaxed">{project.description}</p>

        {(liveUrl || repositoryUrl) && (
          <div className="mt-10 flex flex-wrap gap-4">
            {liveUrl && (
              <a href={liveUrl} target="_blank" rel="noopener noreferrer" className={linkClassName}>
                Ver site ↗
              </a>
            )}
            {repositoryUrl && (
              <a
                href={repositoryUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={linkClassName}
              >
                Ver código ↗
              </a>
            )}
          </div>
        )}
      </article>
    </ScreenShell>
  );
}