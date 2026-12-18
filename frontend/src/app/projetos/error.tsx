"use client";

import { useRouter } from "next/navigation";
import { startTransition } from "react";
import { ScreenShell } from "@/components/screen-shell";

interface ProjectsErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function ProjectsError({ reset }: ProjectsErrorProps) {
  const router = useRouter();

  const retry = () => {
    startTransition(() => {
      router.refresh(); // busca de novo no servidor
      reset(); // e tenta renderizar outra vez
    });
  };

  return (
    <ScreenShell title="Projetos">
      <p>Não foi possível carregar os projetos agora.</p>
      <button
        type="button"
        onClick={retry}
        className="mt-6 border border-sky-400/50 px-5 py-3 font-display text-xs uppercase tracking-[0.25em] text-sky-200 transition-colors hover:border-sky-300 hover:bg-sky-400/10"
      >
        Tentar de novo
      </button>
    </ScreenShell>
  );
}