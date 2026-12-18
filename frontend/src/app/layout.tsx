import type { Metadata } from "next";
import { Geist, Orbitron } from "next/font/google";
import Script from "next/script";
import { SoundToggle } from "@/components/sound-toggle";
import { INTRO_BOOT_SCRIPT } from "@/lib/intro";
import "./globals.css";

const geist = Geist({
  variable: "--font-geist",
  subsets: ["latin"],
});

const orbitron = Orbitron({
  variable: "--font-orbitron",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Geovane B. Bausen - Desenvolvedor Web",
    template: "%s | Geovane B. Bausen",
  },
  description: "Portfólio de Geovane B. Bausen, desenvolvedor web.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    // suppressHydrationWarning: o script abaixo pode adicionar um atributo ao <html> antes do React.
    <html
      lang="pt-BR"
      className={`${geist.variable} ${orbitron.variable}`}
      suppressHydrationWarning
    >
      <head>
        <Script id="intro-flag" strategy="beforeInteractive">
          {INTRO_BOOT_SCRIPT}
        </Script>
      </head>
      <body className="min-h-screen bg-fundo font-sans text-slate-100 antialiased">
        {children}
        <SoundToggle />
      </body>
    </html>
  );
}