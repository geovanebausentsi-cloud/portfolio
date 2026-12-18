import type { Metadata } from "next";
import { Geist, Orbitron } from "next/font/google";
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
    <html lang="pt-BR" className={`${geist.variable} ${orbitron.variable}`}>
      <body className="min-h-screen bg-fundo font-sans text-slate-100 antialiased">
        {children}
      </body>
    </html>
  );
}