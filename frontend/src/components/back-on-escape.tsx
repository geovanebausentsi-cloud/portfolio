"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useGamepad } from "@/lib/use-gamepad";

interface BackOnEscapeProps {
  /** Para onde voltar. Padrão: menu principal. */
  href?: string;
}

export function BackOnEscape({ href = "/" }: BackOnEscapeProps) {
  const router = useRouter();

  useGamepad({
    back: () => router.push(href),
  });

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        router.push(href);
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [router, href]);

  return null;
}