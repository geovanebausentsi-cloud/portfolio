"use client";

import Link from "next/link";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import { pressedKey } from "@/lib/keyboard";
import type { MenuItem } from "@/lib/menu";
import { playSound } from "@/lib/sound";
import { useGamepad } from "@/lib/use-gamepad";
import { useIntroDone } from "@/lib/use-intro-done";

interface MainMenuProps {
  items: MenuItem[];
}

export function MainMenu({ items }: MainMenuProps) {
  const [selected, setSelected] = useState(0);
  const linkRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const introDone = useIntroDone();

  const selectPrevious = () => {
    playSound("move");
    setSelected((current) => (current - 1 + items.length) % items.length);
  };

  const selectNext = () => {
    playSound("move");
    setSelected((current) => (current + 1) % items.length);
  };

  // Enquanto a abertura está na tela, o controle não mexe no menu.
  useGamepad(
    introDone
      ? {
          up: selectPrevious,
          down: selectNext,
          confirm: () => linkRefs.current[selected]?.click(),
        }
      : {},
  );

  const onKeyDown = useEffectEvent((event: KeyboardEvent) => {
    const key = pressedKey(event);

    if (key === "arrowdown" || key === "s") {
      event.preventDefault();
      selectNext();
    }

    if (key === "arrowup" || key === "w") {
      event.preventDefault();
      selectPrevious();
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

  return (
    <nav aria-label="Menu principal" className="flex flex-col gap-8 md:gap-10">
      <ul className="flex flex-col gap-3 md:gap-4">
        {items.map((item, index) => {
          const isSelected = index === selected;

          return (
            <li key={item.href}>
              <Link
                href={item.href}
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
                className={`flex items-center gap-3 font-display text-lg uppercase tracking-[0.12em] outline-none transition-opacity sm:text-2xl md:gap-4 md:text-4xl md:tracking-[0.2em] ${
                  isSelected ? "opacity-100" : "opacity-40 hover:opacity-70"
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`size-2.5 shrink-0 rotate-45 bg-[#4fc3ff] transition-opacity md:size-3 ${
                    isSelected ? "opacity-100" : "opacity-0"
                  }`}
                />
                <span className={isSelected ? "text-electric glow-pulse" : "text-chrome"}>
                  {item.label}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>

      <p
        aria-live="polite"
        className="flex min-h-10 max-w-md items-center border-l border-sky-400/60 pl-4 text-sm text-slate-300 md:text-base"
      >
        {items[selected]?.description}
      </p>
    </nav>
  );
}