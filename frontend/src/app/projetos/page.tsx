import type { Metadata } from "next";
import { ScreenShell } from "@/components/screen-shell";

export const metadata: Metadata = {
  title: "Projetos",
};

export default function ProjectsPage() {
  return (
    <ScreenShell title="Projetos">
      <p>Em construção.</p>
    </ScreenShell>
  );
}