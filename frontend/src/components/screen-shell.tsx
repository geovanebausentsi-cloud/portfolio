import Link from "next/link";
import type { ReactNode } from "react";
import { BackOnEscape } from "./back-on-escape";
import { MenuBackground } from "./menu-background";

interface ScreenShellProps {
  title: string;
  children: ReactNode;
}

export function ScreenShell({ title, children }: ScreenShellProps) {
  return (
    <main className="relative min-h-screen px-8 py-16 md:px-24">
      <MenuBackground />
      <BackOnEscape />

      <Link
        href="/"
        className="font-display text-xs uppercase tracking-[0.3em] text-slate-400 hover:text-sky-200"
      >
        ◂ Voltar (Esc)
      </Link>

      <h1 className="mt-8 font-display text-3xl uppercase tracking-[0.2em] text-sky-200 md:text-5xl">
        {title}
      </h1>

      <div className="mt-10 max-w-3xl text-slate-300">{children}</div>
    </main>
  );
}