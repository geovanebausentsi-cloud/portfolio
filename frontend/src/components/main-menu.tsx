"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { MenuItem } from "@/lib/menu";
import { useGamepad } from "@/lib/use-gamepad";

interface MainMenuProps {
  items: MenuItem[];
}

export function MainMenu({ items }: MainMenuProps) {
  const [selected, setSelected] = useState(0);
  const linkRefs = useRef<(HTMLAnchorElement | null)[]>([]);

  const selectPrevious = () =>
    setSelected((current) => (current - 1 + items.length) % items.length);
  const selectNext = () => setSelected((current) => (current + 1) % items.length);

  useGamepad({
    up: selectPrevious,
    down: selectNext,
    confirm: () => linkRefs.current[selected]?.click(),
  });

  useEffect(() => {
    linkRefs.current[selected]?.focus();
  }, [selected]);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      const key = event.key.toLowerCase();

      if (key === "arrowdown" || key === "s") {
        event.preventDefault();
        setSelected((current) => (current + 1) % items.length);
      }

      if (key === "arrowup" || key === "w") {
        event.preventDefault();
        setSelected((current) => (current - 1 + items.length) % items.length);
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [items.length]);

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
                onMouseEnter={() => setSelected(index)}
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