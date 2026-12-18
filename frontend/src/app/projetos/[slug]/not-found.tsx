import { ScreenShell } from "@/components/screen-shell";

export default function ProjectNotFound() {
  return (
    <ScreenShell title="Não encontrado" backHref="/projetos" backLabel="Projetos">
      <p>Esse projeto não existe ou ainda não foi publicado.</p>
    </ScreenShell>
  );
}