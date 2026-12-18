import { ParallaxLayer } from "@/components/parallax-layer";

const PARTICLES = [
  { left: "4%", size: 18, duration: 26, delay: 3 },
  { left: "12%", size: 10, duration: 19, delay: 11 },
  { left: "21%", size: 26, duration: 31, delay: 7 },
  { left: "30%", size: 12, duration: 22, delay: 17 },
  { left: "39%", size: 20, duration: 28, delay: 2 },
  { left: "48%", size: 8, duration: 17, delay: 9 },
  { left: "57%", size: 24, duration: 33, delay: 21 },
  { left: "66%", size: 14, duration: 24, delay: 5 },
  { left: "75%", size: 30, duration: 36, delay: 14 },
  { left: "84%", size: 10, duration: 20, delay: 1 },
  { left: "92%", size: 22, duration: 29, delay: 12 },
];

// Partículas menores parecem mais distantes, então se mexem menos.
const LAYERS = [
  { depth: -12, minSize: 0, maxSize: 12 },
  { depth: -24, minSize: 13, maxSize: 22 },
  { depth: -40, minSize: 23, maxSize: Infinity },
];

export function MenuBackground() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-fundo"
    >
      {/* -inset-12 dá uma sobra nas bordas para o movimento não mostrar "buraco". */}
      <ParallaxLayer depth={-16} className="menu-glow absolute -inset-12" />

      {LAYERS.map((layer) => (
        <ParallaxLayer key={layer.depth} depth={layer.depth} className="absolute -inset-12">
          {PARTICLES.filter(
            (particle) => particle.size >= layer.minSize && particle.size <= layer.maxSize,
          ).map((particle) => (
            <span
              key={particle.left}
              className="menu-particle"
              style={{
                left: particle.left,
                width: particle.size,
                height: particle.size,
                animationDuration: `${particle.duration}s`,
                animationDelay: `-${particle.delay}s`,
              }}
            />
          ))}
        </ParallaxLayer>
      ))}
    </div>
  );
}