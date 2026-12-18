"use client";

import { useEffect } from "react";

// Inclinação (em graus) que leva o efeito ao máximo.
const MAX_TILT = 25;
// Quanto menor, mais suave (e mais "atrasado") o movimento.
const SMOOTHING = 0.08;

type OrientationEventWithPermission = typeof DeviceOrientationEvent & {
  requestPermission?: () => Promise<"granted" | "denied">;
};

function clamp(value: number) {
  return Math.max(-1, Math.min(1, value));
}

/**
 * iPhone/iPad exigem permissão para ler o giroscópio.
 * Precisa ser chamada dentro de um clique/toque (ex.: tela "Pressione Start").
 */
export async function requestMotionPermission(): Promise<boolean> {
  if (typeof DeviceOrientationEvent === "undefined") return false;

  const OrientationEvent = DeviceOrientationEvent as OrientationEventWithPermission;
  if (typeof OrientationEvent.requestPermission !== "function") return true;

  try {
    return (await OrientationEvent.requestPermission()) === "granted";
  } catch {
    return false;
  }
}

/**
 * Lê o mouse (PC) ou a inclinação (celular) e publica a posição
 * nas variáveis CSS --parallax-x e --parallax-y, de -1 a 1.
 */
export function ParallaxController() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const root = document.documentElement;
    const target = { x: 0, y: 0 };
    const current = { x: 0, y: 0 };
    let frame = 0;
    let baseline: { beta: number; gamma: number } | null = null;

    const tick = () => {
      current.x += (target.x - current.x) * SMOOTHING;
      current.y += (target.y - current.y) * SMOOTHING;

      root.style.setProperty("--parallax-x", current.x.toFixed(4));
      root.style.setProperty("--parallax-y", current.y.toFixed(4));

      const moving =
        Math.abs(target.x - current.x) > 0.001 || Math.abs(target.y - current.y) > 0.001;
      frame = moving ? requestAnimationFrame(tick) : 0;
    };

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(tick);
    };

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      target.x = clamp((event.clientX / window.innerWidth) * 2 - 1);
      target.y = clamp((event.clientY / window.innerHeight) * 2 - 1);
      schedule();
    };

    const onMouseLeave = () => {
      target.x = 0;
      target.y = 0;
      schedule();
    };

    const onOrientation = (event: DeviceOrientationEvent) => {
      if (event.beta === null || event.gamma === null) return;

      // A primeira leitura vira o "centro", seja qual for a posição do celular.
      baseline ??= { beta: event.beta, gamma: event.gamma };
      target.x = clamp((event.gamma - baseline.gamma) / MAX_TILT);
      target.y = clamp((event.beta - baseline.beta) / MAX_TILT);
      schedule();
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    root.addEventListener("mouseleave", onMouseLeave);
    window.addEventListener("deviceorientation", onOrientation);

    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      root.removeEventListener("mouseleave", onMouseLeave);
      window.removeEventListener("deviceorientation", onOrientation);
      cancelAnimationFrame(frame);
      root.style.removeProperty("--parallax-x");
      root.style.removeProperty("--parallax-y");
    };
  }, []);

  return null;
}