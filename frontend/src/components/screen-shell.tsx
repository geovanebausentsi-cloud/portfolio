import Link from "next/link";
import type { ReactNode } from "react";
import { BackOnEscape } from "./back-on-escape";
import { MenuBackground } from "./menu-background";
import { ParallaxController } from "./parallax-controller";
import { SoundToggle } from "./sound-toggle";

interface ScreenShellProps {
  title: string;
  children: ReactNode;
  /** Para onde "Voltar" (e Esc/B) leva. Padrão: menu principal. */
  backHref?: string;
  backLabel?: string;
}

export function ScreenShell({
  title,
  children,
  backHref = "/",
  backLabel = "Voltar",
}: ScreenShellProps) {
  return (
    <main className="relative isolate min-h-screen px-6 py-16 sm:px-8 md:px-24">
      <ParallaxController />
      <MenuBackground />
      <SoundToggle />
      <BackOnEscape href={backHref} />

      <Link
        href={backHref}
        className="font-display text-xs uppercase tracking-[0.3em] text-slate-400 hover:text-sky-200"
      >
        ◂ {backLabel}
        <span className="pointer-coarse:hidden"> (Esc)</span>
      </Link>

      <h1 className="mt-8 break-words font-display text-2xl uppercase tracking-[0.15em] sm:text-3xl md:text-5xl md:tracking-[0.2em]">
        <span className="text-electric">{title}</span>
      </h1>

      <div className="mt-10 max-w-5xl text-slate-300">{children}</div>
    </main>
  );
}