import { IntroScreen } from "@/components/intro-screen";
import { MainMenu } from "@/components/main-menu";
import { MenuBackground } from "@/components/menu-background";
import { ParallaxController } from "@/components/parallax-controller";
import { SoundToggle } from "@/components/sound-toggle";
import { MENU_ITEMS } from "@/lib/menu";

export default function HomePage() {
  return (
    <main className="relative isolate flex min-h-screen flex-col justify-center px-6 py-12 sm:px-8 md:px-24 md:py-16">
      <ParallaxController />
      <MenuBackground />
      <SoundToggle />
      <IntroScreen />

      <header className="mb-10 md:mb-14">
        <h1 className="font-display text-sm uppercase tracking-[0.3em] text-sky-300/80 md:text-base md:tracking-[0.4em]">
          Geovane B. Bausen
        </h1>
        <p className="mt-2 text-slate-400">Desenvolvedor Web</p>
      </header>

      <MainMenu items={MENU_ITEMS} />

      <footer className="mt-16 text-xs uppercase tracking-widest text-slate-500 pointer-coarse:hidden">
        ↑ ↓ navegar · Enter selecionar
      </footer>
    </main>
  );
}