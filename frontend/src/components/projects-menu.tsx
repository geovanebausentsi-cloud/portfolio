"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import { pressedKey } from "@/lib/keyboard";
import { getProjectMedia } from "@/lib/project-media";
import { playSound } from "@/lib/sound";
import type { Project } from "@/lib/types";
import { useGamepad } from "@/lib/use-gamepad";

// three.js só é baixado quando um modelo 3D aparece na tela.
const ProjectModelViewer = dynamic(() => import("./project-model-viewer"), { ssr: false });

interface ProjectsMenuProps {
  projects: Project[];
}

export function ProjectsMenu({ projects }: ProjectsMenuProps) {
  const [selected, setSelected] = useState(0);
  const linkRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const current = projects[selected];

  const move = (step: 1 | -1) => {
    if (projects.length < 2) return;
    playSound("move");
    setSelected((index) => (index + step + projects.length) % projects.length);
  };

  useGamepad({
    up: () => move(-1),
    down: () => move(1),
    confirm: () => linkRefs.current[selected]?.click(),
  });

  const onKeyDown = useEffectEvent((event: KeyboardEvent) => {
    const key = pressedKey(event);

    if (key === "arrowdown" || key === "s") {
      event.preventDefault();
      move(1);
    }

    if (key === "arrowup" || key === "w") {
      event.preventDefault();
      move(-1);
    }
  });

  useEffect(() => {
    linkRefs.current[selected]?.focus();
  }, [selected]);

  useEffect(() => {
    const handler = (event: KeyboardEvent) => onKeyDown(event);
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  if (!current) return null;

  const media = getProjectMedia(current.slug);

  return (
    <div className="grid gap-10 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] md:gap-16">
      <nav aria-label="Lista de projetos">
        <ul className="flex flex-col gap-3 md:gap-4">
          {projects.map((project, index) => {
            const isSelected = index === selected;

            return (
              <li key={project.id}>
                <Link
                  href={`/projetos/${project.slug}`}
                  ref={(element) => {
                    linkRefs.current[index] = element;
                  }}
                  onClick={() => playSound("confirm")}
                  onMouseEnter={() => {
                    if (index === selected) return;
                    playSound("move");
                    setSelected(index);
                  }}
                  onFocus={() => setSelected(index)}
                  aria-current={isSelected ? "true" : undefined}
                  className={`flex items-center gap-3 font-display text-base uppercase tracking-[0.12em] outline-none transition-opacity sm:text-xl md:gap-4 md:text-2xl ${
                    isSelected ? "opacity-100" : "opacity-40 hover:opacity-70"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`size-2 shrink-0 rotate-45 bg-[#4fc3ff] transition-opacity md:size-2.5 ${
                      isSelected ? "opacity-100" : "opacity-0"
                    }`}
                  />
                  <span
                    className={`break-words ${isSelected ? "text-electric glow-pulse" : "text-chrome"}`}
                  >
                    {project.title}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <aside aria-live="polite" className="border-l border-sky-400/60 pl-6">
        {media.modelUrl && (
          <div className="mb-6">
            {/* key: troca de projeto = visualizador novo, e o anterior libera a memória. */}
            <ProjectModelViewer
              key={current.id}
              modelUrl={media.modelUrl}
              posterUrl={media.posterUrl}
              label={`Modelo 3D do projeto ${current.title}`}
            />
          </div>
        )}

        <h2 className="font-display text-sm uppercase tracking-[0.25em] text-sky-300/80">
          {current.title}
        </h2>

        <p className="mt-4 line-clamp-6 whitespace-pre-line text-sm leading-relaxed text-slate-300 md:text-base">
          {current.description}
        </p>

        {(current.liveUrl || current.repositoryUrl) && (
          <ul className="mt-6 flex flex-wrap gap-2 text-xs uppercase tracking-widest">
            {current.liveUrl && (
              <li className="rounded-full border border-sky-400/40 px-3 py-1 text-sky-200">
                Site no ar
              </li>
            )}
            {current.repositoryUrl && (
              <li className="rounded-full border border-sky-400/40 px-3 py-1 text-sky-200">
                Código disponível
              </li>
            )}
          </ul>
        )}

        <p className="mt-8 text-xs uppercase tracking-widest text-slate-500 pointer-coarse:hidden">
          Enter para abrir · Esc para voltar
        </p>
      </aside>
    </div>
  );
}