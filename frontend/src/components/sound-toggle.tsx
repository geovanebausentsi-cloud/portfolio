"use client";

import { useEffect, useSyncExternalStore } from "react";
import { pressedKey } from "@/lib/keyboard";
import { isSoundEnabled, subscribeSound, toggleSound } from "@/lib/sound";

function getServerSnapshot() {
  return false;
}

export function SoundToggle() {
  const enabled = useSyncExternalStore(subscribeSound, isSoundEnabled, getServerSnapshot);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (pressedKey(event) !== "m" || event.repeat) return;
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      // Não atrapalhar quem estiver digitando num formulário.
      if (
        event.target instanceof Element &&
        event.target.closest("input, textarea, select, [contenteditable]")
      ) {
        return;
      }

      toggleSound();
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const label = enabled ? "Desligar som (M)" : "Ligar som (M)";

  return (
    <button
      type="button"
      onClick={toggleSound}
      aria-pressed={enabled}
      aria-label={label}
      title={label}
      className="fixed right-4 top-4 z-40 flex items-center gap-2 rounded-full border border-sky-400/30 bg-fundo/70 px-3 py-2 text-xs uppercase tracking-widest text-slate-400 backdrop-blur transition-colors hover:border-sky-300/60 hover:text-sky-200 md:right-8 md:top-8"
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="size-4"
      >
        <path d="M11 5 6 9H2v6h4l5 4V5z" />
        {enabled ? (
          <>
            <path d="M15.5 8.5a5 5 0 0 1 0 7" />
            <path d="M19 5a10 10 0 0 1 0 14" />
          </>
        ) : (
          <path d="m22 9-6 6M16 9l6 6" />
        )}
      </svg>
      <span className="hidden sm:inline">{enabled ? "Som ligado" : "Som desligado"}</span>
    </button>
  );
}