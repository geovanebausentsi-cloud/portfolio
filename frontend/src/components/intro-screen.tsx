"use client";

import { useEffect, useEffectEvent, useState } from "react";
import { requestMotionPermission } from "@/components/parallax-controller";
import { markIntroDone } from "@/lib/intro";
import { playSound } from "@/lib/sound";
import { useGamepad } from "@/lib/use-gamepad";
import { useIntroDone } from "@/lib/use-intro-done";

const FADE_OUT_MS = 500;

export function IntroScreen() {
  const introDone = useIntroDone();
  const [leaving, setLeaving] = useState(false);

  const dismiss = () => {
    if (leaving) return;
    setLeaving(true);
    playSound("confirm");
    // Precisa ser chamado dentro do toque/clique (exigência do iPhone).
    void requestMotionPermission();
    window.setTimeout(markIntroDone, FADE_OUT_MS);
  };

  const onKeyDown = useEffectEvent((event: KeyboardEvent) => {
    // Impede que a tecla chegue ao menu (ex.: Enter abrir "Projetos").
    event.preventDefault();
    event.stopPropagation();
    dismiss();
  });

  useEffect(() => {
    if (introDone) return;

    const handler = (event: KeyboardEvent) => onKeyDown(event);
    window.addEventListener("keydown", handler, { capture: true });
    return () => window.removeEventListener("keydown", handler, { capture: true });
  }, [introDone]);

  useGamepad(introDone ? {} : { confirm: dismiss, back: dismiss });

  if (introDone) return null;

  return (
    <button
      type="button"
      onClick={dismiss}
      aria-label="Entrar no site"
      className={`intro-screen fixed inset-0 z-50 flex cursor-pointer flex-col items-center justify-center gap-6 bg-fundo px-6 text-center transition-opacity duration-500 ${
        leaving ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
    >
      <span aria-hidden="true" className="intro-glow pointer-events-none absolute inset-0" />

      <span className="intro-name relative block font-display text-2xl uppercase tracking-[0.3em] sm:text-4xl md:text-5xl">
        <span className="text-electric glow-pulse">Geovane B. Bausen</span>
      </span>

      <span aria-hidden="true" className="intro-line relative block h-px w-40 bg-sky-400/70 md:w-64" />

      <span className="intro-sub relative block text-sm uppercase tracking-[0.4em] text-slate-400">
        Desenvolvedor Web
      </span>

      <span className="intro-prompt relative mt-10 block text-xs uppercase tracking-[0.3em] text-slate-300">
        <span className="pointer-coarse:hidden">Pressione qualquer tecla</span>
        <span className="hidden pointer-coarse:inline">Toque para começar</span>
      </span>
    </button>
  );
}