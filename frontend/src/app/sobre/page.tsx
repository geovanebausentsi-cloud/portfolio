import type { Metadata } from "next";
import { ScreenShell } from "@/components/screen-shell";

export const metadata: Metadata = {
  title: "Sobre mim",
};

export default function AboutPage() {
  return (
    <ScreenShell title="Sobre mim">
      <p>Em construção.</p>
    </ScreenShell>
  );
}