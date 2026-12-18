"use client";

import { useRouter } from "next/navigation";
import { useEffect, useEffectEvent } from "react";
import { playSound } from "@/lib/sound";
import { useGamepad } from "@/lib/use-gamepad";

interface BackOnEscapeProps {
  /** Para onde voltar. Padrão: menu principal. */
  href?: string;
}

export function BackOnEscape({ href = "/" }: BackOnEscapeProps) {
  const router = useRouter();

  const goBack = () => {
    playSound("back");
    router.push(href);
  };

  useGamepad({ back: goBack });

  const onKeyDown = useEffectEvent((event: KeyboardEvent) => {
    if (event.key === "Escape") {
      event.preventDefault();
      goBack();
    }
  });

  useEffect(() => {
    const handler = (event: KeyboardEvent) => onKeyDown(event);
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  return null;
}