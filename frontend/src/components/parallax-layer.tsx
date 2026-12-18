import type { CSSProperties, ReactNode } from "react";

type ParallaxLayerProps = {
  /** Deslocamento máximo em pixels. Negativo = move ao contrário (parece mais longe). */
  depth: number;
  className?: string;
  children?: ReactNode;
};

export function ParallaxLayer({ depth, className, children }: ParallaxLayerProps) {
  const style: CSSProperties = {
    transform: `translate3d(calc(var(--parallax-x, 0) * ${depth}px), calc(var(--parallax-y, 0) * ${depth}px), 0)`,
    willChange: "transform",
  };

  return (
    <div className={className} style={style}>
      {children}
    </div>
  );
}